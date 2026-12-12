import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import index from '../content/study4-index.json' with {type:'json'};
import {listeningSupplements,audioJobs} from '../lib/study4-listening-expanded.ts';
const allSteps=Object.values(listeningSupplements).flat(),allQuestions=allSteps.flatMap(s=>s.questions),jobs=new Map(audioJobs.map(j=>[j.id,j]));

test('every listed Part 1–4 lesson has original theory and twelve distinct media-backed tasks',()=>{
 const expected=index.groups.filter(g=>/\/units\/(188|189|190|191)\//.test(g.url)).flatMap(g=>g.lessons.map(l=>l.activities[0].url.match(/\/activities\/(\d+)\//)[1]));
 assert.equal(expected.length,44);assert.deepEqual(Object.keys(listeningSupplements).sort(),expected.sort());
 assert.equal(allQuestions.length,528);assert.equal(new Set(allQuestions.map(q=>q.id)).size,528);
 for(const [activity,steps]of Object.entries(listeningSupplements)){
  assert.equal(steps.length,2);assert.equal(steps.flatMap(s=>s.questions).length,12);
  for(const step of steps){assert.ok(step.explanation.length>300);assert.ok(step.goal&&step.example&&step.translation&&step.takeaway);assert.equal(step.source,`https://study4.com/courses/28/complete-toeic/learn/activities/${activity}/`);}
 }
 for(const q of allQuestions){assert.ok(jobs.has(q.audioId),q.id);assert.equal(q.kind,'listening');assert.ok(q.answer>=0&&q.answer<(q.optionCount||4));assert.equal(new Set(q.options).size,4);assert.ok(q.explanation.includes(jobs.get(q.audioId).text));assert.ok(!q.prompt.includes(jobs.get(q.audioId).text));}
});

test('Part 2 keeps three spoken responses and explicitly audited noncyclic answer keys',()=>{
 for(const id of ['6502','6503','6504','6505','6506','6507','6508','6509','6510','6924','6511','6512','9833'])for(const q of listeningSupplements[id].flatMap(s=>s.questions)){
  assert.equal(q.optionCount,3);assert.equal(q.hideOptionsUntilAnswered,true);assert.equal(q.options[3],'Không chọn mục này');assert.match(jobs.get(q.audioId).text,/\nA\. .+\nB\. .+\nC\. /);
 }
 const who=listeningSupplements['6503'].flatMap(s=>s.questions);
 assert.equal(who[4].answer,0);assert.match(jobs.get(who[4].audioId).text,/A\. I can call our technician/);
 assert.equal(who[7].answer,2);assert.match(jobs.get(who[7].audioId).text,/C\. I have arranged for our driver/);
 assert.equal(who[11].answer,0);assert.match(jobs.get(who[11].audioId).text,/A\. His assistant will cover/);
 const mix=listeningSupplements['9833'].flatMap(s=>s.questions);
 assert.equal(mix.at(-1).answer,0);assert.match(jobs.get(mix.at(-1).audioId).text,/A\. Everyone understood/);
});

test('recordings are original full stimuli, with dialogue turns and complete spoken picture alternatives',()=>{
 assert.equal(audioJobs.length,240);assert.equal(jobs.size,240);
 const conversations=audioJobs.filter(j=>j.kind==='dialogue'),talks=audioJobs.filter(j=>j.kind==='talk');
 assert.equal(conversations.length,12);assert.equal(talks.length,12);
 for(const job of conversations){assert.match(job.text,/Woman:/);assert.match(job.text,/Man:/);assert.ok(job.text.split('\n').length>=5);}
 for(const job of talks)assert.ok(job.text.split(/\s+/).length>=90);
 const pictures=audioJobs.filter(j=>j.kind==='options');assert.equal(pictures.length,60);
 for(const job of pictures)assert.match(job.text,/^A\. .+\nB\. .+\nC\. .+\nD\. /);
});

test('graphics use original tables and image tasks point to explicit instructional diagrams',()=>{
 for(const id of ['6519','6527'])for(const q of listeningSupplements[id].flatMap(s=>s.questions)){assert.ok(q.graphic?.split('\n').length>=4);assert.ok(!q.prompt.includes(jobs.get(q.audioId).text));}
 for(const id of ['6498','6499','6500','6501','9832'])for(const q of listeningSupplements[id].flatMap(s=>s.questions)){
  assert.match(q.image,/^\/assets\/study4-scenes\/[a-z-]+\.svg$/);assert.ok(existsSync('.'+q.image));const svg=readFileSync('.'+q.image,'utf8');assert.ok(svg.includes('không phải ảnh chụp'));assert.ok(!/<script|<image|https?:\/\//.test(svg.replace('http://www.w3.org/2000/svg','')));assert.equal(q.hideOptionsUntilAnswered,true);
 }
 assert.match(listeningSupplements['6498'][0].explanation,/chưa thay thế luyện trên ảnh thật/);
});

test('speaker questions identify the target speaker and future questions avoid an unspecified other person',()=>{
 for(const q of listeningSupplements['6925'].flatMap(s=>s.questions))assert.match(q.prompt,/Who is the (woman|man)\?/);
 for(const q of listeningSupplements['6516'].flatMap(s=>s.questions))assert.match(q.prompt,/What will the (woman|man) do next\?/);
 const questions=listeningSupplements['9834'].flatMap(s=>s.questions);
 const train=questions.find(q=>q.audioId==='dialogue-train-ticket');assert.equal(train.options[train.answer],'Twenty-five past nine.');assert.match(train.explanation,/09:25/);
});
