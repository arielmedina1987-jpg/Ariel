/* המשחקים החדשים. התוכן ב-games2.js. כל משחק שומר את המצב שלו ב-G, כך שאפשר להחליף ניקוד או גודל באמצע. */
window.PLAY=A=>{
const {app,page,on,bind,bar,head,T,strip,mix,pick,good,bad,later,over,FX,say,confetti,mark,tone,$}=A,L=()=>A.lvl()-1,S=()=>A.G();
const redo=(b,c='no')=>{b.classList.remove(c);void b.offsetWidth;b.classList.add(c)};
const rnd=n=>Math.floor(Math.random()*n),cats=()=>GD.cats[L()],letters=w=>w.match(/[א-ת][\u0591-\u05C7]*/g);
const sen=(t,w)=>T(t).split('_').join(`<span class="gap${w?' on':''}">${w?T(w):'&nbsp;'}</span>`);

/* מנוע שאלות: make בונה סבבים של {h: מה רואים, o: תשובות, r: הנכונה, cls, w: מילה לתרגול, why: הסבר} */
const choice=(title,make)=>function me(){const G=S();if(!G.R){G.R=make();G.n=G.R.length}const q=G.R[G.i];if(!q.m)q.m=mix(q.o);
 app.innerHTML=`<div class="in">${head(title(),G.i/G.n)}${q.h()}<div class="opts ${q.cls||''}">${q.m.map((o,i)=>`<button class="opt" data-i="${i}">${q.v?q.v(o):T(o)}</button>`).join('')}</div><div class="why" aria-live="polite"></div></div>`;bind();
 on('.opt',b=>{if(q.m[b.dataset.i]===q.r){b.classList.add('ok');app.querySelectorAll('.opt').forEach(x=>x.disabled=true);if(!q.t)G.ok++;q.hit?.();if(q.why)$('.why').textContent=T(q.why);good(b);later(()=>++G.i<G.n?page(me):over(G.ok,G.n,`${G.ok} מתוך ${G.n} בניסיון הראשון`),q.why?2600:1350)}else{b.classList.add('no');b.disabled=true;if(!q.t&&q.w)mark(q.w,true,'game');if(q.hint)$('.why').innerHTML=T(q.hint);q.t=1;bad()}})};
const fillGap=(t,w)=>()=>{const e=$('.sen');if(e)e.innerHTML=sen(t,w)};
const oddQ=()=>{const [a,b]=mix(cats()),r=pick(b[1]);return{o:[...mix(a[1]).slice(0,3),r],r,c:a[0]}};
const pairQ=()=>{const id=L()===0?'opp':pick(['opp','syn']),z=TOPICS.find(x=>x.id===id),P=L()===0?z.p.slice(0,10):z.p,[p,...x]=mix(P);return{z,a:p[0],r:p[1],x:x.map(y=>y[1])}};

const picQ=()=>mix(GD.pics[L()]).slice(0,6);
const scene=choice(()=>'איזה משפט מתאים לתמונה?',()=>picQ().map(p=>({h:()=>`<div class="scene sm">${ART.scene(p[0])}</div>`,o:p.slice(1),r:p[1]})));
const picsent=choice(()=>'איזו תמונה מתאימה למשפט?',()=>{const a=GD.pics[L()];return picQ().map(p=>({h:()=>`<div class="sen">${T(p[1])}</div>`,cls:'p4',v:o=>ART.scene(o),o:[p[0],...mix(a.filter(x=>x!==p)).slice(0,3).map(x=>x[0])],r:p[0]}))});
const fill=choice(()=>'איזו מילה חסרה?',()=>mix(GD.fill[L()]).slice(0,6).map(f=>({h:()=>`<div class="sen">${sen(f[0])}</div>`,cls:'r',o:f.slice(1),r:f[1],hit:fillGap(f[0],f[1])})));
const tf=choice(()=>'נכון או לא נכון?',()=>mix(GD.tf[L()]).slice(0,8).map(f=>{const o=['נכון','לא נכון'];return{h:()=>`<div class="sen">${T(f[0])}</div>`,cls:'r',o,m:o,r:f[1]?o[0]:o[1]}}));
const odd=choice(()=>'איזו מילה לא שייכת?',()=>{const u=new Set();return Array.from({length:7},()=>{let q;do q=oddQ();while(u.has(q.r));u.add(q.r);return{h:()=>'',cls:'p2 r',o:q.o,r:q.r,why:'כָּל הַשְּׁאָר: '+q.c}})});
const riddle=choice(()=>'מי אני?',()=>{const a=GD.riddle[L()];return mix(a).slice(0,6).map(r=>({h:()=>`<div class="sen">${T(r[0])}</div>`,cls:'p4 it',v:o=>ART.item(o,''),o:[r[1],...mix(a.filter(x=>x!==r)).slice(0,3).map(x=>x[1])],r:r[1]}))});
/* אות חסרה: אותיות שנשמעות או נראות דומות */
const LIKE={א:'עה',ע:'אה',ה:'אח',ח:'כה',כ:'חק',ק:'כט',ט:'תק',ת:'טד',ס:'שצ',ש:'סצ',צ:'סז',ב:'ופ',ו:'בי',פ:'בכ',ז:'סנ',ד:'רת',ר:'דל',ג:'נד',נ:'גמ',מ:'נס',ל:'רנ',י:'וה'};
const letter=choice(()=>'איזו אות חסרה?',()=>mix(PICS.filter(p=>p[5]===L()+1)).slice(0,6).map(p=>{const g=letters(p[0]),k=pick(g.map((_,i)=>i).filter(i=>i<g.length-1&&!'אהוי'.includes(g[i][0])).concat(0)),r=g[k][0],row=on=>letters(T(p[0])).map((c,i)=>i===k?`<span class="h${on?' on':''}">${on?c:''}</span>`:`<span>${c}</span>`).join('');
 return{h:()=>`<div class="pic">${ART.item(p[1],p[2])}</div><div class="ltr">${row()}</div>`,cls:'r r4',o:[r,...mix([...(LIKE[r]||'גל')]),pick([...'גלמנרד'].filter(x=>x!==r&&!(LIKE[r]||'גל').includes(x)))],r,w:p[0],hit:()=>{$('.ltr').innerHTML=row(1)}}}));
/* אהו"י */
const WHY={o:'הָאוֹת ו׳ עוֹזֶרֶת לָנוּ לִקְרוֹא אוֹ.',u:'הָאוֹת ו׳ עוֹזֶרֶת לָנוּ לִקְרוֹא אוּ.',i:'הָאוֹת י׳ עוֹזֶרֶת לָנוּ לִקְרוֹא אִי.',a:'בְּסוֹף הַמִּילָּה ה׳ שְׁקֵטָה, וְשׁוֹמְעִים אָה.',e:'בְּסוֹף הַמִּילָּה ה׳ שְׁקֵטָה, וְשׁוֹמְעִים אֶה.',x:'הָאוֹת א׳ שְׁקֵטָה כָּאן. כְּדַאי לִזְכּוֹר אוֹתָהּ!'};
const ehvi=choice(()=>'איזו אות אהו״י חסרה?',()=>mix(GD.ehvi[L()]).slice(0,8).map(([t,w,k,s])=>{const g=letters(w),o=['א','ה','ו','י'],row=on=>letters(T(w)).map((c,i)=>i===k?`<span class="h${on?' on':''}">${on?c:''}</span>`:`<span>${c}</span>`).join('');
 return{h:()=>`<div class="sen">${sen(t)}</div><div class="ltr">${row()}</div>`,cls:'r r4',o,m:o,r:g[k][0],w,why:WHY[s],hit:()=>{$('.ltr').innerHTML=row(1);fillGap(t,w)()}}}));

/* סידור משפט */
function order(){const G=S();if(!G.R){G.R=mix(GD.order[L()]).slice(0,5);G.n=5}const W=G.R[G.i].split(' ');if(!G.o){G.o=mix(W.map((_,i)=>i).slice(1));G.p=[0];G.t=0}
 app.innerHTML=`<div class="in">${head('מסדרים את המילים למשפט',G.i/G.n)}<div class="line">${G.p.map(i=>`<span>${T(W[i])}</span>`).join('')}</div><div class="til">${G.o.map(i=>`<button data-i="${i}" ${G.p.includes(i)?'disabled':''}>${T(W[i])}</button>`).join('')}</div></div>`;bind();
 on('.til button',b=>{const k=G.p.length,i=+b.dataset.i;if(k>=W.length)return;if(W[i]===W[k]){G.p.push(i);b.disabled=true;$('.line').insertAdjacentHTML('beforeend',`<span>${T(W[i])}</span>`);tone(440+k*70,0,.15);if(k+1===W.length){if(!G.t)G.ok++;good($('.line'));later(()=>{G.o=null;++G.i<G.n?page(order):over(G.ok,G.n,`${G.ok} משפטים בלי אף טעות`)},1700)}}else{G.t=1;redo(b);bad()}})}
/* סדר הפעולות */
function steps(){const G=S();if(!G.R){G.R=mix(GD.steps[L()]).slice(0,[4,3,3][L()]);G.n=G.R.length}const W=G.R[G.i].split('|');if(!G.o){do G.o=mix(W.map((_,i)=>i));while(G.o.every((x,i)=>x===i));G.p=0;G.t=0}
 app.innerHTML=`<div class="in">${head('מה קרה קודם? נוגעים לפי הסדר',G.i/G.n)}<div class="st">${G.o.map(i=>`<button data-i="${i}" class="${i<G.p?'ok':''}"><i>${i<G.p?i+1:''}</i><span>${T(W[i])}</span></button>`).join('')}</div></div>`;bind();
 on('.st button',b=>{const i=+b.dataset.i;if(i<G.p)return;if(i===G.p){b.classList.add('ok');b.querySelector('i').textContent=++G.p;tone(440+i*90,0,.15);if(G.p===W.length){if(!G.t)G.ok++;good($('.st'));later(()=>{G.o=null;++G.i<G.n?page(steps):over(G.ok,G.n,`${G.ok} מתוך ${G.n} סיפורים בלי אף טעות`)},2000)}}else{G.t=1;redo(b);bad()}})}
/* מיון לשני סלים */
function sort(){const G=S();if(!G.R){const c=mix(cats()).slice(0,2);G.c=c;G.R=mix(c.flatMap((x,k)=>mix(x[1]).slice(0,5).map(w=>[w,k])));G.n=10;G.in=[[],[]];G.t=0}const q=G.R[G.i];
 app.innerHTML=`<div class="in">${head('לאיזה סל המילה שייכת?',G.i/G.n)}<div class="sen">${q?T(q[0]):'הכול במקום!'}</div><div class="bsk">${G.c.map((c,k)=>`<button data-k="${k}">${T(c[0])}<div>${G.in[k].map(w=>`<span>${T(w)}</span>`).join('')}</div></button>`).join('')}</div></div>`;bind();if(!q)return;let lock=false;
 on('.bsk button',b=>{if(lock)return;if(+b.dataset.k===q[1]){lock=true;if(!G.t)G.ok++;G.t=0;G.in[q[1]].push(q[0]);G.i++;FX.ok();confetti(b,10);later(()=>{page(sort);if(G.i===G.n){good($('.bsk'));later(()=>over(G.ok,G.n,`${G.ok} מתוך ${G.n} בניסיון הראשון`),1500)}},350)}else{if(!G.t)mark(q[0],true,'game');G.t=1;redo(b);bad()}})}

/* מסלול מילים: חוצים את הנחל על אבנים מקטגוריה אחת */
const catQ=()=>{const [c,...x]=mix(cats());return[c,mix(x.flatMap(y=>y[1]))]};
const mkPath=init=>function path(){const G=S();if(!G.R){const [c,no]=init();G.c=c;G.n=Math.min(6,c[1].length);G.R=mix(c[1]).slice(0,6).map((w,i)=>mix([w,no[i*2],no[i*2+1]]));G.hit=[];G.t=0}
 const ok=w=>G.c[1].includes(w);
 app.innerHTML=`<div class="in">${bar()}<h2 class="ask">עוברים את הנחל רק על: <span style="color:#a8402f">${T(G.c[0])}</span></h2><div class="riv"><div class="bank">${G.i===G.n?ART.worm('wow'):''}הגדה השנייה</div>${G.R.map((r,i)=>[r,i]).reverse().map(([r,i])=>`<div class="rw ${i===G.i?'cur':'off'}">${r.map((w,k)=>`<button data-r="${i}" data-k="${k}" ${i===G.i?'':'tabindex="-1"'} class="${G.hit[i]===k?'yes':''}">${T(w)}${G.hit[i]===k&&i===G.i-1&&G.i<G.n?ART.worm():''}</button>`).join('')}</div>`).join('')}<div class="bank">${G.i===0?ART.worm():''}מתחילים כאן</div></div></div>`;bind();
 on('.riv .cur button',b=>{const w=G.R[G.i][b.dataset.k];if(b.disabled)return;if(ok(w)){G.hit[G.i]=+b.dataset.k;if(!G.t)G.ok++;G.t=0;G.i++;tone(440+G.i*80,0,.18);confetti(b,8);const y=scrollY;page(path);scrollTo({top:y,behavior:'instant'});if(G.i===G.n){good($('.riv'));later(()=>over(G.ok,G.n,`חצינו את הנחל! ${G.ok} מתוך ${G.n} צעדים בניסיון הראשון`),1900)}}else{G.t=1;b.classList.add('no');b.disabled=true;bad()}})}

/* פיצוץ בלוני מילים */
const COL=['#ee7f6d','#f8c04e','#74c08a','#6db7dc','#b79bdc','#f3a0bd'];
const mkPop=init=>function pop(){const G=S();if(!G.B){const [c,no]=init(),y=mix(c[1]).slice(0,7),d=[30,25,21][L()];G.c=c;G.n=y.length;G.t=0;G.B=mix([...y,...no.slice(0,5)]).map((w,i)=>({w,l:i%4,d:d+i%4*2,o:((i/4|0)+.15+i%4*.22)/3,c:COL[i%6]}));G.t0=Date.now()}
 const left=()=>G.B.filter(b=>!b.x&&G.c[1].includes(b.w)).length,ask=()=>`${T("מְפוֹצְצִים רַק")}: <span style="color:#a8402f">${T(G.c[0])}</span>`;
 app.innerHTML=`<div class="in">${head(ask(),1-left()/G.n)}<div class="sky">${G.B.map((b,i)=>b.x?'':`<button class="bl${b.no?' no':''}" data-i="${i}" style="right:${b.l*25+1}%;--d:${b.d}s;--w:-${(b.o*b.d+(Date.now()-G.t0)/1000).toFixed(2)}s;--y:${(i/4|0)*33}%"><svg viewBox="0 0 80 100" aria-hidden="true"><path d="M40 76q7 12 0 24" stroke="#7b98a2" stroke-width="2" fill="none"/><path d="M34 82l6-9 6 9z" fill="${b.c}"/><ellipse cx="40" cy="38" rx="37" ry="38" fill="${b.c}"/><ellipse cx="25" cy="20" rx="7" ry="10" fill="#fff" opacity=".6"/></svg><b>${T(b.w)}</b></button>`).join('')}</div></div>`;bind();
 on('.bl',e=>{const b=G.B[e.dataset.i];if(b.x||b.no)return;if(G.c[1].includes(b.w)){b.x=1;G.ok++;FX.pop();confetti(e,14);e.classList.add('pp');setTimeout(()=>e.remove(),200);const n=left();$('.track i').style.width=$('.track .wr').style.insetInlineStart=(1-n/G.n)*100+'%';if(!n){FX.win();say('כל הבלונים!','wow');later(()=>over(Math.max(0,G.n-G.t),G.n,G.t?`פוצצנו ${G.n} בלונים`:`פוצצנו ${G.n} בלונים בלי אף טעות`),1300)}}else{b.no=1;G.t++;e.classList.add('no');bad()}})}

/* דיג מילים: הפכים ונרדפות */
const mkFish=ask=>function fish(){const G=S();if(!G.R){const u=new Set();G.n=6;G.R=Array.from({length:6},()=>{let q;do q=ask();while(u.has(q.a));u.add(q.a);return{...q,f:mix([q.r,...q.x.slice(0,3)])}})}const q=G.R[G.i];if(!q.s)q.s=q.f.map((w,i)=>({w,c:COL[(i*2+G.i)%6],d:[19,16,14][L()]+rnd(4),o:i*.23+rnd(10)/100,x:rnd(50)}));
 app.innerHTML=`<div class="in">${head(q.h?q.h:q.z.id==='opp'?`דגים את ההפך של: <span style="color:#a8402f">${T(q.a)}</span>`:`דגים מילה עם אותה משמעות כמו: <span style="color:#a8402f">${T(q.a)}</span>`,G.i/6)}<div class="sea">${q.s.map((f,i)=>`<button class="fs${f.no?' no':''}" data-i="${i}" style="top:${i*24+3}%;--d:${f.d}s;--w:-${(f.o*f.d).toFixed(1)}s;--x:${f.x}%"><svg viewBox="0 0 200 100" aria-hidden="true"><path d="M150 50l46-32q-10 32 0 64z" fill="${f.c}" stroke="#22343c" stroke-width="3"/><path d="M70 18q24-20 50-2zM76 84q20 16 40 0z" fill="${f.c}" stroke="#22343c" stroke-width="3"/><ellipse cx="88" cy="50" rx="78" ry="39" fill="${f.c}" stroke="#22343c" stroke-width="3"/><ellipse cx="96" cy="50" rx="52" ry="24" fill="#fff" opacity=".85"/><circle cx="28" cy="38" r="9" fill="#fff"/><circle cx="26" cy="38" r="5" fill="#22343c"/><path d="M14 62q8 6 16 2" stroke="#22343c" stroke-width="3" fill="none"/></svg><b>${T(f.w)}</b></button>`).join('')}</div></div>`;bind();let lock=false;
 on('.fs',e=>{const f=q.s[e.dataset.i];if(lock||f.no)return;if(f.w===q.r){lock=true;if(!q.t)G.ok++;e.classList.add('hk');good($('.sea'));say(q.full||`${T(q.a)} ${q.z.id==='opp'?'/':'='} ${T(q.r)}`,'wow');later(()=>++G.i<6?page(fish):over(G.ok,6,`${G.ok} מתוך 6 דגים בניסיון הראשון`),1700)}else{f.no=1;q.t=1;e.classList.add('no');bad()}})}

/* תפזורת */
const build=()=>{const l=L(),z=6+l,len=[[3,4],[4,6],[4,7]][l],W=mix([...new Set(cats().flatMap(c=>c[1]))]).map(w=>[w,strip(w)]).filter(w=>w[1].length>=len[0]&&w[1].length<=Math.min(len[1],z)),D=l===2?[[0,1],[1,0],[1,1]]:[[0,1],[1,0]];
 for(let t=0;t<200;t++){const g=Array(z*z).fill(''),P=[];for(const w of mix(W)){if(P.length===4+l)break;if(P.some(p=>p[1].includes(w[1])||w[1].includes(p[1])))continue;for(let k=0;k<30;k++){const [dy,dx]=pick(D),n=w[1].length,y=rnd(z-dy*(n-1)),x=rnd(z-dx*(n-1)),c=[...w[1]].map((_,i)=>(y+dy*i)*z+x+dx*i);if(c.every((q,i)=>!g[q]||g[q]===w[1][i])){c.forEach((q,i)=>g[q]=w[1][i]);P.push([w[0],w[1],c]);break}}}
  if(P.length===4+l)return{z,P,gr:g.map(c=>c||pick([...'אבגדהוטלמנעפצר']))}}};
function search(){const G=S();if(!G.gr){Object.assign(G,build());G.d=[];G.a=null;G.t=0}const f=new Set(G.d.flatMap(i=>G.P[i][2]));
 app.innerHTML=`<div class="in">${head('נוגעים באות הראשונה ואז באות האחרונה',G.d.length/G.P.length)}<div class="wl">${G.P.map((p,i)=>`<span class="${G.d.includes(i)?'d':''}">${T(p[0])}</span>`).join('')}</div><div class="grd" style="grid-template-columns:repeat(${G.z},1fr)">${G.gr.map((c,i)=>`<button data-i="${i}" class="${f.has(i)?'f':''}${G.a===i?' s':''}">${c}</button>`).join('')}</div></div>`;bind();
 on('.grd button',b=>{const i=+b.dataset.i;if(G.a===null){G.a=i;b.classList.add('s');FX.tap();return}const a=G.a;G.a=null;app.querySelectorAll('.grd .s').forEach(x=>x.classList.remove('s'));if(a===i)return;
  const k=G.P.findIndex((p,j)=>!G.d.includes(j)&&[[a,i],[i,a]].some(([x,y])=>p[2][0]===x&&p[2][p[2].length-1]===y));
  if(k<0){G.t++;FX.no();say('אין כאן מילה מהרשימה','think');return}G.d.push(k);const y=scrollY;page(search);scrollTo({top:y,behavior:'instant'});good($('.grd'));if(G.d.length===G.P.length)later(()=>over(G.P.length,G.P.length,`מצאנו ${G.P.length} מילים!`),1500)})}

/* סולמות ונחשים: עונים, מטילים קובייה ומתקדמים. דפי משחק נגד הילד. */
const UP={4:15,9:20,16:27},DN={14:2,23:12,28:19},END=30;
const xy=n=>{const r=(n-1)/6|0,c=(n-1)%6;return[(r%2?5-c:c)*100+50,(4-r)*100+50]};
const at=(n,o)=>{const[x,y]=xy(Math.max(1,n));return`left:${(x+o)/6}%;top:${(y+34)/5}%`};
const ladder=(a,b)=>{const[x1,y1]=xy(a),[x2,y2]=xy(b),d=Math.hypot(x2-x1,y2-y1),ux=(y2-y1)/d*15,uy=-(x2-x1)/d*15;let s='';for(let k=.1;k<.95;k+=.13)s+=`M${x1+(x2-x1)*k-ux} ${y1+(y2-y1)*k-uy}L${x1+(x2-x1)*k+ux} ${y1+(y2-y1)*k+uy}`;return`<path d="M${x1-ux} ${y1-uy}L${x2-ux} ${y2-uy}M${x1+ux} ${y1+uy}L${x2+ux} ${y2+uy}${s}" stroke="#a86a32" stroke-width="8" stroke-linecap="round" fill="none"/>`};
const snake=(a,b,c)=>{const[x1,y1]=xy(a),[x2,y2]=xy(b),mx=(x1+x2)/2,my=(y1+y2)/2,dx=(y2-y1)*.28,dy=(x1-x2)*.28,p=`M${x1} ${y1}Q${(x1+mx)/2+dx} ${(y1+my)/2+dy} ${mx} ${my}T${x2} ${y2}`;return`<path d="${p}" stroke="#22343c" stroke-width="28" stroke-linecap="round" fill="none" opacity=".25"/><path d="${p}" stroke="${c}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="${p}" stroke="#fff" stroke-width="5" stroke-dasharray="2 20" stroke-linecap="round" fill="none" opacity=".7"/><ellipse cx="${x1}" cy="${y1}" rx="23" ry="19" fill="${c}"/><circle cx="${x1-8}" cy="${y1-6}" r="6" fill="#fff"/><circle cx="${x1+8}" cy="${y1-6}" r="6" fill="#fff"/><circle cx="${x1-8}" cy="${y1-5}" r="3" fill="#22343c"/><circle cx="${x1+8}" cy="${y1-5}" r="3" fill="#22343c"/><path d="M${x1-7} ${y1+7}q7 6 14 0" stroke="#22343c" stroke-width="2.5" fill="none"/>`};
const board=(num=1)=>`<svg viewBox="0 0 600 500" aria-hidden="true">${Array.from({length:30},(_,i)=>{const[x,y]=xy(i+1),n=i+1;return`<rect x="${x-50}" y="${y-50}" width="100" height="100" fill="${n===30?'#f8c04e':(Math.floor(x/100)+Math.floor(y/100))%2?'#fff7e2':'#dff0e6'}"/>${num?`<text x="${x-40}" y="${y-24}" font-size="23" font-weight="700" fill="#5b7a82" font-family="Fredoka,Arial">${n}</text>`:''}`}).join('')}<text x="50" y="0"></text>${Object.entries(UP).map(([a,b])=>ladder(+a,b)).join('')}${Object.entries(DN).map(([a,b],i)=>snake(+a,b,['#74b56a','#ee7f6d','#8c6bb5'][i])).join('')}</svg>`;
const DOT=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],die=n=>`<svg viewBox="0 0 60 60" aria-hidden="true">${DOT[n].map(k=>`<circle cx="${12+k%3*18}" cy="${12+(k/3|0)*18}" r="6.5" fill="#2b5f6d"/>`).join('')}</svg>`;
const KID='<svg viewBox="-80 -160 160 175" aria-hidden="true">',askQ=()=>{const k=pick(['fill','pair','odd','tf']);
 if(k==='fill'){const f=pick(GD.fill[L()]);return{id:f[0],t:sen(f[0]),raw:f[0],o:mix(f.slice(1)),r:f[1]}}if(k==='tf'){const f=pick(GD.tf[L()]);return{id:f[0],raw:f[0],o:['נכון','לא נכון'],r:f[1]?'נכון':'לא נכון'}}
 if(k==='odd'){const q=oddQ();return{id:q.r,raw:'איזו מילה לא שייכת?',o:mix(q.o.slice(1)),r:q.r}}const q=pairQ();return{id:q.a+q.z.id,raw:(q.z.id==='opp'?'מה ההפך של ':'מה דומה במשמעות ל־')+q.a+'?',o:mix([q.r,...q.x.slice(0,2)]),r:q.r}};
