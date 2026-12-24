// The eight tutorial scenes. Record one with: node videos/scenes.js <name>   (DRY=1 node videos/scenes.js <name> for a quick picture check)
const {scene,tap,point,typeIn,section,wheel}=require('./recorder.js');
const BK=__dirname+'/work/_backup.json';
// Opens the practice tournament at a chosen stage without showing it (used before the film starts).
const sample=async(p,st)=>{await p.locator('[data-a=sample]').first().click();await p.selectOption('#n_s',st);await p.locator('[data-a=mkSample]').first().click();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#toast [data-a=hideToast]')?.click())};
const onPage=(p,end)=>p.evaluate(e=>location.hash.endsWith('-'+e),end);
const S={
setup:[
 {say:'This is the Tournament desk. To run a new event, tap Set up a tournament.',lead:'end',do:async p=>{await tap(p,'[data-a=newT]');await p.waitForTimeout(500)}},
 {say:'Give the tournament a name and a date. The desk prints both on every sheet.',lead:0.5,do:async p=>{await typeIn(p,'#s_title','BATTS Under 15 Two Star');await p.waitForTimeout(300);await point(p,'#s_date');await p.fill('#s_date','2026-12-29')}},
 {say:'Choose the events. A ready set, such as Junior ages or Girls and boys, fills them in. Or type your own.',lead:1.6,do:async p=>{await tap(p,'[data-a=evSet] >> text=Junior ages');await p.waitForTimeout(1300);await tap(p,'[data-a=evSet] >> text=Girls and boys')}},
 {say:'Enter how many tables you have. The start time and the venue are under More choices.',lead:0.5,do:async p=>{await tap(p,'#s_tables');await p.keyboard.press('Control+A');await p.keyboard.type('6',{delay:95});await p.waitForTimeout(1100);await tap(p,'text=More choices');await p.waitForTimeout(500);await wheel(p,300)}},
 {say:'Then tap Create tournament. The desk opens, ready for the players.',lead:'end',do:async p=>{await tap(p,'[data-a=saveSetup]');await p.waitForTimeout(1000)}},
 {say:'Bring in the players from a spreadsheet, or type them in one at a time.',lead:0.8,do:async p=>{await point(p,'text=Import a list');await p.waitForTimeout(1500);await point(p,'text=Type in a player')}},
],
players:[
 {say:'To try the desk without real players, tap Practise first. It makes a sample tournament with made-up players.',lead:2.2,do:async p=>{await tap(p,'[data-a=sample]');await p.waitForTimeout(1200);await tap(p,'[data-a=mkSample]');await p.waitForTimeout(1500)}},
 {say:'The Players page lists everyone who has entered, with their club, their events and their rating points.',lead:0.3,do:async p=>{if(!(await onPage(p,'entries')))await tap(p,'a[href$="-entries"]');await p.waitForTimeout(1200);await wheel(p,360);await p.waitForTimeout(1200);await wheel(p,-360)}},
 {say:'Each player has a Paid box. Not paid shows who still has to pay.',lead:1.9,do:async p=>{await tap(p,'[data-a=flt] >> text=Not paid')}},
 {say:"Tap a name to change that player's details.",lead:0.4,do:async p=>{await tap(p,'button.pn[data-a=edit]');await p.waitForTimeout(2400);await tap(p,'#dlg [data-a=close]')}},
 {say:'A late entry is added with Add a player. Under More, a whole list can be brought in from a spreadsheet.',lead:0.5,do:async p=>{await tap(p,'[data-a=edit][data-id=""]');await p.waitForTimeout(2400);await tap(p,'#dlg [data-a=close]');await p.waitForTimeout(500);await tap(p,'main [data-a=dots]:has-text("More")');await p.waitForTimeout(400)}},
],
draw:{pre:async p=>{await sample(p,'0');await section(p,'draw')},steps:[
 {say:'The Draw page shows each event and how it will be played. Choices changes that.',lead:2.8,do:async p=>{await point(p,'[data-a=ev] >> nth=0')}},
 {say:'Tap Make both draws. The desk puts every player into a group, and gives each group a table.',lead:0.7,do:async p=>{await tap(p,'[data-a=allDraws]');await p.waitForTimeout(1500);await wheel(p,240)}},
 {say:'To swap two players, tap one and then the other. Club-mates in the same group are shown in red.',lead:1.0,do:async p=>{await tap(p,'[data-a=pickP] >> nth=1');await p.waitForTimeout(1100);await tap(p,'[data-a=pickP] >> nth=7');await p.waitForTimeout(600)}},
]},
checkin:{pre:async p=>{await sample(p,'1');await section(p,'checkin')},steps:[
 {say:'On the day, open Check in and tap each player as they arrive. The desk shows their group and their table.',lead:1.7,do:async p=>{await tap(p,'[data-a=ci]:not(:has(.bad)) >> nth=0');await p.waitForTimeout(600);await tap(p,'[data-a=ci]:not(:has(.bad)) >> nth=1')}},
 {say:'If someone has not paid, the desk asks. Choose Here, and paid now, or Here, not paid.',lead:0.8,do:async p=>{await tap(p,'[data-a=ci]:has(.bad) >> nth=0');await p.waitForTimeout(3000);await tap(p,'#dlg [data-a=ci2][data-k=both]')}},
 {say:'To find someone quickly, type part of their name.',lead:0.5,do:async p=>{const n=(await p.locator('[data-a=ci] b').nth(17).innerText()).replace(/[^A-Za-z ]/g,'').trim().split(' ')[0];await typeIn(p,'#cq',n.slice(0,4));await p.waitForTimeout(600)}},
 {say:'Still to come shows who has not arrived yet.',lead:0.3,do:async p=>{await tap(p,'#cq');await p.keyboard.press('Control+A');await p.keyboard.press('Backspace');await p.waitForTimeout(400);await tap(p,'[data-a=cf] >> text=Still to come')}},
]},
results:{pre:async p=>{await sample(p,'2');if(!(await onPage(p,'desk')))await section(p,'desk')},steps:[
 {say:'The Groups page shows every table and the match being played on it. When a match finishes, tap its table.',lead:'end',do:async p=>{await tap(p,'.tb[data-a=score] >> nth=0');await p.waitForTimeout(500)}},
 {say:'Type the points for each game. The desk shows who has won.',lead:0.5,do:async p=>{for(const [f,v] of [['g0a','11'],['g0b','7'],['g1a','11'],['g1b','9'],['g2a','11'],['g2b','5']])await typeIn(p,'#'+f,v);await p.waitForTimeout(500)}},
 {say:'Tap Save the result. The desk sends the next match to that table.',lead:0.9,do:async p=>{await tap(p,'#dlg [data-a=saveScore] >> nth=0');await p.waitForTimeout(900)}},
 {say:"Group results shows each group's table and its matches. A result can be corrected there at any time.",lead:0.6,do:async p=>{await tap(p,'.seg a:has-text("Group results")');await p.waitForTimeout(900)}},
]},
knockouts:{pre:async p=>{await sample(p,'3');await section(p,'knockouts')},steps:[
 {say:'When the groups are finished, the desk works out who goes through. Tap Draw both to make the knockouts.',lead:'end',do:async p=>{await tap(p,'[data-a=koAll]');await p.waitForTimeout(900)}},
 {say:'Free tables are yellow. Tap one, and the desk offers the next match and an umpire.',lead:1.4,do:async p=>{await tap(p,'.tb.wait >> nth=0');await p.waitForTimeout(600)}},
 {say:'Tap Send to table. When the match finishes, tap the table again to enter its result.',lead:0.9,do:async p=>{await tap(p,'#dlg [data-a=send]');await p.waitForTimeout(900)}},
 {say:'Brackets shows the draw for each event. The next round fills in by itself as the results come in.',lead:0.5,do:async p=>{await tap(p,'.seg a:has-text("Brackets")');await p.waitForTimeout(1300);await tap(p,'[data-a=ev] >> nth=0');await p.waitForTimeout(900)}},
]},
print:{pre:async p=>{await sample(p,'4');await section(p,'prizes')},steps:[
 {say:'When the last match has been played, the Prizes page lists the winners and their prizes.',lead:1.6,do:async p=>{await wheel(p,300);await p.waitForTimeout(1300);await wheel(p,-300)}},
 {say:'Print certificates makes a certificate for each winner and runner-up.',lead:0.2,do:async p=>{await point(p,'[data-a=pdf][data-k=certs]')}},
 {say:'Everything else to print is under Menu, then Print and save.',lead:0.5,do:async p=>{await tap(p,'[data-a=side]');await p.waitForTimeout(900);await tap(p,'a[href$="-print"]');await p.waitForTimeout(700)}},
 {say:'Tap PDF next to the sheet you want, such as the check-in register, the group sheets or the score slips.',lead:1.6,do:async p=>{await point(p,'[data-a=pdf] >> nth=0');await p.waitForTimeout(1500);await point(p,'[data-a=pdf] >> nth=2');await p.waitForTimeout(1300);await point(p,'[data-a=pdf] >> nth=3')}},
 {say:'Excel saves the whole tournament as one workbook. The results file lists every match with its scores.',lead:0.4,do:async p=>{await tap(p,'[data-a=xlsx]');await p.waitForTimeout(2600);await point(p,'[data-a=csv]')}},
]},
backup:{pre:async p=>{await sample(p,'2');await section(p,'print');await p.evaluate(()=>document.querySelector('[data-a=backup]')?.scrollIntoView({block:'center'}))},steps:[
 {say:'Keep a backup in case the tablet or computer fails. On the Print and save page, tap Save next to Backup.',lead:'end',do:async p=>{const[dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),tap(p,'[data-a=backup]')]);await dl.saveAs(BK);await p.waitForTimeout(600)}},
 {say:'To carry on with another device, open the desk there and tap Open a backup.',lead:1.2,do:async p=>{await p.evaluate(()=>{localStorage.clear();location.hash=''});await p.reload();await p.waitForTimeout(500);await p.mouse.move(p._mx+1,p._my);await p.waitForTimeout(1600);await tap(p,'[data-a=backupIn]');await p.waitForTimeout(700)}},
 {say:'Choose the backup file. The tournament opens with every player and result in place.',lead:0.6,do:async p=>{await point(p,'#bfile');await p.waitForTimeout(800);await p.setInputFiles('#bfile',BK);await p.waitForTimeout(1500)}},
 {say:'Use one device at a time for a tournament. Each device keeps its own copy.'},
]},
};
module.exports=S;
if(require.main===module)(async()=>{const n=process.argv[2];if(!S[n])throw new Error('There is no scene called '+n);await scene(n,S[n]);})().catch(e=>{console.error('ERR',e.message.slice(0,700));process.exit(1)});
