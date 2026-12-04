// Browser-only backend for the exported mockup. All writes stay in its own storage key.
const mockup=await (async()=>{
  const unpack=async id=>{
    const bytes=Uint8Array.from(atob(document.getElementById(id).textContent.trim()),c=>c.charCodeAt(0));
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')));
  };
  const data=await (await unpack('mockup-data')).json();
  const clone=x=>structuredClone(x),assert=(ok,message)=>{if(!ok)throw Error(message);};
  /* GRADING */
  const uid=()=>crypto.randomUUID(),now=()=>new Date().toISOString();
  const key='lexora-ui-mockup-v1';
  let db;
  try{db=JSON.parse(window.localStorage.getItem(key));}catch{}
  const makeProfile=(name='Gia đình',preferences={language:'en',level:'pre-a1',goal:'both'})=>{
    assert(typeof name==='string'&&name.trim().length>0&&name.trim().length<=60,'Tên hồ sơ cần 1–60 ký tự');
    return {id:uid(),name:name.trim(),preferences:clone(preferences),history:[],saved:[],completed:[],reviewCards:[],diagnostics:[]};
  };
  if(db?.schema!==1||!Array.isArray(db.profiles)||!db.profiles.length)db={schema:1,profiles:[makeProfile()],active:null};
  const persist=()=>{try{window.localStorage.setItem(key,JSON.stringify(db));}catch{}};
  const profile=id=>{const p=db.profiles.find(p=>p.id===id);assert(p,'Không tìm thấy hồ sơ');return p;};
  const publicProfile=p=>({id:p.id,name:p.name,preferences:p.preferences});
  const publicQuestion=q=>{const {answer,acceptedAnswers,explanation,...rest}=q;return rest;};
  const question=id=>data.exercises.find(q=>q.id===id);
  const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
  const paginate=(items,params)=>({total:items.length,items:items.slice(Number(params.get('offset')||0),Number(params.get('offset')||0)+Number(params.get('limit')||12))});
  const path=p=>{
    const rows=data.lessons.filter(l=>l.language===p.preferences.language&&l.track!=='legacy').sort((a,b)=>(a.order??Number(a.id.match(/-found-(\d+)/)?.[1]||999))-(b.order??Number(b.id.match(/-found-(\d+)/)?.[1]||999)));
    const completed=new Set(rows.filter(l=>p.completed.includes(l.id)).flatMap(l=>l.objectives));
    return rows.map(l=>({...l,completed:p.completed.includes(l.id),missingPrerequisites:(l.prerequisites||[]).filter(id=>!completed.has(id)),locked:(l.prerequisites||[]).some(id=>!completed.has(id))}));
  };
  const state=p=>({profile:publicProfile(p),preferences:p.preferences,history:p.history,saved:p.saved,completed:p.completed,diagnosticResults:p.diagnostics.filter(d=>d.finished&&d.language===p.preferences.language).slice(-5).reverse().map(d=>({...d,total:d.questionIds.length}))});
  const filterQuestions=params=>data.exercises.filter(q=>q.language===params.get('language')&&q.level===params.get('level')&&(!params.get('type')||params.get('type')==='all'||q.type===params.get('type'))&&(!params.get('unitId')||q.lessonId===params.get('unitId'))&&fold(q.topic+' '+q.prompt).includes(fold(params.get('q')||'')));
  const addDays=(day,n)=>{const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
  const api=async(raw,method,input)=>{
    const url=new URL(raw,'https://mockup.invalid'),route=url.pathname.slice(4),params=url.searchParams;
    if(route==='/catalog')return data.catalog;
    if(route==='/audio-map')return data.audioMap;
    if(route==='/open-courses')return data.groups;
    if(route==='/migration-receipts')return [];
    if(route==='/profiles'){
      if(method==='POST'){const p=makeProfile(input.name);db.profiles.push(p);return publicProfile(p);}
      return db.profiles.map(publicProfile);
    }
    if(route==='/lessons')return data.lessons.filter(l=>l.language===params.get('language')&&l.level===params.get('level')&&fold(l.title+' '+l.summary).includes(fold(params.get('q')||''))).map(l=>({...l,lexemeCount:l.lexemeIds.length,exerciseCount:l.exerciseIds.length}));
    if(route.startsWith('/lessons/')){const l=data.details[decodeURIComponent(route.slice(9))];assert(l,'Không tìm thấy bài học');return l;}
    if(route==='/questions')return paginate(filterQuestions(params).map(publicQuestion),params);
    if(route==='/library')return paginate((data.libraries[`${params.get('language')}/${params.get('level')}/${params.get('kind')}`]||[]).filter(x=>fold(JSON.stringify(x)).includes(fold(params.get('q')||''))),params);
    if(route==='/dictionary'){
      const source=params.get('source'),word=params.get('q').trim();
      return {source,items:data.dictionary[source+'/'+(source==='cmudict'?word.toLowerCase():word)]||[],notice:'Dữ liệu minh họa trong mockup: hello, book, 你好. Không kèm kho từ điển.'};
    }
    if(route==='/backup')return {schemaVersion:1,mockup:true,exportedAt:now(),packs:data.catalog.packs,profiles:db.profiles.map(p=>({...publicProfile(p),saved:p.saved,completed:p.completed.map(id=>({lesson_id:id,completed_at:now()})),reviewCards:p.reviewCards.map(r=>({question_id:r.id,due:r.due,interval_days:r.interval,repetitions:r.repetitions})),diagnostics:p.diagnostics,history:p.history.map(h=>({id:h.id,question_id:h.lessonId,correct:Number(h.correct),hinted:Number(h.hinted),occurred_on:h.date,response:JSON.stringify(h.response),created_at:now()}))}))};
    if(route==='/restore'){
      assert(input?.schemaVersion===1&&Array.isArray(input.profiles)&&input.profiles.length<=100,'Sao lưu không hợp lệ');
      const restored=input.profiles.map(old=>{
        assert(Array.isArray(old.saved)&&Array.isArray(old.history),'Lịch sử sao lưu không hợp lệ');
        const p=makeProfile(('Khôi phục · '+old.name).slice(0,60),old.preferences);
        assert(data.catalog.levels.some(l=>l.language===p.preferences.language&&l.id===p.preferences.level),'Mức học không hợp lệ');
        p.saved=old.saved.filter(id=>question(id));
        p.completed=(old.completed||[]).map(c=>c.lesson_id).filter(id=>data.details[id]);
        p.history=old.history.map(h=>{const q=question(h.question_id);assert(q,'Câu hỏi sao lưu không tồn tại');return {id:uid(),lessonId:q.id,correct:!!h.correct,hinted:!!h.hinted,date:h.occurred_on,language:q.language,skill:q.skill,unitId:q.lessonId};});
        p.reviewCards=(old.reviewCards||[]).filter(r=>question(r.question_id)).map(r=>({id:r.question_id,due:r.due,interval:r.interval_days,repetitions:r.repetitions}));
        p.diagnostics=clone(old.diagnostics||[]);return p;
      });
      db.profiles.push(...restored);return restored.map(publicProfile);
    }
    const match=route.match(/^\/profiles\/([^/]+)\/(\w+)$/);
    assert(match,'Không tìm thấy chức năng trong mockup');
    const p=profile(match[1]),action=match[2],prefs=p.preferences;
    if(action==='state')return state(p);
    if(action==='preferences'){
      assert(['both','exam','communication'].includes(input.goal)&&data.catalog.levels.some(l=>l.language===input.language&&l.id===input.level),'Mục tiêu không hợp lệ');
      p.preferences=clone(input);return p.preferences;
    }
    if(action==='path')return path(p);
    if(action==='bookmarks'){
      if(method==='PUT'){assert(question(input.questionId)&&typeof input.saved==='boolean','Câu hoặc trạng thái lưu không hợp lệ');p.saved=p.saved.filter(id=>id!==input.questionId);if(input.saved)p.saved.push(input.questionId);return p.saved;}
      return paginate(data.exercises.filter(q=>q.language===prefs.language&&p.saved.includes(q.id)).map(publicQuestion),params);
    }
    if(action==='review'){
      const rows=p.reviewCards.filter(r=>r.due<=params.get('date')&&question(r.id)?.language===prefs.language).sort((a,b)=>a.due.localeCompare(b.due)||a.repetitions-b.repetitions||a.id.localeCompare(b.id));
      return {total:rows.length,items:rows.slice(0,20).map(r=>({...publicQuestion(question(r.id)),due:r.due,intervalDays:r.interval}))};
    }
    if(action==='session'){
      if(input.questionId){const q=question(input.questionId);assert(q?.language===prefs.language,'Bài không thuộc ngôn ngữ hiện tại');return [publicQuestion(q)];}
      if(input.unitId){const l=data.lessons.find(l=>l.id===input.unitId);assert(l&&l.language===prefs.language&&l.level===prefs.level,'Chủ đề không thuộc mức hiện tại');assert(!path(p).find(x=>x.id===l.id)?.locked,'Hoàn thành bài tiên quyết trước khi kiểm tra cả bài; có thể đọc bài giảng hoặc luyện riêng để ôn');return l.exerciseIds.map(id=>publicQuestion(question(id)));}
      const rows=data.exercises.filter(q=>q.language===prefs.language&&q.level===prefs.level&&(input.type==='all'||!input.type||q.type===input.type));
      const score=q=>{const attempts=p.history.filter(h=>h.lessonId===q.id),last=attempts.at(-1);return (!last?20:!last.correct?10:0)+(q.goal===prefs.goal||q.goal==='both'?2:0)-attempts.length;};
      rows.sort((a,b)=>score(b)-score(a));
      const selected=input.type==='all'?['listen','vocab','grammar','reading'].map(t=>rows.find(q=>q.type===t)).filter(Boolean):[];
      return [...selected,...rows.filter(q=>!selected.includes(q))].slice(0,4).map(publicQuestion);
    }
    if(action==='diagnostics'&&!input.diagnosticId){
      const numbers=prefs.language==='en'?[2,3,6,7,9,11,12,14,17,19]:[1,3,6,7,9,11,12,14,17,19];
      const ids=numbers.map(n=>{const l=data.lessons.find(l=>l.id===`${prefs.language}-found-${String(n).padStart(2,'0')}`);return l.exerciseIds.find(id=>question(id).type!=='listen')||l.exerciseIds[0];});
      const d={id:uid(),language:prefs.language,questionIds:ids,answers:[],createdAt:now(),finished:false};p.diagnostics.push(d);
      return {id:d.id,questions:ids.map(id=>publicQuestion(question(id))),notice:'10 câu lấy mẫu kiến thức và đọc; chưa đo nghe/nói. Chỉ gợi ý ôn, không chứng nhận CEFR/HSK/TOEIC.'};
    }
    if(action==='attempts'||action==='diagnostics'){
      const q=question(input.questionId);assert(q?.language===prefs.language,'Câu không thuộc ngôn ngữ hiện tại');
      const correct=grade(q,input.response),feedback={correct,answer:q.answer??null,acceptedAnswers:q.acceptedAnswers||[],explanation:q.explanation};
      if(action==='diagnostics'){
        const d=p.diagnostics.find(d=>d.id===input.diagnosticId);assert(d&&!d.finished&&d.questionIds[d.answers.length]===q.id,'Trả lời lần lượt theo bài kiểm tra');
        d.answers.push({questionId:q.id,response:input.response,correct});d.finished=d.answers.length===d.questionIds.length;
        if(d.finished){d.score=d.answers.filter(a=>a.correct).length;d.recommendedLessonId=question(d.answers.find(a=>!a.correct)?.questionId)?.lessonId||`${d.language}-found-20`;}
        return {...feedback,diagnostic:d.finished?{score:d.score,total:d.questionIds.length,recommendedLessonId:d.recommendedLessonId}:null};
      }
      if(!p.history.some(h=>h.id===input.id)){
        p.history.push({id:input.id,lessonId:q.id,correct,hinted:input.hinted,date:input.date,language:q.language,skill:q.skill,unitId:q.lessonId,response:input.response});
        const l=data.details[q.lessonId];
        if(l.track!=='legacy'){
          const old=p.reviewCards.find(r=>r.id===q.id);
          if(!(old&&old.due>input.date&&correct&&!input.hinted)){
            const repetitions=correct&&!input.hinted?(old?.repetitions||0)+1:0;
            const interval=!correct?0:input.hinted?1:repetitions===1?1:repetitions===2?3:Math.min(180,Math.max(7,Math.round((old?.interval||3)*2.2)));
            p.reviewCards=p.reviewCards.filter(r=>r.id!==q.id);p.reviewCards.push({id:q.id,due:addDays(input.date,interval),interval,repetitions});
          }
          if(l.exerciseIds.every(id=>{const last=p.history.findLast(h=>h.lessonId===id);return last?.correct&&!last.hinted;})&&!p.completed.includes(l.id))p.completed.push(l.id);
        }
      }
      return feedback;
    }
    throw Error('Chức năng chưa có trong mockup');
  };
  const mediaPaths=new Set(data.groups.flatMap(g=>g.items.map(r=>r.url)));
  // Simulate player events without loading media, while retaining the original player controls.
  const NativeAudio=window.Audio;
  window.Audio=function(){
    const audio=new NativeAudio();let timer;audio.dataset.mockup='true';
    audio.play=async()=>{clearTimeout(timer);audio.dispatchEvent(new Event('playing'));const status=document.querySelector('#audio-status');if(status)status.textContent='Mô phỏng đang phát · Bản UI không kèm âm thanh.';timer=setTimeout(()=>audio.dispatchEvent(new Event('ended')),8000/audio.playbackRate);};
    audio.pause=()=>clearTimeout(timer);return audio;
  };
  window.Audio.prototype=NativeAudio.prototype;
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');if(!a)return;
    const path=a.getAttribute('href');if(!mediaPaths.has(path))return;
    event.preventDefault();
    const preview=document.createElement('dialog');preview.id='mockup-document-preview';preview.setAttribute('aria-labelledby','mockup-document-title');
    preview.innerHTML='<div class="section-heading"><h2 id="mockup-document-title"></h2><button class="secondary" type="button">Đóng</button></div><p class="muted">Bản mockup chỉ mô phỏng thao tác, không kèm nội dung tệp.</p><p class="mockup-filename"></p>';
    preview.querySelector('h2').textContent=a.hasAttribute('download')?'Tải bản gốc':'Xem tài liệu PDF';
    preview.querySelector('.mockup-filename').textContent=path.split('/').at(-1);
    preview.querySelector('button').onclick=()=>preview.close();preview.addEventListener('close',()=>preview.remove(),{once:true});document.body.append(preview);preview.showModal();
  },true);
  document.addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyM'){e.preventDefault();location.hash='mockup-flow';}});
  const flow=()=>{
    if(location.hash!=='#mockup-flow')return;
    const main=document.querySelector('#main');
    main.innerHTML=`<header class="page-header"><div><h1>Bản đồ luồng giao diện</h1><p>Lexora · Bản chụp mã nguồn ngày 28/11/2026 · Alt+M để mở lại</p></div><a class="secondary" href="#home">Về ứng dụng</a></header><section class="curriculum-intro"><h2>Bản gốc để thiết kế lại</h2><p>HTML, CSS và mã tương tác lấy trực tiếp từ web. Giữ font/logo nhỏ để khớp UI. Không nhúng audio, PDF hay kho từ điển; các thao tác này được mô phỏng. Dữ liệu bài học dạng chữ giữ lại để các màn hình, bộ lọc và bài luyện hoạt động như bản gốc.</p><p>Chọn ngôn ngữ và mức học trong Mục tiêu học tập để xem các biến thể. Mở bằng Chrome/Edge hiện đại. Dữ liệu thử nghiệm lưu riêng, không ảnh hưởng dữ liệu thật.</p></section><div class="saved-list">${[
      ['Học hằng ngày','#home','Mở bài học → đọc bài giảng → luyện cả bài → đáp án đúng/sai → giải thích → kết quả.'],
      ['Luyện riêng','#practice','Bộ lọc kỹ năng, tìm kiếm, phân trang → luyện 4 câu hoặc một câu → gợi ý → lưu mẫu câu. Có trắc nghiệm, nhập chữ, điền khuyết, xếp từ và nghe chép.'],
      ['Tài liệu học','#resources','Danh sách bài → từ vựng/phát âm → ngữ pháp → nghe/lời thoại/Pinyin → bài đọc → nguồn tham khảo.'],
      ['Lộ trình học','#path','Sẵn sàng / cần tiên quyết / đã đạt → đọc bài → luyện → mở khóa bài kế tiếp.'],
      ['Ôn đến hạn','#review','Trạng thái chưa có câu → làm sai một câu luyện → trở lại ôn → bắt đầu ôn.'],
      ['Thư viện kiến thức','#library','Từ vựng / ngữ pháp / nghe và đọc → tìm kiếm → phân trang → mở bài liên quan.'],
      ['Sách và bản thu offline','#open-courses','Đổi sang tiếng Trung để xem kho Learning Chinese → lọc phần/loại → nghe, tốc độ, dừng → mở PDF/tải tệp.'],
      ['Sổ tay của tôi','#notebook','Trống → lưu câu sau khi kiểm tra → xem câu đã lưu → nghe / luyện lại / bỏ lưu.'],
      ['Tiến bộ','#progress','Trống / có lượt học → độ chính xác theo kỹ năng → lịch sử → kết quả đầu vào.'],
      ['Hồ sơ và mục tiêu','#home','Nhấn Mục tiêu học tập → tạo/chuyển hồ sơ → đổi EN/中文, mục tiêu, mức → lưu → sao lưu JSON / khôi phục vào hồ sơ mới.'],
      ['Kiểm tra đầu vào','#path','Nhấn Kiểm tra đầu vào → 10 câu lấy mẫu → kết quả và gợi ý bài ôn → xem trong Tiến bộ.'],
      ['Tra từ điển','#resources','Mở phần tra cứu trong Tài liệu học → nhập từ tiếng Anh hoặc chữ Hán → kết quả / không tìm thấy.']
    ].map(([title,url,text])=>`<article class="saved-card"><h2><a href="${url}">${title}</a></h2><p>${text}</p></article>`).join('')}</div><section class="progress-panel"><h2>Bắt đầu lại bản thử</h2><p>Chỉ xóa hồ sơ của file mockup này trên trình duyệt hiện tại.</p><button class="secondary" id="mockup-reset">Đặt lại dữ liệu mockup</button></section>`;
    main.querySelector('#mockup-reset').onclick=()=>{if(confirm('Đặt lại dữ liệu thử của mockup?')){window.localStorage.removeItem(key);location.href=location.href.split('#')[0]+'#home';location.reload();}};
  };
  new MutationObserver(()=>{if(location.hash==='#mockup-flow'&&!document.querySelector('#mockup-reset'))flow();}).observe(document.querySelector('#main'),{childList:true});
  window.addEventListener('hashchange',()=>setTimeout(flow,50));setTimeout(flow,100);
  return {
    storage:{getItem:k=>k==='lexora-active-profile'?db.active:null,setItem:(k,v)=>{if(k==='lexora-active-profile'){db.active=v;persist();}}},
    fetch:async(url,options={})=>{try{const result=clone(await api(url,options.method||'GET',options.body?JSON.parse(options.body):undefined));persist();return {ok:true,json:async()=>result};}catch(e){return {ok:false,json:async()=>({error:e.message})};}}
  };
})();
