import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {audioJobs} from '../lib/study4-listening-expanded.ts';
import {dictationAudioJobs} from '../lib/study4-dictation-expanded.ts';
import {study4Lessons} from '../lib/study4-catalog.ts';
import words from '../content/study4-vocabulary/audio.json' with {type:'json'};
import speech from '../content/study4-speech-audio.json' with {type:'json'};

function check(record,label){
 assert.ok(record,label);assert.equal(record.status,'generated-unreviewed',label);
 assert.match(record.url,/^\/assets\/audio\/[a-f0-9]{64}\.wav$/);
 const bytes=readFileSync(new URL('..'+record.url,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256,label);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.readUInt32LE(24),24000);assert.ok(record.frames>2400);
}
test('every authored audio task has a complete immutable local recording',()=>{
 const checked=new Set(),scripts=new Map([...audioJobs,...dictationAudioJobs].map(job=>[job.id,job.text]));
 for(const lesson of Object.values(study4Lessons))for(const step of lesson.steps){
  for(const card of step.cards||[])if(!checked.has(card.audio)){assert.equal(words[card.word].text,card.word);check(words[card.word],card.word);checked.add(card.audio);}
  for(const q of step.questions)if(q.audioId&&!checked.has(q.audioId)){assert.equal(speech[q.audioId]?.text,scripts.get(q.audioId),q.id);check(speech[q.audioId],q.id);checked.add(q.audioId);}
 }
 assert.equal(checked.size,1877,'all vocabulary, listening and dictation recordings are included');
});
