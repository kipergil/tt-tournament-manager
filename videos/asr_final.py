# Checks the finished videos by ear substitute: cuts each narration line out of the final sound track at the time it should play,
# and compares what a speech recogniser hears with the script. Also reports each video's loudness.
import os as _os; HERE=_os.path.dirname(_os.path.abspath(__file__))+'/'
import json, re, subprocess, sys, difflib, os, tempfile
import soundfile as sf, sherpa_onnx
M=HERE+'work/models/sherpa-onnx-whisper-base.en/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'base.en-encoder.onnx',decoder=M+'base.en-decoder.onnx',tokens=M+'base.en-tokens.txt',num_threads=2)
norm=lambda s:re.sub(r"[^a-z0-9' ]",' ',s.lower().replace('-',' ')).split()
tmp=tempfile.mkdtemp(dir=HERE+'work')
tot=bad=0
for name in 'setup players draw checkin results knockouts print backup'.split():
    T=json.load(open(HERE+f'work/raw/{name}/timeline.json')); off=T.get('offset',0); shift=off-max(0,off-0.3)
    mp4=HERE+f'work/out/{name}.mp4'
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',mp4,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    s=r[r.rindex('Summary:'):]; I=re.search(r'I:\s*(-?[\d.]+) LUFS',s).group(1); P=re.search(r'Peak:\s*(-?[\d.]+) dBFS',s).group(1)
    ends=[]
    for i,l in enumerate(T['tl']):
        a0=l['start']+shift-0.15; a1=l['start']+shift+l['d']+0.35; w=f'{tmp}/{name}_{i}.wav'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{max(0,a0):.3f}','-t',f'{a1-max(0,a0):.3f}','-i',mp4,'-vn','-ac','1','-ar','16000',w],check=True)
        x,sr=sf.read(w,dtype='float32'); st=rec.create_stream(); st.accept_waveform(sr,x); rec.decode_stream(st); heard=st.result.text.strip()
        ratio=difflib.SequenceMatcher(None,norm(l['say']),norm(heard)).ratio(); tot+=1
        nxt=T['tl'][i+1]['start'] if i+1<len(T['tl']) else T['total']
        gapafter=nxt-(l['start']+l['d'])
        flag='ok  ' if ratio>=0.9 and gapafter>0.3 else 'LOOK'
        if flag=='LOOK': bad+=1
        print(f'{flag} {name:9s} line {i+1} at {l["start"]+shift:5.1f}s  match {ratio:.2f}  pause after {gapafter:4.1f}s'+('' if flag=='ok  ' else f'\n       script: {l["say"]}\n       heard:  {heard}'))
    print(f'     {name}: loudness {I} LUFS, true peak {P} dBFS, length {T["total"]+shift:.1f}s')
print(f'{tot-bad} of {tot} lines in place and clear; {bad} to look at')
