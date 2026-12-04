import json,hashlib,re,os,argparse
from pathlib import Path
import numpy as np
import soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro
from misaki.zh import ZHG2P
from tts_pronunciation import settings as pronunciation_settings,configure as configure_pronunciation,passages_for_audio
parser=argparse.ArgumentParser();parser.add_argument('--limit',type=int,default=0);parser.add_argument('--offline',action='store_true');parser.add_argument('--passages-only',action='store_true');parser.add_argument('--verify-cache',action='store_true');args=parser.parse_args()
if args.offline:
 import socket
 def deny(*a,**k):raise RuntimeError('Network disabled for offline audio generation')
 socket.socket.connect=deny;socket.socket.connect_ex=deny;socket.create_connection=deny
root=Path('assets/audio');root.mkdir(parents=True,exist_ok=True);mp=Path('content/audio-manifest.json')
manifest=json.loads(mp.read_text(encoding='utf-8')) if mp.exists() else {'schemaVersion':1,'engine':'kokoro-onnx 0.6.1','assets':{},'bindings':{}}
if args.verify_cache:
 for key,a in manifest['assets'].items():
  assert re.fullmatch(r'[a-f0-9]{64}',key) and a['path']==f'assets/audio/{key}.wav','Invalid cached audio path'
  file=Path(a['path']);assert hashlib.sha256(file.read_bytes()).hexdigest()==a['sha256'],'Cached asset checksum mismatch: '+key
  info=sf.info(file);assert info.samplerate==24000 and info.frames==a['frames'] and info.subtype=='PCM_16','Cached audio metadata mismatch: '+key
 for binding in manifest['bindings'].values():assert binding['assetId'] in manifest['assets'],'Missing full audio asset'
 print('Verified all cached WAV assets:',len(manifest['assets']),flush=True)
model_hashes={}
for record in json.loads(Path('content/audio-models.json').read_text(encoding='utf-8')):
 if record['path'].startswith('runtime/tts/'):
  data=Path(record['path']).read_bytes();actual=hashlib.sha256(data).hexdigest();assert actual==record['sha256'],'Model checksum mismatch: '+record['path'];model_hashes[Path(record['path']).name]=actual
models={};fingerprints={};g2p=None
for lang in ['en','zh']:
 name='kokoro-v1.0.int8.onnx' if lang=='en' else 'kokoro-v1.1-zh.int8.onnx';path=Path('runtime/tts')/name
 fingerprints[lang]=model_hashes[name]
 options=ort.SessionOptions();options.intra_op_num_threads=2;options.inter_op_num_threads=1
 if args.verify_cache:continue
 session=ort.InferenceSession(str(path),sess_options=options,providers=['CPUExecutionProvider'])
 models[lang]=Kokoro.from_session(session,'runtime/tts/voices-v1.0.bin' if lang=='en' else 'runtime/tts/voices-v1.1-zh.bin',vocab_config=None if lang=='en' else 'runtime/tts/config-zh.json')
g2p=None if args.verify_cache else ZHG2P(version='1.1')
if not args.verify_cache:configure_pronunciation()
voices={'en':['bf_emma','bm_george'],'zh':['zf_001','zf_002']}
for lang in voices:
 if not args.verify_cache:assert all(v in models[lang].get_voices() for v in voices[lang]),'Missing voice'
def save():
 tmp=mp.with_suffix('.tmp');tmp.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n');os.replace(tmp,mp)
def settings_for(text,lang,voice):
 return {'language':lang,'text':text,'voice':voice,'modelSha256':fingerprints[lang],'speed':1,'g2p':'misaki-0.9.4-zh1.1/espeakng-loader0.2.4','version':1,**pronunciation_settings(text,lang)}
