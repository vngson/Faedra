import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createApp} from '../server.mjs';
const {Browser,sleep}=await import(pathToFileURL('C:/Users/sonvo/.codex/skills/taste-skill/scripts/lib/cdp.mjs'));
const out=resolve('.test-artifacts/mockup');mkdirSync(out,{recursive:true});
const {server,store}=createApp({database:':memory:'});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const original=`http://127.0.0.1:${server.address().port}/`;
const file=pathToFileURL(resolve('mockups/Lexora-current-ui-full-flow.html')).href;
const browser=await Browser.launch();
const report={viewports:[],routes:[],flows:[],errors:[]};
try{
  const ref=await browser.newPage(),page=await browser.newPage();
  const ready=async p=>{for(let n=0;n<80;n++){if(await p.eval(()=>!!document.querySelector('.page-header h1')))break;await sleep(250);}await p.eval(()=>document.fonts.ready);};
  await ref.goto(original,{settleMs:200});await ready(ref);
  await page.goto(file,{timeoutMs:60000,settleMs:200});await ready(page);
  const route=async(p,hash)=>{await p.eval(h=>location.hash=h,hash);await sleep(160);};
  const signature=p=>p.eval(()=>({main:document.querySelector('#main').innerHTML,shell:document.querySelector('.sidebar').outerHTML.replace(/src="[^"]+"/g,'src="LOGO"')}));
  for(const width of [1440,768,390]){
    const viewport={width,height:width===390?844:900};await ref.setViewport(viewport);await page.setViewport(viewport);
    await sleep(100);
    assert.deepEqual(await signature(page),await signature(ref),`Home DOM differs at ${width}`);
    const a=await ref.screenshot({format:'png',path:resolve(out,`original-${width}.png`)});
    const b=await page.screenshot({format:'png',path:resolve(out,`mockup-${width}.png`)});
    assert.equal(b,a,`Home pixels differ at ${width}`);
    report.viewports.push({width,pixelIdentical:true});
  }
  await ref.setViewport({width:1440,height:900});await page.setViewport({width:1440,height:900});
  for(const hash of ['practice','resources','notebook','progress','path','review','library','open-courses','resources/en-found-01']){
    await route(ref,hash);await route(page,hash);
    assert.deepEqual(await signature(page),await signature(ref),`Route DOM differs: ${hash}`);report.routes.push(hash);
  }
  // Preferences, custom selects and all language/level pairs use the exact same screen markup.
  await page.eval(()=>document.querySelector('[data-action="preferences"]').click());
  await ref.eval(()=>document.querySelector('[data-action="preferences"]').click());await sleep(100);
  assert.deepEqual(await page.eval(()=>document.querySelector('#preferences').innerText),await ref.eval(()=>document.querySelector('#preferences').innerText));
  await page.eval(()=>document.querySelector('[data-action="close-preferences"]').click());
  await ref.eval(()=>document.querySelector('[data-action="close-preferences"]').click());
  report.flows.push('preferences');
  // Dictionary keeps the search/result interaction using a small sample.
  await route(page,'resources');
  await page.eval(()=>{document.querySelector('#dictionary-query').value='hello';document.querySelector('#dictionary-form').requestSubmit();});
  for(let n=0;n<40;n++){if(await page.eval(()=>!!document.querySelector('#dictionary-result').textContent))break;await sleep(250);}
  assert.match(await page.eval(()=>document.querySelector('#dictionary-result').textContent),/HH|ARPAbet/);report.flows.push('dictionary');
  await route(page,'practice');
  // Use a real exercise row; answer data is read from the separate fixture store.
  const firstId=await page.eval(()=>document.querySelector('[data-action="start-single"]').dataset.id);
  const first=store.entity('exercises',firstId);
  await page.eval(()=>document.querySelector('[data-action="start-single"]').click());await sleep(200);
  await page.eval(q=>{const radio=document.querySelector(`input[name="answer"][value="${q.answer}"]`);if(radio){radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));}else{const el=document.querySelector('#typed-answer');el.value=q.acceptedAnswers[0];el.dispatchEvent(new Event('input',{bubbles:true}));}document.querySelector('[data-action="check"]').click();},first);await sleep(160);
  assert.match(await page.eval(()=>document.querySelector('.answer-feedback').textContent),/Đúng đáp án/);
  await page.eval(()=>document.querySelector('[data-action="toggle-save"]').click());await sleep(100);
  await page.eval(()=>document.querySelector('[data-action="next"]').click());await sleep(100);
  assert.match(await page.eval(()=>document.querySelector('h1').textContent),/Kết quả/);
  await route(page,'notebook');assert.equal(await page.eval(()=>document.querySelectorAll('.saved-card').length),1);
  await route(page,'progress');assert.match(await page.eval(()=>document.querySelector('#main').textContent),/1/);
  report.flows.push('correct answer → save → summary → notebook → progress');
  await route(page,'practice');await page.eval(()=>document.querySelector('[data-action="start-single"]').click());await sleep(100);
  await page.eval(()=>document.querySelector('[data-action="hint"]').click());await sleep(100);
  await page.eval(q=>{const radio=q.options&&document.querySelector(`input[name="answer"][value="${(q.answer+1)%q.options.length}"]`);if(radio){radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));}else{const el=document.querySelector('#typed-answer');el.value='incorrect mockup answer';el.dispatchEvent(new Event('input',{bubbles:true}));}document.querySelector('[data-action="check"]').click();},first);await sleep(100);
  assert.match(await page.eval(()=>document.querySelector('.answer-feedback').textContent),/Chưa đúng/);
  await route(page,'review');assert.ok(await page.eval(()=>!!document.querySelector('[data-action="review-start"]')));report.flows.push('hint → incorrect answer → due review');
  // Player controls simulate playback without requesting media.
  await route(page,'resources/en-found-01');await page.eval(()=>document.querySelector('[data-action="unit-audio"]').click());
  await sleep(100);assert.equal(await page.eval(()=>document.querySelector('audio')?.dataset.mockup),'true');
  assert.match(await page.eval(()=>document.querySelector('#audio-status').textContent),/Mô phỏng/);report.flows.push('simulated audio');
  // Ten-answer diagnostic must reach the result and appear in progress.
  await route(page,'path');await page.eval(()=>document.querySelector('[data-action="diagnostic"]').click());await sleep(120);
  const ids=[2,3,6,7,9,11,12,14,17,19].map(n=>{const l=store.entity('lessons',`en-found-${String(n).padStart(2,'0')}`);return l.exerciseIds.find(id=>store.entity('exercises',id).type!=='listen')||l.exerciseIds[0];});
  for(const id of ids){const q=store.entity('exercises',id);await page.eval(q=>{const el=document.querySelector(`input[name="answer"][value="${q.answer}"]`);if(el){el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}else{const input=document.querySelector('#typed-answer');input.value=q.acceptedAnswers[0];input.dispatchEvent(new Event('input',{bubbles:true}));}document.querySelector('[data-action="check"]').click();},q);await sleep(70);await page.eval(()=>document.querySelector('[data-action="next"]').click());await sleep(70);}
  assert.match(await page.eval(()=>document.querySelector('.summary-panel h2').textContent),/10\/10/);report.flows.push('10-question diagnostic');
  await route(page,'home');
  await page.eval(()=>document.querySelector('[data-action="preferences"]').click());
  await page.eval(()=>{document.querySelector('#language').click();document.querySelector('#language-option-1').click();});await sleep(100);
  await page.eval(()=>document.querySelector('#preferences-form').requestSubmit());await sleep(150);
  assert.match(await page.eval(()=>document.querySelector('#sidebar-course').textContent),/Trung/);report.flows.push('switch to Mandarin');
  await route(page,'open-courses');assert.ok(await page.eval(()=>document.querySelectorAll('[data-action="open-audio"]').length));
  await page.eval(()=>document.querySelector('a[href$=".pdf"]').click());
  assert.equal(await page.eval(()=>document.querySelector('#mockup-document-preview')?.open),true);
  await page.eval(()=>document.querySelector('#mockup-document-preview button').click());report.flows.push('simulated PDF');
  await route(page,'home');await page.eval(()=>document.querySelector('[data-action="preferences"]').click());
  await page.eval(()=>{document.querySelector('#profile-name').value='Thiết kế thử';document.querySelector('[data-action="create-profile"]').click();});await sleep(160);
  assert.equal(await page.eval(()=>document.querySelector('.profile strong').textContent),'Thiết kế thử');report.flows.push('create and activate profile');
  // Capture the backup in memory, without writing a browser download outside the workspace.
  await page.eval(()=>{
    const create=URL.createObjectURL.bind(URL);URL.createObjectURL=blob=>{if(blob.type==='application/json')window.__backup=blob.text().then(JSON.parse);return create(blob);};
    const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download?.startsWith('lexora-progress-'))return click.call(this);};
    document.querySelector('[data-action="backup"]').click();
  });await sleep(100);
  assert.equal(await page.eval(async()=> (await window.__backup).profiles.length),2);
  await page.eval(async()=>{const snapshot=await window.__backup;const transfer=new DataTransfer();transfer.items.add(new File([JSON.stringify(snapshot)],'mockup-backup.json',{type:'application/json'}));const input=document.querySelector('#restore-file');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));});await sleep(200);
  assert.equal(await page.eval(()=>document.querySelector('select[name="profile"]').options.length),4);
  assert.match(await page.eval(()=>document.querySelector('.profile strong').textContent),/Khôi phục/);report.flows.push('backup → restore into new profiles');
  await page.eval(()=>document.querySelector('[data-action="close-preferences"]').click());
  await route(page,'mockup-flow');assert.match(await page.eval(()=>document.querySelector('h1').textContent),/Bản đồ luồng/);report.flows.push('flow map');
  report.errors=[...ref.consoleErrors,...page.consoleErrors];assert.deepEqual(report.errors,[]);
  writeFileSync(resolve(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();await new Promise(r=>server.close(r));}
