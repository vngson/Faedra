"""Synthesize authored listening scripts; no source-site recordings are downloaded."""
import argparse,hashlib,json,re,os
from pathlib import Path
import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro
p=argparse.ArgumentParser();p.add_argument('--jobs',required=True);p.add_argument('--shards',type=int,default=1);p.add_argument('--shard',type=int,default=0);args=p.parse_args()
assert 1<=args.shards<=4 and 0<=args.shard<args.shards
root=Path(__file__).resolve().parents[1];jobs=json.loads(Path(args.jobs).read_text());base=root/'content/study4-speech-audio.json';output=root/'runtime/tts'/f'speech-{Path(args.jobs).stem}-{args.shard}.json'
records=json.loads(base.read_text())if base.exists()else{}
if output.exists():records.update(json.loads(output.read_text()))
models={r['path']:r for r in json.loads((root/'content/audio-models.json').read_text())}
for name in ['kokoro-v1.0.onnx','voices-v1.0.bin']:
 file=root/'runtime/tts'/name;assert hashlib.sha256(file.read_bytes()).hexdigest()==models['runtime/tts/'+name]['sha256'],'Changed model'
options=ort.SessionOptions();options.intra_op_num_threads=2;options.inter_op_num_threads=1
model=Kokoro.from_session(ort.InferenceSession(str(root/'runtime/tts/kokoro-v1.0.onnx'),sess_options=options,providers=['CPUExecutionProvider']),str(root/'runtime/tts/voices-v1.0.bin'))
for i,job in enumerate(jobs):
 if i%args.shards!=args.shard or re.fullmatch(r'dictation-\d+-whole-audio',job['id']):continue
 text=job['text'];settings={'text':text,'engine':'kokoro-onnx-0.6.1','voice':'bf_emma,bm_george','modelSha256':models['runtime/tts/kokoro-v1.0.onnx']['sha256'],'speed':1,'version':2 if job['kind']=='dialogue' else 1}
 key=hashlib.sha256(json.dumps(settings,sort_keys=True).encode()).hexdigest();path=root/'assets/audio'/(key+'.wav');old=records.get(job['id'])
 old_path=root/old['url'].lstrip('/') if old and re.fullmatch(r'/assets/audio/[a-f0-9]{64}\.wav',old.get('url','')) else None
 allowed_models={models['runtime/tts/'+name]['sha256'] for name in ['kokoro-v1.0.onnx','kokoro-v1.0.int8.onnx']}
 if old_path and old_path.exists() and old.get('modelSha256') in allowed_models and all(old.get(field)==settings[field] for field in ['text','engine','voice','speed','version']):
  assert hashlib.sha256(old_path.read_bytes()).hexdigest()==old['sha256'];continue
 chunks=[];speaker_voices={}
 for line in text.splitlines():
  if not line.strip():continue
  # Assign distinct voices to role labels, while keeping the role names out of the sound.
  match=re.match(r'^(Woman|Man|W\d*|M\d*|Speaker\s*[A-Z0-9]+|[A-Z][a-z]+)\s*:\s*(.+)$',line)
  voice='bf_emma';spoken=line
  if match:
   label,spoken=match.groups()
   if label not in speaker_voices:
    speaker_voices[label]='bm_george' if re.fullmatch(r'Man|M\d*',label) else 'bf_emma' if re.fullmatch(r'Woman|W\d*',label) else ('bf_emma' if len(speaker_voices)%2==0 else 'bm_george')
   voice=speaker_voices[label]
  try:samples,rate=model.create(spoken,voice=voice,speed=1,lang='en-gb')
  except ValueError:samples,rate=model.create(spoken,voice=voice,speed=1,lang='en-gb',trim=False,sentence_pause=0,clause_pause=0)
  assert rate==24000 and len(samples)>2400 and np.isfinite(samples).all()and np.abs(samples).max()>0.001,'Invalid spoken line: '+job['id']
  chunks.extend([samples,np.zeros(7200,dtype=np.float32)])
 samples=np.concatenate(chunks);temporary=path.with_suffix(f'.{os.getpid()}.tmp.wav');sf.write(temporary,samples,24000,subtype='PCM_16');
 try:os.link(temporary,path)
 except FileExistsError:pass
 finally:temporary.unlink()
 info=sf.info(path);assert info.samplerate==24000 and info.channels==1 and info.frames>2400
 records[job['id']]={'assetId':key,'url':'/assets/audio/'+key+'.wav','sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'sampleRate':24000,'frames':info.frames,'seconds':round(info.frames/24000,2),'status':'generated-unreviewed',**settings}
 temp=output.with_suffix('.tmp');temp.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n');temp.replace(output)
 print('Generated',job['id'],flush=True)
# Reuse the exact sentence recordings for the whole passage, with pauses between sentences.
for shard in (root/'runtime/tts').glob('speech-*.json'):
 records.update(json.loads(shard.read_text()))
for job in jobs:
 match=re.fullmatch(r'dictation-(\d+)-whole-audio',job['id'])
 if not match:continue
 parts=[records.get(f'dictation-{match[1]}-sentence-{n}-audio') for n in range(1,4)]
 if not all(parts):continue
 settings={'text':job['text'],'engine':'pcm-concatenation','voice':'bf_emma,bm_george','speed':1,'version':2,'renderMode':'concatenated-sentences','sourceAssets':[part['assetId']for part in parts],'sourceModelSha256':sorted({part['modelSha256']for part in parts})}
 key=hashlib.sha256(json.dumps(settings,sort_keys=True).encode()).hexdigest();path=root/'assets/audio'/(key+'.wav')
 old=records.get(job['id'])
 if old and old.get('assetId')==key and path.exists():
  assert hashlib.sha256(path.read_bytes()).hexdigest()==old['sha256'];continue
 chunks=[]
 for part in parts:
  samples,rate=sf.read(root/part['url'].lstrip('/'),dtype='float32');assert rate==24000
  chunks.extend([samples,np.zeros(7200,dtype=np.float32)])
 samples=np.concatenate(chunks);temporary=path.with_suffix(f'.{os.getpid()}.tmp.wav');sf.write(temporary,samples,24000,subtype='PCM_16');
 try:os.link(temporary,path)
 except FileExistsError:pass
 finally:temporary.unlink()
 info=sf.info(path);assert info.samplerate==24000 and info.channels==1 and info.frames>2400
 records[job['id']]={'assetId':key,'url':'/assets/audio/'+key+'.wav','sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'sampleRate':24000,'frames':info.frames,'seconds':round(info.frames/24000,2),'status':'generated-unreviewed',**settings}
 temp=output.with_suffix('.tmp');temp.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n');temp.replace(output)
 print('Assembled',job['id'],flush=True)
print('Speech shard complete',args.shard,flush=True)
