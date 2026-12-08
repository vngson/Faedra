import {framedFavicon} from '@faedra/navigation/favicon';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {applications} from '@faedra/navigation/apps';
export async function GET(_request:Request,{params}:{params:Promise<{app:string}>}){
  const {app:id}=await params,app=applications.find(app=>app.id===id);
  if(!app)return new Response(null,{status:404});
  const bytes=await readFile(resolve(process.cwd(),'public',app.image.slice(1)));
  return new Response(framedFavicon(bytes.toString('base64')),{headers:{'Content-Type':'image/svg+xml','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
}
