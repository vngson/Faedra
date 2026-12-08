import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applicationLink,integratedPath,resourcePaths} from '../src/paths.ts';

test('built-in defaults become same-origin links without changing custom/external applications',()=>{
  assert.deepEqual(applicationLink('nodora','http://localhost:6173/',true),{href:'/nodora',internal:true});
  assert.deepEqual(applicationLink('perlora','http://localhost:3456/',true),{href:'/perlora/vi/dashboard',internal:true});
  assert.deepEqual(applicationLink('lexora','http://127.0.0.1:5173/',true),{href:'/lexora',internal:true});
  for(const url of ['https://example.com/','http://localhost:5173/custom','http://localhost:5173/?course=other'])assert.deepEqual(applicationLink('lexora',url,true),{href:url,internal:false});
  assert.deepEqual(applicationLink('lexora','http://localhost:5173/',false),{href:'http://localhost:5173/',internal:false});
  assert.deepEqual(applicationLink('constructor','https://example.com',true),{href:'https://example.com',internal:false});
});
test('API resource paths are scoped recursively without changing external URLs or data',()=>{
  const input={audio:'/assets/a.mp3',rows:[{pdf:'/assets/doc.pdf'}],source:'https://example.com/assets/a.mp3',note:null};
  const output=resourcePaths(input,'/lexora',true);
  assert.equal(output.audio,'/lexora/assets/a.mp3');
  assert.equal(output.rows[0].pdf,'/lexora/assets/doc.pdf');
  assert.equal(output.source,input.source);
  assert.equal(input.audio,'/assets/a.mp3');
  assert.equal(resourcePaths(input,'/lexora',false),input);
});
test('path prefixing preserves external, hash and already-prefixed resource URLs',()=>{
  assert.equal(integratedPath('/api/profiles','/lexora',true),'/lexora/api/profiles');
  assert.equal(integratedPath('/lexora/assets/a.wav','/lexora',true),'/lexora/assets/a.wav');
  assert.equal(integratedPath('https://example.com/a','/lexora',true),'https://example.com/a');
  assert.equal(integratedPath('//example.com/a','/lexora',true),'//example.com/a');
  assert.equal(integratedPath('#home','/lexora',true),'#home');
  assert.equal(integratedPath('/api/profiles','/lexora',false),'/api/profiles');
});
