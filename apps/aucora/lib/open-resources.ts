import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {assert} from './content.ts';

// Only explicitly acquired files are public; content/, packs and databases remain private.
export function openCourses(root){
  const groups=[];
  for(const filename of ['open-course.json','open-english.json']){
    const path=resolve(root,'content',filename);if(!existsSync(path))continue;
    const group=JSON.parse(readFileSync(path,'utf8')),seen=new Set();
    assert(group.id&&group.author&&group.license&&group.sourceUrl?.startsWith('https://'),'Thiếu attribution tài liệu mở');
    const items=group.items.filter(r=>r.status==='downloaded-original-unmodified').map(r=>{
      assert(/^assets\/open\/[a-z0-9_-]+\.(pdf|mp3)$/.test(r.path)&&r.path.endsWith('.'+r.kind),'Đường dẫn tài liệu không hợp lệ');
      assert(r.id&&!seen.has(r.id)&&['en','zh'].includes(r.language)&&/^[a-f0-9]{64}$/.test(r.sha256)&&Number.isInteger(r.bytes)&&r.bytes>1000,'Metadata tài liệu không hợp lệ');seen.add(r.id);
      assert(r.license&&r.licenseUrl?.startsWith('https://creativecommons.org/licenses/')&&r.sourceUrl?.startsWith('https://'),'Thiếu nguồn/giấy phép tài liệu');
      assert(existsSync(resolve(root,r.path)),'Chưa tải tệp '+r.id);
      return {...r,url:'/'+r.path};
    });
    groups.push({...group,items});
  }
  return groups;
}

export function byteRange(value,size){
  if(!value)return null;
  const match=/^bytes=(\d*)-(\d*)$/.exec(value);
  if(!match||!match[1]&&!match[2])return false;
  let start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  let end=match[1]?(match[2]?Math.min(size-1,Number(match[2])):size-1):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return false;
  return {start,end};
}

export function lessonReferenceMap(root,courses){
  const path=resolve(root,'content/lesson-references.json');if(!existsSync(path))return {};
  const items=new Map<string,any>(courses.flatMap(g=>g.items.map(r=>[r.id,{...r,author:g.author}]))),guide=JSON.parse(readFileSync(path,'utf8'));
  return Object.fromEntries(Object.entries(guide).map(([id,refs])=>{
    assert(/^(en|zh)-[a-z0-9-]+$/.test(id)&&Array.isArray(refs),'Mã tham chiếu bài học không hợp lệ');
    return [id,refs.map(r=>{const item=items.get(r.id);assert(item&&typeof r.section==='string'&&r.section.length>10,'Thiếu tài liệu tham chiếu '+r.id);return {...item,section:r.section};})];
  }));
}
