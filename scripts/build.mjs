// Builds the website into public/.
import {mkdirSync,copyFileSync,readFileSync,readdirSync} from 'node:fs';
import {createServer} from 'node:http';
const out='public/',nm='node_modules/';
for(const d of['','vendor','guide','videos'])mkdirSync(out+d,{recursive:true});
for(const f of readdirSync('src'))copyFileSync('src/'+f,out+f);
for(const f of readdirSync('videos/site'))copyFileSync('videos/site/'+f,out+'videos/'+f);
copyFileSync(nm+'jspdf/dist/jspdf.umd.min.js',out+'vendor/jspdf.js');
copyFileSync(nm+'jspdf-autotable/dist/jspdf.plugin.autotable.min.js',out+'vendor/autotable.js');
copyFileSync(nm+'xlsx/dist/xlsx.full.min.js',out+'vendor/xlsx.js');
// Guide screenshots, taken from the desk itself with sample data. The guide still works without them.
try{
const {default:chromium}=await import('@sparticuz/chromium'),{default:pp}=await import('puppeteer-core');
const mime={html:'text/html',css:'text/css',js:'text/javascript'};
const srv=createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';try{r.setHeader('content-type',mime[f.split('.').pop()]||'image/webp');r.end(readFileSync(out+f))}catch{r.statusCode=404;r.end()}}).listen(4321);
const b=await pp.launch({args:chromium.args,executablePath:process.env.CHROME||await chromium.executablePath(),headless:'shell',defaultViewport:{width:1024,height:768}});
const p=await b.newPage();p.setDefaultTimeout(10000);
await p.evaluateOnNewDocument(()=>{const D=Date,off=new D(2026,11,29,11,50)-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}}});
await p.goto('http://localhost:4321/',{waitUntil:'networkidle2'});await p.addStyleTag({content:'#toast{display:none!important}'});
const wait=()=>new Promise(r=>setTimeout(r,250)),tap=async s=>{await p.waitForSelector(s);await p.$eval(s,e=>e.click());await wait()},go=async r=>{await p.evaluate(r=>{location.hash=r==='sample'?r:location.hash.slice(1).split('-')[0]+'-'+r},r);await wait();await p.evaluate(()=>scrollTo(0,0))},shot=(n,o={})=>p.screenshot({path:`${out}guide/${n}.webp`,type:'webp',quality:80,...o});
const sample=async(v,k)=>{await go('sample');await p.$eval('#n_s',(e,v)=>{e.value=v},v);await tap('main [data-a=mkSample]')};
await sample('0');await shot('entries');await go('draw');await tap('main [data-a=allDraws]');await shot('draw');
await go('checkin');for(let i=0;i<5;i++){await tap('.ci:not(.on)');if(await p.$('#dlg[open]'))await tap('#dlg [data-k=both]')}await shot('checkin');
await sample('2');await shot('tables');await tap('.tb[data-a=score]');for(const[i,x,v]of[[0,'b',7],[1,'a',9],[2,'b',5]]){await p.type(`#g${i}${x}`,String(v));await p.keyboard.press('Tab')}await wait();await shot('score');await tap('#dlg [data-a=close]');
await sample('3');await tap('main [data-a=koAll]');await tap('.tb.wait');await shot('call');await tap('#dlg [data-a=close]');
await sample('4');await shot('prizes');
await b.close();srv.close();console.log('Guide screenshots taken');
}catch(e){console.warn('Guide screenshots skipped:',e.message)}
process.exit(0);
