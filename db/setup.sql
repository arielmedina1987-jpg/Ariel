-- Reading app. Everything lives in the private schema "reading"; the browser can only call public.reading_api.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists reading;
revoke all on schema reading from public;

create table if not exists reading.students(
  id uuid primary key default gen_random_uuid(),
  token text unique not null, name text not null check (length(name) between 1 and 30),
  level int not null default 1 check (level between 1 and 3),
  code text not null, created timestamptz not null default now());
create table if not exists reading.events(
  id bigint generated always as identity primary key,
  student uuid not null references reading.students on delete cascade,
  cid text not null, kind text not null check (kind in ('read','quiz','game')),
  item text not null, ending text, words int, secs int, wpm int, ok int, n int,
  stars int not null default 0, lesson boolean not null default false,
  at timestamptz not null default now(), unique(student, cid));
create table if not exists reading.words(
  student uuid not null references reading.students on delete cascade,
  w text not null, p text not null, src text not null, at timestamptz not null default now(), primary key(student, w));
create table if not exists reading.recordings(
  id bigint generated always as identity primary key,
  student uuid not null references reading.students on delete cascade,
  item text not null, mime text not null, secs int not null default 0, data bytea not null,
  heard boolean not null default false, at timestamptz not null default now());
create index if not exists recordings_s on reading.recordings(student, at desc);
alter table reading.recordings enable row level security;
create table if not exists reading.teacher(one boolean primary key default true check (one), pw text, setup text);
create table if not exists reading.sessions(h text primary key, until timestamptz not null);
create table if not exists reading.tries(k text not null, at timestamptz not null default now());
create index if not exists tries_k on reading.tries(k, at);
alter table reading.students enable row level security;
alter table reading.events enable row level security;
alter table reading.words enable row level security;
alter table reading.teacher enable row level security;
alter table reading.sessions enable row level security;
alter table reading.tries enable row level security;
insert into reading.teacher(one) values(true) on conflict do nothing;

create or replace function reading.rnd(n int) returns text language sql volatile set search_path = extensions, pg_temp as
$$ select translate(encode(gen_random_bytes(n), 'base64'), '+/=' || chr(10), 'xy') $$;
create or replace function reading.newcode() returns text language sql volatile set search_path = extensions, pg_temp as
$$ select lpad(((get_byte(b,0)*65536 + get_byte(b,1)*256 + get_byte(b,2)) % 10000)::text, 4, '0') from (select gen_random_bytes(3) b) x $$;
create or replace function reading.sha(t text) returns text language sql immutable set search_path = extensions, pg_temp as
$$ select encode(digest(coalesce(t,''), 'sha256'), 'hex') $$;
create or replace function reading.blocked(key text, lim int) returns boolean language sql stable set search_path = reading, pg_temp as
$$ select count(*) >= lim from tries where k = key and at > now() - interval '15 minutes' $$;

create or replace function reading.kid(s uuid) returns jsonb language sql stable set search_path = reading, pg_temp as $$
  select jsonb_build_object('name', name, 'level', level,
   'stars', (select coalesce(sum(stars),0) from events where student = s),
   'days', (select coalesce(jsonb_agg(d order by d desc), '[]') from (select distinct (at at time zone 'Asia/Jerusalem')::date d from events where student = s order by 1 desc limit 60) x),
   'reads', (select coalesce(jsonb_agg(distinct jsonb_build_object('item', item, 'ending', ending)), '[]') from events where student = s and kind = 'read'),
   'stages', (select coalesce(jsonb_agg(distinct jsonb_build_object('item', item, 'ending', ending)), '[]') from events where student = s and kind = 'game' and ending is not null),
   'words', (select coalesce(jsonb_agg(jsonb_build_object('w', w, 'p', p) order by at desc), '[]') from words where student = s))
  from students where id = s $$;
create or replace function reading.report(s uuid) returns jsonb language sql stable set search_path = reading, pg_temp as $$
  select reading.kid(s) || jsonb_build_object('log', (select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'item', item, 'ending', ending, 'wpm', wpm, 'secs', secs, 'ok', ok, 'n', n, 'lesson', lesson, 'at', at) order by at desc), '[]')
    from (select * from events where student = s order by at desc limit 300) e)) $$;

