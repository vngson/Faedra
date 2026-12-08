import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {applications} from '@faedra/navigation/apps';
import {GET} from '../app/branding/[app]/icon.svg/route.ts';
test('every registered app serves its own public favicon bytes without auth or a fallback identity',async()=>{
  for(const app of applications){const response=await GET(new Request('http://localhost/branding/'+app.id+'/icon.svg'),{params:Promise.resolve({app:app.id})});assert.equal(response.status,200);assert.equal(response.headers.get('Content-Type'),'image/svg+xml');const svg=await response.text();assert.match(svg,/<rect width="64" height="64" rx="12" fill="#fff"/);assert.ok(svg.includes((await readFile('public'+app.image)).toString('base64')));}
  for(const app of ['missing','constructor','..'])assert.equal((await GET(new Request('http://localhost/branding/missing/icon.svg'),{params:Promise.resolve({app})})).status,404);
});
