import { resolve } from 'node:path';
import { createStore, ValidationError } from './store.ts';
import { requestError } from './security.ts';
import { requestLocalSession, requireLocalGateway } from '@faedra/auth/local';
type Store = ReturnType<typeof createStore>;
const cached = globalThis as typeof globalThis & { faedraStore?: Store };
export function getStore() {
  if(cached.faedraStore&&!cached.faedraStore.saveFamily){cached.faedraStore.close();delete cached.faedraStore;}
  return cached.faedraStore ??= createStore(process.env.FAEDRA_DATABASE_PATH || resolve(process.cwd(), 'runtime/faedra.sqlite'));
}
export async function handleApi(req: Request, injected?: Store): Promise<Response> {
  const send = (status: number, body: unknown, headers: Record<string, string> = {}) => Response.json(body, {status, headers: {'Cache-Control':'no-store', ...headers}});
  const error = requestError(req.headers);
  if (error) return send(403, {error});
  try {
    if(process.env.FAEDRA_INTEGRATED==='1'){
      requireLocalGateway(req.headers,!['GET','HEAD','OPTIONS'].includes(req.method));
      if(!(await requestLocalSession(req.headers)).user)return send(401,{error:'Vui lòng đăng nhập Faedra.'});
    }
    const url = new URL(req.url), store = injected ?? getStore();
    if (req.method === 'GET' && url.pathname === '/api/state') return send(200, store.snapshot());
    if (req.method === 'GET' && url.pathname === '/api/backup') return send(200, store.snapshot(), {'Content-Disposition':`attachment; filename="faedra-${new Date().toISOString().slice(0,10)}.json"`});
    const match = url.pathname.match(/^\/api\/(tasks|apps)(?:\/([a-zA-Z0-9-]+))?$/);
    const kind = match?.[1] as 'tasks' | 'apps';
    if (req.method === 'DELETE' && match?.[2]) return send(store.remove(kind, match[2]) ? 200 : 404, {ok:true});
    if (['POST','PUT'].includes(req.method)) {
      if (!req.headers.get('content-type')?.startsWith('application/json')) return send(415, {error:'Cần dữ liệu JSON.'});
      if (Number(req.headers.get('content-length')) > 2_000_000) return send(413, {error:'Dữ liệu tối đa 2 MB.'});
      const reader = req.body?.getReader(), chunks: Uint8Array[] = []; let size = 0;
      if (reader) for (;;) {
        const {done,value} = await reader.read(); if (done) break;
        size += value.length;
        if (size > 2_000_000) {await reader.cancel(); return send(413, {error:'Dữ liệu tối đa 2 MB.'});}
        chunks.push(value);
      }
      let input: unknown;
      try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(400, {error:'JSON không hợp lệ.'}); }
      if (req.method==='PUT'&&url.pathname==='/api/family'){
        const saved=store.saveFamily(input);
        return saved?send(200,saved):send(409,{error:'Cây gia đình đã thay đổi ở nơi khác. Tải lại trang trước khi sửa tiếp.'});
      }
      if (req.method === 'POST' && url.pathname === '/api/restore') {store.restore(input); return send(200, store.snapshot());}
      if (match && ((req.method === 'POST' && !match[2]) || (req.method === 'PUT' && match[2]))) {
        const id = kind === 'tasks' ? store.saveTask(input, match[2]) : store.saveApp(input, match[2]);
        return send(id ? 200 : 404, id ? {id} : {error:'Mục này không còn tồn tại.'});
      }
    }
    return send(404, {error:'Không tìm thấy chức năng.'});
  } catch (error) {
    if (!(error instanceof ValidationError)) console.error(error);
    return send(error instanceof ValidationError ? 400 : 500, {error:error instanceof ValidationError ? error.message : 'Không thể lưu dữ liệu. Hãy thử lại.'});
  }
}
