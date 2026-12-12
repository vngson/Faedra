import {handleRequest} from '../../../src/backend';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const GET=handleRequest,HEAD=handleRequest;
