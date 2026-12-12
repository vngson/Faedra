const form=document.querySelector('#login-form'),status=document.querySelector('#login-status');
document.querySelector('#show-password').addEventListener('click',event=>{const field=form.elements.password,show=field.type==='password';field.type=show?'text':'password';event.currentTarget.textContent=show?'Ẩn mật khẩu':'Hiện mật khẩu';event.currentTarget.setAttribute('aria-pressed',String(show));});
form.addEventListener('submit',async event=>{
  event.preventDefault();const button=form.querySelector('[type="submit"]');button.disabled=true;status.textContent='Đang đăng nhập…';
  try{
    const response=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:form.elements.username.value,password:form.elements.password.value})});
    if(!response.ok){status.textContent=response.status===429?'Đã thử quá nhiều lần. Vui lòng thử lại sau 10 phút.':'Tên đăng nhập hoặc mật khẩu chưa đúng.';return;}
    form.elements.password.value='';location.replace('/');
  }catch{status.textContent='Chưa kết nối được máy chủ. Vui lòng thử lại.';}finally{button.disabled=false;}
});
