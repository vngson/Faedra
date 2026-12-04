import {cpSync,readFileSync,writeFileSync,mkdirSync,existsSync,lstatSync,readdirSync}from'node:fs';
import{fileURLToPath,pathToFileURL}from'node:url';
import{resolve,relative,basename,join}from'node:path';
import{randomBytes}from'node:crypto';
import{spawnSync}from'node:child_process';
import assert from'node:assert/strict';
import{localConfig,request}from'./supabase-local.mjs';
import{assertPreparationEmpty}from'./auth-trial-state.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)), trial=resolve(root,'.test-artifacts/phase5b/workspace');
assertPreparationEmpty(trial);
const config=localConfig();
mkdirSync(trial,{recursive:true,mode:0o700});
assert.ok(!existsSync(trial+'/prepared.json'),'Trial already prepared; stop it and use a new checkpoint rather than overwrite its runtime');
function copy(from,to){mkdirSync(resolve(to,'..'),{recursive:true});cpSync(from,to,{recursive:true,filter(path){const name=basename(path);return !lstatSync(path).isSymbolicLink()&&!['node_modules','.next','.git','runtime','backups','reports','__pycache__'].includes(name)&&!name.startsWith('.env')&&!/\.(sqlite(?:-wal|-shm)?|dump|db|tsbuildinfo)$/.test(name);}});}
function edit(path,from,to){const file=resolve(trial,path),s=readFileSync(file,'utf8');assert.ok(s.includes(from),'Overlay anchor changed: '+path);writeFileSync(file,s.replace(from,to));}
function add(path,body){mkdirSync(resolve(trial,path,'..'),{recursive:true});writeFileSync(resolve(trial,path),body);}
for(const app of ['home','perlora','lexora'])copy(resolve(root,'apps',app),resolve(trial,'apps',app));
copy(resolve(root,'packages/auth'),resolve(trial,'packages/auth'));
copy(resolve(root,'package.json'),resolve(trial,'package.json'));copy(resolve(root,'pnpm-workspace.yaml'),resolve(trial,'pnpm-workspace.yaml'));copy(resolve(root,'pnpm-lock.yaml'),resolve(trial,'pnpm-lock.yaml'));
for(const app of ['home','perlora','lexora']){const p=resolve(trial,'apps',app,'package.json'),json=JSON.parse(readFileSync(p));json.dependencies['@faedra/auth']='workspace:*';writeFileSync(p,JSON.stringify(json,null,2)+'\n');}
// Preserve every resolved dependency; only add the three local workspace links.
{const p=resolve(trial,'pnpm-lock.yaml');let s=readFileSync(p,'utf8');for(const app of ['home','perlora','lexora']){const anchor=`  apps/${app}:\n    dependencies:\n`;assert.ok(s.includes(anchor));s=s.replace(anchor,anchor+"      '@faedra/auth':\n        specifier: workspace:*\n        version: link:../../packages/auth\n");}writeFileSync(p,s);}
function nextConfig(app,basePath){const p=resolve(trial,'apps',app,'next.config.ts');let s=readFileSync(p,'utf8');const name=app==='perlora'?'nextConfig':'config';s=s.replace(`export default ${name};`,`${name}.basePath=${JSON.stringify(basePath)};\n${name}.outputFileTracingRoot=${JSON.stringify(trial)};\n${name}.transpilePackages=['@faedra/auth'];\n${name}.experimental={...${name}.experimental,cpus:1};\nexport default ${name};`);writeFileSync(p,s);}
nextConfig('home','');nextConfig('perlora','/perlora');nextConfig('lexora','/lexora');

