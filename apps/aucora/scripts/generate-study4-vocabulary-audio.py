"""Generate original English vocabulary audio using the project's pinned Kokoro model."""
import hashlib,json,re,argparse,os
from pathlib import Path
import numpy as np
import soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro
parser=argparse.ArgumentParser();parser.add_argument('--shard',type=int,default=0);parser.add_argument('--shards',type=int,default=1);args=parser.parse_args()
assert 1<=args.shards<=4 and 0<=args.shard<args.shards
root=Path(__file__).resolve().parents[1]
models={r['path']:r for r in json.loads((root/'content/audio-models.json').read_text())}
for name in ['kokoro-v1.0.int8.onnx','voices-v1.0.bin']:
 p=root/'runtime/tts'/name
 assert hashlib.sha256(p.read_bytes()).hexdigest()==models['runtime/tts/'+name]['sha256'],'Unverified TTS model'
options=ort.SessionOptions();options.intra_op_num_threads=2;options.inter_op_num_threads=1
model=Kokoro.from_session(ort.InferenceSession(str(root/'runtime/tts/kokoro-v1.0.int8.onnx'),sess_options=options,providers=['CPUExecutionProvider']),str(root/'runtime/tts/voices-v1.0.bin'))
base=root/'content/study4-vocabulary/audio.json'
output=base if args.shards==1 else root/'runtime/tts'/f'vocabulary-audio-{args.shard}.json'
manifest=json.loads(base.read_text())if base.exists()else{}
if output!=base and output.exists():manifest.update(json.loads(output.read_text()))
words=[w['headword']for lesson in json.loads((root/'content/study4-vocabulary/source-facts.json').read_text())['lists']for w in lesson['words']]
words=list(dict.fromkeys(words))
if args.shards>1:
 owned=set(words[args.shard::args.shards]);manifest={word:entry for word,entry in manifest.items()if word in owned}
for index,word in enumerate(words):
  if index%args.shards!=args.shard:continue
  # The verb refund needs final stress; isolated text can otherwise select the noun reading.
  phonemes={'refund':'ɹɪfˈʌnd','resume':'ɹɪzˈuːm','permit':'pˈɜːmɪt'}.get(word)
  settings={'text':word,'voice':'bf_emma','engine':'kokoro-onnx-0.6.1','modelSha256':models['runtime/tts/kokoro-v1.0.int8.onnx']['sha256'],'phonemes':phonemes,'speed':1}
  key=hashlib.sha256(json.dumps(settings,sort_keys=True).encode()).hexdigest();path=root/'assets/audio'/(key+'.wav');path.parent.mkdir(exist_ok=True)
  old=manifest.get(word)
  if old and old.get('id')==key and old.get('sha256') and path.exists():
   assert hashlib.sha256(path.read_bytes()).hexdigest()==old['sha256'],'Cached audio changed';continue
  try:
   samples,rate=model.create(phonemes or word,voice='bf_emma',speed=1,lang='en-gb',is_phonemes=bool(phonemes))
  except ValueError:
   # Some short words are completely removed by the runtime's silence trimmer.
   samples,rate=model.create(phonemes or word,voice='bf_emma',speed=1,lang='en-gb',is_phonemes=bool(phonemes),trim=False,sentence_pause=0,clause_pause=0)
  assert rate==24000 and len(samples)>2400 and np.isfinite(samples).all()and np.abs(samples).max()>0.001,'Invalid audio'
  temporary_audio=path.with_suffix(f'.{os.getpid()}.tmp.wav');sf.write(temporary_audio,samples,rate,subtype='PCM_16')
  try:os.link(temporary_audio,path)
  except FileExistsError:pass
  finally:temporary_audio.unlink()
  info=sf.info(path);assert info.samplerate==24000 and info.channels==1 and info.frames>2400
  manifest[word]={'id':key,'url':'/assets/audio/'+key+'.wav','sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'frames':info.frames,'sampleRate':info.samplerate,'status':'generated-unreviewed',**settings}
  temporary=output.with_suffix('.tmp');temporary.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');temporary.replace(output)
  print('Generated',word,flush=True)
print('Verified vocabulary audio:',len(manifest),flush=True)
