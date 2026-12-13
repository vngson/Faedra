import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('sign-in feedback preserves native submission, prevents duplicates and recovers after Back', () => {
  const events:Record<string,(event?:unknown)=>void> = {};
  const button = {disabled:false,textContent:'Đăng nhập'};
  const toggle = {disabled:false};
  const attributes = new Map<string,string>();
  let valid = false, busy = false;
  const stage = {
    hasAttribute:(key:string)=>attributes.has(key),
    setAttribute:(key:string,value:string)=>attributes.set(key,value),
    removeAttribute:(key:string)=>attributes.delete(key),
    querySelector:(selector:string)=>selector==='form'?form:selector==='.auth-toggle'?toggle:button,
  };
  class Form {
    matches(){return true;}
    checkValidity(){return valid;}
    closest(){return stage;}
    querySelector(){return button;}
    setAttribute(){busy=true;}
    removeAttribute(){busy=false;}
  }
  const form = new Form();
  runInNewContext(readFileSync(new URL('../public/auth-feedback.js',import.meta.url),'utf8'), {
    HTMLFormElement:Form,
    document:{addEventListener:(type:string,callback:()=>void)=>{events[type]=callback;},querySelectorAll:()=>attributes.has('data-submitting')?[stage]:[]},
    window:{addEventListener:(type:string,callback:()=>void)=>{events[type]=callback;}},
  });
  let prevented = false;
  const event = {target:form,defaultPrevented:false,preventDefault(){prevented=true;}};
  events.submit(event);
  assert.equal(busy,false,'invalid fields keep the form available');
  valid=true;
  events.submit({...event,defaultPrevented:true});
  assert.equal(busy,false,'respect cancelled submissions');
  events.submit(event);
  assert.equal(prevented,false,'the first POST still uses the browser and shared cookies');
  assert.equal(busy,true);
  assert.equal(button.disabled,true);
  assert.equal(button.textContent,'Đang đăng nhập…');
  events.submit(event);
  assert.equal(prevented,true,'duplicate POST is blocked');
  events.pageshow();
  assert.equal(busy,false);
  assert.equal(button.disabled,false);
  assert.equal(toggle.disabled,false);
  assert.equal(button.textContent,'Đăng nhập');
  assert.equal(attributes.has('data-submitting'),false);
});
