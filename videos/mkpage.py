# Rebuilds the feature sections of the videos page (site/index.html) from the list below; head, styles and header stay as they are.
import os as _os; HERE=_os.path.dirname(_os.path.abspath(__file__))+'/'
import html, re
V='2'  # goes into each video's file name, so a browser never shows an older copy
VER={"print":"3"}
F=[('setup','Set up','1. Set up a tournament','Name, date, events and tables.',['Start with Set up a tournament on the start page.','More choices holds the start time and the venue.']),
 ('players','Players','2. Players','Who has entered, and who has paid.',['Practise first makes a sample tournament to try things on.','Not paid shows who still has to pay.','Under More, Import a list brings in a whole spreadsheet.']),
 ('draw','Draw','3. Draw','Make the groups for every event at once.',['Make both draws puts every player into a group.','Tap two players, one after the other, to swap them.']),
 ('checkin','Check in','4. Check in','Tap each player as they arrive on the day.',['If someone has not paid, the desk asks.','Type part of a name to find someone quickly.','Still to come shows who has not arrived.']),
 ('results','Group results','5. Group results','Enter each result. The desk works out the points and the order.',['Tap a table to enter the result of its match.','Group results shows each group\'s table. A result can be corrected there.']),
 ('knockouts','Knockouts','6. Knockouts','Draw the knockouts once the groups are finished.',['Draw both makes the knockout matches.','Tap a yellow table to send the next match to it.','Brackets shows the draw for each event.']),
 ('print','Prizes and printing','7. Prizes and printing','The winners, the certificates and every sheet to print.',['Print and save is under Menu.','On the Group results page, Print lets you tick just the groups or matches you want.','Excel saves players, groups and results in one workbook.']),
 ('backup','Backup','8. Backup','Keep a copy in case a tablet or computer fails.',['Save, next to Backup on the Print and save page, makes the backup.','Open a backup, on the start page, carries on with another device.','Use one device at a time for a tournament.'])]
e=html.escape
p=HERE+'site/index.html'; s=open(p,encoding='utf8').read()
nav='<nav aria-label="Features">\n'+''.join(f'<a href="#{i}">{e(n)}</a>\n' for i,n,*_ in F)+'</nav>'
secs='\n'.join(f'''<section class="f" id="{i}" aria-labelledby="t-{i}">
<h2 id="t-{i}">{e(t)}</h2>
<p class="step">{e(st)}</p>
<video controls preload="metadata" src="/videos/{i}-{VER.get(i,V)}.mp4" aria-label="{e(t.split('. ',1)[1])}"></video>
<ul>{''.join(f'<li>{e(b)}</li>' for b in bl)}</ul>
</section>
''' for i,n,t,st,bl in F)
note='<p class="note">The videos are short and do not cover every detail. Open the Tournament desk and explore. Menu, then How to use this, has the full guide.</p>'
s=re.sub(r'<nav aria-label="Features">.*?</nav>',lambda m:nav,s,flags=re.S)
s=re.sub(r'<main>.*?</main>',lambda m:'<main>\n\n'+secs+'\n'+note+'\n</main>',s,flags=re.S)
open(p,'w',encoding='utf8').write(s)
print('sections',s.count('<section'),'videos',re.findall(r'src="([^"]+)"',s))
