# Makes the narration: one WAV per line of the tutorial scripts, spoken by a neural British female voice (Kokoro "bf_emma").
# Files are named by a hash of the line's text, which is how the recorder (recorder.js) finds them.
# Run:  python3 -I voices.py     (lines already spoken are kept; only new or changed lines are made)
import os as _os; HERE=_os.path.dirname(_os.path.abspath(__file__))+'/'
import hashlib, json, os, re, subprocess, sys, time
import numpy as np, soundfile as sf
MODELS=HERE+'work/models/'
OUT=HERE+'work/voice/'; RAW=OUT+'raw/'
VOICE, LANG, SPEED, SENTENCE_PAUSE, CLAUSE_PAUSE = 'bf_emma', 'en-gb', 0.86, 0.5, 0.14
TARGET_LUFS=-16.0
os.makedirs(RAW, exist_ok=True)
dump=subprocess.run(['node','-e',"const S=require('./scenes.js');const o=[];for(const k in S){const st=Array.isArray(S[k])?S[k]:S[k].steps;st.forEach(s=>s.say&&o.push([k,s.say]))}console.log(JSON.stringify(o))"],capture_output=True,text=True,check=True,cwd=HERE)
lines=json.loads(dump.stdout)
key=lambda t: hashlib.md5(t.encode('utf-8')).hexdigest()[:12]
todo=[(s,t) for s,t in lines if not os.path.exists(RAW+key(t)+'.npy')]
print(len(lines),'lines,',len(todo),'to speak',flush=True)
if todo:
    from kokoro_onnx import Kokoro
    k=Kokoro(MODELS+'kokoro-v1.0.onnx',MODELS+'voices-v1.0.bin')
    for s,t in todo:
        t0=time.time(); a,sr=k.create(t,voice=VOICE,speed=SPEED,lang=LANG,sentence_pause=SENTENCE_PAUSE,clause_pause=CLAUSE_PAUSE)
        assert sr==24000
        np.save(RAW+key(t)+'.npy',a.astype(np.float32))
        print(f'{s:9s} {len(a)/sr:5.2f}s in {time.time()-t0:4.1f}s  {t}',flush=True)
SR=24000
clips={key(t):np.load(RAW+key(t)+'.npy') for _,t in lines}
# One gain for every line, so the voice is equally loud in all the videos: measured on all the speech joined together.
joined=np.concatenate([np.concatenate([c,np.zeros(int(.3*SR),np.float32)]) for c in clips.values()])
sf.write(OUT+'_all.wav',joined,SR,subtype='PCM_16')
r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',OUT+'_all.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True)
summ=r.stderr[r.stderr.rindex('Summary:'):]
I=float(re.search(r'I:\s*(-?[\d.]+) LUFS',summ).group(1))
gain=10**((TARGET_LUFS-I)/20)
print(f'measured {I} LUFS, gain x{gain:.2f}',flush=True)
fade=int(.012*SR); ramp=np.linspace(0,1,fade,dtype=np.float32)
total=0
for h,c in clips.items():
    c=c*gain; c[:fade]*=ramp; c[-fade:]*=ramp[::-1]
    peak=float(np.abs(c).max())
    if peak>0.97: c=np.tanh(c/0.97)*0.97   # gentle guard for a rare loud peak
    sf.write(OUT+h+'.wav',np.concatenate([np.zeros(int(.03*SR),np.float32),c,np.zeros(int(.05*SR),np.float32)]),SR,subtype='PCM_16')
    total+=len(c)/SR
os.remove(OUT+'_all.wav')
json.dump({key(t):{'scene':s,'text':t} for s,t in lines},open(OUT+'lines.json','w'),indent=1)
print(f'{len(clips)} lines written, {total:.0f}s of speech',flush=True)
