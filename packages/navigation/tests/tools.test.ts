import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initials} from '../src/initials.ts';

test('avatar initials derive from the email local-part, uppercase with a fallback',()=>{
  assert.equal(initials('sonvo1611@gmail.com'),'S');
  assert.equal(initials('mom@home.vn'),'M');
  assert.equal(initials(''),'?');
  assert.equal(initials(null),'?');
  assert.equal(initials(undefined),'?');
});
