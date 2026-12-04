import json,hashlib,urllib.request
from urllib.parse import urlsplit
from pathlib import Path
root=Path('.').resolve()
manifest=json.loads(Path('content/audio-models.json').read_text(encoding='utf-8'))
for entry in manifest:
 path=(root/entry['path']).resolve()
 if not path.is_relative_to(root):raise ValueError('Path outside workspace')
 if urlsplit(entry['url']).hostname not in ['github.com','raw.githubusercontent.com','huggingface.co','www.apache.org']:raise ValueError('Unexpected source host')
 if path.exists():
  if hashlib.sha256(path.read_bytes()).hexdigest()!=entry['sha256']:raise ValueError('Existing file checksum mismatch; not overwriting: '+entry['path'])
  print('Verified:',entry['path'],flush=True);continue
 path.parent.mkdir(parents=True,exist_ok=True);temp=path.with_suffix(path.suffix+'.download')
 with urllib.request.urlopen(entry['url'],timeout=60) as response,temp.open('wb') as out:
  while chunk:=response.read(1024*1024):out.write(chunk)
 if temp.stat().st_size!=entry['bytes'] or hashlib.sha256(temp.read_bytes()).hexdigest()!=entry['sha256']:raise ValueError('Release changed/checksum mismatch: '+entry['path'])
 temp.replace(path);print('Downloaded and verified:',entry['path'],flush=True)
