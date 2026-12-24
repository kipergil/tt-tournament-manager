// Contact sheet of a finished video: its first moment, then one frame from the end of each narration step, to compare picture and words.
const fs=require('fs'),cp=require('child_process');
const name=process.argv[2],dir=process.argv[3]||'out',outDir=process.argv[4]||'sheets';
const T=JSON.parse(fs.readFileSync(`${__dirname}/work/raw/${name}/timeline.json`,'utf8'));
const off=T.offset||0,shift=off-Math.max(0,off-0.3);
fs.mkdirSync(`${__dirname}/work/${outDir}`,{recursive:true});
const times=[0.35,...T.tl.map((s,i)=>(i+1<T.tl.length?T.tl[i+1].start-0.15:T.total-0.4)+shift)];
const tmp=times.map((t,i)=>{const f=`${__dirname}/work/${outDir}/_${name}_${i}.jpg`;cp.execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(Math.max(0,t)),'-i',`${__dirname}/work/${dir}/${name}.mp4`,'-frames:v','1','-vf','scale=800:-1','-q:v','3',f]);return f});
console.log(name,'frames at',times.map(t=>t.toFixed(1)).join(', '));
const n=tmp.length,cols=2;
cp.execFileSync('ffmpeg',['-y','-loglevel','error',...tmp.flatMap(f=>['-i',f]),'-filter_complex',`${tmp.map((_,i)=>`[${i}:v]`).join('')}xstack=inputs=${n}:layout=${tmp.map((_,i)=>`${(i%cols)*800}_${Math.floor(i/cols)*450}`).join('|')}:fill=white[v]`,'-map','[v]','-q:v','3',`${__dirname}/work/${outDir}/${name}.jpg`]);
tmp.forEach(f=>fs.unlinkSync(f));
