import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applications} from '../src/apps.ts';
import {browserTitle,browserMetadata,screenUrl,screenFromUrl,titleForPath,validScreen} from '../src/browser.ts';
test('registered apps have unique URL prefixes, identities, ports and usable screen URLs',()=>{
  for(const key of ['id','prefix','port'] as const)assert.equal(new Set(applications.map(app=>app[key])).size,applications.length);
  const reserved=new Set([...Object.keys(applications[0].screens),'api','auth','_next','branding']);
  for(const app of applications){
    if(app.prefix)assert.ok(!reserved.has(app.prefix.slice(1)),'App prefix collides with a root route');
    assert.equal(screenUrl(app.id,app.defaultScreen),app.href);
    const icon=browserMetadata(app.id).icons.icon[0];assert.equal(icon.url,`/branding/${app.id}/icon.svg?v=20261208-framed`);assert.equal(icon.type,'image/svg+xml');
    for(const screen of Object.keys(app.screens))for(const integrated of [true,false])assert.equal(screenFromUrl(app.id,screenUrl(app.id,screen,integrated),'',integrated),screen);
  }
});
test('titles follow the same hierarchy for screen, app and ecosystem',()=>{
  assert.equal(browserTitle('home','Việc cần làm'),'Việc cần làm · Faedra');
  assert.equal(browserTitle('lexora','Bài học'),'Bài học · Lexora | Faedra');
  assert.equal(titleForPath('perlora','/perlora/vi/transactions'),'Giao dịch · Perlora | Faedra');
  assert.equal(titleForPath('perlora','/en/accounts/123',false),'Tài khoản · Perlora | Faedra');
  assert.equal(browserTitle('lexora','Lexora'),'Lexora | Faedra');
});
test('old hash bookmarks resolve within their app; detail routes and unknown screens are bounded',()=>{
  assert.equal(screenFromUrl('lexora','/lexora','#practice'),'practice');
  assert.equal(screenUrl('lexora','resources/en-found-01'),'/lexora/resources/en-found-01');
  assert.equal(screenFromUrl('home','/','#family'),'family');
  assert.equal(screenFromUrl('home','/lexora','#home'),null);
  assert.equal(screenFromUrl('lexora','/perlora','#home'),null);
  for(const route of ['constructor','__proto__','practice/extra','resources/../secret','resources/%2fsecret','https://example.com']){assert.equal(validScreen('lexora',route),false);assert.throws(()=>screenUrl('lexora',route));}
  assert.equal(screenFromUrl('lexora','/lexora/missing'),null);
});
