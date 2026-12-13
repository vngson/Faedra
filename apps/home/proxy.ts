import { NextRequest, NextResponse } from 'next/server';
import { requestError } from './lib/security';
import { requestLocalSession, localCookieHeaders, requireLocalGateway, safeLocalReturnTo } from '@faedra/auth/local';
export async function proxy(request: NextRequest) {
  const error = requestError(request.headers);
  if (error) return NextResponse.json({error}, {status:403, headers:{'Cache-Control':'no-store'}});
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const dev = process.env.NODE_ENV === 'development';
  const csp = `default-src 'self'; script-src 'self' 'nonce-${nonce}'${dev ? " 'unsafe-eval'" : ''}; style-src 'self' 'nonce-${nonce}'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'${dev ? ' ws: wss:' : ''}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'`;
  const headers = new Headers(request.headers);
  let session:Awaited<ReturnType<typeof requestLocalSession>>|undefined;
  if(process.env.FAEDRA_INTEGRATED==='1'){
    const path=request.nextUrl.pathname;
    const authPage=path.startsWith('/auth/')&&path!=='/auth/action';
    const publicPath=path==='/auth/action'||path==='/auth-feedback.js'||path.startsWith('/_next/')||/\.(css|webp|png|svg|ttf|ico)$/.test(path);
    if(!publicPath){
      try { session=await requestLocalSession(request.headers); }
      catch { return NextResponse.json({error:'Chưa kết nối được dịch vụ đăng nhập.'},{status:503}); }
      if(!session.user&&!authPage){
        const response=path.startsWith('/api/')?NextResponse.json({error:'Vui lòng đăng nhập Faedra.'},{status:401}):NextResponse.redirect(new URL('/auth/login?returnTo='+encodeURIComponent(safeLocalReturnTo(path+request.nextUrl.search)),requireLocalGateway(request.headers).origin));
        for(const c of localCookieHeaders(session.changes))response.headers.append('Set-Cookie',c);
        return response;
      }
      headers.set('cookie',session.cookie);
    }
  }
  headers.set('x-faedra-path',request.nextUrl.pathname);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', csp);
  const response = NextResponse.next({request:{headers}});
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('X-Content-Type-Options','nosniff');
  response.headers.set('Referrer-Policy','no-referrer');
  if(session)for(const c of localCookieHeaders(session.changes))response.headers.append('Set-Cookie',c);
  return response;
}
