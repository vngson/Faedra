import {headers} from 'next/headers';
import {requestLocalSession} from '@faedra/auth/local';

export default async function AccountMenu() {
  const {user}=await requestLocalSession(await headers());
  const email=user?.email??'';
  return <>
    <button className="profile" id="profile" type="button" popoverTarget="account-menu" aria-label="Tài khoản Faedra">
      <span className="avatar">{email.charAt(0).toUpperCase()||'F'}</span><span className="profile-name">Tài khoản</span>
    </button>
    <div className="account-menu" id="account-menu" popover="auto">
      <h2>Tài khoản Faedra</h2>
      <p className="account-email">{email}</p>
      <nav aria-label="Tài khoản"><a href="/settings">Cài đặt</a></nav>
      <form method="post" action="/auth/action">
        <input type="hidden" name="op" value="logout"/>
        <button type="submit">Đăng xuất</button>
      </form>
    </div>
  </>;
}