/* קריאת מילה בקול: זיהוי הדיבור של הדפדפן. אם הוא לא זמין, המשחק ממשיך עם שאלות. */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let srOff=!SR;
/* אותיות שנשמעות אותו דבר נחשבות זהות, כי אי אפשר להבדיל ביניהן בשמיעה (כלב/קלב, אבל לא חלב) */
const snd=(w,k)=>{let t=strip(w).replace(/[^א-ת]/g,'').replace(/[ךםןףץ]/g,c=>'כמנפצ'['ךםןףץ'.indexOf(c)]).replace(/ט/g,'ת').replace(/ע/g,'א').replace(/וו/g,'ו').replace(/יי/g,'י').replace(/ה$/,'א');return k?t[0].replace('ק','כ')+t.slice(1).replace(/כ/g,'ח'):t.replace(/ק/g,'כ')};
const same=(h,w)=>{const a=strip(h).replace(/[^א-ת ]/g,' ').split(/\s+/).filter(Boolean);return[...a,a.join('')].some(x=>x&&(snd(x)===snd(w)||snd(x,1)===snd(w,1)))};
const wordsL=()=>[...new Set([...cats().flatMap(c=>c[1]),...PICS.filter(x=>x[5]===L()+1).map(x=>x[0])])].filter(w=>letters(w).length>2);
/* done: 'ok' נקרא נכון, 'no' מילה אחרת, 'none' לא נשמע כלום, 'off' אין זיהוי */
const listen=(el,w,done)=>{let r,end=false,hit=false,heard=false;const fin=x=>{if(end)return;end=true;clearTimeout(to);clearInterval(iv);try{r.abort()}catch(e){}if(el.isConnected)done(x)};
 const to=setTimeout(()=>{try{r.stop()}catch(e){}setTimeout(()=>fin(heard?'no':'none'),1200)},7000),iv=setInterval(()=>{if(!el.isConnected)fin('gone')},300);
 try{r=new SR();r.lang='he-IL';r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
  r.onresult=e=>{let last=false;for(const s of e.results){last=s.isFinal;for(const a of s)if(a.transcript.trim()){heard=true;if(same(a.transcript,w))hit=true}}if(hit)fin('ok');else if(last&&heard)fin('no')};
  r.onerror=e=>fin(e.error==='no-speech'||e.error==='aborted'?'none':'off');r.onend=()=>fin(hit?'ok':heard?'no':'none');r.start()}catch(e){fin('off')}};
