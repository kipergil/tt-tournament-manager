const fs=require('fs');const T=s=>{if(!s)throw Error('fail')};
const lay=fs.readFileSync('src/store.js','utf8');eval(lay.slice(lay.indexOf('const MAXC'),lay.indexOf('/* ---------- events: each')).replace(/^const /gm,'var '));
eval(fs.readFileSync('src/core.js','utf8').replace(/^const /gm,'var ')+`
// published worked example: expect B A D C
let G=(a,b)=>{let o=[];for(let i=0;i<a+b;i++)o.push(null);let r=[];let x=a,y=b;while(x+y){if(a>b?(y>0):(x<=0)){r.push([5,11]);y--}else{r.push([11,5]);x--}}return r};
let M=(a,b,x,y)=>({a,b,r:{g:G(x,y),s:'ok',w:x>y?0:1}});
let ex=[M('A','B',3,2),M('A','C',3,0),M('A','D',1,3),M('B','C',3,2),M('B','D',3,0),M('C','D',1,3)];
let R=rank(['A','B','C','D'],ex);console.log('example',R.order.join(''),R.why);T(R.order.join('')==='BADC');
// brute-force oracle vs independent implementation on random groups
function oracle(ids,ms){const S=(set)=>{const o={};set.forEach(i=>o[i]=[0,0,0,0,0]);ms.forEach(m=>{if(!set.includes(m.a)||!set.includes(m.b))return;const w=m.r.w?m.b:m.a,l=m.r.w?m.a:m.b;o[w][0]+=2;o[l][0]+=1;m.r.g.forEach(([p,q])=>{o[m.a][3]+=p;o[m.a][4]+=q;o[m.b][3]+=q;o[m.b][4]+=p;(p>q?o[m.a]:o[m.b])[1]++;(p>q?o[m.b]:o[m.a])[2]++})});return o};
 let out=[];let go=set=>{if(set.length==1){out.push(set[0]);return}let s=S(set);let cmp=[(a,b)=>s[b][0]-s[a][0],(a,b)=>s[b][1]*s[a][2]-s[a][1]*s[b][2],(a,b)=>s[b][3]*s[a][4]-s[a][3]*s[b][4]];for(let c of cmp){let z=[...set].sort(c);let parts=[[z[0]]];for(let i=1;i<z.length;i++)c(z[i-1],z[i])?parts.push([z[i]]):parts[parts.length-1].push(z[i]);if(parts.length>1){parts.forEach(go);return}}out.push('LOT:'+set.slice().sort())};go(ids);return out.join()}
let ties=0;for(let t=0;t<20000;t++){let n=3+t%4,ids=[...'ABCDEF'].slice(0,n),ms=sched(n).map(m=>({a:LET[m[0]],b:LET[m[1]],r:randMatch(0,0)}));let r=rank(ids,ms);if(Object.keys(r.why).length)ties++;if(!r.tied.length&&r.order.join()!==oracle(ids,ms)){console.log('DIFF',r.order,oracle(ids,ms));process.exit(1)}}
console.log('20000 random groups agree; groups needing tie-break:',ties);
// schedules
for(let n=2;n<=6;n++){let s=sched(n),k=new Set(s.map(m=>[m[0],m[1]].sort().join()));T(k.size===n*(n-1)/2&&s.length===k.size);T(s.every(m=>m[2]===undefined||(m[2]!==m[0]&&m[2]!==m[1])));let b2b=s.slice(1).filter((m,i)=>[0,1].some(x=>s[i].slice(0,2).includes(m[x]))).length;console.log(n,'players',s.length,'matches, back-to-back',b2b)}
// ko: group mates opposite halves, byes to firsts
for(let g=1;g<=8;g++)for(let miss=0;miss<=g;miss++)for(let t=0;t<30;t++){let f=[...Array(g)].map((_,i)=>({id:'F'+i,g:i,pts:Math.random()*999,club:''})),s=f.slice(miss).map(x=>({id:'S'+x.g,g:x.g,club:''}));let sl=koSlots(f,s);T(sl.filter(Boolean).length===f.length+s.length);let h=sl.length/2;for(let i=0;i<sl.length;i+=2)T(sl[i]||sl[i+1]);for(let x of s){let a=sl.indexOf('S'+x.g),b=sl.indexOf('F'+x.g);if((a<h)===(b<h)){console.log('same half g',g,'missing',miss);t=99;break}}}
// walkover, 11-0 x3 defeat still gets its point, retirement
let z=rank(['A','B'],[{a:'A',b:'B',r:{g:[[11,0],[11,0],[11,0]],s:'ok',w:0}}]).all;T(z.B.mp===1);
z=rank(['A','B'],[{a:'A',b:'B',r:{g:[],s:'wo',w:0}}]).all;T(z.B.mp===0&&z.A.gf===3&&z.A.pf===33);
T(JSON.stringify(fillRet([[11,7],[5,8]],0))==='[[11,7],[11,8],[11,0]]');T(judge([[11,9],[11,10]]).err);T(judge([[12,10],[11,3],[11,1]]).win===0);T(judge([[13,10]]).err);
// draw balance + clubs
let P=[...Array(36)].map((_,i)=>({id:'p'+i,name:'n'+i,pts:2000-i*30,club:i%3?'c'+i%9:'BATTS'}));for(const ap of [false,true]){let d=makeGroups(P,6,ap);console.log('apart',ap,'avg',d.map(x=>Math.round(x.reduce((t,i)=>t+P[+i.slice(1)].pts,0)/x.length)),'clashes',d.reduce((t,x)=>t+clashes(x.map(i=>P[+i.slice(1)])),0))}
T(makeGroups(P.slice(0,13),3).map(x=>x.length).sort().join()==='4,4,5');
// imports
let i1=readRows(parseText('Name\\tRef\\tTTE\\tClub\\tPts\\tParent\\nAmy Ash\\t1\\t12345\\tBATTS\\t1,204\\tJo Ash'),['G'],{G:'Girls',B:'Boys'});console.log(i1[0]);T(i1[0].pts===1204&&i1[0].parent==='Jo Ash');
let i2=readRows(parseText('Timestamp,Email address,"Player\\'s full name (as per TTE registration)",Postal address,Mobile number,Date of Birth,Event,TTE Membership number,County of affiliation,Primary club,Parent/Guardian name,Relationship to player,Parent/Guardian email,Parent/Guardian mobile number\\n1/1/26,a@b.c,Bo Lee,"1 Rd, Town",0700,03/02/2011,Boys Open Singles,999,Essex,Harlow,Al Lee,Dad,x@y.z,07555'),['G'],{G:'Girls',B:'Boys'});console.log(i2[0]);T(i2[0].evs[0]==='B'&&i2[0].y===2011&&i2[0].phone==='07555'&&i2[0].parent==='Al Lee'&&i2[0].club==='Harlow');
let N={a:'U13 Boys',b:'U13 Girls',c:'U15 Boys',d:'Open singles',e:'Boys'};const em=(s,n=N)=>evMatch(s,n).join('');T(em('Under 13 Boys')==='a');T(em('U15 boys')==='c');T(em('Boys')==='e');T(em('open')==='d');T(em('Women',{m:'Men',w:'Women'})==='w');T(em('female',{G:'Girls',B:'Boys'})==='G');T(em('Data dump GIRLS',{G:'Girls',B:'Boys'})==='G');T(em('U19 Boys')==='e');T(em('')==='');
let cc=evCell('U13 Boys, Open singles; Veterans',['x'],N);T(cc.evs.join()==='a,d'&&cc.odd.join()==='Veterans');T(evCell('',['x'],N).evs[0]==='x');
for(let n=2;n<70;n++){const L=[...Array(n)].map((_,i)=>({id:'p'+i,name:'n'+i,pts:Math.random()*999,club:'c'+i%5})),z=koFromEntries(L);T(z.filter(Boolean).length===n&&new Set(z.filter(Boolean)).size===n&&Math.log2(z.length)%1===0&&z.length<2*n);for(let i=0;i<z.length;i+=2)T(z[i]||z[i+1]);const top=[...L].sort((a,b)=>b.pts-a.pts);if(n>3)T((z.indexOf(top[0].id)<z.length/2)!==(z.indexOf(top[1].id)<z.length/2))}T(roundName(6)==='Round of 64');
const full1=(l,n)=>{const s=l.cells.filter(Boolean).sort((a,b)=>a-b);T(s.length===n&&s.every((x,i)=>x===i+1)&&l.cells.length===l.cols*l.rows)};
T(layoutOf(null,8).cols===4&&layoutOf(null,8).rows===2&&layoutOf(null,3).cols===3&&layoutOf(null,9).rows===3);full1(layoutOf({cols:2,rows:1,cells:[5,5]},8),8);full1(layoutOf({cols:'x',cells:[]},5),5);
for(let k=0;k<4000;k++){const n=1+Math.floor(Math.random()*30);let l=layoutOf(null,n);for(let j=0;j<6;j++){const q=Math.random();if(q<.4)l=layoutOf(layoutSize(l,n,1+Math.floor(Math.random()*12),1+Math.floor(Math.random()*6)),n);else if(q<.6)l=layoutOf(layoutOrder(l,['across','down','snake'][k%3]),n);else if(q<.8)l=layoutOf(layoutFlip(l,k%2),n);else{const a=Math.floor(Math.random()*l.cells.length),b=Math.floor(Math.random()*l.cells.length);[l.cells[a],l.cells[b]]=[l.cells[b],l.cells[a]];l=layoutOf(l,n)}full1(l,n)}const f=layoutFlip(layoutFlip(l,0),0);T(f.cells.join()===l.cells.join());const m=Math.max(1,n-3);full1(layoutOf(l,m),m)}
T(layoutOrder(layoutOf(null,8),'snake').cells.join()==='1,2,3,4,8,7,6,5');T(layoutOrder(layoutOf(null,8),'down').cells.join()==='1,3,5,7,2,4,6,8');
console.log('ALL OK')`);
