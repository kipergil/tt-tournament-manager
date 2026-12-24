// Records one tutorial scene: a real browser session of the desk, a visible cursor, and narration placed on a timeline.
// DRY=1 runs the steps quickly without video or sound and saves one picture per step, to check picture against words.
const {chromium}=require('playwright');const fs=require('fs');const cp=require('child_process');const crypto=require('crypto');
const W=__dirname+'/work', FILE='file://'+require('path').join(__dirname,'../dist/tournament-desk-offline.html'), RAW=W+'/raw', CACHE=W+'/voice', DRYDIR=W+'/dry';
const VW=1280, VH=720, DRY=!!process.env.DRY;
// The cursor is drawn in the page so the viewer can follow each tap.
const CURSOR=`(()=>{const st=document.createElement('style');st.textContent='@keyframes vrip{from{transform:scale(.3);opacity:1}to{transform:scale(1.5);opacity:0}}';const add=()=>{document.head.appendChild(st);const d=document.createElement('div');d.id='vcur';d.style.cssText='position:fixed;left:-40px;top:-40px;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(255,140,0,.6);border:2px solid #fff;box-shadow:0 0 0 1px #0005;pointer-events:none;z-index:2147483647';document.documentElement.appendChild(d);window.addEventListener('mousemove',e=>{d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'},true);window.addEventListener('mousedown',e=>{const r=document.createElement('div');r.style.cssText='position:fixed;left:'+(e.clientX-30)+'px;top:'+(e.clientY-30)+'px;width:60px;height:60px;border-radius:50%;border:3px solid #ff8c00;pointer-events:none;z-index:2147483646;animation:vrip .5s ease-out forwards';document.documentElement.appendChild(r);setTimeout(()=>r.remove(),600)},true)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();`;
// Narration is made beforehand by voices.py (one WAV per line, named by a hash of its text); its length sets how long each step is shown.
const key=text=>crypto.createHash('md5').update(text).digest('hex').slice(0,12);
function voice(text){const f=`${CACHE}/${key(text)}.wav`;if(DRY)return{f,d:0.2};if(!fs.existsSync(f))throw new Error('No narration made yet for: '+text);const d=parseFloat(cp.execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString());return{f,d}}
const loc=(p,sel)=>typeof sel==='string'?p.locator(sel).first():sel;
// Brings an element clear of the fixed header, form heading and footer, so the tap lands on it and the viewer can see it.
const HIT=el=>{const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)return false;const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&(e===el||el.contains(e))};
async function show(p,l){await l.waitFor({state:'visible',timeout:8000});
  if(await l.evaluate(el=>!!el.closest('dialog'))){await l.scrollIntoViewIfNeeded();return}
  if(await l.evaluate(HIT))return;
  await l.evaluate(el=>el.scrollIntoView({block:'center',behavior:'smooth'}));await p.waitForTimeout(DRY?400:800);
  if(await l.evaluate(HIT))return;
  await l.evaluate(el=>el.scrollIntoView({block:'center'}));await p.waitForTimeout(250);
  if(!(await l.evaluate(HIT)))throw new Error('Something covers the element to tap: '+l)}
// Glides the pointer in small timed steps so the movement can be followed.
async function glide(p,x,y){const fx=p._mx??VW/2,fy=p._my??VH*0.6;const dist=Math.hypot(x-fx,y-fy);const n=DRY?2:Math.max(8,Math.min(28,Math.round(dist/28)));
  for(let i=1;i<=n;i++){const t=i/n,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;await p.mouse.move(fx+(x-fx)*e,fy+(y-fy)*e);if(!DRY)await p.waitForTimeout(16)}
  p._mx=x;p._my=y}
