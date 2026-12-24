// Shows a message at the top of the screen on phone and desktop, reports overlap with the header buttons, and checks the close button.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [w,h] of [[390,800],[1024,768]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600});await require('./fonts.js')(c);const p=await c.newPage();p.setDefaultTimeout(8000);
await p.goto('file://'+require('path').join(__dirname,'../dist/tournament-desk-offline.html'));await p.waitForTimeout(500);
await p.evaluate(()=>toast('Ada Lovelace is here, number 12',()=>{}));await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const t=document.getElementById('toast').getBoundingClientRect();const bs=[...document.querySelectorAll('header button, header a, #toFind, #toMenu')].filter(x=>x.offsetParent).map(x=>x.getBoundingClientRect()).filter(x=>x.right>t.left&&x.left<t.right&&x.bottom>t.top&&x.top<t.bottom).length;return{top:Math.round(t.top),bottom:Math.round(t.bottom),overlapsHeaderControls:bs,bottomOfScreenFree:innerHeight-t.bottom}});
console.log(w,JSON.stringify(r));await p.screenshot({path:`dist/check-toast${w}.png`});
await p.click('#toast .tclose');await p.waitForTimeout(100);console.log('hidden after close:',await p.evaluate(()=>document.getElementById('toast').hidden));await c.close()}
await b.close()})();
