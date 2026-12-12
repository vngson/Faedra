import {handleApi} from '../../../lib/api';
export const dynamic='force-dynamic';
export const GET=(request:Request)=>handleApi(request);
export const PUT=GET;
