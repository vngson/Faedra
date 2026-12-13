import type {ReactNode} from 'react';

export function AuthScene({children}: {children: ReactNode}) {
  return <main className="faedra-auth auth-scene">
    <a className="auth-home" href="/" aria-label="Về trang chủ Faedra">
      <img src="/assets/reference-12e5fe163e82.webp" alt="" width="48" height="42"/><span>Faedra</span>
    </a>
    <section className="auth-stage" aria-label="Tài khoản Faedra">
      <input className="auth-toggle" id="faedra-auth-about" type="checkbox" role="switch" aria-label="Giới thiệu về Faedra" aria-controls="faedra-about"/>
      <div className="auth-about" id="faedra-about">
        <span className="auth-eyebrow">KHÔNG GIAN CỦA BẠN</span>
        <h2>Mọi điều quen thuộc.<br/>Cùng một nơi.</h2>
        <p>Từ chi tiêu hằng ngày đến bài học đang dở. Đăng nhập một lần để tiếp tục trong mọi ứng dụng của Faedra.</p>
        <ul><li>Một tài khoản dùng chung</li><li>Giữ đúng hồ sơ và tiến độ</li><li>Chuyển ứng dụng liền mạch</li></ul>
      </div>
      <div className="auth-login">{children}</div>
      <aside className="auth-welcome">
        <span className="auth-plate-bottom" aria-hidden="true">MỘT KHÔNG GIAN · MỘT GIA ĐÌNH</span>
        <div className="auth-orbit" aria-hidden="true"/>
        <div className="auth-welcome-copy auth-copy-login">
          <span className="auth-eyebrow">FAEDRA</span>
          <h2>Chào mừng<br/>trở lại.</h2>
          <p>Một lần đăng nhập, kết nối những điều quan trọng mỗi ngày.</p>
        </div>
        <div className="auth-welcome-copy auth-copy-about">
          <span className="auth-eyebrow">FAEDRA</span>
          <h2>Một tài khoản.<br/>Cả không gian.</h2>
          <p>Mọi thứ đã sẵn sàng. Tiếp tục từ nơi bạn dừng lại.</p>
        </div>
        <div className="auth-welcome-copy auth-copy-pending" role="status" aria-live="polite">
          <span className="auth-loader" aria-hidden="true"/>
          <h2>Đang mở<br/>không gian của bạn.</h2>
          <p>Faedra đang xác thực tài khoản…</p>
        </div>
        <label className="auth-switch" htmlFor="faedra-auth-about">
          <span className="auth-copy-login">Về Faedra <span aria-hidden="true">→</span></span>
          <span className="auth-copy-about">Đăng nhập <span aria-hidden="true">←</span></span>
        </label>
      </aside>
    </section>
    <p className="auth-footnote">Một tài khoản · Một không gian Faedra</p>
    <script src="/auth-feedback.js" async/>
  </main>;
}
