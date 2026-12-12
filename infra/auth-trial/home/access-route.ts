import{NextRequest,NextResponse}from'next/server';
import{AUTH_URL,createServerClient,requestSession,requireGateway,trialConfig}from'@faedra/auth';

const procedures:Record<string,{name:string;args:(data:Record<string,unknown>)=>Record<string,unknown>;password?:boolean}>={
 'create-family':{name:'create_family',args:d=>({p_name:d.name})},
 invite:{name:'invite_member',args:d=>({p_family:d.family_id,p_email:d.email,p_role:d.role??'member'})},
 'accept-invite':{name:'accept_invite',args:d=>({p_token:d.token})},
 'revoke-member':{name:'revoke_member',args:d=>({p_family:d.family_id,p_user:d.user_id})},
 'learner-access':{name:'set_learner_access',args:d=>({p_learner:d.learner_id,p_user:d.user_id,p_role:d.role,p_active:d.active!==false&&d.active!=='false'})},
 claim:{name:'claim_legacy',args:d=>({p_token:d.token})},
 'delete-app':{name:'request_app_deletion',args:d=>({p_app:d.app,p_confirmation:d.confirmation}),password:true},
 'restore-app':{name:'restore_app',args:d=>({p_app:d.app}),password:true},
 'delete-account':{name:'request_account_deletion',args:d=>({p_confirmation:d.confirmation}),password:true},
 'restore-account':{name:'restore_account',args:()=>({}),password:true},
};
const failures=new Map<string,{count:number;at:number}>();
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(request:NextRequest){
 try{requireGateway(request.headers);const session=await requestSession(request.headers);if(!session.user)return reply({error:'Vui lòng đăng nhập.'},401);
  const result:Record<string,unknown>={id:session.user.id,email:session.user.email};
  for(const[schema,table]of [['core','users'],['core','user_app_access'],['core','workspaces'],['core','memberships'],['core','entity_links'],['core','deletion_jobs'],['aucora','learners'],['aucora','learner_access']]){
   const{data,error}=await session.client.schema(schema).from(table).select('*');if(error)throw error;result[table]=data;
  }return reply(result);
 }catch{return reply({error:'Dịch vụ quyền local chưa sẵn sàng.'},503);}
}
export async function POST(request:NextRequest){
 try{requireGateway(request.headers,true);}catch{return reply({error:'Nguồn không hợp lệ.'},403);}
 if(Number(request.headers.get('content-length'))>8192)return reply({error:'Nội dung quá lớn.'},413);
 const reader=request.body?.getReader(),chunks:Uint8Array[]=[];let size=0;
 if(reader)for(;;){const{done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();return reply({error:'Nội dung quá lớn.'},413);}chunks.push(value);}
 let data:Record<string,unknown>;
 try{data=JSON.parse(Buffer.concat(chunks).toString());}catch{return reply({error:'JSON không hợp lệ.'},400);}
 const operation=procedures[String(data.action)];if(!operation)return reply({error:'Thao tác không hợp lệ.'},400);
 try{
  const session=await requestSession(request.headers);if(!session.user)return reply({error:'Vui lòng đăng nhập.'},401);
  let client=session.client;
  if(operation.password){
   const peer=request.headers.get('x-faedra-peer')??'unknown',now=Date.now();for(const[k,v]of failures)if(now-v.at>600000)failures.delete(k);
   const old=failures.get(peer);if((old?.count??0)>=10)return reply({error:'Thử lại sau.'},429);
   failures.set(peer,{count:(old?.count??0)+1,at:old?.at??now});
   if(typeof data.password!=='string'||data.password.length>128)return reply({error:'Cần xác minh mật khẩu.'},403);
   // Ephemeral SDK client: no browser token return, no service role, no altered SSO cookie.
   client=createServerClient(AUTH_URL,trialConfig().key,{cookies:{getAll:()=>[],setAll:()=>{}}});
   const{data:proof,error}=await client.auth.signInWithPassword({email:session.user.email!,password:data.password});
   if(error||proof.user?.id!==session.user.id)return reply({error:'Không xác minh được mật khẩu.'},403);
   failures.delete(peer);
  }
  try{const{data:result,error}=await client.schema('core').rpc(operation.name,operation.args(data));if(error)return reply({error:'Không có quyền hoặc trạng thái đã thay đổi.'},403);return reply({ok:true,result});}
  finally{if(operation.password)await client.auth.signOut({scope:'local'});}
 }catch{return reply({error:'Dịch vụ quyền local chưa sẵn sàng.'},503);}
}
