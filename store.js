/* שכבת הנתונים. עם config.js מלא: מסד הנתונים המשותף. בלעדיו: מצב הדגמה ששומר רק במכשיר הזה. */
{
const C=window.APP_CONFIG||{},demo=!C.url;
const ls={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const rpc=async(op,a)=>{const r=await fetch(C.url+'/rest/v1/rpc/reading_api',{method:'POST',headers:{apikey:C.key,'Content-Type':'application/json'},body:JSON.stringify({op,a}),signal:AbortSignal.timeout(/^rec/.test(op)?90000:15000)});if(!r.ok)throw new Error('net '+r.status);return r.json()};
/* הדגמה */
const K='mm-demo-2';let mem;
const day=n=>new Date(Date.now()-n*864e5).toISOString();
const seed=()=>{const r=(id,wpm,d,lesson,ending)=>({kind:'read',item:id,ending,wpm,secs:90,lesson,at:day(d),stars:3}),q=(id,ok,n,d)=>({kind:'quiz',item:id,ok,n,at:day(d),stars:ok});
return[{id:'1',token:'noam',name:'נועם',level:1,code:'1234',words:[{w:'פירורים',p:'פֵּירוּרִים'},{w:'השיח',p:'הַשִּׂיחַ'}],log:[r('dog',52,0,false,'e1'),q('jar',3,3,1),r('jar',55,1,true),r('turtle',49,2,false),q('ball',2,3,5),r('ball',46,5,true),r('sandwich',41,9,true),r('sandwich',38,14,true)]},
{id:'2',token:'tamar',name:'תמר',level:2,code:'2345',words:[{w:'צלצול',p:'צִלְצוּל'}],log:[q('parrot',3,3,3),r('parrot',74,3,true),r('dragons',69,8,true)]},{id:'3',token:'yoni',name:'יוני',level:3,code:'3456',words:[],log:[]}]};
const db=()=>mem||(mem=ls.get(K)||seed()),put=()=>ls.set(K,mem);
const kid=s=>({name:s.name,level:s.level,stars:s.log.reduce((n,e)=>n+(e.stars||0),0),days:[...new Set(s.log.map(e=>window.dayKey(e.at)))].sort().reverse(),reads:s.log.filter(e=>e.kind==='read').map(e=>({item:e.item,ending:e.ending})),stages:s.log.filter(e=>e.kind==='game'&&e.ending).map(e=>({item:e.item,ending:e.ending})),words:s.words.slice()});
const rep=s=>({...kid(s),log:s.log.slice()});
const RECS=[];
const fake=(op,a)=>{const D=db(),s=D.find(x=>a.t?x.token===a.t:x.id===a.id);
 if(['kid','log','word','parent','rec'].includes(op)&&!s)return{error:'link'};
 switch(op){case'kid':return kid(s);case'parent':return s.code===a.code?rep(s):{error:'code'};
 case'word':s.words=s.words.filter(x=>x.w!==a.w);if(a.on)s.words.unshift({w:a.w,p:a.p});put();return{ok:true};
 case'log':{const w=a.kind==='read'&&a.secs&&!a.idle?Math.round(a.words*60/a.secs):null;s.log.unshift({kind:a.kind,item:a.item,ending:a.ending,wpm:w>=5&&w<=250?w:null,secs:a.secs,ok:a.ok,n:a.n,lesson:!!a.s,at:new Date().toISOString(),stars:a.kind==='read'?3:a.kind==='quiz'?a.ok:2});put();return{ok:true}}
 case'rec':RECS.unshift({rid:Date.now(),s:s.id,item:a.item,secs:a.secs,mime:a.mime,d:a.d,heard:false,at:new Date().toISOString()});return{ok:true};case'recs':return RECS.filter(x=>x.s===s.id).map(({d,...x})=>x);case'recget':{const x=RECS.find(x=>x.rid==a.rid);x.heard=true;return{mime:x.mime,d:x.d}}case'recdel':RECS.splice(RECS.findIndex(x=>x.rid==a.rid),1);return{ok:true};
 case'login':return a.pw==='1234'?{s:'demo'}:{error:'code'};case'logout':return{ok:true};
 case'list':return D.map(x=>({id:x.id,name:x.name,level:x.level,token:x.token,code:x.code,last:x.log[0]?.at,done:x.log.filter(e=>e.kind==='read').length,wpm:x.log.find(e=>e.wpm)?.wpm,words:x.words.length,rec:RECS.filter(r=>r.s===x.id&&!r.heard).length}));
 case'add':{const id=String(Date.now());D.push({id,token:'t'+id,name:a.name,level:a.level,code:String(1000+Math.floor(Math.random()*9000)),words:[],log:[]});put();return{id}}
 case'report':return rep(s);case'edit':s.name=a.name;s.level=a.level;put();return{ok:true};
 case'relink':s.token='t'+Date.now();s.code=String(1000+Math.floor(Math.random()*9000));put();return{ok:true};
 case'remove':D.splice(D.indexOf(s),1);put();return{ok:true}}return{error:'bad'}};
const call=(op,a={})=>demo?Promise.resolve(fake(op,a)):rpc(op,a);
/* תור: מה שלא נשלח (אין אינטרנט) נשמר ונשלח אחר כך, לפי הסדר */
const Q='mm-queue';let busy=null;
const flush=()=>busy||(busy=(async()=>{for(;;){const q=ls.get(Q,[]);if(!q.length)return true;try{await call(q[0].op,q[0].a)}catch(e){return false}const n=ls.get(Q,[]);n.shift();ls.set(Q,n)}})().finally(()=>busy=null));
const send=(op,a)=>{if(demo){fake(op,a);return}const q=ls.get(Q,[]);q.push({op,a});ls.set(Q,q);flush()};
if(!demo){addEventListener('online',flush);setInterval(flush,60000)}
window.dayKey=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date(d));
window.STORE={demo,call,send,flush,ls,resetDemo(){mem=seed();put()}};
}