create or replace function public.reading_api(op text, a jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = reading, pg_temp as $$
declare st students; t teacher; sid uuid; tok text; v_ok int; v_n int; v_words int; v_secs int; v_wpm int; k text; teach boolean;
begin
  if a is null or length(a::text) > (case when op = 'rec' then 3600000 else 4000 end) then return '{"error":"bad"}'; end if;
  teach := exists(select 1 from sessions where h = reading.sha(a->>'s') and until > now());

  if op in ('kid','log','word','parent','rec') then
    select * into st from students where token = a->>'t';
    if st.id is null then return '{"error":"link"}'; end if;
    if op = 'kid' then return reading.kid(st.id); end if;
    if op = 'parent' then
      if reading.blocked('p:' || st.id, 8) then return '{"error":"wait"}'; end if;
      if st.code is distinct from a->>'code' then insert into tries(k) values('p:' || st.id); return '{"error":"code"}'; end if;
      return reading.report(st.id);
    end if;
    if op = 'word' then
      if coalesce(a->>'w','') !~ '^[\u05D0-\u05EA\u05BE''" ]{1,25}$' or length(coalesce(a->>'p','')) > 80 or coalesce(a->>'p','') !~ '^[\u0591-\u05EA''" ]+$' then return '{"error":"bad"}'; end if;
      if (a->>'on')::boolean then
        if (select count(*) from words where student = st.id) >= 200 then return '{"error":"full"}'; end if;
        insert into words(student, w, p, src) values(st.id, a->>'w', a->>'p', case when a->>'src' = 'game' then 'game' else 'read' end) on conflict do nothing;
      else delete from words where student = st.id and w = a->>'w'; end if;
      return '{"ok":true}';
    end if;
    if op = 'rec' then
      if coalesce(a->>'item','') !~ '^[a-z0-9]{1,20}$' or coalesce(a->>'mime','') !~ '^audio/(mp4|webm|ogg|aac)$' or length(coalesce(a->>'d','')) < 100 then return '{"error":"bad"}'; end if;
      if reading.blocked('r:' || st.id, 12) then return '{"error":"wait"}'; end if;
      insert into tries(k) values('r:' || st.id);
      insert into recordings(student, item, mime, secs, data) values(st.id, a->>'item', a->>'mime', least(greatest(coalesce((a->>'secs')::int, 0), 0), 900), decode(a->>'d', 'base64'));
      -- keep the ten newest of each student, and nothing older than 60 days
      delete from recordings where at < now() - interval '60 days' or (student = st.id and id not in (select id from recordings where student = st.id order by id desc limit 10));
      return '{"ok":true}';
    end if;
    k := a->>'kind';
    if k not in ('read','quiz','game') or coalesce(a->>'item','') !~ '^[a-z0-9]{1,20}$' or coalesce(a->>'cid','') !~ '^[a-zA-Z0-9-]{8,40}$' then return '{"error":"bad"}'; end if;
    if (select count(*) from events where student = st.id and at > now() - interval '1 day') >= 300 then return '{"error":"full"}'; end if;
    v_n := least(greatest(coalesce((a->>'n')::int, 0), 0), 20); v_ok := least(greatest(coalesce((a->>'ok')::int, 0), 0), v_n);
    if k = 'read' then
      v_words := least(greatest(coalesce((a->>'words')::int, 0), 0), 2000); v_secs := least(greatest(coalesce((a->>'secs')::int, 0), 0), 7200);
      if v_secs > 0 and not coalesce((a->>'idle')::boolean, false) then v_wpm := round(v_words * 60.0 / v_secs); if v_wpm not between 5 and 250 then v_wpm := null; end if; end if;
    end if;
    insert into events(student, cid, kind, item, ending, words, secs, wpm, ok, n, stars, lesson)
      values(st.id, a->>'cid', k, a->>'item', left(a->>'ending', 5), v_words, v_secs, v_wpm, v_ok, v_n, case k when 'read' then 3 when 'quiz' then v_ok else 2 end, teach) on conflict do nothing;
    return '{"ok":true}';
  end if;

  if op in ('login','setup') then
    if reading.blocked('teacher', 10) then return '{"error":"wait"}'; end if;
    select * into t from teacher;
    if op = 'setup' then
      if t.setup is null or t.setup <> reading.sha(a->>'code') then insert into tries(k) values('teacher'); return '{"error":"code"}'; end if;
      if length(coalesce(a->>'pw','')) not between 8 and 70 then return '{"error":"short"}'; end if;
      update teacher set pw = extensions.crypt(a->>'pw', extensions.gen_salt('bf', 10)), setup = null where one; delete from sessions where h is not null;
    elsif t.pw is null or t.pw <> extensions.crypt(coalesce(a->>'pw',''), t.pw) then insert into tries(k) values('teacher'); return '{"error":"code"}'; end if;
    delete from sessions where until < now(); delete from tries where at < now() - interval '1 day';
    tok := reading.rnd(32); insert into sessions values(reading.sha(tok), now() + interval '14 days');
    return jsonb_build_object('s', tok);
  end if;

  if not teach then return '{"error":"login"}'; end if;
  if op = 'logout' then delete from sessions where h = reading.sha(a->>'s'); return '{"ok":true}'; end if;
  if op = 'list' then
    delete from recordings where at < now() - interval '60 days';
    return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'level', level, 'token', token, 'code', code,
      'last', (select max(at) from events where student = s.id), 'done', (select count(*) from events where student = s.id and kind = 'read'),
      'wpm', (select wpm from events where student = s.id and wpm is not null order by at desc limit 1), 'words', (select count(*) from words where student = s.id), 'rec', (select count(*) from recordings where student = s.id and not heard)) order by name), '[]') from students s);
  end if;
  if op = 'add' then
    if length(trim(coalesce(a->>'name',''))) not between 1 and 30 or (a->>'level')::int not between 1 and 3 then return '{"error":"bad"}'; end if;
    if (select count(*) from students) >= 60 then return '{"error":"full"}'; end if;
    insert into students(token, name, level, code) values(reading.rnd(18), trim(a->>'name'), (a->>'level')::int, reading.newcode()) returning id into sid;
    return jsonb_build_object('id', sid);
  end if;
  sid := (a->>'id')::uuid; if not exists(select 1 from students where id = sid) then return '{"error":"gone"}'; end if;
  if op = 'report' then return reading.report(sid); end if;
  if op = 'recs' then return (select coalesce(jsonb_agg(jsonb_build_object('rid', id, 'item', item, 'secs', secs, 'heard', heard, 'at', at) order by id desc), '[]') from recordings where student = sid and at > now() - interval '60 days'); end if;
  if op = 'recget' then
    update recordings set heard = true where student = sid and id = (a->>'rid')::bigint;
    return coalesce((select jsonb_build_object('mime', mime, 'd', translate(encode(data, 'base64'), chr(10), '')) from recordings where student = sid and id = (a->>'rid')::bigint), '{"error":"gone"}');
  end if;
  if op = 'recdel' then delete from recordings where student = sid and id = (a->>'rid')::bigint; return '{"ok":true}'; end if;
  if op = 'edit' then
    if length(trim(coalesce(a->>'name',''))) not between 1 and 30 or (a->>'level')::int not between 1 and 3 then return '{"error":"bad"}'; end if;
    update students set name = trim(a->>'name'), level = (a->>'level')::int where id = sid; return '{"ok":true}'; end if;
  if op = 'relink' then update students set token = reading.rnd(18), code = reading.newcode() where id = sid; return '{"ok":true}'; end if;
  if op = 'remove' then delete from students where id = sid; return '{"ok":true}'; end if;
  return '{"error":"bad"}';
exception when invalid_text_representation or numeric_value_out_of_range or check_violation or not_null_violation or invalid_parameter_value then return '{"error":"bad"}';
end $$;
revoke all on all functions in schema reading from public;
revoke all on function public.reading_api(text, jsonb) from public;
do $$ begin if exists(select 1 from pg_roles where rolname = 'anon') then grant execute on function public.reading_api(text, jsonb) to anon, authenticated; end if; end $$;
-- First login: update reading.teacher set setup = reading.sha('<one-time code>');  the teacher then chooses her own password at /#michal