const MICW='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4" fill="#fff"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const mkSnakes=(askQ,canTalk)=>function snakes(){const G=S();if(!G.me){G.me=1;G.pc=1;G.ph='q';G.q=null;G.n=0;G.seen=[];G.die=5}
 const talk=canTalk&&!srOff&&!G.ask;if(G.ph==='q'&&talk&&!G.w){if(!G.W?.length)G.W=mix(wordsL());G.w=G.W.pop();G.miss=0;G.mute=0}
 if(G.ph==='q'&&!talk&&!G.q){let k=0;do G.q=askQ();while(G.seen.includes(G.q.id)&&k++<40);G.seen.push(G.q.id)}
 const pane=G.ph==='q'&&talk?`<div class="rdw"><div class="wd f">${G.miss?G.w:T(G.w)}</div><button id="mic" aria-label="להקליט את המילה">${MICW}<b>להקליט</b></button></div><p class="why" id="hint" aria-live="polite">${G.mute?'לא שמעתי. נוגעים, מחכים רגע וקוראים בקול':G.miss?'עוד ניסיון. המילה מנוקדת עכשיו':'נוגעים במיקרופון וקוראים את המילה בקול'}</p>${G.mute>1?'<div class="row" style="justify-content:center"><button class="alt" id="toq">להמשיך עם שאלות</button></div>':''}`:G.ph==='q'?`<h2 class="ask" style="font-size:22px;line-height:1.5">${sen(G.q.raw)}</h2><div class="opts r">${G.q.o.map((o,i)=>`<button class="opt" data-i="${i}">${T(o)}</button>`).join('')}</div>`:`<div class="turn"><button class="die" id="die" aria-label="קובייה" ${G.ph==='roll'?'':'disabled'}>${die(G.die)}</button><h2 id="msg" aria-live="polite">${G.ph==='roll'?'נוגעים בקובייה!':G.ph==='pc'?'התור של דפי':''}</h2></div>`;
 app.innerHTML=`<div class="in">${bar()}<div class="brd">${board()}<div class="pw" id="me" style="${at(G.me,-16)}">${KID}${ART.raw('rocket','')}</svg></div><div class="pw b" id="pc" style="${at(G.pc,20)}">${ART.worm()}</div></div>${pane}</div>`;bind();
 const msg=t=>{const e=$('#msg');if(e)e.textContent=t};
 const go=(who,n,then)=>{const el=()=>$('#'+who),off=who==='me'?-16:20;let k=n;const put=()=>{const e=el();if(e)e.style.cssText=at(G[who],off)};const step=()=>{if(k-->0&&G[who]<END){G[who]++;put();tone(500+G[who]*12,0,.07);later(step,330);return}const a=UP[G[who]],b=DN[G[who]];if(a||b){later(()=>{G[who]=a||b;put();if(a){FX.ok();say('סולם! עולים!','wow')}else{FX.no();say('אופס, נחש!','think')}later(then,900)},350)}else later(then,450)};step()};
 const end=()=>{if(G.me>=END){FX.win();confetti($('.brd'),60);G.ph='x';later(()=>over(G.ok,G.n,`הגענו ראשונים! ${G.ok} מתוך ${G.n} בניסיון הראשון`),1300);return 1}if(G.pc>=END){G.ph='x';say('דפי במקום הראשון!','happy');later(()=>over(G.ok,G.n,`משחק צמוד! ${G.ok} מתוך ${G.n} בניסיון הראשון`),1500);return 1}};
 const pcTurn=()=>{G.ph='pc';page(snakes);const n=1+rnd(3);later(()=>{G.die=n;$('#die').innerHTML=die(n);$('#die').classList.add('roll');FX.tap();later(()=>go('pc',n,()=>{if(end())return;G.ph='q';G.q=null;G.w=null;page(snakes)}),550)},650)};
 if(G.ph==='go'||G.ph==='pc')return;
 const again=()=>{const y=scrollY;page(snakes);scrollTo({top:y,behavior:'instant'})};
 on('#toq',()=>{G.ask=1;G.q=null;again()});
 on('#mic',b=>{if(b.classList.contains('on'))return;b.classList.add('on');b.querySelector('b').textContent='מקשיבים...';$('#hint').textContent='עכשיו קוראים!';listen(b,G.w,x=>{
  if(x==='off'){srOff=true;G.q=null;say('הזיהוי לא עובד כאן. ממשיכים עם שאלות','think');return again()}
  if(x==='none'){G.mute++;return again()}G.mute=0;
  if(x==='ok'){G.n=Math.min(20,G.n+1);if(!G.miss)G.ok=Math.min(G.n,G.ok+1);$('.wd').classList.add('ok');good($('.wd'));return later(()=>{G.ph='roll';page(snakes)},1100)}
  if(++G.miss<3){bad();return again()}
  G.n=Math.min(20,G.n+1);mark(G.w,true,'game');FX.no();say('נתרגל אותה אחר כך. צעד אחד','think');b.disabled=true;later(()=>go('me',1,()=>{if(!end())pcTurn()}),1500)})});
 on('.opt',b=>{const r=G.q.o[b.dataset.i]===G.q.r;app.querySelectorAll('.opt').forEach(x=>x.disabled=true);G.n=Math.min(20,G.n+1);if(r){G.ok=Math.min(G.n,G.ok+1);b.classList.add('ok');FX.ok();later(()=>{G.ph='roll';page(snakes)},650)}else{b.classList.add('no');[...app.querySelectorAll('.opt')].find(x=>G.q.o[x.dataset.i]===G.q.r).classList.add('ok');FX.no();say('זאת התשובה. הפעם צעד אחד','think');later(()=>go('me',1,()=>{if(!end())pcTurn()}),1700)}});
 on('#die',b=>{if(G.ph!=='roll')return;G.ph='go';b.disabled=true;const n=1+rnd(6);b.classList.add('roll');let k=6;const spin=()=>{if(k-->0){b.innerHTML=die(1+rnd(6));FX.tap();later(spin,70)}else{G.die=n;b.innerHTML=die(n);msg(n===1?'צעד אחד':n+' צעדים');later(()=>go('me',n,()=>{if(!end())pcTurn()}),400)}};spin()})}

