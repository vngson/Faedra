import {resolve} from 'node:path';
import {requestLocalSession,requireLocalGateway} from '@faedra/auth/local';
import {createStore,ValidationError,ConflictError} from './store.ts';
type Store=ReturnType<typeof createStore>;
const cache=globalThis as typeof globalThis&{nodoraStore?:Store};
export async function handleApi(request:Request,injected?:Store){
  const send=(status:number,value:unknown)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
  const write=!['GET','HEAD'].includes(request.method);
  try{
    if(process.env.FAEDRA_INTEGRATED==='1'){
      try{requireLocalGateway(request.headers,write);}catch{return send(403,{error:'Chỉ chấp nhận yêu cầu từ cổng Faedra.'});}
      try{if(!(await requestLocalSession(request.headers)).user)return send(401,{error:'Vui lòng đăng nhập Faedra.'});}catch{return send(503,{error:'Chưa kết nối được dịch vụ đăng nhập. Hãy thử lại.'});}
    }else{
      const host=request.headers.get('host'),origin=request.headers.get('origin');
      if(!host||!/^(localhost|127\.0\.0\.1):\d+$/.test(host)||request.headers.get('sec-fetch-site')==='cross-site'||origin&&origin!==`http://${host}`||write&&origin!==`http://${host}`)return send(403,{error:'Yêu cầu phải đến từ Nodora trên máy này.'});
    }
    const store=injected??(cache.nodoraStore??=createStore(process.env.NODORA_DATABASE_PATH||resolve(process.cwd(),'runtime/nodora.sqlite')));
    if(request.method==='GET'){
      const response=send(200,store.snapshot());
      if(new URL(request.url).searchParams.has('download'))response.headers.set('Content-Disposition',`attachment; filename="nodora-${new Date().toISOString().slice(0,10)}.json"`);
      return response;
    }
    if(request.method!=='PUT')return send(405,{error:'Phương thức không được hỗ trợ.'});
    if(!request.headers.get('content-type')?.startsWith('application/json'))return send(415,{error:'Cần dữ liệu JSON.'});
    const reader=request.body?.getReader(),chunks:Uint8Array[]=[];let size=0;
    if(reader)for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2_000_000){await reader.cancel();return send(413,{error:'Dữ liệu tối đa 2 MB.'});}chunks.push(value);}
    let input:unknown;try{input=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{return send(400,{error:'JSON không hợp lệ.'});}
    return send(200,store.save(input));
  }catch(error){
    if(error instanceof ValidationError||error instanceof ConflictError)return send(error instanceof ConflictError?409:400,{error:error.message});
    console.error(error);return send(500,{error:'Không thể lưu dữ liệu. Hãy thử lại.'});
  }
}
