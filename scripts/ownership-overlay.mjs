import{readFileSync,writeFileSync,cpSync,mkdirSync,existsSync}from'node:fs';
import{fileURLToPath}from'node:url';
import{resolve}from'node:path';
import assert from'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
export function ownershipOverlay(trial){
 assert.equal(trial,resolve(root,'.test-artifacts/phase5b/workspace'));
 function add(path,body){mkdirSync(resolve(trial,path,'..'),{recursive:true});writeFileSync(resolve(trial,path),body);}
 for(const[from,to]of [['home/access-panel.tsx','apps/home/components/access-panel.tsx'],['home/access-route.ts','apps/home/lib/access-route.ts'],['perlora/account-actions.ts','apps/perlora/src/features/auth/account-actions.ts']])cpSync(root+'infra/auth-trial/'+from,trial+'/'+to);
 add('apps/home/app/auth/access/page.tsx',"import AccessPanel from'../../../components/access-panel';import{nextClient}from'@faedra/auth/next';import{redirect}from'next/navigation';export default async function Page(){const c=await nextClient();const{data:{user}}=await c.auth.getUser();if(!user)redirect('/auth/login?returnTo=%2Fauth%2Faccess');return <AccessPanel/>;}\n");
 add('apps/home/app/auth/access-api/route.ts',"export{GET,POST}from'../../../lib/access-route';export const dynamic='force-dynamic';\n");
 if(existsSync(trial+'/ownership-overlay.json'))return;
 function edit(path,from,to){const file=trial+'/'+path,s=readFileSync(file,'utf8');assert.ok(s.includes(from),'Ownership overlay anchor changed: '+path);writeFileSync(file,s.replace(from,to));}
 edit('apps/home/lib/api.ts',"import { resolve } from 'node:path';","import { resolve } from 'node:path';\nimport{workspace,AccessDenied}from'@faedra/auth/ownership';");
 edit('apps/home/lib/api.ts',"if(!trialConfig().users.some(u=>u.id===userId))throw Error('Unknown fixture owner');","if(!/^[a-f0-9-]{36}$/.test(userId))throw Error('Invalid authorized workspace');");
 edit('apps/home/lib/api.ts',"const url = new URL(req.url), store = injected ?? getStore(auth.user.id);","const url = new URL(req.url),scope=await workspace(auth.client,auth.user.id,url.searchParams.get('workspaceId')),store=injected??getStore(scope);");
 edit('apps/home/lib/api.ts','if (!(error instanceof ValidationError)) console.error(error);',"if(error instanceof AccessDenied)return send(403,{error:error.message});\n    if (!(error instanceof ValidationError)) console.error(error);");
 edit('apps/home/components/faedra.tsx',"fetch('/api/'+path,", "fetch('/api/'+path+(new URLSearchParams(location.search).get('workspaceId')?'?workspaceId='+encodeURIComponent(new URLSearchParams(location.search).get('workspaceId')!):''),");
 edit('apps/lexora/src/server-core.ts',"send(res,[store.profile(account.profileId)]);","send(res,store.profiles().filter(p=>account.readableIds.includes(p.id)));");
 edit('apps/lexora/src/server-core.ts',"path.split('/')[3]!==account.profileId","!account.readableIds.includes(path.split('/')[3])");
 writeFileSync(trial+'/ownership-overlay.json',JSON.stringify({version:1,scope:'synthetic-local-only'}));
}