/* תמונות השער */
const wrap=(c,s)=>`<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="${c}"/><g font-family="Fredoka,Arial" font-weight="700" text-anchor="middle" fill="#1f4450">${s}</g></svg>`;
const tl=(x,y,t,w=50,f='#fff',r=0,z=27)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w/2}" y="-24" width="${w}" height="48" rx="12" fill="${f}"/><text y="${z/3}" font-size="${z}">${t}</text></g>`;
const ball=(x,y,t,c)=>`<path d="M${x} ${y+34}q6 14 0 30" stroke="#7b98a2" stroke-width="2.5" fill="none"/><ellipse cx="${x}" cy="${y}" rx="33" ry="36" fill="${c}"/><text x="${x}" y="${y+7}" font-size="19">${t}</text>`;
const cover={
snakes:()=>board(0).replace('viewBox="0 0 600 500"','viewBox="0 130 600 300" preserveAspectRatio="xMidYMid slice"'),
path:c=>wrap('#7fcadb','<path d="M0 0h300v16q-150 14-300 0zM0 150h300v-14q-150-14-300 0z" fill="#8ecb84"/>'+[['כלב',190,112],['חתול',118,78],['פיל',182,44]].map(([t,x,y])=>`<ellipse cx="${x}" cy="${y}" rx="40" ry="17" fill="#fff3cf"/><text x="${x}" y="${y+7}" font-size="20">${t}</text>`).join('')),
pop:()=>wrap('#c5e6f3',ball(82,62,'יום','#f8c04e')+ball(152,48,'גם','#ee7f6d')+ball(220,66,'לב','#74c08a')),
fish:()=>wrap('#5fb6cd',`<path d="M206 76l34-24q-8 24 0 48z" fill="#f8c04e"/><ellipse cx="150" cy="76" rx="64" ry="34" fill="#f8c04e"/><circle cx="104" cy="66" r="8" fill="#fff"/><circle cx="102" cy="66" r="4"/><text x="158" y="84" font-size="25">גדול</text><path d="M84 0v52" stroke="#fff" stroke-width="3"/><path d="M84 52q0 12 8 12" stroke="#fff" stroke-width="4" fill="none"/>`),
search:()=>wrap('#cfe6cb',['אספר','בלגה','מיםד'].map((r,y)=>[...r].map((l,x)=>tl(222-x*48,30+y*46,l,42,y===0&&x>0?'#f8c04e':'#fff',0,24).replace('height="48"','height="42"').replace('y="-24"','y="-21"')).join('')).join('')),
ehvi:()=>wrap('#ddd0ee',['א','ה','ו','י'].map((l,i)=>tl(228-i*52,75+(i%2?8:-8),l,46,COL[i],i%2?6:-6,32)).join('')),
letter:()=>wrap('#c5e6f3',tl(215,75,'כ',56,'#fff',0,32)+'<rect x="122" y="48" width="56" height="54" rx="13" fill="none" stroke="#ee7f6d" stroke-width="5" stroke-dasharray="9 7"/>'+tl(85,75,'ב',56,'#fff',0,32)),
odd:()=>wrap('#f9cdbf',tl(198,45,'תפוח',86)+tl(102,45,'לחם',86)+tl(198,105,'נעל',86,'#f8c04e',-5)+tl(102,105,'גבינה',86)),
sort:()=>wrap('#fbe2a2',`<g fill="#b98a4a"><path d="M84 74h62l-9 52h-44zM156 74h62l-9 52h-44z"/></g>`+tl(115,50,'כלב',60,'#fff',-5,22)+tl(187,50,'אדום',60,'#fff',5,22)),
riddle:()=>wrap('#cfe6cb',`<g transform="translate(150 134) scale(1.15)">${ART.raw('box','')}</g><text x="92" y="62" font-size="58" fill="#a8402f">?</text><text x="214" y="58" font-size="46" fill="#2b5f6d">?</text>`),
scene:()=>ART.scene('field dog.160 ball.255.1.5'),picsent:()=>ART.scene('room table.200.1.3 cat.200.8.-61.o'),
fill:()=>wrap('#c5e6f3',tl(214,58,'הכלב',74)+'<rect x="78" y="35" width="92" height="46" rx="12" fill="none" stroke="#ee7f6d" stroke-width="5" stroke-dasharray="9 7"/>'+tl(150,112,'נובח',80,'#f8c04e',-4)),
order:()=>wrap('#ddd0ee',tl(206,54,'אני',62)+tl(128,54,'אוהב',78)+tl(150,108,'גלידה',90,'#f8c04e',5)),
tf:()=>wrap('#fbe2a2','<circle cx="198" cy="75" r="40" fill="#74c08a"/><path d="M180 76l13 14 24-29" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="102" cy="75" r="40" fill="#ee7f6d"/><path d="M88 61l28 28m0-28l-28 28" stroke="#fff" stroke-width="11" stroke-linecap="round"/>'),
steps:()=>wrap('#f9cdbf',[1,2,3].map(n=>`<rect x="${242-n*58}" y="${118-n*26}" width="58" height="${n*26+40}" fill="${COL[n]}"/><text x="${271-n*58}" y="${150-n*26}" font-size="28">${n}</text>`).join(''))};
const snakes=mkSnakes(askQ,true),path=mkPath(catQ),pop=mkPop(catQ),fish=mkFish(pairQ);
const M=window.MATH({...A,S,L,rnd,redo,choice,COL,wrap,tl,ball,board,mkPath,mkPop,mkFish,mkSnakes});Object.assign(cover,M.cover);
return{kit:{choice,mkPop,sen,fillGap,listen,can:()=>!srOff,off:()=>srOff=true,mic:MICW.replaceAll('#fff','#d9493a')},cover,run:{...M.run,snakes,path,pop,fish,search,ehvi,letter,odd,sort,riddle,scene,picsent,fill,order,tf,steps},
how:M.how,mcats:M.cats,list:[['snakes','סולמות ונחשים','קוראים מילה בקול, מטילים קובייה ומתקדמים'],['path','מסלול מילים','חוצים את הנחל על המילים הנכונות'],['pop','פיצוץ בלוני מילים','מפוצצים רק את המילים המתאימות'],['fish','דיג מילים','דגים הפכים ומילים דומות'],['search','תפזורת','מוצאים מילים מסתתרות']].map(x=>[...x,'','b']).concat(
[['ehvi','אותיות אהו״י','איזו אות עוזרת למילה?'],['letter','האות החסרה','משלימים אות במילה'],['odd','יוצא דופן','איזו מילה לא שייכת?'],['sort','ממיינים לסלים','כל מילה לסל שלה'],['riddle','מי אני?','קוראים חידה ומוצאים תמונה']].map(x=>[...x,'','w']),
[['scene','משפט לתמונה','רואים תמונה ובוחרים משפט'],['picsent','תמונה למשפט','קוראים משפט ובוחרים תמונה'],['fill','משלימים משפט','איזו מילה חסרה?'],['order','מסדרים משפט','מילים מבולבלות שצריך לסדר'],['tf','נכון או לא נכון?','קוראים ומחליטים'],['steps','מה קרה קודם?','מסדרים סיפור קצר']].map(x=>[...x,'','s']),M.list).map(x=>[x[0],x[1],x[2],'',x[0],x[4]])};
};
