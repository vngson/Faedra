import { Readable } from 'node:stream';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './server-core.ts';
import { requireLocalGateway } from '@faedra/auth/local';
import { lexoraRequestPath, publicSharedPath, readSharedContext } from './shared-auth.ts';
const globalBackend = globalThis as typeof globalThis & { lexoraBackend?: ReturnType<typeof createApp> };
export function getBackend() {
  const database=process.env.LEXORA_DATABASE_PATH || resolve(process.cwd(),'runtime/lexora.sqlite');
  return globalBackend.lexoraBackend ??= createApp({database,root:process.cwd(),seed:!existsSync(database),lan:process.env.LEXORA_LAN==='1'?{}:null,portOverride:Number(process.env.PORT||5173)});
}
export async function handleRequest(request: Request): Promise<Response> {
  const headers=Object.fromEntries(request.headers),peer=request.headers.get('x-lexora-peer');
  // Only the custom Node entrypoint knows the real socket peer and overwrites this header.
  if(!peer)return Response.json({error:'Chỉ chạy qua server.ts để kiểm tra địa chỉ kết nối.'},{status:403});
  const integrated=process.env.FAEDRA_INTEGRATED==='1';
  const path=integrated?lexoraRequestPath(request.url):new URL(request.url).pathname+new URL(request.url).search;
  if(integrated){
    try{requireLocalGateway(request.headers,!['GET','HEAD','OPTIONS'].includes(request.method));}catch{return Response.json({error:'Nguồn truy cập không hợp lệ.'},{status:403});}
    const context=readSharedContext(headers,path,request.method);
    if(!context||!publicSharedPath(path)&&(!context.userId||!context.account))return Response.json({error:'Vui lòng đăng nhập và liên kết hồ sơ Lexora.'},{status:403});
    // The original SQLite backend retains its origin/peer checks after the trusted gateway has been verified.
    headers.host='localhost:'+String(process.env.PORT||15173);
    if(headers.origin)headers.origin='http://'+headers.host;
  }
  const incoming=Object.assign(request.body?Readable.fromWeb(request.body as never):Readable.from([]),{headers,url:path,method:request.method,socket:{remoteAddress:peer}});
  return new Promise(resolve=>{
    let status=200;const responseHeaders=new Headers();
    const outgoing={setHeader(name:string,value:string|string[]){if(Array.isArray(value)){for(const item of value)responseHeaders.append(name,item);}else responseHeaders.set(name,value);},writeHead(code:number,fields:Record<string,string>={}){status=code;for(const [name,value]of Object.entries(fields))responseHeaders.set(name,value);},end(data?:Buffer|string){resolve(new Response(request.method==='HEAD'?null:typeof data==='string'?data:data?new Uint8Array(data):null,{status,headers:responseHeaders}));}};
    void getBackend().handler(incoming as unknown as IncomingMessage,outgoing as unknown as ServerResponse);
  });
}
