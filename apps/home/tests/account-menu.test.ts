import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';

test('account menu shows the session identity and submits shared logout with a native POST',async()=>{
  const source=readFileSync(new URL('../components/account-menu.tsx',import.meta.url),'utf8');
  const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  const exports:{default?:Function}={};
  const require=createRequire(import.meta.url);
  runInNewContext(code,{exports,require:(name:string)=>{
    if(name==='next/headers')return {headers:async()=>new Headers()};
    if(name==='@faedra/auth/local')return {requestLocalSession:async()=>({user:{email:'owner&family@example.test'}})};
    return require(name);
  }});
  const html=renderToStaticMarkup(await exports.default!());
  assert.match(html,/popovertarget="account-menu"/i);
  assert.match(html,/id="account-menu" popover="auto"/);
  assert.match(html,/owner&amp;family@example.test/);
  assert.match(html,/href="\/settings"/);
  assert.match(html,/<form action="\/auth\/action" method="post">|<form method="post" action="\/auth\/action">/);
  assert.match(html,/name="op" value="logout"/);
  assert.match(html,/>Đăng xuất<\/button>/);
});
