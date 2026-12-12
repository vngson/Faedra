import {handleRequest} from '../../../src/backend';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const GET=handleRequest,POST=handleRequest,PUT=handleRequest,DELETE=handleRequest,PATCH=handleRequest,HEAD=handleRequest,OPTIONS=handleRequest;