// Home's existing CSP/security and UI stay intact; add request-scoped fixture auth.
edit('apps/home/proxy.ts',"export function proxy(request: NextRequest) {","export async function proxy(request: NextRequest) {\n  const auth=await guard(request,request.nextUrl.pathname.startsWith('/auth/')||request.nextUrl.pathname.startsWith('/_next/')||/\\.(css|webp|png|svg|ttf)$/.test(request.nextUrl.pathname));\n  if(auth.response)return auth.response;");
edit('apps/home/proxy.ts',"import { NextRequest, NextResponse } from 'next/server';","import { NextRequest, NextResponse } from 'next/server';\nimport{guard,applyCookies}from'@faedra/auth/next';");
edit('apps/home/proxy.ts','return response;','return applyCookies(response,auth.session?.changes??[]);');
edit('apps/home/lib/api.ts',"import { resolve } from 'node:path';","import { resolve } from 'node:path';\nimport{requestSession,requireGateway,trialConfig}from'@faedra/auth';");
edit('apps/home/lib/api.ts','const cached = globalThis as typeof globalThis & { faedraStore?: Store };\nexport function getStore() {\n  return cached.faedraStore ??= createStore(process.env.FAEDRA_DATABASE_PATH || resolve(process.cwd(), \'runtime/faedra.sqlite\'));\n}',`const cached = globalThis as typeof globalThis & { trialHomeStores?: Map<string,Store> };\nexport function getStore(userId:string) {\n if(!trialConfig().users.some(u=>u.id===userId))throw Error('Unknown fixture owner');\n const stores=cached.trialHomeStores??=new Map<string,Store>();\n if(!stores.has(userId))stores.set(userId,createStore(resolve(process.env.FAEDRA_TRIAL_DATA_ROOT!,'home',userId+'.sqlite')));\n return stores.get(userId)!;\n}`);
edit('apps/home/lib/api.ts','const url = new URL(req.url), store = injected ?? getStore();',"requireGateway(req.headers,!['GET','HEAD'].includes(req.method));\n    const auth=await requestSession(req.headers);if(!auth.user)return send(401,{error:'Vui lòng đăng nhập.'});\n    const url = new URL(req.url), store = injected ?? getStore(auth.user.id);");
edit('apps/home/lib/store.ts','http://localhost:3456/','http://localhost:8080/perlora/vi/dashboard');
edit('apps/home/lib/store.ts','http://localhost:5173/','http://localhost:8080/lexora');
copy(resolve(root,'infra/auth-trial/home/auth-form.tsx'),resolve(trial,'apps/home/components/auth-form.tsx'));
copy(resolve(root,'infra/auth-trial/home/auth-route.ts'),resolve(trial,'apps/home/lib/auth-route.ts'));
copy(resolve(root,'infra/auth-trial/home/auth.css'),resolve(trial,'apps/home/public/auth-trial.css'));
add('apps/home/app/auth/[flow]/page.tsx',"export {default} from '../../../components/auth-form';\n");
add('apps/home/app/auth/action/route.ts',"export {action as POST} from '../../../lib/auth-route';\nexport const runtime='nodejs';\n");
add('apps/home/app/auth/callback/route.ts',"export {callback as GET} from '../../../lib/auth-route';\nexport const runtime='nodejs';\n");
add('apps/home/app/auth/me/route.ts',"export {me as GET} from '../../../lib/auth-route';\nexport const dynamic='force-dynamic';\n");
edit('apps/home/app/layout.tsx','<link rel="stylesheet" href="/enhancements.css"/>','<link rel="stylesheet" href="/enhancements.css"/><link rel="stylesheet" href="/auth-trial.css"/>');

