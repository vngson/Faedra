import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { cache } from 'react';
import { parseCookieHeader } from '@supabase/ssr';
import { AUTH_URL, createServerClient, requestSession, requireGateway, safeReturnTo, trialConfig, type CookieChange } from './index';
import{appAccess}from'./ownership';

export function applyCookies(response: NextResponse, changes: CookieChange[]) {
  for (const c of changes) response.cookies.set(c.name,c.value,c.options);
  response.headers.set('Cache-Control','private, no-store, max-age=0');
  response.headers.set('Pragma','no-cache');
  return response;
}

export async function guard(request: NextRequest, publicRoute = false) {
  try { requireGateway(request.headers,!['GET','HEAD','OPTIONS'].includes(request.method)); }
  catch { return { response:NextResponse.json({error:'Nguồn truy cập không hợp lệ.'},{status:403}), session:null }; }
  try {
    const session = await requestSession(request.headers);
    for(const c of parseCookieHeader(session.cookie)) request.cookies.set(c.name,c.value??'');
    if (!session.user && !publicRoute) {
      const path = new URL(request.url).pathname + new URL(request.url).search;
      const response = path.includes('/api/') ? NextResponse.json({error:'Vui lòng đăng nhập.'},{status:401}) : NextResponse.redirect(new URL('/auth/login?returnTo='+encodeURIComponent(safeReturnTo(path)),process.env.FAEDRA_TRIAL_ORIGIN),303);
      return { response:applyCookies(response,session.changes), session };
    }
    if(session.user&&!publicRoute&&process.env.FAEDRA_OWNERSHIP_TRIAL==='1'){
      const path=request.nextUrl.pathname,app=request.nextUrl.basePath==='/perlora'?'perlora':path.startsWith('/perlora/')?'perlora':'home';
      if(!await appAccess(session.client,app))return{response:applyCookies(NextResponse.json({error:'Ứng dụng chưa được cấp quyền hoặc đang chờ xóa. Quản lý tại /auth/access.'},{status:403}),session.changes),session};
    }
    return {response:null,session};
  } catch { return {response:NextResponse.json({error:'Chưa kết nối được Supabase local.'},{status:503,headers:{'Cache-Control':'no-store'}}),session:null}; }
}

export const nextClient = cache(async () => {
  const jar = await cookies();
  return createServerClient(AUTH_URL,trialConfig().key,{cookies:{getAll:()=>jar.getAll(),setAll(values){try{for(const c of values)jar.set(c.name,c.value,c.options);}catch{/* Proxy already refreshes before rendering read-only RSC. */}}}});
});
