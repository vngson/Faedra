// Keep the native POST and shared-cookie redirect; only enhance its visual state.
document.addEventListener('submit', event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('.auth-login form') || event.defaultPrevented || !form.checkValidity()) return;
  const stage = form.closest('.auth-stage');
  if (!stage) return;
  if (stage.hasAttribute('data-submitting')) {
    event.preventDefault();
    return;
  }
  stage.setAttribute('data-submitting', '');
  form.setAttribute('aria-busy', 'true');
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Đang đăng nhập…';
  stage.querySelector('.auth-toggle').disabled = true;
});

window.addEventListener('pageshow', () => {
  for (const stage of document.querySelectorAll('.auth-stage[data-submitting]')) {
    stage.removeAttribute('data-submitting');
    stage.querySelector('form').removeAttribute('aria-busy');
    const button = stage.querySelector('button[type="submit"]');
    button.disabled = false;
    button.textContent = 'Đăng nhập';
    stage.querySelector('.auth-toggle').disabled = false;
  }
});
