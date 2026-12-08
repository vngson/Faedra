import {applications} from '../packages/navigation/src/apps.ts';
import {readFileSync,writeFileSync,existsSync,statSync,mkdirSync,openSync,closeSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseEnv} from 'node:util';
import {randomBytes} from 'node:crypto';
import {spawn,spawnSync} from 'node:child_process';
import {connect} from 'node:net';
import {localConfig,localPeer} from '../packages/auth/src/local.ts';
import {createFamilyGateway} from './family-gateway.mjs';
import {networkInterfaces} from 'node:os';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),directory=resolve(root,'.test-artifacts/integration'),configFile=resolve(directory,'config.json');
function readConfig(workspace=root){const file=resolve(workspace,'.test-artifacts/integration/config.json');if(!existsSync(file))throw Error('Chạy pnpm family:configure --owner-email <email Perlora> trước.');return JSON.parse(readFileSync(file,'utf8'));}
export function environment(workspace=root){
  const config=readConfig(workspace),source=parseEnv(readFileSync(resolve(workspace,'apps/perlora/.env'),'utf8'));
  for(const file of ['apps/home/runtime/faedra.sqlite','apps/lexora/runtime/lexora.sqlite']){
    const path=resolve(workspace,file);
    if(!existsSync(path)||!statSync(path).isFile()||statSync(path).size===0)throw Error(`Chưa có dữ liệu ${file}. Phục hồi checkpoint trước khi chạy; không tự tạo database rỗng.`);
  }
  const env={...process.env,FAEDRA_INTEGRATED:'1',NEXT_PUBLIC_FAEDRA_INTEGRATED:'1',FAEDRA_OWNER_ID:config.ownerId,FAEDRA_GATEWAY_KEY:config.gatewayKey,NEXT_PUBLIC_SUPABASE_URL:source.NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY:source.NEXT_PUBLIC_SUPABASE_ANON_KEY,FAEDRA_DATABASE_PATH:resolve(workspace,'apps/home/runtime/faedra.sqlite'),LEXORA_DATABASE_PATH:resolve(workspace,'apps/lexora/runtime/lexora.sqlite'),FAEDRA_LINKS_PATH:resolve(workspace,'apps/lexora/runtime/faedra-links.sqlite'),NEXT_TELEMETRY_DISABLED:'1'};
  localConfig(env);return env;
}
const busy=port=>new Promise(resolve=>{const socket=connect({host:'127.0.0.1',port});const done=result=>{socket.destroy();resolve(result);};socket.once('connect',()=>done(true));socket.once('error',()=>done(false));socket.setTimeout(1000,()=>done(false));});
if(import.meta.main){
const action=process.argv[2]??'start';
if(action==='configure'){
  const email=process.argv[process.argv.indexOf('--owner-email')+1];if(!process.argv.includes('--owner-email')||!email?.includes('@'))throw Error('Cần --owner-email, không nhập mật khẩu vào lệnh.');
  const source=parseEnv(readFileSync(resolve(root,'apps/perlora/.env'),'utf8'));
  const response=await fetch(source.NEXT_PUBLIC_SUPABASE_URL+'/auth/v1/admin/users?per_page=1000',{headers:{apikey:source.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+source.SUPABASE_SERVICE_ROLE_KEY},signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('Không đọc được danh sách tài khoản hiện tại. Chưa sửa cấu hình.');
  const matches=(await response.json()).users.filter(user=>user.email?.toLowerCase()===email.toLowerCase());
  if(matches.length!==1)throw Error('Không tìm được duy nhất tài khoản đã chọn. Chưa sửa cấu hình.');
  if(existsSync(configFile)){if(readConfig().ownerId!==matches[0].id)throw Error('Chủ sở hữu đã khác cấu hình cũ; cần kiểm tra mapping dữ liệu trước khi đổi.');console.log('Giữ cấu hình và khóa Faedra hiện có.');}
  else{mkdirSync(directory,{recursive:true});writeFileSync(configFile,JSON.stringify({version:1,ownerId:matches[0].id,gatewayKey:randomBytes(32).toString('hex'),createdAt:new Date().toISOString()},null,2),{mode:0o600,flag:'wx'});console.log('Đã chọn tài khoản chủ hiện có; không tạo user hay đổi dữ liệu Supabase.');}
}else if(action==='build'){
  const env=environment();
  for(const port of applications.map(app=>app.port))if(await busy(port))throw Error(`Cổng ${port} đang chạy; dừng bản tích hợp trước khi build. Không ghi đè build đang phục vụ.`);
  const compile=spawnSync(process.execPath,['scripts/paraglide-compile.mjs'],{cwd:resolve(root,'apps/perlora'),env,stdio:'inherit',timeout:120000});if(compile.status!==0)throw Error('Không tạo được tài nguyên ngôn ngữ.');
  const patch=spawnSync(process.execPath,['scripts/patch-paraglide-runtime.mjs'],{cwd:resolve(root,'apps/perlora'),env,stdio:'inherit'});if(patch.status!==0)throw Error('Không hoàn tất tài nguyên ngôn ngữ.');
  for(const app of applications.map(app=>app.id)){
    const logPath=resolve(directory,'build-'+app+'.log'),log=openSync(logPath,'w');console.log('Đang build '+app+'…');
    const result=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build','--webpack'],{cwd:resolve(root,'apps',app),env:{...env,NODE_ENV:'production'},stdio:['ignore',log,log],timeout:600000});closeSync(log);
    if(result.status!==0)throw Error(`Build ${app} chưa đạt. Xem ${logPath}`);console.log('Đã build '+app+'.');
  }
  writeFileSync(resolve(directory,'build.json'),JSON.stringify({at:new Date().toISOString(),apps:applications.length}));
}else if(['start','dev'].includes(action)){
  const env=environment(),development=action==='dev',port=Number(process.env.FAEDRA_LAN_PORT||4173);
  if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Cổng Faedra không hợp lệ.');
  for(const number of [port,...applications.map(app=>app.port)])if(await busy(number))throw Error(`Cổng ${number} đang được dùng. Dừng đúng bản cũ trước; không tự dừng tiến trình khác.`);
  for(const app of applications.map(app=>app.id))if(!development&&!existsSync(resolve(root,'apps',app,'.next-faedra/BUILD_ID')))throw Error('Chạy pnpm family:build trước khi khởi động bản LAN.');
  Object.assign(process.env,env);
  const children=new Set();let stopping=false,gateway;
  function stop(){if(stopping)return;stopping=true;gateway?.close();for(const child of children){if(process.platform==='win32'&&child.pid)spawnSync('taskkill',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});else child.kill('SIGTERM');}}
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,stop);
  for(const [app,number] of applications.map(app=>[app.id,app.port])){
    const args=app==='lexora'?['server.ts','--local',...(!development?['--production']:[])]:['node_modules/next/dist/bin/next',...(development?['dev','--webpack']:['start']),'--hostname','127.0.0.1','-p',String(number)];
    const child=spawn(process.execPath,args,{cwd:resolve(root,'apps',app),env:{...env,PORT:String(number),NODE_ENV:development?'development':'production'},windowsHide:true,stdio:['ignore','pipe','pipe']});children.add(child);
    for(const stream of [child.stdout,child.stderr])stream.on('data',data=>process.stdout.write(`[${app}] ${data}`));
    child.on('error',error=>{console.error(error.message);process.exitCode=1;stop();});child.on('exit',code=>{children.delete(child);if(!stopping){console.error(app+' đã dừng ('+code+').');process.exitCode=1;stop();}});
  }
  gateway=createFamilyGateway({port});gateway.on('error',error=>{console.error(error.message);process.exitCode=1;stop();});
  gateway.listen(port,'0.0.0.0',()=>{console.log(`Faedra chung: http://localhost:${port}`);for(const rows of Object.values(networkInterfaces()))for(const row of rows??[])if(row.family==='IPv4'&&!row.internal&&localPeer(row.address))console.log(`LAN: http://${row.address}:${port}`);});
  console.log(`Ctrl+C dừng cổng Faedra và đúng ${applications.length} app do lệnh này tạo.`);
}else if(action==='status'){
  for(const port of [4173,...applications.map(app=>app.port)])console.log(port,(await busy(port))?'đang mở':'đã dừng');
}else throw Error('Dùng configure, build, start, dev hoặc status.');
}
