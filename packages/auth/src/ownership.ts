import type { SupabaseClient } from '@supabase/supabase-js';

export class AccessDenied extends Error { constructor(){super('Không có quyền truy cập.');} }
export async function appAccess(client:SupabaseClient,app:string){
 const{data,error}=await client.schema('core').rpc('has_app_access',{p_app:app});
 if(error)throw Error('Ownership service unavailable');return data===true;
}
export async function requireApp(client:SupabaseClient,app:string){if(!await appAccess(client,app))throw new AccessDenied();}
export async function workspace(client:SupabaseClient,userId:string,requested?:string|null){
 await requireApp(client,'home');
 const{data,error}=await client.schema('core').from('workspaces').select('id,owner_user_id,family_id').order('id');
 if(error)throw Error('Workspace authorization unavailable');
 const chosen=requested?data?.find(w=>w.id===requested):data?.find(w=>w.owner_user_id===userId);
 if(!chosen)throw new AccessDenied();return chosen.id as string;
}
export async function learnerScope(client:SupabaseClient,userId:string,requested?:string|null,write=false){
 await requireApp(client,'aucora');
 const{data,error}=await client.schema('aucora').from('learners').select('id,owner_user_id,name').order('id');
 if(error)throw Error('Learner authorization unavailable');
 const chosen=requested?data?.find(l=>l.id===requested):(data?.find(l=>l.owner_user_id===userId)??data?.[0]);
 if(!chosen)throw new AccessDenied();
 const{data:allowed,error:failure}=await client.schema('core').rpc('can_learner',{p_id:chosen.id,p_write:write});
 if(failure)throw Error('Learner authorization unavailable');if(!allowed)throw new AccessDenied();
 return{profileId:chosen.id as string,readableIds:data!.map(l=>l.id as string)};
}
