import type {ContentEntity} from '../lib/types';
import type {AddressInfo} from 'node:net';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {accountAuth} from '../lib/auth.js';
import { Store } from '../lib/store.js';
import {lanInterfaces,lanAccess,loopback} from '../lib/lan.js';
import {openCourses,byteRange,lessonReferenceMap} from '../lib/open-resources.js';
import { learningPath,reviewQueue,library,startDiagnostic,answerDiagnostic } from '../lib/learning-store.js';
import { createSharedLinks, linkedCurrent } from './shared-auth.ts';
import { study4View, answerStudy4 } from '../lib/study4-tutor.ts';
const files=new Map<string,string>([['/','index.html'],['/login','login.html'],['/login.js','login.js'],['/index.html','index.html'],...['styles.css','components.css','redesign.css','app.js','components.js','learning.js','assets/logo.svg','assets/favicon.svg','assets/logo.png','assets/emblem.webp','assets/heritage-pattern.svg'].map(f=>['/'+f,f] as [string,string])]);
export function createApp({database='runtime/aucora.sqlite',root=process.cwd(),seed=true,lan=null,portOverride=undefined}: {database?:string;root?:string;seed?:boolean;lan?:Parameters<typeof lanAccess>[0];portOverride?:number}={}){
  const access=lan?lanAccess(lan):null;
  const store=new Store(database,root);
  const legacyAuth=accountAuth(store.db);
  const sharedLinks=process.env.FAEDRA_INTEGRATED==='1'?createSharedLinks(process.env.FAEDRA_LINKS_PATH||resolve(root,'runtime/faedra-links.sqlite')):null;
  const auth=sharedLinks?{...legacyAuth,enabled:()=>true,current:req=>linkedCurrent(req,sharedLinks,store.db)}:legacyAuth;
  const supplements=openCourses(root),openFiles=new Map<string,any>(supplements.flatMap(g=>g.items.map(r=>[r.url,r])));
  const lessonReferences=lessonReferenceMap(root,supplements);
  if(seed){store.importLocalPacks();if(!store.profiles().length)store.createProfile('Gia đình');}
  const send=(res,data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
  async function body(req,limit=20*1024*1024){
    if(!req.headers['content-type']?.startsWith('application/json'))throw Error('Cần dữ liệu JSON');
    let bytes=0;const chunks=[];for await(const chunk of req){bytes+=chunk.length;if(bytes>limit)throw Error('Dữ liệu vượt 20 MB');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }
  const handler=async(req,res)=>{
    try{
      const host=req.headers.host||'';
      const port=portOverride??(server.address() as AddressInfo)?.port;
      const url=new URL(req.url,`http://${host}`),path=url.pathname,method=req.method;
      const pageNavigation=['GET','HEAD'].includes(method)&&['/','/index.html','/login'].includes(path)&&req.headers['sec-fetch-mode']==='navigate'&&req.headers['sec-fetch-dest']==='document';
      if((access?!access.allowedHost(host,port):!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))||req.headers.origin&&req.headers.origin!==`http://${host}`||(req.headers['sec-fetch-site']==='cross-site'&&!pageNavigation)||(access?!access.allowedPeer(req.socket.remoteAddress):!loopback(req.socket.remoteAddress))){send(res,{error:'Chỉ chấp nhận truy cập cùng nguồn từ máy chủ hoặc mạng LAN đã chọn'},403);return;}
      const secured=auth.enabled(),account=secured?auth.current(req):null;
      if(sharedLinks&&['/api/auth/login','/api/auth/logout'].includes(path)){
        send(res,{error:'Dùng đăng nhập và đăng xuất chung của Faedra.'},403);return;
      }
      if(secured&&path==='/api/auth/login'&&method==='POST'){
        if(req.headers.origin!==`http://${host}`){send(res,{error:'Nguồn đăng nhập không hợp lệ'},403);return;}
        const data=await body(req,4096),result=await auth.login(req.socket.remoteAddress,data.username,data.password);
        if(result.cookie)res.setHeader('Set-Cookie',result.cookie);
        send(res,result.status===200?{ok:true}:{error:'Không đăng nhập được'},result.status);return;
      }
      if(secured&&path==='/api/auth/logout'&&method==='POST'){
        if(req.headers.origin!==`http://${host}`){send(res,{error:'Nguồn không hợp lệ'},403);return;}
        res.setHeader('Set-Cookie',auth.logout(req));send(res,{ok:true});return;
      }
      const publicFile=['/login','/login.js','/styles.css','/components.css','/redesign.css','/assets/logo.svg','/assets/favicon.svg','/assets/logo.png','/assets/emblem.webp','/assets/heritage-pattern.svg'].includes(path)||/^\/assets\/fonts\/BeVietnamPro-(Regular|Medium|SemiBold|Bold)\.ttf$/.test(path);
      if(secured&&!account&&!publicFile){
        if(path==='/'||path==='/index.html'){res.writeHead(302,{'Location':'/login','Cache-Control':'no-store'});res.end();}
        else send(res,{error:'Vui lòng đăng nhập'},401);return;
      }
      if(path==='/api/auth/me'&&method==='GET'){send(res,{enabled:secured,account,email:typeof req.headers['x-faedra-email']==='string'?req.headers['x-faedra-email']:null,study4Enrolled:!!account&&!!store.db.prepare('SELECT 1 FROM study_tutor WHERE profile_id=?').get(account.profileId)});return;}
      const tutorMatch=path.match(/^\/api\/profiles\/([^/]+)\/study4$/);
      if(tutorMatch){
        if(!account||account.profileId!==tutorMatch[1]){send(res,{error:'Đăng nhập đúng tài khoản để học khóa riêng.'},403);return;}
        if(method==='GET')send(res,study4View(store,account.profileId));
        else if(method==='POST')send(res,answerStudy4(store,account.profileId,await body(req,4096)));
        else send(res,{error:'Phương thức không hợp lệ.'},405);
        return;
      }
      if(account){
        if(path==='/api/profiles'&&method==='GET'){send(res,[store.profile(account.profileId)]);return;}
        if(path.startsWith('/api/profiles/')&&path.split('/')[3]!==account.profileId){send(res,{error:'Không có quyền truy cập hồ sơ này'},403);return;}
        if(path==='/api/backup'&&method==='GET'){const snapshot=store.exportProgress();snapshot.profiles=snapshot.profiles.filter(p=>p.id===account.profileId);send(res,snapshot);return;}
        if(path==='/api/migration-receipts'&&method==='GET'){send(res,[]);return;}
        if(['/api/migrate-v1','/api/restore','/api/profiles'].includes(path)&&method!=='GET'){send(res,{error:'Quản lý hồ sơ và khôi phục dữ liệu trên máy chủ'},403);return;}
      }
      if(['GET','HEAD'].includes(method)&&openFiles.has(path)){
        const item=openFiles.get(path),data=await readFile(resolve(root,item.path)),range=byteRange(req.headers.range,data.length);
        const headers={'Content-Type':item.kind==='pdf'?'application/pdf':'audio/mpeg','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'};
        if(range===false){res.writeHead(416,{...headers,'Content-Range':`bytes */${data.length}`});res.end();return;}
        if(range){res.writeHead(206,{...headers,'Content-Range':`bytes ${range.start}-${range.end}/${data.length}`,'Content-Length':range.end-range.start+1});res.end(method==='HEAD'?undefined:data.subarray(range.start,range.end+1));}
        else{res.writeHead(200,{...headers,'Content-Length':data.length});res.end(method==='HEAD'?undefined:data);}return;
      }
      if(['GET','HEAD'].includes(method)&&/^\/assets\/audio\/[a-f0-9]{64}\.wav$/.test(path)){
        const data=await readFile(resolve(root,path.slice(1))),range=byteRange(req.headers.range,data.length);
        const headers={'Content-Type':'audio/wav','Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'};
        if(range===false){res.writeHead(416,{...headers,'Content-Range':`bytes */${data.length}`});res.end();return;}
        if(range){res.writeHead(206,{...headers,'Content-Range':`bytes ${range.start}-${range.end}/${data.length}`,'Content-Length':range.end-range.start+1});res.end(method==='HEAD'?undefined:data.subarray(range.start,range.end+1));}
        else{res.writeHead(200,{...headers,'Content-Length':data.length});res.end(method==='HEAD'?undefined:data);}return;
      }
      if(['GET','HEAD'].includes(method)&&/^\/assets\/study4-scenes\/[a-z0-9-]+\.svg$/.test(path)){
        const data=await readFile(resolve(root,path.slice(1)));res.writeHead(200,{'Content-Type':'image/svg+xml','Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(method==='HEAD'?undefined:data);return;
      }
      if(method==='GET'&&/^\/assets\/fonts\/BeVietnamPro-(Regular|Medium|SemiBold|Bold)\.ttf$/.test(path)){
        const data=await readFile(resolve(root,path.slice(1)));res.writeHead(200,{'Content-Type':'font/ttf','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'});res.end(data);return;
      }
      if(!path.startsWith('/api/')){
        const file=files.get(path);if(!file||!['GET','HEAD'].includes(method)){send(res,{error:'Không tìm thấy'},404);return;}
        const mime=file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.png')?'image/png':file.endsWith('.webp')?'image/webp':'text/html';
        const data=await readFile(resolve(root,file));res.writeHead(200,{'Content-Type':mime.startsWith('image/')?mime:mime+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(method==='HEAD'?undefined:data);return;
      }
      if(method==='GET'&&path==='/api/catalog'){
        const counts=store.db.prepare("SELECT language,level,json_extract(data,'$.type') AS type,COUNT(*) AS count FROM exercises GROUP BY language,level,type").all();
        send(res,{...store.curriculum,counts,packs:store.db.prepare('SELECT id,version,checksum FROM packs').all(),references:store.db.prepare('SELECT source,entry_count FROM reference_imports').all()});return;
      }
      if(method==='GET'&&path==='/api/open-courses'){send(res,supplements);return;}
      if(path==='/api/profiles'){if(method==='GET')send(res,store.profiles());else if(method==='POST'){const data=await body(req);send(res,store.createProfile(data.name,data.preferences));}else throw Error('Phương thức không hợp lệ');return;}
      if(path==='/api/migrate-v1'&&method==='POST'){send(res,store.migrateLegacy(await body(req)));return;}
      if(path==='/api/audio-map'&&method==='GET'){
        let audio:ContentEntity={bindings:{},assets:{}};try{audio=JSON.parse(readFileSync(resolve(root,'content/audio-manifest.json'),'utf8'));}catch{}
        const map=Object.fromEntries(Object.entries(audio.bindings as Record<string,any>).filter(([,b])=>audio.assets[b.assetId]&&!audio.assets[b.assetId].pronunciationRevisionSuperseded&&b.segments.every(k=>audio.assets[k]&&!audio.assets[k].pronunciationRevisionSuperseded)).map(([id,b])=>[id,{url:audio.assets[b.assetId].url,segments:b.segments.map(k=>audio.assets[k].url),status:b.status}]));
        for(const row of store.db.prepare("SELECT data FROM exercises WHERE json_extract(data,'$.type')='listen'").all()){
          const q=JSON.parse(row.data),passageId=q.lessonId+'-listening';
          if(!map[q.id]&&map[passageId]&&q.audio===store.entity('passages',passageId)?.text)map[q.id]=map[passageId];
        }
        send(res,map);return;
      }
      if(path==='/api/library'&&method==='GET'){const args:ContentEntity=Object.fromEntries(url.searchParams);for(const k of ['limit','offset'])if(k in args)args[k]=Number(args[k]);send(res,library(store,args));return;}
      if(path==='/api/migration-receipts'&&method==='GET'){send(res,store.db.prepare('SELECT profile_id,report FROM legacy_imports').all().map(r=>({profileId:r.profile_id,...JSON.parse(r.report)})));return;}
      if(path==='/api/backup'&&method==='GET'){send(res,store.exportProgress());return;}
      if(path==='/api/restore'&&method==='POST'){send(res,store.restoreProgress(await body(req)));return;}
      if(path==='/api/lessons'&&method==='GET'){send(res,store.listLessons(url.searchParams.get('language'),url.searchParams.get('level'),(url.searchParams.get('q')||'').slice(0,120)));return;}
      if(path.startsWith('/api/lessons/')&&method==='GET'){const lesson=store.lesson(decodeURIComponent(path.slice(13)));send(res,{...lesson,references:lessonReferences[lesson.id]||[]});return;}
      if(path==='/api/questions'&&method==='GET'){const args:ContentEntity=Object.fromEntries(url.searchParams);for(const k of ['limit','offset'])if(k in args)args[k]=Number(args[k]);send(res,store.questions(args));return;}
      if(path==='/api/dictionary'&&method==='GET'){
        const q=(url.searchParams.get('q')||'').trim(),source=url.searchParams.get('source')||'cc-cedict';
        if(!q||q.length>80||!['cmudict','cc-cedict'].includes(source))throw Error('Từ tra không hợp lệ');
        const rows=source==='cmudict'?store.db.prepare('SELECT data FROM reference_entries WHERE source=? AND entry_key=? LIMIT 20').all(source,q.toLowerCase()):store.db.prepare("SELECT data FROM reference_entries WHERE source=? AND (json_extract(data,'$.simplified')=? OR json_extract(data,'$.traditional')=?) LIMIT 20").all(source,q,q);
        send(res,{source,items:rows.map(r=>JSON.parse(r.data)),notice:source==='cmudict'?'CMUdict · BSD-2-Clause · ARPAbet giọng Mỹ, không phải IPA.':'CC-CEDICT contributors / MDBG · CC BY-SA 4.0 · nghĩa tiếng Anh, chưa phải giáo trình tiếng Việt.'});return;
      }
      const match=path.match(/^\/api\/profiles\/([^/]+)\/(state|preferences|session|attempts|bookmarks|path|review|diagnostics)$/);
      if(match){const [,id,action]=match;
        if(action==='state'&&method==='GET')send(res,store.state(id));
        else if(action==='path'&&method==='GET')send(res,learningPath(store,id));
        else if(action==='review'&&method==='GET')send(res,reviewQueue(store,id,url.searchParams.get('date')));
        else if(action==='diagnostics'&&method==='POST'){const data=await body(req);send(res,data.diagnosticId?answerDiagnostic(store,id,data):startDiagnostic(store,id));}
        else if(action==='preferences'&&method==='PUT')send(res,store.updatePreferences(id,await body(req)));
        else if(action==='session'&&method==='POST')send(res,store.session(id,await body(req)));
        else if(action==='attempts'&&method==='POST')send(res,store.attempt(id,await body(req)));
        else if(action==='bookmarks'&&method==='GET')send(res,store.savedQuestions(id,{limit:Number(url.searchParams.get('limit')||12),offset:Number(url.searchParams.get('offset')||0),q:url.searchParams.get('q')||''}));
        else if(action==='bookmarks'&&method==='PUT'){const data=await body(req);send(res,store.bookmark(id,data.questionId,data.saved));}
        else throw Error('Phương thức không hợp lệ');return;
      }
      send(res,{error:'Không tìm thấy'},404);
    }catch(error){send(res,{error:error.message},400);}
  };
  const server=createServer(handler);
  server.on('close',()=>{store.close();sharedLinks?.close();});return {server,store,handler,auth,legacyAuth,sharedLinks};
}
