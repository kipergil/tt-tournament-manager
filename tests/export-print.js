// Tests the Excel export and the print selection on a sample tournament with a draw and some results.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:800},hasTouch:true,isMobile:true,acceptDownloads:true});await require('./fonts.js')(c);const p=await c.newPage();p.setDefaultTimeout(8000);const er=[];p.on('pageerror',e=>er.push(e.message));
const W=t=>p.waitForTimeout(t||300),go=async r=>{await p.evaluate(r=>{location.hash=r==='sample'?r:location.hash.slice(1).split('-')[0]+'-'+r},r);await W(400)},tap=async s=>{await p.waitForSelector(s);await p.$eval(s,e=>e.click());await W()};
await p.goto('file://'+require('path').join(__dirname,'../dist/tournament-desk-offline.html'));await W(500);
await p.click('text=Practise first');await W(700);await p.$eval('#n_s',e=>{e.value='2'});await tap('main [data-a=mkSample]');await W(800);
await go('groups');
const n=await p.$$eval('[data-a=openPrint]',x=>x.length);console.log('print buttons on groups page:',n);
await tap('[data-a=openPrint]');console.log('dialog open:',await p.evaluate(()=>document.querySelector('#dlg').open),'groups:',await p.$$eval('.pg',x=>x.length),'matches:',await p.$$eval('.pm',x=>x.length));
await p.screenshot({path:'dist/check-dialog.png'});
// tick only the first group's sheets
await p.$eval('.pk[value=sheets]',e=>{e.checked=true});
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:20000}),tap('[data-a=printSel]')]);await dl.saveAs('dist/check-'+dl.suggestedFilename());console.log('pdf:',dl.suggestedFilename());
await W(800);
// slips for two matches only
await tap('[data-a=openPrint]');await W(300);await p.evaluate(()=>{document.querySelectorAll('.pk').forEach(x=>x.checked=x.value==='slips');document.querySelectorAll('.pm').forEach((x,i)=>x.checked=i<2)});
const [dl2]=await Promise.all([p.waitForEvent('download',{timeout:20000}),tap('[data-a=printSel]')]);await dl2.saveAs('dist/check-'+dl2.suggestedFilename());console.log('pdf2:',dl2.suggestedFilename());
// excel from the print page
await go('print');await W(300);const [dl3]=await Promise.all([p.waitForEvent('download',{timeout:20000}),tap('[data-a=xlsx]')]);await dl3.saveAs('dist/check-'+dl3.suggestedFilename());console.log('xlsx:',dl3.suggestedFilename());
console.log('page errors:',er);await b.close()})().catch(e=>{console.log('FAILED',e.message);process.exit(1)});
