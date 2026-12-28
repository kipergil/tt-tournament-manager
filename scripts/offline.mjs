// Builds dist/tournament-desk-offline.html: the whole desk in one file. Run "npm run build" first (it makes the guide pictures).
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
const rd=f=>readFileSync(f,'utf8'),P='public/';
if(!existsSync(P+'vendor/jspdf.js')){console.error('Run "npm run build" first.');process.exit(1)}
const pics=Object.fromEntries((existsSync(P+'guide')?readdirSync(P+'guide'):[]).map(f=>[f.replace('.webp',''),'data:image/webp;base64,'+readFileSync(P+'guide/'+f).toString('base64')]));
const libs=['jspdf','autotable','xlsx'].map(n=>'<script>'+rd(P+`vendor/${n}.js`).replace(/<\/script/gi,'<\\/script')+'</script>').join('');
const js=['core','store','app','guide','act','pdf'].map(n=>rd(`src/${n}.js`)).join('\n').replace('src="guide/${img}.webp"','src="${GIMG[img]}"').replace('href="videos/index.html"','href="https://tt-tournament-manager.vercel.app/videos"').replace('const GSEC=',()=>'const GIMG='+JSON.stringify(pics)+';const GSEC=');
let h=rd('src/index.html').replace(/<!-- Umami[^>]*-->\s*<script async[^>]*><\/script>\s*/,'');
h=h.replace(/<link[^>]*href="desk\.css"[^>]*>/,()=>'<style>'+rd('src/desk.css')+'</style>');
const i=h.indexOf('<script src="core.js">'),j=h.lastIndexOf('</script>')+9;
h=h.slice(0,i)+libs+'<script>{'+js+'\n}</script>'+h.slice(j);
mkdirSync('dist',{recursive:true});writeFileSync('dist/tournament-desk-offline.html',h);console.log('dist/tournament-desk-offline.html',(h.length/1e6).toFixed(1)+' MB');
