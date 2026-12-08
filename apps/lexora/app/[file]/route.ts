import {handleRequest} from '../../src/backend';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:Request){return ['/styles.css','/components.css','/redesign.css'].includes(new URL(request.url).pathname)?handleRequest(request):Response.json({error:'Không tìm thấy'},{status:404});}
export const HEAD=GET;
