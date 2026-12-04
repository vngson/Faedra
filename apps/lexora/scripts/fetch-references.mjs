import { readFileSync,existsSync,mkdirSync,writeFileSync,renameSync,unlinkSync } from 'node:fs';
import { resolve,dirname,sep } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
const root=resolve('.'),manifest=JSON.parse(readFileSync('content/reference/manifest.json','utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const source of manifest){
  const path=resolve(root,source.path);
  if(!path.toLowerCase().startsWith((root+sep).toLowerCase()))throw Error('Đường dẫn nguồn vượt workspace');
  if(existsSync(path)){if(sha(readFileSync(path))!==source.sha256)throw Error(`File hiện có sai checksum, không ghi đè: ${source.path}`);console.log(`${source.id}: đã có, checksum đúng`);continue;}
  const res=await fetch(source.url,{signal:AbortSignal.timeout(60000)});if(!res.ok)throw Error(`HTTP ${res.status}: ${source.id}`);
  const downloaded=Buffer.from(await res.arrayBuffer());
  if(source.downloadSha256&&sha(downloaded)!==source.downloadSha256)throw Error(`Release ${source.id} đã đổi. Giữ manifest/bản backup cũ; cần audit và version mới, không nhận dữ liệu âm thầm.`);
  const bytes=source.url.endsWith('.gz')?gunzipSync(downloaded):downloaded;
  if(sha(bytes)!==source.sha256)throw Error(`Checksum sai: ${source.id}`);
  mkdirSync(dirname(path),{recursive:true});const temp=path+'.download';
  try{writeFileSync(temp,bytes,{flag:'wx'});renameSync(temp,path);}catch(e){if(existsSync(temp))unlinkSync(temp);throw e;}
  console.log(`${source.id}: tải và xác minh ${bytes.length} bytes`);
}
