import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {requestLocalSession,safeLocalReturnTo} from '@faedra/auth/local';
export const dynamic='force-dynamic';
export default async function AuthPage({params,searchParams}:{params:Promise<{flow:string}>;searchParams:Promise<Record<string,string|undefined>>}){
  if(process.env.FAEDRA_INTEGRATED!=='1')redirect('/');
  const {flow}=await params, query=await searchParams;
  const session=await requestLocalSession(await headers());
  const link=flow==='link-lexora';
  if(link&&!session.user)redirect('/auth/login?returnTo=/lexora');
  return <main className="faedra-auth"><section className="faedra-auth-card">
    <a href="/" aria-label="Faedra"><img src="/assets/reference-12e5fe163e82.webp" alt="" width="84" height="74"/></a>
    <h1>{link?'Liên kết hồ sơ Lexora':'Đăng nhập Faedra'}</h1>
    <p>{link?'Xác minh tài khoản Lexora cũ một lần để tiếp tục đúng hồ sơ và tiến độ học.':'Dùng tài khoản Perlora hiện tại cho không gian Faedra của bạn.'}</p>
    {query.error&&<p className="faedra-auth-error" role="alert">{query.error==='unavailable'?'Chưa kết nối được dịch vụ. Vui lòng thử lại.':'Thông tin chưa đúng hoặc tài khoản chưa được cấp quyền. Vui lòng kiểm tra lại.'}</p>}
    {session.user&&!link?<><p>Đã đăng nhập: {session.user.email}</p><nav aria-label="Ứng dụng"><a className="primary" href="/">Vào Faedra</a><a className="secondary" href="/perlora/vi/dashboard">Perlora</a><a className="secondary" href="/lexora">Lexora</a></nav><form method="post" action="/auth/action"><input type="hidden" name="op" value="logout"/><button className="plain-link" type="submit">Đăng xuất Faedra</button></form></>:<form method="post" action="/auth/action">
      <input type="hidden" name="op" value={link?'link':'login'}/><input type="hidden" name="returnTo" value={safeLocalReturnTo(query.returnTo,link?'/lexora':'/')}/>
      <label>{link?'Tên đăng nhập Lexora':'Email'}<input name={link?'username':'email'} type={link?'text':'email'} required autoComplete={link?'username':'email'} maxLength={160}/></label>
      <label>Mật khẩu<input name="password" type="password" required autoComplete="current-password" maxLength={128}/></label>
      <button className="primary" type="submit">{link?'Liên kết và vào học':'Đăng nhập'}</button>
    </form>}
    {link&&<a className="plain-link" href="/">Quay về Faedra</a>}
  </section></main>;
}
