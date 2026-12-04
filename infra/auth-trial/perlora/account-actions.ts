'use server';
import{redirect}from'next/navigation';
import{createClient}from'@/lib/supabase/server';
export type AccountActionState={error?:string;success?:string}|null;
export async function requestAccountDeletion():Promise<AccountActionState>{
 const client=await createClient();
 const{error}=await client.schema('core').rpc('request_app_deletion',{p_app:'perlora',p_confirmation:'DELETE PERLORA'});
 if(error)return{error:'Cần xác minh mật khẩu tại http://localhost:8080/auth/access để yêu cầu xóa riêng dữ liệu Perlora.'};
 // Deleting an app never signs out/deletes the shared Faedra identity.
 redirect('http://localhost:8080/auth/access');
}
export async function restoreAccount():Promise<AccountActionState>{
 const client=await createClient();const{error}=await client.schema('core').rpc('restore_app',{p_app:'perlora'});
 if(error)return{error:'Xác minh mật khẩu và khôi phục Perlora tại http://localhost:8080/auth/access.'};
 redirect('http://localhost:8080/perlora/vi/dashboard');
}
