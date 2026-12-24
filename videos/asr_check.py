# Listens back to every narration line with a speech recogniser and compares what it hears with the script.
# This stands in for a human ear: it catches wrong, missing or garbled words, not how pleasant the voice sounds.
import os as _os; HERE=_os.path.dirname(_os.path.abspath(__file__))+'/'
import json, re, sys, difflib
import numpy as np, soundfile as sf, sherpa_onnx
M=HERE+'work/models/sherpa-onnx-whisper-base.en/'
D=sys.argv[1] if len(sys.argv)>1 else HERE+'work/voice/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M+'base.en-encoder.onnx',decoder=M+'base.en-decoder.onnx',tokens=M+'base.en-tokens.txt',num_threads=2)
norm=lambda s:re.sub(r"[^a-z0-9' ]",' ',s.lower().replace('-',' ').replace('’',"'")).split()
lines=json.load(open(D+'lines.json'))
bad=0
for h,v in lines.items():
    a,sr=sf.read(D+h+'.wav',dtype='float32')
    st=rec.create_stream(); st.accept_waveform(sr,a); rec.decode_stream(st)
    heard=st.result.text.strip()
    w1,w2=norm(v['text']),norm(heard)
    ratio=difflib.SequenceMatcher(None,w1,w2).ratio()
    same=w1==w2
    if not same: bad+=1
    print(('OK   ' if same else 'DIFF ')+f"{v['scene']:9s} {len(a)/sr:5.2f}s {ratio:.2f}  "+(v['text'] if same else f"\n      script: {v['text']}\n      heard:  {heard}"))
print(f'{len(lines)-bad} of {len(lines)} lines heard word for word; {bad} differ')
