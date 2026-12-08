import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentScreen,installScreenNavigation,navigateScreen} from '../src/history.ts';
test('clean navigation preserves legacy bookmarks, Back/Forward and subscription cleanup',()=>{
  const names=['location','window','document','history','PopStateEvent'],original=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
  let address=new URL('http://localhost:4173/lexora#practice'),index=0;const entries=[address.href],windowEvents=new EventTarget(),documentEvents=new EventTarget();
  const expose=(name:string,value:unknown)=>Object.defineProperty(globalThis,name,{value,writable:true,configurable:true});
  const set=(value:string)=>{address=new URL(value,address);expose('location',address);};
  expose('location',address);expose('window',windowEvents);expose('document',documentEvents);expose('PopStateEvent',class extends Event{});
  expose('history',{replaceState:(_state:unknown,_title:string,url:string)=>{set(url);entries[index]=address.href;},pushState:(_state:unknown,_title:string,url:string)=>{set(url);entries.splice(index+1);entries.push(address.href);index++;}});
  try{
    let changes=0;const cleanup=installScreenNavigation('lexora',true,()=>changes++);
    assert.equal(address.href,'http://localhost:4173/lexora/practice');assert.equal(currentScreen('lexora',true),'practice');
    navigateScreen('lexora','notebook',true);assert.equal(address.pathname,'/lexora/notebook');assert.equal(changes,1);
    navigateScreen('lexora','notebook',true);assert.equal(changes,1,'same URL does not add history');
    set(entries[--index]);windowEvents.dispatchEvent(new Event('popstate'));assert.equal(currentScreen('lexora',true),'practice');assert.equal(changes,2);
    set(entries[++index]);windowEvents.dispatchEvent(new Event('popstate'));assert.equal(currentScreen('lexora',true),'notebook');assert.equal(changes,3);
    set('/lexora#resources/en-found-01');windowEvents.dispatchEvent(new Event('hashchange'));assert.equal(address.pathname,'/lexora/resources/en-found-01');assert.equal(address.hash,'');
    cleanup();windowEvents.dispatchEvent(new Event('popstate'));assert.equal(changes,4);
  }finally{for(const name of names){const descriptor=original.get(name);if(descriptor)Object.defineProperty(globalThis,name,descriptor);else Reflect.deleteProperty(globalThis,name);}}
});