async function point(p,sel){const l=loc(p,sel);await show(p,l);const b=await l.boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;await glide(p,x,y);await p.waitForTimeout(DRY?30:180)}
async function tap(p,sel){await point(p,sel);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(DRY?120:260)}
async function typeIn(p,sel,text){await tap(p,sel);await p.keyboard.type(text,{delay:DRY?5:95})}
async function section(p,s){await p.evaluate(s=>{const b=location.hash.slice(1).split('-')[0];location.hash=b+'-'+s},s);await p.waitForTimeout(500)}
async function wheel(p,dy,n=14){for(let i=0;i<n;i++){await p.mouse.wheel(0,dy/n);await p.waitForTimeout(DRY?5:45)}await p.waitForTimeout(DRY?80:400)}
// A scene is {pre, steps}. pre runs before the film starts (it is cut off); each step is {say, do, lead, gap}.
// lead: seconds of narration heard before the action starts ('end' = act as the sentence finishes).
async function scene(name,def){
  const steps=Array.isArray(def)?def:def.steps, pre=Array.isArray(def)?null:def.pre;
  const aud=steps.map(s=>s.say?voice(s.say):null);
  const dir=`${RAW}/${name}`;
  if(DRY)fs.mkdirSync(DRYDIR,{recursive:true});else{fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true})}
  const b=await chromium.launch({args:['--lang=en-GB'],env:{...process.env,LANG:'en_GB.UTF-8',LANGUAGE:'en_GB:en'}});
  const ctx=await b.newContext({viewport:{width:VW,height:VH},locale:'en-GB',timezoneId:'Europe/London',acceptDownloads:true,...(DRY?{}:{recordVideo:{dir,size:{width:VW,height:VH}}})});
  await require('../tests/fonts.js')(ctx);await ctx.addInitScript(CURSOR);
  const tv=Date.now();const p=await ctx.newPage();p.setDefaultTimeout(8000);await p.goto(FILE);await p.waitForTimeout(400);
  if(pre){await pre(p);await p.mouse.move(VW/2,VH*0.6);p._mx=VW/2;p._my=VH*0.6;await p.waitForTimeout(800)}
  const t0=Date.now(),offset=(t0-tv)/1000,tl=[];
  for(let i=0;i<steps.length;i++){const s=steps[i],a=aud[i];const start=(Date.now()-t0)/1000;const d=a?a.d:0.5;tl.push({start,wav:a?a.f:null,d:a?a.d:0,say:s.say||''});
    let lead=s.lead===undefined?0.9:(s.lead==='end'?Math.max(0,d-0.6):s.lead);if(DRY)lead=0;
    if(s.do){if(lead)await p.waitForTimeout(lead*1000);await s.do(p)}
    if(DRY){await p.waitForTimeout(450);await p.screenshot({path:`${DRYDIR}/${name}_${i}.jpg`,type:'jpeg',quality:82});
      console.log(name,i,'|',await p.evaluate(()=>location.hash+' | '+((document.querySelector('dialog[open] h2')||document.querySelector('h1'))?.textContent||'').trim()+' | toast: '+(()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.innerText.replace(/\s+/g,' ').trim():'-'})()),'|',s.say)}
    else{const endAt=start+d+(s.gap??0.8);const rem=endAt-(Date.now()-t0)/1000;if(rem>0)await p.waitForTimeout(rem*1000)}}
  if(!DRY)await p.waitForTimeout(900);
  const total=(Date.now()-t0)/1000-0.15;
  if(DRY){await ctx.close();await b.close();
    const n=steps.length,cols=2,fl=[...Array(n).keys()].map(i=>`${DRYDIR}/${name}_${i}.jpg`);
    cp.execFileSync('ffmpeg',['-y','-loglevel','error',...fl.flatMap(f=>['-i',f]),'-filter_complex',`${fl.map((_,i)=>`[${i}:v]scale=800:-1[s${i}]`).join(';')};${fl.map((_,i)=>`[s${i}]`).join('')}xstack=inputs=${n}:layout=${fl.map((_,i)=>`${(i%cols)*800}_${Math.floor(i/cols)*450}`).join('|')}:fill=white[v]`,'-map','[v]','-q:v','3',`${DRYDIR}/${name}.jpg`]);
    fl.forEach(f=>fs.unlinkSync(f));console.log(name,'dry run sheet',`${DRYDIR}/${name}.jpg`);return}
  const vid=p.video();await ctx.close();await b.close();
  const video=await vid.path();
  fs.writeFileSync(`${dir}/timeline.json`,JSON.stringify({video,total,offset,tl},null,1));
  console.log(name,'video',video,'length',total.toFixed(1),'offset',offset.toFixed(2));
}
module.exports={scene,tap,point,typeIn,section,wheel,voice,key,glide,DRY};
