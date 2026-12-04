// One transferable HTML, using the current UI sources without restyling them.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {Store} from '../lib/store.js';
import {openCourses,lessonReferenceMap} from '../lib/open-resources.js';
import {library} from '../lib/learning-store.js';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const store=new Store(':memory:',root);
store.importLocalPacks();
const groups=openCourses(root),references=lessonReferenceMap(root,groups);
const lessons=store.db.prepare('SELECT data FROM lessons ORDER BY id').all().map(r=>JSON.parse(r.data));
const exercises=store.db.prepare('SELECT data FROM exercises ORDER BY id').all().map(r=>JSON.parse(r.data));
const counts=store.db.prepare("SELECT language,level,json_extract(data,'$.type') AS type,COUNT(*) AS count FROM exercises GROUP BY language,level,type").all();
const libraries={};
for(const l of store.curriculum.levels)for(const kind of ['lexemes','grammar','passages']){
  const items=[];let offset=0,total;
  do {const page=library(store,{language:l.language,level:l.id,kind,offset,limit:50});items.push(...page.items);total=page.total;offset+=50;}while(offset<total);
  libraries[`${l.language}/${l.id}/${kind}`]=items;
}
const manifest=JSON.parse(read('content/audio-manifest.json'));
const audioMap=Object.fromEntries(Object.entries(manifest.bindings).filter(([,b])=>manifest.assets[b.assetId]&&!manifest.assets[b.assetId].pronunciationRevisionSuperseded&&b.segments.every(k=>manifest.assets[k]&&!manifest.assets[k].pronunciationRevisionSuperseded)).map(([id,b])=>[id,{url:manifest.assets[b.assetId].url,segments:b.segments.map(k=>manifest.assets[k].url),status:b.status}]));
for(const q of exercises)if(q.type==='listen'&&!audioMap[q.id]&&audioMap[q.lessonId+'-listening']&&q.audio===store.entity('passages',q.lessonId+'-listening')?.text)audioMap[q.id]=audioMap[q.lessonId+'-listening'];
const snapshot={catalog:{...store.curriculum,counts,packs:store.db.prepare('SELECT id,version,checksum FROM packs').all(),references:[]},lessons,details:Object.fromEntries(lessons.map(l=>[l.id,{...store.lesson(l.id),references:references[l.id]||[]} ])),exercises,libraries,groups,audioMap};
snapshot.dictionary={
  'cmudict/hello':[{word:'hello',arpabet:'HH AH0 L OW1'}],
  'cmudict/book':[{word:'book',arpabet:'B UH1 K'}],
  'cc-cedict/你好':[{simplified:'你好',traditional:'你好',pinyin:'ni3 hao3',glosses:['hello','hi']}]
};
const packed=(id,data)=>`<script type="application/octet-stream" id="${id}">${gzipSync(data,{level:9}).toString('base64')}</script>`;
const dataURI=(path,mime)=>`data:${mime};base64,${readFileSync(resolve(root,path)).toString('base64')}`;
let css=read('styles.css')+'\n'+read('components.css');
css=css.replace(/url\(['"]?\/?(assets\/fonts\/[^)'" ]+)['"]?\)/g,(_,p)=>`url('${dataURI(p,'font/ttf')}')`);
let html=read('index.html').replace(/<link rel="stylesheet"[^>]+>/g,'').replace('href="assets/favicon.svg"',`href="${dataURI('assets/favicon.svg','image/svg+xml')}"`).replaceAll('src="assets/logo.svg"',`src="${dataURI('assets/logo.svg','image/svg+xml')}"`);
html=html.replace('</head>',`<style>${css}</style></head>`);
const notices=['licenses/BeVietnamPro-OFL.txt','licenses/lexora-personal.txt','licenses/cmudict-LICENSE.txt','licenses/cc-cedict-notice.txt'];
html=html.replace('</body>',`<template id="mockup-licenses">${notices.map(p=>p+'\n'+read(p)).join('\n\n').replace(/&/g,'&amp;').replace(/</g,'&lt;')}\n\nUI: Unslop — Damir Sokolovsky — CC BY 4.0 — https://github.com/heydamir/unslop</template></body>`);
const stripExports=s=>s.replace(/\bexport /g,'');
const grading=read('lib/content.js').slice(read('lib/content.js').indexOf('export function normalizeAnswer'),read('lib/content.js').indexOf('export function validatePack'));
const runtime=read('scripts/mockup-runtime.js').replace('/* GRADING */',stripExports(grading));
const app=read('app.js').replace(/^import .*;\r?\n/gm,'');
const js=`(async()=>{\n${runtime}\nconst fetch=mockup.fetch;const localStorage=mockup.storage;\n${stripExports(read('learning.js'))}\nconst escape=escapeText;\n${stripExports(read('components.js'))}\n${app}\n})();`;
html=html.replace('<script type="module" src="app.js"></script>',`${packed('mockup-data',Buffer.from(JSON.stringify(snapshot)))}\n<script>${js.replace(/<\/script/gi,'<\\/script')}</script>`);
const output=resolve(root,'mockups/Lexora-current-ui-full-flow.html');
mkdirSync(resolve(root,'mockups'),{recursive:true});
writeFileSync(output,html);
store.close();
console.log(JSON.stringify({output,bytes:Buffer.byteLength(html),lessons:lessons.length,exercises:exercises.length,embeddedMedia:0}));
