// Joins a recorded scene with its narration into one MP4 in out/.
// The part of the recording before the film starts (setting up the sample) is cut off; narration lines are placed at their step's start.
const fs=require('fs'),cp=require('child_process');
const name=process.argv[2];const T=JSON.parse(fs.readFileSync(`${__dirname}/work/raw/${name}/timeline.json`,'utf8'));
fs.mkdirSync(__dirname+'/work/out',{recursive:true});
const out=`${__dirname}/work/out/${name}.mp4`;
const off=T.offset||0,ss=Math.max(0,off-0.3),shift=off-ss,total=T.total+shift;
const inputs=['-ss',ss.toFixed(3),'-i',T.video];const parts=[];const labels=[];
T.tl.forEach(s=>{if(!s.wav)return;inputs.push('-i',s.wav);const ms=Math.round((s.start+shift)*1000);const k=labels.length;parts.push(`[${k+1}:a]aresample=48000,aformat=channel_layouts=mono,adelay=${ms}[a${k}]`);labels.push(`[a${k}]`)});
const fc=parts.join(';')+`;${labels.join('')}amix=inputs=${labels.length}:normalize=0:dropout_transition=0,alimiter=limit=0.89:level=false,apad[aout]`;
const args=['-y',...inputs,'-filter_complex',fc,'-map','0:v','-map','[aout]','-vf','scale=1280:720:flags=lanczos,fps=30,format=yuv420p','-c:v','libx264','-preset','medium','-crf','21','-c:a','aac','-b:a','128k','-ar','48000','-t',total.toFixed(3),'-movflags','+faststart','-loglevel','error',out+'.part.mp4'];
cp.execFileSync('ffmpeg',args,{stdio:'inherit'});fs.renameSync(out+'.part.mp4',out);
console.log(name,(fs.statSync(out).size/1e6).toFixed(2)+' MB',total.toFixed(1)+' s','cut',ss.toFixed(1)+' s');
