/* ---------- rules: pure functions ---------- */
const EV={};// event id to name, filled from the open tournament
// Order of play per group size: player, player, umpire. Six is the workbook's own order.
const ORDER={6:'AFD BEF CDE AEB FDC BCF ADE ECA FBD ACE DBF EFC ABD CFA DEB',5:'ACB BDA CEB ADC BEA CDE AED BCE DEC ABD',4:'ADB BCA ACD BDC CDA ABC',3:'ACB BCA ABC',2:'AB'};
const LET='ABCDEF';
const sched=n=>(ORDER[n]||'').split(' ').filter(Boolean).map(s=>[...s].map(c=>LET.indexOf(c)));
const gameWon=(a,b)=>{const hi=Math.max(a,b),d=Math.abs(a-b);return hi>=11&&d>=2&&(hi===11||d===2)?(a>b?0:1):null};
// Reads games played and says who won, or what is wrong.
function judge(games){let w=[0,0];for(let i=0;i<games.length;i++){const[a,b]=games[i];if(w[0]===3||w[1]===3)return{err:`The match was already won after game ${i}. Clear game ${i+1}.`};const k=gameWon(a,b);if(k===null)return{err:`Game ${i+1}: ${a}–${b} is not a finished game.`,at:i,w};w[k]++}
return{w,win:w[0]===3?0:w[1]===3?1:null}}
// A retired match is completed in the other player's favour.
function fillRet(games,w){const g=games.map(x=>[...x]);const c=[0,0];g.forEach(x=>{let k=gameWon(...x);if(k===null){x[w]=Math.max(11,x[1-w]+2);k=w}c[k]++});while(c[w]<3){g.push(w?[0,11]:[11,0]);c[w]++}return g}
const statGames=r=>r.s==='wo'?[0,1,2].map(()=>r.w?[0,11]:[11,0]):r.s==='ret'?fillRet(r.g||[],r.w):r.g||[];
function stats(ids,ms){const o={};ids.forEach(i=>o[i]={mp:0,w:0,l:0,gf:0,ga:0,pf:0,pa:0});for(const m of ms){const r=m.r;if(!r||r.w==null||!o[m.a]||!o[m.b])continue;const A=o[m.a],B=o[m.b],W=r.w?B:A,L=r.w?A:B;W.mp+=2;W.w++;L.l++;if(r.s==='ok')L.mp+=1;for(const[a,b]of statGames(r)){A.pf+=a;A.pa+=b;B.pf+=b;B.pa+=a;if(a>b){A.gf++;B.ga++}else{B.gf++;A.ga++}}}return o}
const ratio=(f,a)=>a?f/a:f?Infinity:0;
// ITTF 3.7.5.1 to 3.7.5.4
function rank(ids,ms,lots){const why={},tied=[];
const rec=(set,deep)=>{if(set.length<2)return set;const s=stats(set,ms);
for(const[k,f]of[['mp',x=>x.mp],['g',x=>ratio(x.gf,x.ga)],['p',x=>ratio(x.pf,x.pa)]]){const cl=new Map();set.forEach(i=>{const v=f(s[i]);cl.set(v,[...(cl.get(v)||[]),i])});if(cl.size>1){if(deep||k!=='mp')set.forEach(i=>why[i]=k==='mp'?`${s[i].mp} match point${s[i].mp===1?'':'s'} between them`:k==='g'?`Games between them ${s[i].gf}–${s[i].ga}`:`Points between them ${s[i].pf}–${s[i].pa}`);return[...cl.keys()].sort((a,b)=>b-a).flatMap(v=>rec(cl.get(v),true))}}
if(lots&&set.every(i=>lots.includes(i))){set.forEach(i=>why[i]='Decided by lot');return[...set].sort((a,b)=>lots.indexOf(a)-lots.indexOf(b))}
tied.push(set);set.forEach(i=>why[i]='Level on everything: draw lots');return set};
return{order:rec([...ids],false),why,tied,all:stats(ids,ms)}}
const clubKey=p=>(p?.club||'').trim().toLowerCase();
// Snake by rating points, then swap within the same tier to split club-mates.
function makeGroups(ps,g,apart=true){const s=[...ps].sort((a,b)=>(b.pts??-1)-(a.pts??-1)||a.name.localeCompare(b.name));const c=Array.from({length:g},()=>[]);s.forEach((p,i)=>{const r=Math.floor(i/g),k=i%g;c[r%2?g-1-k:k][r]=p});c.forEach((x,i)=>c[i]=x);
if(apart){const cost=()=>c.reduce((t,x)=>t+clashes(x),0);let cur=cost(),go=true;while(go&&cur){go=false;for(let r=1;r<6&&!go;r++)for(let i=0;i<g&&!go;i++)for(let j=i+1;j<g&&!go;j++){if(!c[i][r]||!c[j][r])continue;[c[i][r],c[j][r]]=[c[j][r],c[i][r]];const n=cost();if(n<cur){cur=n;go=true}else[c[i][r],c[j][r]]=[c[j][r],c[i][r]]}}}
return c.map(x=>x.filter(Boolean).map(p=>p.id))}
function clashes(x){let n=0;for(let i=0;i<x.length;i++)for(let j=i+1;j<x.length;j++)if(x[i]&&x[j]&&clubKey(x[i])&&clubKey(x[i])===clubKey(x[j]))n++;return n}
function seedSlots(size){let a=[1,2];while(a.length<size)a=a.flatMap(x=>[x,a.length*2+1-x]);return[...a.slice(0,size/2),...a.slice(size/2).reverse()]}
// firsts/seconds: [{id,g,pts,club}]. Better finishers are seeded, byes go to the top seeds, group-mates go in opposite halves.
function koSlots(firsts,seconds,rnd=Math.random){const F=[...firsts].sort((a,b)=>(b.pts??-1)-(a.pts??-1)),N=F.length+seconds.length;if(!N)return null;let size=2;while(size<N)size*=2;const pos=seedSlots(size),half=i=>i<size/2?0:1,open=pos.map((s,i)=>s>F.length&&s<=N?i:-1).filter(i=>i>=0);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Pass 0 keeps strict seeding; pass 1 lets neighbours in the seeding trade places (1-2, 3-4, 5-8); pass 2 lets any finisher move. Later passes only run if group-mates would otherwise share a half.
const tiers=[[0,2],[2,4],[4,8],[8,16]];let best=null;
for(let pass=0;pass<3&&(!best||best.c>=100);pass++)for(let t=0;t<600;t++){const f=pass===0?F:pass===1?tiers.flatMap(([x,y])=>mix(F.slice(x,y))):mix(F),a=mix(seconds),b=pos.map(s=>s<=F.length?f[s-1]:null);open.forEach((s,k)=>b[s]=a[k]);let c=0;for(let i=0;i<size;i++)for(let j=i+1;j<size;j++){const x=b[i],y=b[j];if(!x||!y)continue;const first=(i^1)===j;if(x.g===y.g){if(half(i)===half(j))c+=100;if(first)c+=1000}if(first&&clubKey(x)&&clubKey(x)===clubKey(y))c+=1}if(!best||c<best.c)best={c,b};if(!c)break}
return best.b.map(x=>x?x.id:null)}
const roundName=left=>['','Final','Semi-final','Quarter-final'][left]||'Round of '+(1<<left);
// Straight knockout: the better half is seeded by points, the rest are drawn at random against them.
function koFromEntries(ps){const L=[...ps].sort((a,b)=>(b.pts??-1)-(a.pts??-1)||a.name.localeCompare(b.name)).map((p,i)=>({id:p.id,g:'p'+i,pts:p.pts,club:p.club}));if(L.length<2)return null;let z=2;while(z<L.length)z*=2;return koSlots(L.slice(0,z/2),L.slice(z/2))}
function randGame(p){const w=Math.random()<p?0:1,l=Math.random()<.14?10+Math.floor(Math.random()*4):3+Math.floor(Math.random()*7),h=l<10?11:l+2;return w?[l,h]:[h,l]}
function randMatch(pa,pb){const p=1/(1+Math.pow(10,-((pa||0)-(pb||0))/900)),g=[];for(;;){g.push(randGame(.25+.5*p));const j=judge(g);if(j.win!=null)return{g,s:'ok',w:j.win}}}
/* ---------- importing entries ---------- */
function parseText(t){t=t.replace(/\r/g,'').replace(/^\ufeff/,'');const first=t.split('\n')[0]||'',d=first.includes('\t')||t.includes('\t')?'\t':first.includes(';')&&!first.includes(',')?';':',';const rows=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const k=t[i];if(q){if(k==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=k}else if(k==='"'&&!c)q=true;else if(k===d){r.push(c);c=''}else if(k==='\n'){r.push(c);rows.push(r);r=[];c=''}else c+=k}r.push(c);rows.push(r);return rows}
const COL=[['pphone',/(parent|guardian|emergency).*(mobile|phone|tel|number)/i],['skip',/e-?mail|relationship|address|consent|timestamp|association|county/i],['parent',/parent|guardian/i],['dob',/birth|\bdob\b/i],['name',/full name|player.*name/i],['tte',/\btte\b|licen|membership/i],['ev',/event|categor|gender|\bsex\b/i],['club',/club/i],['pts',/^pts|points|rating|ranking/i],['paid',/^paid/i],['phone',/mobile|phone/i],['gp',/^(gp|group)\b/i],['name',/name|^player/i]];
function headerOf(row){const m={};(row||[]).forEach((c,i)=>{const s=String(c??'').trim();if(!s)return;const f=COL.find(x=>x[1].test(s));if(f&&f[0]!=='skip'&&!(f[0]in m))m[f[0]]=i});return'name'in m?m:null}
const evOf=s=>/\b(girls?|female|women|ladies|f|g)\b/i.test(s)?'G':/\b(boys?|male|men|b|m)\b/i.test(s)?'B':null;
// Which events a cell or sheet name means. names is {id:name}. Longer names are matched first, so "U13 Boys" is not read as "Boys".
function evMatch(s,names){let t=' '+String(s||'').toLowerCase().replace(/under[\s-]*(\d)/g,'u$1').replace(/[^a-z0-9]+/g,' ').trim()+' ';if(!t.trim())return[];const L=Object.entries(names).map(([id,n])=>[id,' '+n.toLowerCase().replace(/under[\s-]*(\d)/g,'u$1').replace(/[^a-z0-9]+/g,' ').trim()+' ']).filter(x=>x[1].trim()).sort((a,b)=>b[1].length-a[1].length),hit=[];
for(const[id,n]of L)if(t.includes(n)){hit.push(id);t=t.replace(n,'  ')}if(hit.length)return Object.keys(names).filter(k=>hit.includes(k));
const part=L.filter(x=>x[1].includes(t));if(part.length===1)return[part[0][0]];const g=evOf(s),same=g?L.filter(x=>evOf(x[1])===g):[];return same.length===1?[same[0][0]]:[]}
function yearOf(v){if(v instanceof Date)return v.getFullYear();if(typeof v==='number'&&v>20000&&v<60000)return new Date((v-25569)*864e5).getUTCFullYear();const m=String(v??'').match(/(19|20)\d\d/);if(m)return+m[0];const s=String(v??'').match(/[\/.\-](\d\d)\s*$/);return s?2000+ +s[1]:null}
// A cell can name several events, separated by commas. odd lists names no event matches.
function evCell(e,ev,names){const evs=[],odd=[];String(e||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const m=evMatch(x,names);if(m.length)m.forEach(k=>evs.includes(k)||evs.push(k));else odd.push(x)});return{evs:evs.length?evs:ev,odd}}
// ev: the events to use when a row does not name one.
function readRows(rows,ev,names){let hi=rows.slice(0,8).findIndex(r=>headerOf(r)),m=hi>=0?headerOf(rows[hi]):null;const body=rows.slice(hi+1).filter(r=>r.some(c=>String(c??'').trim()));if(!m){const r=body[0]||[];m=/^\d{1,3}$/.test(String(r[1]??'').trim())&&r.length>2?{name:0,tte:2,club:3,pts:4,parent:5}:{name:0,tte:1,club:2,pts:3,parent:4}}
const get=(r,k)=>k in m?String(r[m[k]]??'').trim():'';return body.map(r=>{const name=get(r,'name').replace(/\s+/g,' ');if(!name)return null;const pt=get(r,'pts').replace(/,/g,''),y='dob'in m?yearOf(r[m.dob]):null,e=get(r,'ev');return{name,...evCell(e,ev,names),tte:get(r,'tte'),club:get(r,'club'),pts:pt!==''&&!isNaN(pt)?+pt:null,parent:get(r,'parent'),phone:get(r,'pphone')||get(r,'phone'),paid:/^(y|yes|true|paid|1|£?26(\.00)?)$/i.test(get(r,'paid')),gp:parseInt(get(r,'gp'))||null,y}}).filter(Boolean)}
