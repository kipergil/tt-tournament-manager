// Checks the menu: what it lists in and out of a tournament, that every link opens its page and closes the menu,
// the exit button, and that headings and links look different. Run: node tests/menu.js
const {chromium}=require('playwright');let fails=0;const A=(c,m)=>{if(!c){console.log('FAIL',m);fails++}else console.log('ok  ',m)};
(async()=>{const b=await chromium.launch({args:['--lang=en-GB']});
for(const [w,h,scheme] of [[360,640,'light'],[390,844,'light'],[1024,768,'light'],[1024,768,'dark']]){
  const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme,hasTouch:true});await require('./fonts.js')(ctx);const p=await ctx.newPage();p.setDefaultTimeout(5000);const er=[];p.on('pageerror',e=>er.push(e.message));
  await p.goto(process.env.URL||'file://'+require('path').join(__dirname,'../dist/tournament-desk-offline.html'));await p.waitForTimeout(400);
  const W=(t=200)=>p.waitForTimeout(t),open=async()=>{await p.click('#toMenu');await W(350)},isOpen=()=>p.evaluate(()=>document.querySelector('#side').open),hash=()=>p.evaluate(()=>location.hash),
    links=()=>p.evaluate(()=>[...document.querySelectorAll('#side nav li a')].map(a=>a.textContent.trim())),heads=()=>p.evaluate(()=>[...document.querySelectorAll('#side nav h3')].map(a=>a.textContent.trim())),
    exit=()=>p.evaluate(()=>document.querySelector('#side .sx a')?.textContent.trim()||null),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const tag=`${w}px ${scheme}:`;
  // 1. Before any tournament is open
  await open();A(same(await links(),['How to use this','Video tutorials'])&&await exit()===null,`${tag} on the tournaments page the menu holds only the guide and the videos`);
  await p.click('#side li a');await W();A(!(await isOpen())&&await hash()==='#guide',`${tag} the guide opens and the menu closes`);
  await open();A(await exit()==='Back to all tournaments',`${tag} from the guide the menu offers the way back`);
  await p.click('#side .sx a');await W();A(!(await isOpen())&&await hash()==='#tournaments',`${tag} Back to all tournaments works`);
  // 2. Inside a tournament
  await p.click('main [data-a=sample]');await p.click('[data-a=mkSample]');await W(900);
  const id=await p.evaluate(()=>location.hash.slice(1).split('-')[0]),stored=()=>p.evaluate(id=>(localStorage['ttdesk2:'+id+':players']||'').length+'/'+(localStorage['ttdesk2:'+id+':matches']||'').length,id),before=await stored();
  await open();const L=await links();
  A(same(L,['Print and save','Big screen for the hall','Umpires','Table layout','Events','Name, date and place','How to use this','Video tutorials']),`${tag} the tournament menu lists its six pages, the guide and the videos`);
  A(same(await heads(),['Sample tournament 1','Help']),`${tag} two headings: the tournament and Help`);
  const txt=await p.evaluate(()=>document.querySelector('#side').innerText);
  A(!/New tournament/.test(txt)&&!L.includes('All tournaments'),`${tag} New tournament and All tournaments are no longer listed`);
  A(await exit()==='Exit to all tournaments'&&/Everything stays saved/.test(txt),`${tag} the Exit button is there, with its reassurance`);
  const look=await p.evaluate(()=>{const s=document.querySelector('#side'),h=s.querySelector('h3'),a=s.querySelector('li a'),x=s.querySelector('.sx a'),ch=getComputedStyle(h),ca=getComputedStyle(a),r=x.getBoundingClientRect(),sr=s.getBoundingClientRect();
    return{hbg:ch.backgroundColor,abg:ca.backgroundColor,hcol:ch.color,acol:ca.color,hfont:ch.fontFamily.split(',')[0],afont:ca.fontFamily.split(',')[0],chev:getComputedStyle(a,'::after').borderTopWidth,ah:a.getBoundingClientRect().height,xh:r.height,over:s.scrollWidth-s.clientWidth,xin:r.left>=sr.left&&r.right<=sr.right,xvis:r.bottom<=innerHeight,scrollable:s.scrollHeight>s.clientHeight}});
  A(look.hbg!==look.abg&&look.hcol!==look.acol&&look.hfont!==look.afont&&parseFloat(look.chev)>=2,`${tag} headings and links differ in background, colour and typeface, and links carry an arrow`);
  A(look.ah>=48&&look.xh>=48,`${tag} rows (${look.ah}px) and Exit (${look.xh}px) are big enough to tap`);
  A(look.over===0&&look.xin,`${tag} nothing spills out of the menu`);
  A(look.xvis||look.scrollable,`${tag} Exit is on screen${look.xvis?'':' after scrolling the menu'}`);
  await p.keyboard.press('Escape');await W();A(!(await isOpen()),`${tag} Escape closes the menu`);
  // 3. Every link opens its page and closes the menu
  let all=true;for(const [t,end] of [['Print and save','print'],['Umpires','umpires'],['Table layout','layout'],['Events','events'],['Name, date and place','details'],['How to use this','guide'],['Big screen for the hall','screen']]){
    await p.evaluate(id=>location.hash=id+'-desk',id);await W();await open();await p.click(`#side li a:has-text("${t}")`);await W(300);
    if(await isOpen()||await hash()!==`#${id}-${end}`){all=false;A(false,`${tag} ${t} opens its page (got ${await hash()})`)}}
  A(all,`${tag} all seven links open their pages and close the menu`);
  await p.evaluate(id=>location.hash=id+'-print',id);await W();await open();
  A(await p.evaluate(()=>{const a=document.querySelector('#side li a[aria-current]');return !!a&&a.textContent.trim()==='Print and save'&&getComputedStyle(a).borderLeftColor!==getComputedStyle(document.querySelector('#side li a:not([aria-current])')).borderLeftColor}),`${tag} the page you are on is marked`);
  // 4. Exit, then open the tournament again
  await p.locator('#side .sx a').scrollIntoViewIfNeeded();await p.tap('#side .sx a');await W(400);
  A(!(await isOpen())&&await hash()==='#tournaments'&&(await p.textContent('h1'))==='Choose a tournament',`${tag} Exit goes to the tournaments page`);
  await open();A(same(await links(),['How to use this','Video tutorials'])&&await exit()===null,`${tag} after exiting, the menu is the short one again`);await p.keyboard.press('Escape');await W();
  await p.click('main [data-a=openT]');await W(400);
  A((await hash()).startsWith('#'+id+'-')&&await stored()===before,`${tag} the tournament opens again with everything in place`);
  // 5. Keyboard: the Exit button can be reached and shows focus
  await open();for(let i=0;i<12;i++){await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement?.closest('.sx')))break}
  A(await p.evaluate(()=>{const e=document.activeElement;return !!e?.closest('.sx')&&getComputedStyle(e).outlineStyle!=='none'}),`${tag} Exit can be reached with the keyboard and shows a focus ring`);
  await p.keyboard.press('Enter');await W(300);A(await hash()==='#tournaments',`${tag} Enter on Exit works`);
  A(er.length===0,`${tag} no page errors${er.length?': '+er[0].slice(0,120):''}`);
  await ctx.close()}
await b.close();console.log(fails?`${fails} FAILED`:'MENU OK');process.exit(fails?1:0)})().catch(e=>{console.error('ERR',e.message.split('\n').slice(0,6).join('\n'));process.exit(1)});
