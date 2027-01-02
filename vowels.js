/* "קריאה בתנועות" ו"אתגר הקריאה שלי". התוכן ב-vowels-data.js.
   כל פעילות היא G={g,v:שלב,...}. הרישום: log('game', g, {ending:'s'+שלב}). באזור הזה הניקוד תמיד מוצג. */
window.VOWELS=A=>{
const {app,page,on,bind,bar,head,mix,pick,good,bad,later,over,FX,say,confetti,mark,tone,$,K,G,setG,setBack,setS,hb,ban,unban,root,words,recB,recStop,stageKey,ls,kit}=A;
const N=['קָמָץ – פַּתָּח','שְׁוָא','חִירִיק','חוֹלָם','צֵירֶה – סֶגּוֹל','שׁוּרוּק – קֻבּוּץ','קְרִיאָה מְשֻׁלֶּבֶת'],GL=['אָ אַ','אְ','אִ','אֹ','אֵ אֶ','אוּ אֻ','אָ אִ אֶ'],PIC=['🐟','🦋','🐘','🐻','🦁','🐴','🪁'],C=['#fbd0c4','#fbe2a2','#cfe6cb','#c5e6f3','#ddd0ee','#f8cfdf','#d5ecd9'];
const TG=[['ָ','אָ','קָמָץ',1],['ַ','אַ','פַּתָּח',1],['ְ','אְ','שְׁוָא',2],['ִ','אִ','חִירִיק',3],['ֹ','אֹ','חוֹלָם',4],['ֵ','אֵ','צֵירֶה',5],['ֶ','אֶ','סֶגּוֹל',5],['וּ','אוּ','שׁוּרוּק',6],['ֻ','אֻ','קֻבּוּץ',6]];
const esc=t=>t.replace(/"/g,'&quot;'),let_=w=>w.match(/[א-ת][\u05b0-\u05c7]*/g),has=(w,m)=>m==='וּ'?let_(w).some(c=>c[0]==='ו'&&c.includes('\u05bc')&&!/[\u05b0-\u05bb]/.test(c)):w.includes(m);
const W=VD.map(d=>d.words.map(g=>g.split(' ').map(x=>{const [w,e]=x.split(':');return{w,e}}))),all=s=>W[s-1].flat(),upto=s=>W.slice(0,s).flatMap(x=>x.flat()),uniq=a=>a.filter((x,i)=>a.findIndex(y=>y.w===x.w)===i);
/* ציורים שקל להתבלבל ביניהם לא מופיעים באותה שאלה */
const SIM=['🤵👨👴👰','🐦🐓🐔🦉','📖📓📚','💐🌸','🚢⛵','👩👪👧👸👼👰','🎂🍪🍩','🐶🐕🐩','🐴🐐','🥖🍞','🌳🌲','👦👨','🚗🚌🛒','🎒🛒🧺','✨🌙☀️','🐁🐇','💡🕯️','🏪💒🏠🏙️','🎭🎩','🏆🎁'].map(x=>[...x]),clash=(a,b)=>a===b||SIM.some(g=>g.some(c=>a.startsWith(c))&&g.some(c=>b.startsWith(c)));
const apart=(x,pool,n)=>{const r=[];for(const y of mix(pool)){if(r.length===n)break;if(y.e&&![x,...r].some(z=>clash(z.e,y.e)||z.w===y.w))r.push(y)}return r};
const tg=s=>pick(TG.filter(t=>s===7||t[3]===s)),split=(s,t)=>{const a=uniq(s===7?upto(7):all(s)),b=uniq(upto(s));return[a.filter(x=>has(x.w,t[0])).map(x=>x.w),b.filter(x=>!has(x.w,t[0])).map(x=>x.w)]};
/* צביעת התנועה הנלמדת */
const tint=(w,s)=>s===7?w:let_(w).map(c=>{const k=TG.filter(t=>t[3]===s).findIndex(t=>t[0]==='וּ'?has(c,'וּ'):c.includes(t[0]));return k<0?c:`<span class="vc${k}">${c}</span>`}).join('');
const em=e=>`<span class="emo">${e}</span>`,cov=(s,big)=>`<div class="vcv" style="background:${C[s]}"><b>${GL[s]}</b>${em(PIC[s])}</div>`,ico=(e,c)=>`<div class="vcv" style="background:${c}">${[...e.split(' ')].map(em).join('')}</div>`;
const scene=p=>{const [bg,e]=p.split('|');return`<div class="scene vsc">${ART.scene(bg)}<div>${(e.match(/\p{Extended_Pictographic}\ufe0f?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*/gu)||[]).map(em).join('')}</div></div>`};

const GM=[['vpic','מִלָּה לִתְמוּנָה','קוֹרְאִים וּבוֹחֲרִים תְּמוּנָה','📖 🖼️'],['vpick','אֵיזוֹ מִלָּה מַתְאִימָה?','בּוֹחֲרִים מִלָּה אַחַת מִתּוֹךְ שָׁלוֹשׁ','🖼️ ☝️'],['vgap','הַמִּלָּה הַחֲסֵרָה','מַשְׁלִימִים אֶת הַמִּשְׁפָּט','✏️ ❓'],['vhunt','מְחַפְּשִׂים תְּנוּעָה','בְּאֵיזוֹ מִלָּה הִיא מִסְתַּתֶּרֶת?','🔍 👀'],['vtf','נָכוֹן אוֹ לֹא נָכוֹן?','קוֹרְאִים וּמַחְלִיטִים','👍 👎'],['vpop','תּוֹפְסִים מִלִּים','מְפוֹצְצִים בָּלוֹנִים עִם הַתְּנוּעָה','🎈 🎈'],['vodd','יוֹצֵא דֹּפֶן','אֵיזוֹ מִלָּה לֹא שַׁיֶּכֶת?','🍎 👟'],['vspell','בּוֹנִים מִלָּה','מְסַדְּרִים אוֹתִיּוֹת','🧩 🔤']];
const CH=[['vc1','חָמֵשׁ מִלִּים בְּרֶצֶף','קוֹרְאִים וְאוֹסְפִים כּוֹכָבִים','⭐ 📖'],['vc2','שָׁלוֹשׁ מִלִּים מִסְתַּתְּרוֹת','מוֹצְאִים מִלִּים עִם הַתְּנוּעָה','🔍 3️⃣'],['vc3','מִשְׁפָּט וּשְׁאֵלָה','קוֹרְאִים וְעוֹנִים','💬 ❓'],['vc4','מָה לֹא מַתְאִים?','מוֹצְאִים אֶת הַמִּלָּה הַחֲרִיגָה','🤔 ❌'],['vc5','קֶטַע וּשְׁאֵלוֹת','קוֹרְאִים קֶטַע קָצָר','📜 ❓'],['vc6','נֶגֶד הַשָּׁעוֹן','כַּמָּה מִלִּים בְּ־40 שְׁנִיּוֹת?','⏰ 🏃'],['vc7','מִלָּה וּתְמוּנָה','קוֹרְאִים וּבוֹחֲרִים תְּמוּנָה','🖼️ ⭐']];
const LV=['קַל','בֵּינוֹנִי','מִתְקַדֵּם'],IDS=['vw1','vw2','vw3','vsent','vst1','vst2','vrd1','vrd2',...GM.map(g=>g[0])];
const did=(g,s,L=K().stages)=>(L||[]).some(x=>x.item===g&&x.ending==='s'+s),cnt=(s,L)=>IDS.filter(g=>did(g,s,L)).length,tier=s=>{const n=CH.filter(c=>did(c[0],s)).length;return n<2?1:n<5?2:3};
let cur=1;const getCur=()=>ls.get(stageKey(),0),setCur=s=>{cur=s;ls.set(stageKey(),s)};

/* תפריטים */
const menu=(me,title,sub,body,up,top)=>{setBack(me);setG(null);hb([top?'לדף הבית':'חזרה',()=>page(up,true)]);app.innerHTML=ban()+`<div class="in"><h1 style="margin-top:14px">${title}</h1>${sub?`<p>${sub}</p>`:''}${body}</div>`;unban()};
const meter=(a,b)=>`<div class="meter" role="img" aria-label="${a} מתוך ${b}"><i style="width:${a/b*100}%"></i></div>`;
function hub(){A.force(true);menu(hub,'קְרִיאָה בַּתְּנוּעוֹת','בּוֹחֲרִים שָׁלָב. אֶפְשָׁר לְהַתְחִיל מִכָּל מָקוֹם.',`<div class="cubes">${N.map((n,i)=>{const c=cnt(i+1);return`<button class="cube" data-v="${i+1}">${cov(i)}<div><h3>${n}</h3>${meter(c,IDS.length)}<span class="s">${c} מִתּוֹךְ ${IDS.length}</span></div></button>`}).join('')}</div>`,root,true);on('[data-v]',b=>{setCur(+b.dataset.v);FX.tap();page(stage,true)})}
const cube=(id,t,sub,pic,c,s)=>`<button class="cube" data-a="${id}">${ico(pic,c)}<div><h3>${t}</h3><span>${s&&did(id,s)?'⭐ ':''}${sub}</span></div></button>`;
function stage(){const s=cur,c=cnt(s),d=a=>{const n=a.filter(g=>did(g,s)).length;return n?`${n} מִתּוֹךְ ${a.length}`:null};
 menu(stage,N[s-1],'',`${meter(c,IDS.length)}<div class="cubes">${[['mw','קוֹרְאִים מִלִּים',['vw1','vw2','vw3'],'שָׁלוֹשׁ קְבוּצוֹת','🔤',0],['vsent','קוֹרְאִים מִשְׁפָּטִים',['vsent'],'מִשְׁפָּטִים קְצָרִים','💬',3],['ms','קוֹרְאִים סִפּוּר',['vst1','vst2'],'שְׁנֵי סִפּוּרִים','📖',1],['mr','הֲבָנַת הַנִּקְרָא',['vrd1','vrd2'],'קְטָעִים וּשְׁאֵלוֹת','💡',2],['mg','מִשְׂחֲקֵי קְרִיאָה',GM.map(g=>g[0]),'שְׁמוֹנָה מִשְׂחָקִים','🎲 🎈',4]].map(x=>cube(x[0],x[1],d(x[2])||x[3],x[4],C[x[5]])).join('')}</div>`,hub);
 on('[data-a]',b=>{FX.tap();const a=b.dataset.a;a[0]==='m'?page(SUB[a],true):go(a,s)})}
const sub=(t,list)=>function me(){const s=cur;menu(me,t,N[s-1],`<div class="cubes">${list(s).map(x=>cube(...x,s)).join('')}</div>`,stage);on('[data-a]',b=>{FX.tap();go(b.dataset.a,s)})};
const first=t=>t[1][0].split('|')[1],SUB={mw:sub('קוֹרְאִים מִלִּים',s=>LV.map((l,i)=>['vw'+(i+1),l,'עֶשֶׂר מִלִּים',['🌱','🌿','🌳'][i],C[i]])),
ms:sub('קוֹרְאִים סִפּוּר',s=>VD[s-1].story.map((t,i)=>['vst'+(i+1),t[0],'סִפּוּר וּשְׁאֵלוֹת',emo(first(t)),C[i+3]])),mr:sub('הֲבָנַת הַנִּקְרָא',s=>VD[s-1].read.map((t,i)=>['vrd'+(i+1),t[0],'קֶטַע וְאַרְבַּע שְׁאֵלוֹת',emo(first(t)),C[i+1]])),mg:sub('מִשְׂחֲקֵי קְרִיאָה',s=>GM.map((g,i)=>[g[0],g[1],g[2],g[3],C[i%7]]))};
function emo(e){return(e.match(/\p{Extended_Pictographic}\ufe0f?/gu)||[]).slice(0,3).join(' ')}

/* אתגר: לפי השלב הנוכחי, ונעשה קשה יותר ככל שמסיימים אתגרים */
function chal(){A.force(true);cur=getCur()||cur;const s=cur,n=CH.filter(c=>did(c[0],s)).length;
 menu(chal,'אֶתְגַּר הַקְּרִיאָה שֶׁלִּי','בְּאֵיזֶה שָׁלָב אֲנִי עַכְשָׁו?',`<div class="vst">${N.map((x,i)=>`<button data-v="${i+1}" aria-pressed="${i+1===s}" aria-label="${x}">${GL[i]}</button>`).join('')}</div><h2 style="text-align:center">${N[s-1]}</h2><div style="text-align:center;margin:16px 0"><button class="go vgo" id="rnd">⭐ אֶתְגָּר מַפְתִּיעַ!</button></div>${meter(n,7)}<p class="s">${n} מִתּוֹךְ 7 אֶתְגָּרִים. דַּרְגַּת קֹשִׁי: ${LV[tier(s)-1]}</p><div class="cubes">${CH.map((c,i)=>cube(...c,C[i],s)).join('')}</div>`,root,true);
 on('[data-v]',b=>{setCur(+b.dataset.v);FX.tap();const y=scrollY;chal();scrollTo({top:y,behavior:'instant'})});on('#rnd',()=>{FX.pop();surprise(s)});on('[data-a]',b=>{FX.tap();go(b.dataset.a,s)})}
const surprise=(s,not)=>{const a=CH.map(c=>c[0]).filter(x=>x!==not),f=a.filter(x=>!did(x,s));go(pick(f.length?f:a),s)};
const pool=s=>W[s-1].slice(0,tier(s)).flat();

/* שאלות */
const Q=(t,make)=>kit.choice(()=>t,()=>make(G().v)),picQ=(x,s)=>({h:()=>`<div class="sen vbig">${tint(x.w,s)}</div>`,cls:'p4 em',v:o=>em(o),o:[x.e,...apart(x,all(s),3).map(y=>y.e)],r:x.e,w:x.w}),
askQ=a=>{const [t,q,...o]=a.split('|');return{h:()=>`<div class="sen">${t}</div><h2 class="vq">${q}</h2>`,o,r:o[0]}},oddQ=a=>{const [x,r]=a.split('|');return{h:()=>'',cls:'p2 r',o:[...x.split(' '),r],r}},
hunt=s=>{const t=tg(s),[y,n]=split(s,t);return{t,y,n}},tag=t=>`<b class="vc0" style="font-size:1.25em">${t[1]}</b> (${t[2]})`;
const gapQ=a=>{const [t,...o]=a.split('|');return{h:()=>`<div class="sen">${kit.sen(t)}</div>`,cls:'r',o,r:o[0],hit:kit.fillGap(t,o[0])}};
/* מילה בקול: כפתורי דיווח, ומיקרופון כשיש זיהוי דיבור */
const read1=(w,s,x='')=>`<div class="wd vw f">${tint(w,s)}</div><div class="vem" aria-live="polite">${x}</div><div class="row" style="justify-content:center;margin-top:14px"><button class="go" id="y">קָרָאתִי!</button><button class="alt" id="n">קָשֶׁה לִי</button>${kit.can()?`<button class="alt recb" id="mc">${kit.mic} לִבְדֹּק אוֹתִי</button>`:''}</div><div class="why" aria-live="polite"></div>`;
const bind1=(w,yes,no)=>{let l=false;const act=f=>()=>{if(l)return;l=true;f()};on('#y',act(yes));on('#n',act(()=>{mark(w,true,'game');no()}));on('#mc',b=>{if(l)return;l=true;const e=$('.why');b.disabled=true;e.textContent='מַקְשִׁיבִים... קוֹרְאִים עַכְשָׁו!';kit.listen(b,w,r=>{l=false;b.disabled=false;e.textContent='';if(r==='ok'){l=true;yes()}else if(r==='no'){e.textContent='לֹא הָיִיתִי בָּטוּחַ. קוֹרְאִים שׁוּב?';FX.no()}else if(r==='none')e.textContent='לֹא שָׁמַעְתִּי. קוֹרְאִים שׁוּב?';else if(r==='off'){kit.off();b.hidden=true;e.textContent='הַבְּדִיקָה לֹא עוֹבֶדֶת כָּאן. אֶפְשָׁר לְהַמְשִׁיךְ בְּלִי.'}})})};
function wordsP(){const g=G();if(!g.W){g.W=W[g.v-1][g.g[2]-1];g.hit={}}const x=g.W[g.i],n=g.W.length;
 app.innerHTML=`<div class="in">${head('קוֹרְאִים בְּקוֹל',g.i/n)}${read1(x.w,g.v)}<div class="row" style="justify-content:center">${g.i?'<button class="alt" id="bk">הַמִּלָּה הַקּוֹדֶמֶת</button>':''}</div></div>`;bind();
 const nx=()=>{if(++g.i<n)page(wordsP);else{const k=Object.values(g.hit).filter(Boolean).length;over(k,n,`${k} מִתּוֹךְ ${n} מִלִּים`)}};
 bind1(x.w,()=>{g.hit[g.i]=1;if(x.e)$('.vem').innerHTML=em(x.e);good($('.wd'));later(nx,x.e?1300:850)},()=>{g.hit[g.i]=0;FX.tap();nx()});on('#bk',()=>{g.i--;FX.tap();page(wordsP)})}
function sentP(){const g=G();if(!g.L)g.L=VD[g.v-1].sent.map(x=>{const [t,r]=x.split('|');return t.replace('_',r)});const n=g.L.length;
 app.innerHTML=`<div class="in">${head('קוֹרְאִים בְּקוֹל',g.i/n)}<div class="txt vsn">${words(g.L[g.i])}</div><p class="s" style="text-align:center">מִלָּה קָשָׁה? נוֹגְעִים בָּהּ וְהִיא נִשְׁמֶרֶת לְתִרְגּוּל.</p><div class="row sp" style="margin-top:18px"><button class="alt" id="bk" ${g.i?'':'hidden'}>אֲחוֹרָה</button><button class="go" id="nx" style="margin-inline-start:auto">${g.i<n-1?'קָרָאתִי! הָלְאָה':'סִיַּמְתִּי!'}</button></div></div>`;bind();
 on('#bk',()=>{g.i--;FX.tap();page(sentP)});on('#nx',()=>{if(++g.i<n){FX.ok();page(sentP)}else over(n,n,`קָרָאתִי ${n} מִשְׁפָּטִים!`)})}
/* סיפור או קטע, ואחריו שאלות: בחירה, נכון או לא, ושאלה שעונים עליה בקול */
function textP(){const g=G();if(!g.T){const d=VD[g.v-1],k=g.g[3]-1;g.T=g.g==='vc5'?pick(d.read):(g.g[1]==='s'?d.story:d.read)[k];g.p=0;if(g.g!=='vc5')setS({id:g.g+'s'+g.v,title:g.T[0]})}
 const [t,P]=g.T,n=P.length,p=P[g.p];
 app.innerHTML=`<div class="in">${bar()}<div class="track"><i style="width:${g.p/n*100}%"></i><span class="wr" style="inset-inline-start:${g.p/n*100}%">${ART.worm()}</span><b>⭐</b></div><div class="row sp" style="margin-bottom:12px"><h2>${t}</h2>${g.g==='vc5'?'':recB()}</div>${scene(p)}<div class="txt">${words(p.split('|')[2])}</div><div class="row sp" style="margin-top:18px"><button class="alt" id="bk" ${g.p?'':'hidden'}>אֲחוֹרָה</button><button class="go" id="nx" style="margin-inline-start:auto">${g.p<n-1?'הָלְאָה':'סִיַּמְתִּי לִקְרֹא!'}</button></div></div>`;bind();
 on('#bk',()=>{g.p--;FX.tap();page(textP)});on('#nx',()=>{if(g.p<n-1){g.p++;FX.tap();return page(textP)}recStop();FX.win();confetti(null,30);g.q=g.T[2].filter(x=>g.g!=='vc5'||x[0]!=='o').map(x=>x.split('|'));page(quizP)})}
function quizP(){const g=G(),q=g.q[g.i],n=g.q.length,k=q[0],nx=()=>{g.m=null;g.t=0;g.sh=0;++g.i<n?page(quizP):over(g.ok,n,`${g.ok} מִתּוֹךְ ${n} תְּשׁוּבוֹת נְכוֹנוֹת`)};
 if(k==='o'){app.innerHTML=`<div class="in">${head('עוֹנִים בְּקוֹל',g.i/n)}<div class="sen">${q[1]}</div>${g.sh?`<p class="vq">תְּשׁוּבָה אֶפְשָׁרִית:</p><div class="sen" style="background:#e2efdf">${q[2]}</div>`:''}<div class="row" style="justify-content:center;margin-top:18px">${g.sh?'<button class="go" id="y">עָנִיתִי נָכוֹן!</button><button class="alt" id="n">עוֹד לֹא</button>':'<button class="go" id="sh">עָנִיתִי. לִרְאוֹת תְּשׁוּבָה</button>'}</div></div>`;bind();
  on('#sh',()=>{g.sh=1;FX.tap();page(quizP)});let l=0;on('#y',b=>{if(l++)return;g.ok++;good(b);later(nx,1100)});return on('#n',()=>{if(l++)return;FX.tap();nx()})}
 const tf=k==='t',o=tf?['נָכוֹן','לֹא נָכוֹן']:q.slice(2),r=tf?o[q[2]==='1'?0:1]:o[0];if(!g.m)g.m=tf?o:mix(o);
 app.innerHTML=`<div class="in">${head(tf?'נָכוֹן אוֹ לֹא נָכוֹן?':'בּוֹחֲרִים תְּשׁוּבָה',g.i/n)}<div class="sen">${q[1]}</div><div class="opts ${tf?'r':''}">${g.m.map((x,i)=>`<button class="opt" data-i="${i}">${x}</button>`).join('')}</div></div>`;bind();
 on('.opt',b=>{if(g.m[b.dataset.i]===r){b.classList.add('ok');app.querySelectorAll('.opt').forEach(x=>x.disabled=true);if(!g.t)g.ok++;good(b);later(nx,1250)}else{g.t=1;b.classList.add('no');b.disabled=true;bad()}})}
function spellP(){const g=G();if(!g.R)g.R=mix(uniq(all(g.v)).filter(x=>x.e&&let_(x.w).length<=6&&let_(x.w).length>1)).slice(0,6);const n=g.R.length,x=g.R[g.i],L=let_(x.w);if(!g.o){do g.o=mix(L.map((_,i)=>i));while(L.length>1&&g.o.every((k,i)=>L[k]===L[i]));g.p=0;g.t=0;g.u=[]}
 app.innerHTML=`<div class="in">${head('בּוֹנִים אֶת הַמִּלָּה',g.i/n)}<div class="pic vpc">${em(x.e)}</div><div class="slots">${L.map((l,i)=>`<span class="${i<g.p?'on':''}">${i<g.p?l:''}</span>`).join('')}</div><div class="let" style="margin-top:26px">${g.o.map(i=>`<button data-i="${i}" ${g.u.includes(i)?'disabled':''}>${L[i]}</button>`).join('')}</div></div>`;bind();
 on('.let button',b=>{const i=+b.dataset.i;if(g.p>=L.length)return;if(L[i]===L[g.p]){g.u.push(i);b.disabled=true;const s=app.querySelectorAll('.slots span')[g.p];s.textContent=L[g.p];s.classList.add('on');g.p++;tone(440+g.p*90,0,.15);if(g.p===L.length){if(!g.t)g.ok++;good($('.slots'));later(()=>{g.o=null;++g.i<n?page(spellP):over(g.ok,n,`${g.ok} מִלִּים בְּלִי אַף טָעוּת`)},1300)}}else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');if(++g.t===2)mark(x.w,true,'game');bad()}})}
function rowP(){const g=G();if(!g.W){g.W=mix(pool(g.v));g.hard=0}const x=g.W[g.i%g.W.length];
 app.innerHTML=`<div class="in">${bar()}<h2 style="text-align:center;margin-top:10px">חָמֵשׁ מִלִּים בְּרֶצֶף</h2><div class="vsr">${[0,1,2,3,4].map(i=>`<span class="${i<g.ok?'on':''}">⭐</span>`).join('')}</div>${read1(x.w,g.v)}</div>`;bind();
 bind1(x.w,()=>{g.i++;g.ok++;app.querySelectorAll('.vsr span')[g.ok-1].classList.add('on');good($('.wd'));later(()=>g.ok<5?page(rowP):over(5,5,g.hard?'חָמֵשׁ מִלִּים! אַף פַּעַם לֹא מְוַתְּרִים.':'חָמֵשׁ מִלִּים בְּרֶצֶף!'),900)},()=>{g.i++;g.hard++;if(g.hard<4)g.ok=0;say(g.hard<4?'מתחילים רצף חדש!':'ממשיכים!','happy');page(rowP)})}
function findP(){const g=G();if(!g.W){const h=hunt(g.v),n=[6,9,12][tier(g.v)-1];g.h=h;g.y=mix(h.y).slice(0,3);g.W=mix([...g.y,...mix(h.n).slice(0,n-3)]);g.f=[];g.t=0}
 app.innerHTML=`<div class="in">${head(`מוֹצְאִים שָׁלוֹשׁ מִלִּים עִם ${tag(g.h.t)}`,g.f.length/3)}<div class="vgr">${g.W.map((w,i)=>`<button data-i="${i}" class="${g.f.includes(w)?'ok':''}">${w}</button>`).join('')}</div></div>`;bind();
 on('.vgr button',b=>{const w=g.W[b.dataset.i];if(g.f.includes(w)||g.f.length===3)return;if(g.y.includes(w)){g.f.push(w);b.classList.add('ok');good(b);$('.track i').style.width=$('.track .wr').style.insetInlineStart=g.f.length/3*100+'%';if(g.f.length===3)later(()=>over(Math.max(0,3-g.t),3,'מָצָאתִי אֶת כָּל הַמִּלִּים!'),1200)}else{g.t++;b.classList.add('no');b.disabled=true;bad()}})}
const SEC=40;function clockP(){const g=G(),key=stageKey()+'-best-'+g.v,b=ls.get(key,0);
 if(!g.t0){app.innerHTML=`<div class="in">${bar()}<div class="big"><div class="vpc">${em('⏰')}</div><h1>נֶגֶד הַשָּׁעוֹן</h1><p>כַּמָּה מִלִּים אֶפְשָׁר לִקְרֹא בְּ־${SEC} שְׁנִיּוֹת? קוֹרְאִים בְּקוֹל וְלוֹחֲצִים.</p>${b?`<p><b>הַשִּׂיא שֶׁלִּי: ${b}</b></p>`:''}<button class="go" id="st">מַתְחִילִים!</button></div></div>`;bind();
  return on('#st',()=>{FX.pop();g.t0=Date.now();const s=g.v;g.W=mix(uniq([...pool(s),...(s>1?mix(upto(s-1)).slice(0,20):[])]));page(clockP)})}
 const left=()=>SEC-(Date.now()-g.t0)/1000,end=()=>{if(g.end)return;g.end=1;const n=g.ok;if(n>b)ls.set(key,n);FX.win();over(Math.min(n,20),Math.min(Math.max(g.i,1),20),n===1?'מִלָּה אַחַת! בַּפַּעַם הַבָּאָה עוֹד.':n>b&&b?`${n} מִלִּים! שִׂיא חָדָשׁ!`:`${n} מִלִּים בְּ־${SEC} שְׁנִיּוֹת`)};
 if(left()<=0)return later(end,0);const w=g.W[g.i%g.W.length].w;
 app.innerHTML=`<div class="in">${bar()}<div class="vclk"><i style="width:${left()/SEC*100}%"></i></div><p style="text-align:center;font-size:20px"><b>${g.ok}</b> מִלִּים</p><div class="wd vw f">${w}</div><div class="row" style="justify-content:center;margin-top:20px"><button class="go vgo" id="y">קָרָאתִי!</button><button class="alt" id="n">קָשֶׁה לִי</button></div></div>`;bind();
 requestAnimationFrame(()=>{const i=$('.vclk i');if(i){i.style.transition=`width ${left()}s linear`;i.style.width=0}});
 const nx=()=>{if(left()<=0)return end();page(clockP)};on('#y',()=>{g.ok++;g.i++;FX.ok();nx()});on('#n',()=>{mark(w,true,'game');g.i++;FX.tap();nx()});later(end,left()*1000)}

const RUN={vw1:wordsP,vw2:wordsP,vw3:wordsP,vsent:sentP,vst1:textP,vst2:textP,vrd1:textP,vrd2:textP,vspell:spellP,
vpic:Q('אֵיזוֹ תְּמוּנָה מַתְאִימָה?',s=>mix(all(s).filter(x=>x.e)).slice(0,7).map(x=>picQ(x,s))),
vpick:Q('מָה רוֹאִים בַּתְּמוּנָה?',s=>mix(all(s).filter(x=>x.e)).slice(0,7).map(x=>({h:()=>`<div class="pic vpc">${em(x.e)}</div>`,cls:'r',o:[x.w,...apart(x,all(s),2).map(y=>y.w)],r:x.w,w:x.w}))),
vgap:Q('אֵיזוֹ מִלָּה חֲסֵרָה?',s=>mix(VD[s-1].sent).slice(0,7).map(gapQ)),
vhunt:Q('בְּאֵיזוֹ מִלָּה הַתְּנוּעָה הַזֹּאת?',s=>{const u=[];return Array.from({length:7},()=>{const h=hunt(s),r=pick(h.y.filter(w=>!u.includes(w)).concat(h.y.every(w=>u.includes(w))?h.y:[]));u.push(r);return{h:()=>`<div class="sen vbig">${tag(h.t)}</div>`,cls:'r',o:[r,...mix(h.n).slice(0,2)],r}})}),
vtf:Q('נָכוֹן אוֹ לֹא נָכוֹן?',s=>mix(VD[s-1].tf).map(a=>{const [t,r]=a.split('|'),o=['נָכוֹן','לֹא נָכוֹן'];return{h:()=>`<div class="sen">${t}</div>`,cls:'r',o,m:o,r:o[r==='1'?0:1]}})),
vodd:Q('אֵיזוֹ מִלָּה לֹא שַׁיֶּכֶת?',s=>[...mix(VD[s-1].odd),...(s>1?mix(VD[s-2].odd).slice(0,2):[])].map(oddQ)),
vpop:kit.mkPop(()=>{let h;do h=hunt(G().v);while(h.y.length<6);return[['מִלִּים עִם '+h.t[1],mix(h.y).slice(0,7)],mix(h.n)]}),
vc1:rowP,vc2:findP,vc3:Q('קוֹרְאִים וְעוֹנִים',s=>mix(VD[s-1].ask).slice(0,2).map(askQ)),vc4:Q('אֵיזוֹ מִלָּה לֹא מַתְאִימָה?',s=>mix(VD[s-1].odd).slice(0,tier(s)).map(oddQ)),vc5:textP,vc6:clockP,
vc7:Q('אֵיזוֹ תְּמוּנָה מַתְאִימָה?',s=>{const p=pool(s).filter(x=>x.e);return mix(p).slice(0,3).map(x=>picQ(x,s))})};
const go=(g,v)=>{setBack(g[1]==='c'?chal:/^vw/.test(g)?SUB.mw:/^vst/.test(g)?SUB.ms:/^vrd/.test(g)?SUB.mr:g==='vsent'?stage:SUB.mg);setG({g,v,i:0,ok:0});page(RUN[g])};
const end=(ok,n,t)=>{const {g,v}=G(),c=g[1]==='c';A.log('game',g,{ok,n,ending:'s'+v});page(()=>A.done(c?'הָאֶתְגָּר הֻשְׁלַם!':'כָּל הַכָּבוֹד!',t.replace(/^(\d+) מתוך (\d+) בניסיון הראשון$/,'$1 מִתּוֹךְ $2 בַּנִּסָּיוֹן הָרִאשׁוֹן'),()=>c?surprise(v,g):go(g,v),c?'אֶתְגָּר נוֹסָף':'עוֹד פַּעַם'))};
const bare=t=>t.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g,'').replace(/מלה/g,'מילה').replace(/מלים/g,'מילים').replace('דפן','דופן'),NM=Object.fromEntries([...LV.map((l,i)=>['vw'+(i+1),'קוראים מילים, '+bare(l)]),['vsent','קוראים משפטים'],...GM.map(g=>[g[0],bare(g[1])]),...CH.map(c=>[c[0],'אתגר: '+bare(c[1])])]);
const txt=(k,i,s)=>VD[s-1]?.[k==='st'?'story':'read'][i-1]?.[0];
return{hub,chal,end,is:g=>!!RUN[g],
tiles:()=>{const c=[1,2,3,4,5,6,7].reduce((n,s)=>n+cnt(s),0),s=getCur();return`<div class="cubes vhm"><button class="cube" data-vz="hub"><div class="vcv" style="background:linear-gradient(120deg,#fbd0c4,#fbe2a2 50%,#c5e6f3)"><b>אָ אִ אֹ אֶ אוּ</b>${em('📚')}</div><div><h3>קריאה בתנועות</h3><span>${c?`סיימתי ${c} מתוך ${IDS.length*7} פעילויות`:'שבעה שלבים: מילים, סיפורים ומשחקים'}</span></div></button><button class="cube w" data-vz="chal"><div class="pr vcv">${em('⭐')}${em('🏆')}</div><div><h3>אתגר הקריאה שלי</h3><span>${s?'שלב '+VD[s-1].n:'אתגרים קצרים ומפתיעים'}</span></div></button></div>`},
bindTiles:()=>on('[data-vz]',b=>{FX.tap();page(b.dataset.vz==='hub'?hub:chal,true)}),
name:e=>{const s=+(e.ending||'')[1],m=/^v(st|rd)(\d)$/.exec(e.item);return(m?(m[1]==='st'?'סיפור: ':'קטע: ')+(txt(m[1],m[2],s)||''):NM[e.item])+(VD[s-1]?', '+VD[s-1].n:'')},
story:id=>{const m=/^v(st|rd)(\d)s([1-7])$/.exec(id);return m?{id,v:1,title:txt(m[1],m[2],m[3])||''}:undefined},
report:r=>{const L=[1,2,3,4,5,6,7].filter(s=>cnt(s,r.stages)||CH.some(c=>did(c[0],s,r.stages)));return L.length?`<div class="box"><h2>קריאה בתנועות</h2><p class="s">כמה פעילויות שונות נעשו בכל שלב</p>${L.map(s=>`<div class="k"><span>שלב ${s}, ${VD[s-1].n}</span><b>${cnt(s,r.stages)} מתוך ${IDS.length}</b></div>`).join('')}</div>`:''}}};
