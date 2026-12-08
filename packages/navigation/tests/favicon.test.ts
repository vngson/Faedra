import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {applications} from '../src/apps.ts';
import {framedFavicon} from '../src/favicon.ts';
test('standalone favicon assets use the same light rounded frame and original logos as integrated apps',()=>{
  const root=resolve(import.meta.dirname,'../../..');
  for(const app of applications){
    const logo=readFileSync(resolve(root,'apps/home/public',app.image.slice(1)));
    const file=resolve(root,'apps',app.id,app.id==='lexora'?'.':'public',app.standaloneIcon.slice(1));
    assert.equal(readFileSync(file,'utf8'),framedFavicon(logo.toString('base64')),app.id);
  }
});