// Existing Perlora forms and Supabase/RLS business code use the shared cookie contract.
for(const path of ['apps/perlora/src/lib/supabase/server.ts','apps/perlora/src/lib/supabase/middleware.ts'])edit(path,"from '@supabase/ssr'","from '@faedra/auth'");
edit('apps/perlora/src/lib/supabase/middleware.ts',"import { AuthError }", "import{isTrialCookie}from'@faedra/auth';\nimport { AuthError }");
edit('apps/perlora/src/lib/supabase/middleware.ts',"c.name.startsWith('sb-') ||\n      c.name.startsWith('supabase-auth') ||\n      names.has(c.name)","isTrialCookie(c.name)");
edit('apps/perlora/src/lib/supabase/middleware.ts',"new Set<string>(SUPABASE_AUTH_COOKIES)","new Set<string>()");
edit('apps/perlora/src/proxy.ts',"export async function proxy(request: NextRequest) {",`export async function proxy(request: NextRequest) {\n const path=request.nextUrl.pathname;\n const auth=await guard(request,/\\/(login|signup|forgot-password|verify-otp|privacy|terms|error)(\\/|$)/.test(path)||path.startsWith('/_next/')||/\\.(webp|css|woff2|svg|ico)$/.test(path));\n if(auth.response)return auth.response;`);
edit('apps/perlora/src/proxy.ts',"import {", "import{guard,applyCookies}from'@faedra/auth/next';\nimport {");
edit('apps/perlora/src/proxy.ts','new URL(request.url);',"new URL(request.url);url.pathname=url.pathname.replace(/^\\/perlora(?=\\/|$)/,'')||'/';");
edit('apps/perlora/src/proxy.ts','new URL(localizedPath, request.url)',"new URL('/perlora'+localizedPath,'http://localhost:8080')");
edit('apps/perlora/src/proxy.ts','new URL(`/${localeValue}/account-deleted`, request.url)',"new URL(`/perlora/${localeValue}/account-deleted`,'http://localhost:8080')");
edit('apps/perlora/src/proxy.ts','if(auth.response)return auth.response;',"if(auth.response)return auth.response;\n if(path==='/api/trial-session')return applyCookies(NextResponse.next({request}),auth.session?.changes??[]);");
{const path=resolve(trial,'apps/perlora/src/proxy.ts');let s=readFileSync(path,'utf8');s=s.replaceAll('return redirectResponse;','return applyCookies(redirectResponse,auth.session?.changes??[]);').replaceAll('return response;','return applyCookies(response,auth.session?.changes??[]);');writeFileSync(path,s);}
add('apps/perlora/src/app/api/trial-session/route.ts',"import{NextResponse}from'next/server';import{nextClient}from'@faedra/auth/next';export const dynamic='force-dynamic';export async function GET(){const c=await nextClient();const{data:{user}}=await c.auth.getUser();if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});const{data}=await c.from('accounts').select('id,user_id');return NextResponse.json({id:user.id,email:user.email,accounts:data});}\n");
// Old callbacks can only finish at the canonical PKCE handler in the trial.
add('apps/perlora/src/app/[locale]/auth/callback/route.ts',"import{NextResponse}from'next/server';export async function GET(request:Request){const url=new URL(request.url);return NextResponse.redirect('http://localhost:8080/auth/callback'+url.search,303);}\n");
function walk(path,fn){for(const entry of readdirSync(path,{withFileTypes:true})){const p=join(path,entry.name);if(entry.isDirectory())walk(p,fn);else fn(p);}}
edit('apps/perlora/scripts/paraglide-compile.mjs',"strategy: ['url', 'globalVariable', 'cookie', 'baseLocale'],","strategy: ['url', 'globalVariable', 'cookie', 'baseLocale'],\n  cookieName:'FAEDRA_5B_LOCALE',\n  urlPatterns:[{pattern:':protocol://:domain(.*)::port?/perlora/:path(.*)?',localized:[['en',':protocol://:domain(.*)::port?/perlora/en/:path(.*)?'],['vi',':protocol://:domain(.*)::port?/perlora/vi/:path(.*)?']]}],");
walk(resolve(trial,'apps/perlora/src'),p=>{if(!/\.(tsx?|js|css)$/.test(p))return;let s=readFileSync(p,'utf8');s=s.replaceAll('PARAGLIDE_LOCALE','FAEDRA_5B_LOCALE');if(p.endsWith('.tsx')||p.endsWith('.css'))s=s.replace(/(["'(])\/((?:perlora-[^"'() ]+|dong-son-pattern|lac-birds)\.(?:webp|svg|png))/g,'$1/perlora/$2');writeFileSync(p,s);});

// Lexora keeps its store/learning/UI; the fixture mapping replaces only local login.
copy(resolve(root,'infra/auth-trial/lexora/server.ts'),resolve(trial,'apps/lexora/server.ts'));
copy(resolve(root,'infra/auth-trial/lexora/trial-auth.ts'),resolve(trial,'apps/lexora/src/trial-auth.ts'));
edit('apps/lexora/src/server-core.ts',"import {accountAuth}","import{current as trialCurrent,login as trialLogin,logout as trialLogout}from'./trial-auth.ts';\nimport {accountAuth}");
edit('apps/lexora/src/server-core.ts','const auth=accountAuth(store.db);','const auth={...accountAuth(store.db),enabled:()=>true,current:trialCurrent};');
edit('apps/lexora/src/server-core.ts','result=await auth.login(req.socket.remoteAddress,data.username,data.password);','result=await trialLogin(req,res,data);');
edit('apps/lexora/src/server-core.ts',"if(result.cookie)res.setHeader('Set-Cookie',result.cookie);",'// Shared adapter writes every cookie chunk itself.');
edit('apps/lexora/src/server-core.ts',"res.setHeader('Set-Cookie',auth.logout(req));send(res,{ok:true});return;","await trialLogout(req,res);send(res,{ok:true});return;");
edit('apps/lexora/src/backend.ts',"new URL(request.url).pathname+new URL(request.url).search","(new URL(request.url).pathname.replace(/^\\/lexora(?=\\/|$)/,'')||'/')+new URL(request.url).search");
edit('apps/lexora/src/backend.ts',"setHeader(name:string,value:string){responseHeaders.set(name,value);}","setHeader(name:string,value:string|string[]){if(Array.isArray(value)){for(const item of value)responseHeaders.append(name,item);}else responseHeaders.set(name,value);}");
for(const name of ['lexora.tsx','login.tsx']){
 const p=resolve(trial,'apps/lexora/src',name);let s=readFileSync(p,'utf8');s=s.replaceAll("fetch('/api", "fetch('/lexora/api").replaceAll("location.replace('/login')","location.replace('/auth/login?returnTo=%2Flexora')").replaceAll("location.replace('/')","location.replace('/lexora')").replaceAll('src="/assets/','src="/lexora/assets/').replaceAll('src="assets/','src="/lexora/assets/');
 if(name==='lexora.tsx')s=s.replace('const value = await res.json();',"const prefix=(x:any):any=>typeof x==='string'&&x.startsWith('/assets/')?'/lexora'+x:Array.isArray(x)?x.map(prefix):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,prefix(v)])):x;const value = prefix(await res.json());");
 writeFileSync(p,s);
}
for(const path of ['apps/lexora/app/layout.tsx','apps/lexora/styles.css','apps/lexora/components.css']){const p=resolve(trial,path);let s=readFileSync(p,'utf8').replaceAll('"/styles.css"','"/lexora/styles.css"').replaceAll('"/components.css"','"/lexora/components.css"').replaceAll("'/assets/","'/lexora/assets/").replaceAll('"/assets/','"/lexora/assets/');writeFileSync(p,s);}
const installOptions={cwd:trial,encoding:'utf8',timeout:180000,env:{...process.env,CI:'true'}};
let install=spawnSync('pnpm',['install','--offline','--ignore-scripts','--frozen-lockfile'],installOptions);
let installLog=install.stdout+install.stderr;
if(install.status!==0&&installLog.includes('ERR_PNPM_NO_OFFLINE_META')){
 console.log('Fetching missing registry metadata for pnpm policy verification; keeping the resolved lockfile frozen.');
 install=spawnSync('pnpm',['install','--frozen-lockfile','--ignore-scripts'],installOptions);installLog+='\n'+install.stdout+install.stderr;
}
writeFileSync(resolve(trial,'../install.log'),installLog,{mode:0o600});assert.equal(install.status,0,'Isolated install failed; see phase5b/install.log');

const compile=spawnSync('pnpm',['--filter','perlora','paraglide:compile'],installOptions);
writeFileSync(resolve(trial,'../paraglide.log'),compile.stdout+compile.stderr,{mode:0o600});assert.equal(compile.status,0,'Trial locale compile failed; see phase5b/paraglide.log');

const authUsers=(await request('/auth/v1/admin/users?per_page=100',{key:config.LOCAL_SERVICE_ROLE_KEY,token:config.LOCAL_SERVICE_ROLE_KEY})).users;
const {Store}=await import(pathToFileURL(resolve(trial,'apps/lexora/lib/store.ts')).href);
const dataRoot=resolve(trial,'data');mkdirSync(dataRoot,{recursive:true});
const lexora=new Store(resolve(dataRoot,'lexora.sqlite'),resolve(trial,'apps/lexora'));lexora.importLocalPacks();
const users=['alice','bob'].map(name=>{const user=authUsers.find(u=>u.email===`fixture-${name}@faedra.test`);assert.ok(user,'Run db:local:check first');return{id:user.id,email:user.email,learnerId:lexora.createProfile('Synthetic '+name).id};});lexora.close();
const env={FAEDRA_AUTH_TRIAL:'1',FAEDRA_TRIAL_ORIGIN:'http://localhost:8080',FAEDRA_TRIAL_GATEWAY_KEY:randomBytes(32).toString('hex'),FAEDRA_TRIAL_USERS:JSON.stringify(users),FAEDRA_TRIAL_DATA_ROOT:dataRoot,LEXORA_DATABASE_PATH:resolve(dataRoot,'lexora.sqlite'),NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:55431',NEXT_PUBLIC_SUPABASE_ANON_KEY:config.LOCAL_ANON_KEY};
writeFileSync(resolve(trial,'trial-env.json'),JSON.stringify(env,null,2),{mode:0o600});
writeFileSync(resolve(trial,'prepared.json'),JSON.stringify({prepared_utc:new Date().toISOString(),synthetic_users:2,no_production_data_copied:true},null,2));
console.log('Prepared isolated trial copies with synthetic data. No app/source runtime was changed.');
