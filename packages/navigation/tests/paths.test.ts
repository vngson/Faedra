import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applicationLink,integratedPath,resourcePaths} from '../src/paths.ts';

test('built-in defaults become same-origin links without changing custom/external applications',()=>{
  assert.deepEqual(applicationLink('solora','http://localhost:6173/',true),{href:'/solora',internal:true});
  assert.deepEqual(applicationLink('perlora','http://localhost:3456/',true),{href:'/perlora/vi/dashboard',internal:true});
  assert.deepEqual(applicationLink('aucora','http://127.0.0.1:5173/',true),{href:'/aucora',internal:true});
  for(const url of ['https://example.com/','http://localhost:5173/custom','http://localhost:5173/?course=other'])assert.deepEqual(applicationLink('aucora',url,true),{href:url,internal:false});
  assert.deepEqual(applicationLink('aucora','http://localhost:5173/',false),{href:'http://localhost:5173/',internal:false});
  assert.deepEqual(applicationLink('constructor','https://example.com',true),{href:'https://example.com',internal:false});
});
test('API resource paths are scoped recursively without changing external URLs or data',()=>{
  const input={audio:'/assets/a.mp3',rows:[{pdf:'/assets/doc.pdf'}],source:'https://example.com/assets/a.mp3',note:null};
  const output=resourcePaths(input,'/aucora',true);
  assert.equal(output.audio,'/aucora/assets/a.mp3');
  assert.equal(output.rows[0].pdf,'/aucora/assets/doc.pdf');
  assert.equal(output.source,input.source);
  assert.equal(input.audio,'/assets/a.mp3');
  assert.equal(resourcePaths(input,'/aucora',false),input);
});
test('path prefixing preserves external, hash and already-prefixed resource URLs',()=>{
  assert.equal(integratedPath('/api/profiles','/aucora',true),'/aucora/api/profiles');
  assert.equal(integratedPath('/aucora/assets/a.wav','/aucora',true),'/aucora/assets/a.wav');
  assert.equal(integratedPath('https://example.com/a','/aucora',true),'https://example.com/a');
  assert.equal(integratedPath('//example.com/a','/aucora',true),'//example.com/a');
  assert.equal(integratedPath('#home','/aucora',true),'#home');
  assert.equal(integratedPath('/api/profiles','/aucora',false),'/api/profiles');
});
