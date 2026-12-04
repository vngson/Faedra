import { safeReturnTo } from '@faedra/auth';
import { nextClient } from '@faedra/auth/next';

export default async function AuthForm({ params, searchParams }: {params:Promise<{flow:string}>;searchParams:Promise<Record<string,string|undefined>>}) {
  const {flow}=await params, query=await searchParams;
  const operation=(['forgot','verify','reset'].includes(flow)?flow:'login') as 'login'|'forgot'|'verify'|'reset';
  const title={login:'Đăng nhập Faedra',forgot:'Khôi phục mật khẩu',verify:'Xác minh mã khôi phục',reset:'Đặt mật khẩu mới'}[operation];
  const client=await nextClient();const {data:{user}}=await client.auth.getUser();
  return <main className="trial-auth"><section className="trial-auth-card" aria-labelledby="auth-title">
    <a href="/"><img src="/assets/reference-12e5fe163e82.webp" alt="Faedra" width="96" height="96"/></a>
    <h1 id="auth-title">{title}</h1><p className="muted">Một tài khoản cho Faedra, Perlora và Lexora.</p>
    {query.error&&<p role="alert">Không thể thực hiện. Kiểm tra thông tin và thử lại.</p>}
    {query.sent&&<p role="status">Nếu thông tin hợp lệ, thư khôi phục đã được gửi.</p>}
    <form method="post" action="/auth/action">
      <input type="hidden" name="op" value={operation}/><input type="hidden" name="returnTo" value={safeReturnTo(query.returnTo)}/>
      {operation!=='reset'&&<label className="field">Email<input name="email" type="email" autoComplete="email" required maxLength={120} defaultValue={query.email??''}/></label>}
      {operation==='verify'&&<label className="field">Mã xác minh<input name="token" inputMode="numeric" pattern="[0-9]{8}" minLength={8} maxLength={8} autoComplete="one-time-code" required/></label>}
      {(operation==='login'||operation==='reset')&&<label className="field">{operation==='reset'?'Mật khẩu mới':'Mật khẩu'}<input name="password" type="password" autoComplete={operation==='reset'?'new-password':'current-password'} minLength={8} maxLength={128} required/></label>}
      <button className="primary" type="submit">{operation==='login'?'Đăng nhập':operation==='forgot'?'Gửi mã khôi phục':operation==='verify'?'Xác minh':'Lưu mật khẩu'}</button>
    </form>
    <nav aria-label="Tài khoản"><a href="/auth/login">Đăng nhập</a> · <a href="/auth/forgot">Quên mật khẩu</a> · <a href="/auth/access">Quyền và dữ liệu từng app</a></nav>
    {user&&<><p>Đã đăng nhập: {user.email}</p><nav aria-label="Ứng dụng"><a href="/">Faedra</a> · <a href="/perlora/vi/dashboard">Perlora</a> · <a href="/lexora">Lexora</a></nav><form method="post" action="/auth/action"><input type="hidden" name="op" value="logout"/><button className="secondary" type="submit">Đăng xuất cả ba ứng dụng</button></form></>}
  </section></main>;
}