def key_for(text,lang,voice):return hashlib.sha256(json.dumps(settings_for(text,lang,voice),ensure_ascii=False,sort_keys=True).encode()).hexdigest()
def render(text,lang,voice):
 settings=settings_for(text,lang,voice);key=key_for(text,lang,voice);file=root/(key+'.wav')
 if key in manifest['assets'] and file.exists():
  assert hashlib.sha256(file.read_bytes()).hexdigest()==manifest['assets'][key]['sha256'],'Cached audio checksum mismatch'
  return key
 if lang=='zh':
  phonemes,_=g2p(text)
  if not phonemes.strip():raise ValueError('No Chinese phonemes for '+text)
  data,sr=models[lang].create(phonemes,voice=voice,speed=1,is_phonemes=True)
 else:data,sr=models[lang].create(text,voice=voice,speed=1,lang='en-gb')
 assert sr==24000 and len(data)>2400 and np.isfinite(data).all() and np.abs(data).max()>0.001,'Invalid/silent audio'
 sf.write(str(file),data,sr,subtype='PCM_16')
 manifest['assets'][key]={**settings,**({'g2pPhonemes':phonemes} if lang=='zh' else {}),'path':file.as_posix(),'url':'/'+file.as_posix(),'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'sampleRate':sr,'frames':len(data),'seconds':round(len(data)/sr,3),'status':'generated-unreviewed','license':'Kokoro model Apache-2.0; synthetic output; see CONTENT_SOURCES.md'};save();return key
jobs=[];dictation_ids=set()
for path in sorted(Path('content/packs').glob('*.json')):
 p=json.loads(path.read_text(encoding='utf-8'))
 if p['id']=='lexora-legacy':continue
 langs={l['id']:l['language'] for l in p['lessons']}
 for passage in passages_for_audio(p):jobs.append((passage['id'],passage['text'],passage['language']))
 for q in p['exercises']:
  if q.get('audio'):jobs.append((q['id'],q['audio'],langs[q['lessonId']]))
  if q.get('format')=='dictation':dictation_ids.add(q['id'])
 # Vocabulary is generated as context sentences, avoiding short isolated utterances.
 for w in p['lexemes']:
  e=next(e for e in p['examples'] if e['id']==w['exampleIds'][0]);jobs.append((w['id'],e['text'],w['language']))
jobs.sort(key=lambda job:(-1 if job[0] in dictation_ids else 0 if job[0].endswith('-listening') else 1 if job[0].endswith('-reading') else 2 if '-q' in job[0] else 3,int(re.search(r'found-(\d+)',job[0])[1]) if re.search(r'found-(\d+)',job[0]) else 99,job[2]))
if args.passages_only:jobs=[j for j in jobs if j[0].endswith(('-listening','-reading'))]
count=0;failures={r['id']:r for r in manifest.get('failures',[])}
for binding,text,lang in jobs:
 binding_hash=hashlib.sha256(json.dumps({'text':text,'language':lang,'voices':voices[lang],'model':fingerprints[lang],'pipeline':1,**pronunciation_settings(text,lang)},sort_keys=True,ensure_ascii=False).encode()).hexdigest()
 old=manifest['bindings'].get(binding)
 expected=[]
 for line in text.splitlines():
  if not line.strip():continue
  line=line.strip();match=re.match(r'^([AB]):\s*(.+)$',line);speaker=0 if not match or match[1]=='A' else 1;spoken=match[2] if match else line
  expected.append(key_for(spoken,lang,voices[lang][speaker]))
 if old and old.get('segments')==expected:
  for key in expected:
   a=manifest['assets'][key];assert hashlib.sha256(Path(a['path']).read_bytes()).hexdigest()==a['sha256'],'Cached audio checksum mismatch'
  old['contentHash']=binding_hash;failures.pop(binding,None);manifest['failures']=list(failures.values());save();continue
 if args.verify_cache:
  if old:raise ValueError('Stale audio binding: '+binding)
  continue
 try:
  segments=[]
  for i,line in enumerate(text.splitlines()):
   line=line.strip()
   if not line:continue
   match=re.match(r'^([AB]):\s*(.+)$',line);speaker=0 if not match or match[1]=='A' else 1;spoken=match[2] if match else line
   # Mixed-script teaching text is not a trustworthy Mandarin pronunciation target.
   if lang=='zh' and re.search(r'[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùüǚ]',spoken):raise ValueError('mixed-script teaching passage: manual audio needed')
   key=render(spoken,lang,voices[lang][speaker]);segments.append(key)
  if not segments:raise ValueError('Empty audio')
  if len(segments)==1:full=segments[0]
  else:
   signature={'segments':segments,'pauseMs':400};full=hashlib.sha256(json.dumps(signature,sort_keys=True).encode()).hexdigest();file=root/(full+'.wav')
   arrays=[sf.read(root/(k+'.wav'),dtype='float32')[0] for k in segments];data=np.concatenate([np.concatenate((a,np.zeros(9600,dtype='float32'))) for a in arrays]);sf.write(str(file),data,24000,subtype='PCM_16');manifest['assets'][full]={'path':file.as_posix(),'url':'/'+file.as_posix(),'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'sampleRate':24000,'frames':len(data),'seconds':round(len(data)/24000,3),'status':'generated-unreviewed','language':lang,'text':text,**signature}
  manifest['bindings'][binding]={'assetId':full,'segments':segments,'status':'generated-unreviewed','contentHash':binding_hash};failures.pop(binding,None);manifest['failures']=list(failures.values());save();count+=1
  print('Generated binding:',binding,'new',count,'/',len(jobs),flush=True)
  if args.limit and count>=args.limit:break
 except Exception as e:failures[binding]={'id':binding,'error':str(e)};manifest['failures']=list(failures.values());save();print('Needs manual audio:',binding,str(e),flush=True)
manifest['failures']=list(failures.values())
save();print(json.dumps({'newBindings':count,'totalBindings':len(manifest['bindings']),'assets':len(manifest['assets']),'failures':len(failures)}),flush=True)
