import {NextRequest,NextResponse} from 'next/server.js';
import {requestLocalSession,localCookieHeaders,requireLocalGateway,safeLocalReturnTo} from '@faedra/auth/local';
export async function proxy(request:NextRequest){
  const path=request.nextUrl.pathname;
  if(process.env.FAEDRA_INTEGRATED!=='1')return NextResponse.next();
  let origin:string;
  try{origin=requireLocalGateway(request.headers).origin;}catch{return new NextResponse('Forbidden',{status:403});}
  if(path.includes('/_next/')||/\.(css|js|webp|svg|ico)$/.test(path))return NextResponse.next();
  try{
    const session=await requestLocalSession(request.headers);
    const response=session.user?NextResponse.next():path.includes('/api/')?NextResponse.json({error:'Vui lòng đăng nhập Faedra.'},{status:401}):NextResponse.redirect(new URL('/auth/login?returnTo='+encodeURIComponent(safeLocalReturnTo('/nodora'+(path==='/nodora'?'':path.startsWith('/nodora/')?path.slice(7):path))),origin));
    for(const cookie of localCookieHeaders(session.changes))response.headers.append('Set-Cookie',cookie);
    response.headers.set('Cache-Control','private, no-store');
    response.headers.set('X-Content-Type-Options','nosniff');
    response.headers.set('X-Frame-Options','DENY');
    return response;
  }catch{return NextResponse.json({error:'Chưa kết nối được dịch vụ đăng nhập.'},{status:503});}
}
