import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Store} from '../lib/store.js';
import {importReferences} from '../scripts/import-references.mjs';
const manifest=JSON.parse(readFileSync('content/reference/manifest.json','utf8'));
test('reference downloads match recorded checksums, pinned licenses and actual header count',()=>{for(const source of manifest){const bytes=readFileSync(source.path);assert.equal(bytes.length,source.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256);assert.ok(source.license&&source.attribution&&source.url&&source.version);}const cedict=readFileSync('content/reference/cedict.txt','utf8');const count=Number(cedict.match(/#! entries=(\d+)/)[1]);assert.equal(cedict.split(/\r?\n/).filter(l=>l&&!l.startsWith('#')).length,count);assert.match(readFileSync('licenses/cc-cedict-notice.txt','utf8'),/by-sa\/4.0/);});
test('reference imports are idempotent and preserve dictionary notation',t=>{const s=new Store(':memory:');t.after(()=>s.close());const first=importReferences(s),second=importReferences(s);assert.ok(first.every(r=>r.count>10000));assert.ok(second.every(r=>r.unchanged));assert.deepEqual(first.map(r=>r.count),second.map(r=>r.count));const ma=s.db.prepare("SELECT data FROM reference_entries WHERE source='cc-cedict' AND json_extract(data,'$.simplified')='马' AND json_extract(data,'$.pinyin')='ma3'").get();assert.match(JSON.parse(ma.data).pinyin,/ma3/);const sheep=JSON.parse(s.db.prepare("SELECT data FROM reference_entries WHERE source='cmudict' AND entry_key='sheep'").get().data);assert.match(sheep.arpabet,/IY/);});
