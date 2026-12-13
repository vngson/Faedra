import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import {safeLocalReturnTo} from '@faedra/auth/local';

test('authenticated visitors skip login and respect safe destinations; linking still requires verification',async()=>{
  const source=readFileSync(new URL('../app/auth/[flow]/page.tsx',import.meta.url),'utf8');
  const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  let user:object|null={id:'owner'};
  const exports:{default?:Function}={};
  const require=createRequire(import.meta.url);
  runInNewContext(code,{exports,process:{env:{FAEDRA_INTEGRATED:'1'}},require:(name:string)=>{
    if(name==='next/headers')return {headers:async()=>new Headers()};
    if(name==='next/navigation')return {redirect:(path:string)=>{throw Error('redirect:'+path);}};
    if(name==='@faedra/auth/local')return {safeLocalReturnTo,requestLocalSession:async()=>({user})};
    if(name.endsWith('/auth-scene'))return {AuthScene:()=>null};
    return require(name);
  }});
  const render=(flow='login',returnTo?:string)=>exports.default!({params:Promise.resolve({flow}),searchParams:Promise.resolve({returnTo})});
  await assert.rejects(render(),{message:'redirect:/'});
  await assert.rejects(render('login','/aucora'),{message:'redirect:/aucora'});
  await assert.rejects(render('login','https://example.com'),{message:'redirect:/'});
  await assert.rejects(render('login','//example.com'),{message:'redirect:/'});
  assert.equal((await render('link-aucora')).type,'main');
  user=null;
  await assert.rejects(render('link-aucora'),{message:'redirect:/auth/login?returnTo=/aucora'});
  assert.equal(typeof (await render()).type,'function');
});
