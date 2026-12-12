'use client';
import { useEffect, useRef, useState } from 'react';
import icon from './icon';
import {browserTitle} from '@faedra/navigation/browser';
import {integratedPath} from '@faedra/navigation/paths';
import Select, { syncControls } from './select';
import type { study4View } from '../lib/study4-tutor';
type Course = ReturnType<typeof study4View>;

export default function Study4Tutor({ initial, save }: { initial: Course; save: (input: { questionId?: string; response?: number|string; lessonId: string; position?: Course['position'] }) => Promise<Course> }) {
  const [course, setCourse] = useState(initial);
  const [stepIndex, setStepIndex] = useState(() => Math.max(0, initial.steps.findIndex(s => s.id===initial.position.stepId)));
  const [questionIndex, setQuestionIndex] = useState(()=>Math.max(0,initial.steps.find(s=>s.id===initial.position.stepId)?.questions.findIndex(q=>q.id===initial.position.questionId)??0));
  const [choice, setChoice] = useState<number|string|null>(null);
  const [retrying,setRetrying] = useState(false);
  const [query,setQuery] = useState('');
  const [catalogGroup,setCatalogGroup] = useState(initial.groupId);
  const [catalogPage,setCatalogPage] = useState(0);
  const [catalogOpen,setCatalogOpen] = useState(false);
  const catalogToggleRef=useRef<HTMLButtonElement>(null);
  const resultsRef=useRef<HTMLHeadingElement>(null);
  const catalogBodyRef=useRef<HTMLDivElement>(null);
  const catalogRef=useRef<HTMLElement>(null),titleRef=useRef<HTMLHeadingElement>(null);
  const feedbackRef=useRef<HTMLDivElement>(null),answerActionsRef=useRef<HTMLDivElement>(null),answersRef=useRef<HTMLFieldSetElement>(null),questionTitleRef=useRef<HTMLHeadingElement>(null),stepTitleRef=useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [answerError,setAnswerError] = useState('');
  useEffect(()=>{document.title=browserTitle('aucora',course.title);},[course.title]);
  const step = course.steps[stepIndex], question = step.questions[questionIndex];
  const readingTranslationPending=step.id.startsWith('reading-')&&step.id.includes('-text-')&&step.questions.some(q=>!('response' in q));
  const written=question?.kind==='recall'||question?.kind==='dictation';
  const audioUrl=(path:string)=>integratedPath(path,'/aucora',process.env.NEXT_PUBLIC_FAEDRA_INTEGRATED==='1');
  const answered = !!question && 'response' in question;
  const showResult=answered&&choice===null&&!retrying;
  const selectedAnswer=choice??(!retrying&&answered?question.response:null);
  const normalized=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
  const matches=course.lessons.filter(l=>(catalogGroup==='all'||l.groupId===catalogGroup)&&normalized(l.title+' '+course.groups.find(g=>g.id===l.groupId)?.title).includes(normalized(query.trim())));
  const pageSize=8,pageCount=Math.max(1,Math.ceil(matches.length/pageSize)),page=Math.min(catalogPage,pageCount-1);
  const pageLessons=matches.slice(page*pageSize,(page+1)*pageSize);
  function changeCatalogPage(next:number){setCatalogPage(next);requestAnimationFrame(()=>{resultsRef.current?.focus({preventScroll:true});catalogBodyRef.current?.scrollTo({top:0});});}
  function closeCatalog(){setCatalogOpen(false);requestAnimationFrame(()=>catalogToggleRef.current?.focus({preventScroll:true}));}
  function toggleCatalog(){if(catalogOpen){closeCatalog();return;}setCatalogOpen(true);requestAnimationFrame(()=>catalogRef.current?.querySelector<HTMLButtonElement>('.study4-sidebar-header button')?.focus({preventScroll:true}));}
  useEffect(()=>{
    if(!catalogOpen)return;
    const outside=(event:PointerEvent)=>{if(!catalogRef.current?.contains(event.target as Node)&&!catalogToggleRef.current?.contains(event.target as Node))setCatalogOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();closeCatalog();}};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
  },[catalogOpen]);
  function clearCatalogFilters(){setQuery('');setCatalogGroup('all');setCatalogPage(0);requestAnimationFrame(()=>{if(catalogRef.current)syncControls(catalogRef.current);});}
  async function navigate(stepIndex: number, questionIndex: number, focusStep=false) {
    if(busy)return;
    setBusy(true);setError('');
    try {
      const target=course.steps[stepIndex];
      const loaded=await save({lessonId:course.lessonId,position:{stepId:target.id,questionId:target.questions[questionIndex]?.id}});
      setCourse(loaded);setStepIndex(stepIndex);setQuestionIndex(questionIndex);setChoice(null);setRetrying(false);setAnswerError('');
      requestAnimationFrame(()=>{const heading=focusStep?stepTitleRef.current:questionTitleRef.current;heading?.focus({preventScroll:true});heading?.scrollIntoView({block:focusStep?'start':'nearest'});});
    } catch(e){setError(e instanceof Error?e.message:'Chưa lưu được vị trí học. Thử lại nhé.');}
    finally{setBusy(false);}
  }
  function chooseStep(index:number){void navigate(index,0,true);}
  function chooseQuestion(index:number){void navigate(stepIndex,index);}
  function retry(){setRetrying(true);setChoice(null);setError('');setAnswerError('');requestAnimationFrame(()=>answersRef.current?.querySelector<HTMLInputElement|HTMLTextAreaElement>('input,textarea')?.focus());}
  function revealFeedback(){requestAnimationFrame(()=>{feedbackRef.current?.focus({preventScroll:true});answerActionsRef.current?.scrollIntoView({block:'nearest'});});}
  function restoreSavedResult(){setRetrying(false);setChoice(null);setAnswerError('');revealFeedback();}
  async function chooseLesson(lessonId: string) {
    setBusy(true); setError('');
    try {
      const loaded = await save({ lessonId });
      setCourse(loaded); setStepIndex(Math.max(0,loaded.steps.findIndex(s=>s.id===loaded.position.stepId))); setQuestionIndex(Math.max(0,loaded.steps.find(s=>s.id===loaded.position.stepId)?.questions.findIndex(q=>q.id===loaded.position.questionId)??0)); setChoice(null);setRetrying(false);setAnswerError('');
      setCatalogOpen(false);
      titleRef.current?.focus({preventScroll:true});titleRef.current?.scrollIntoView({block:'start'});
    } catch (e) { setError(e instanceof Error ? e.message : 'Chưa mở được bài. Thử lại nhé.'); }
    finally { setBusy(false); }
  }
  async function submit() {
    if (choice === null || typeof choice==='string'&&!choice.trim() || busy || !question) return;
    setBusy(true); setAnswerError('');
    try { setCourse(await save({ lessonId: course.lessonId, questionId: question.id, response: choice })); setChoice(null);setRetrying(false);revealFeedback(); }
    catch (e) { setAnswerError(e instanceof TypeError?'Không kết nối được với Aucora.':e instanceof Error?e.message:'Chưa lưu được đáp án.'); }
    finally { setBusy(false); }
  }
  const lessonCompletion = (course.assessmentStepCount===0||course.completed.length===course.assessmentStepCount)&&<section className="noun-feedback">
    <h3>{course.assessmentStepCount?'Bạn đã hoàn thành phần luyện bổ trợ trong bài này':'Tiếp tục lộ trình học'}</h3>
    <p>Hãy quay lại Study4 để làm bài gốc và ghi lại câu còn vướng. Kết quả này không đánh dấu hoàn thành bài hay khóa Study4.</p>
    {course.nextLesson?<div className="summary-actions"><button type="button" className="primary" disabled={busy} onClick={()=>chooseLesson(course.nextLesson!.id)}>Bài tiếp theo: {course.nextLesson.title}</button></div>:<><p>Bạn đã đến bài cuối trong danh sách. Chọn một bài để ôn lại nhé.</p><div className="summary-actions"><button type="button" className="primary" disabled={busy} onClick={toggleCatalog}>Chọn bài để ôn lại</button></div></>}
    <a href={course.sourceUrl} target="_blank" rel="noopener noreferrer">Mở bài tương ứng trên Study4</a>
  </section>;
  return <div className={'noun-tutor'+(catalogOpen?' has-catalog':'')}>
    <header className="page-header"><h1 ref={titleRef} tabIndex={-1}>{course.title}</h1><p>{course.groupTitle} · Mỗi lần hiểu một ý, rồi thực hành.</p><button ref={catalogToggleRef} type="button" className="secondary study4-catalog-toggle" aria-expanded={catalogOpen} aria-controls="study4-sidebar" onClick={toggleCatalog}>{icon('book')} {catalogOpen?'Ẩn danh sách bài':'Danh sách bài học'}</button></header>
    <aside ref={catalogRef} id="study4-sidebar" className="study4-catalog" aria-labelledby="study4-sidebar-title" inert={!catalogOpen} aria-hidden={!catalogOpen}><div className="study4-sidebar-header"><div><h2 id="study4-sidebar-title">Danh sách bài học</h2><p>{course.lessons.length} bài · {course.groups.length} phần học</p></div><button type="button" className="text-button" aria-label="Ẩn danh sách bài học" onClick={closeCatalog}>{icon('close')}</button></div>
      <div ref={catalogBodyRef} className="study4-sidebar-body">
      <div className="study4-catalog-toolbar">
        <div><label htmlFor="study4-search">Tìm bài hoặc phần học</label><input id="study4-search" type="search" value={query} onChange={e=>{setQuery(e.target.value);setCatalogPage(0);}} placeholder="Ví dụ: danh từ, câu hỏi WHO" /></div>
        <div><label id="study4-group-label" htmlFor="study4-group">Phần học</label><Select id="study4-group" value={catalogGroup} disabled={busy} onChange={e=>{setCatalogGroup(e.target.value);setCatalogPage(0);}}><option value="all">Tất cả phần học ({course.lessons.length})</option>{course.groups.map(g=><option key={g.id} value={g.id}>{g.title} ({course.lessons.filter(l=>l.groupId===g.id).length})</option>)}</Select></div>
      </div>
      <div className="study4-catalog-heading"><h2 ref={resultsRef} tabIndex={-1} id="study4-results-title">{catalogGroup==='all'?'Tất cả bài học':course.groups.find(g=>g.id===catalogGroup)?.title}</h2><p role="status">{matches.length?`${page*pageSize+1}–${Math.min((page+1)*pageSize,matches.length)} / ${matches.length} bài`:'Không có bài phù hợp'}</p></div>
      <nav aria-labelledby="study4-results-title"><ul className="study4-lesson-grid">{pageLessons.map(l=><li key={l.id}><button type="button" data-lesson-id={l.id} className={l.id===course.lessonId?'is-current':''} disabled={busy||l.id===course.lessonId} aria-current={l.id===course.lessonId?'page':undefined} onClick={()=>chooseLesson(l.id)}>
        {catalogGroup==='all'&&<small className="study4-lesson-group">{course.groups.find(g=>g.id===l.groupId)?.title}</small>}
        <span className="study4-lesson-name">{l.title}{l.id==='nouns'&&course.nounStudy4CompletionReportedAt?' · Ôn lại':''}</span>
        <small>{l.wordCount?`${l.wordCount} từ · ${l.questionCount} câu luyện`:l.hasExercises?`${l.questionCount} câu luyện bổ trợ`:'Hướng dẫn · luyện gốc trên Study4'}</small>
        {l.id===course.lessonId&&<strong className="study4-current-label">{icon('book')} Đang học</strong>}
      </button></li>)}</ul></nav>
      {!matches.length&&<div className="study4-catalog-empty"><p>Thử tên ngắn hơn hoặc chọn phần học khác.</p><button type="button" className="secondary" disabled={busy} onClick={clearCatalogFilters}>Xóa bộ lọc</button></div>}
      {matches.length>0&&<nav className="study4-pagination" aria-label="Phân trang bài học"><button type="button" className="secondary" disabled={busy||page===0} onClick={()=>changeCatalogPage(page-1)}>{icon('back')} Trang trước</button><span>Trang <strong>{page+1}</strong> / {pageCount}</span><button type="button" className="secondary" disabled={busy||page+1>=pageCount} onClick={()=>changeCatalogPage(page+1)}>Trang sau <span className="study4-next-icon">{icon('back')}</span></button></nav>}
      {error&&<p role="alert">{error} Bạn có thể thử lại; tiến độ đã lưu vẫn được giữ.</p>}
      </div>
    </aside>
    <div className="study4-content">
    {!catalogOpen&&error && <p role="alert">{error} Bạn có thể thử lại; tiến độ đã lưu vẫn được giữ.</p>}
    <div className="learning-meter"><div className="learning-meter-head"><strong>{course.assessmentStepCount?'Tiến độ bài học':'Nội dung bài học'}</strong><span>Chặng {stepIndex+1} / {course.steps.length}</span></div><div className="learning-segments" aria-hidden="true" style={{gridTemplateColumns:`repeat(${course.steps.length},minmax(0,1fr))`}}>{course.steps.map((s,i)=><i key={s.id} className={course.completed.includes(s.id)?'is-complete':i===stepIndex?'is-current':''}/>)}</div><p className="noun-progress" role="status">{course.assessmentStepCount?`Đã hoàn thành ${course.completed.length}/${course.assessmentStepCount} chặng luyện bổ trợ trong bài này.`:'Mục này có hướng dẫn; phần luyện gốc mở trên Study4.'}{` ${course.lessonWordCount?course.lessonWordCount+' mục từ · ':''}${course.lessonQuestionCount} câu luyện trong bài.`}</p></div>
    <details className="noun-outline"><summary>Chọn chặng học · Đang ở chặng {stepIndex + 1}/{course.steps.length}</summary><nav className="noun-steps" aria-label="Các chặng trong bài">
      {course.steps.map((s, index) => <button key={s.id} className={index === stepIndex ? 'selected' : ''} aria-current={index === stepIndex ? 'step' : undefined} disabled={busy || s.locked} onClick={() => chooseStep(index)}>
        <span>{index + 1}. {s.title}</span><small>{s.locked ? 'Hoàn thành chặng trước' : course.completed.includes(s.id) ? 'Đã hoàn thành' : s.questions.length?'Có thể luyện':'Hướng dẫn'}</small>
      </button>)}
    </nav></details>
    <article className="noun-lesson" aria-labelledby="noun-step-title" data-step-label={`${String(stepIndex+1).padStart(2,'0')} / ${String(course.steps.length).padStart(2,'0')} · KIẾN THỨC TRỌNG TÂM`}>
      <h2 ref={stepTitleRef} tabIndex={-1} id="noun-step-title">{step.title}</h2><p><strong>Sau chặng này:</strong> {step.goal}</p>
      {course.textExampleOnly&&<p className="form-note">Ví dụ bổ trợ ở đây bằng chữ. Luyện nghe/tranh thực tế vẫn dùng tài liệu gốc trên Study4; kết quả câu luyện này không đo năng lực nghe.</p>}
      {step.explanation.split('\n').map((p, i) => <p key={i}>{p}</p>)}
      {step.cards?.length>0&&<section aria-labelledby="study4-vocabulary-heading"><h3 id="study4-vocabulary-heading">Học kỹ từng mục từ</h3><dl className="study4-word-cards">{step.cards.map(card=><div key={card.id}>
        <dt><strong lang="en">{card.word}</strong> <span>{card.partOfSpeech} <span lang="en">{card.ipa}</span></span></dt>
        <dd><p><strong>Nghĩa đang học:</strong> {card.meaning}</p><p><strong>Cụm từ:</strong> <span lang="en">{card.collocations}</span></p><p lang="en">{card.example}</p><p>{card.translation}</p><p><strong>Cách dùng và chỗ dễ nhầm:</strong> {card.note}</p><audio controls preload="none" src={audioUrl(card.audio)} aria-label={'Nghe phát âm '+card.word}>Trình duyệt chưa phát được bản thu.</audio></dd>
      </div>)}</dl></section>}
      <blockquote><p lang={step.exampleLanguage||'en'}>{step.example}</p>{readingTranslationPending?<p className="form-note">Bản dịch mở sau khi bạn trả lời đủ các câu của văn bản để tự đối chiếu.</p>:<p>{step.translation}</p>}</blockquote>
      <p><strong>Nhớ một điều:</strong> {step.takeaway}</p>
      <a href={step.source} target="_blank" rel="noopener noreferrer">Đối chiếu bài gốc trên Study4</a>
      {question ? <section className="noun-question" aria-labelledby="noun-question-title">
        <h3 ref={questionTitleRef} tabIndex={-1} id="noun-question-title">Thử ngay · Câu {questionIndex + 1}/{step.questions.length}</h3>
        <p id="noun-prompt">{question.prompt}</p>
        {question.image&&<figure className="study4-question-image"><img src={audioUrl(question.image)} alt="Tranh minh họa tình huống cần nghe và chọn mô tả"/><figcaption>Tranh minh họa do Aucora biên soạn.</figcaption></figure>}
        {question.graphic&&<pre className="study4-question-graphic" aria-label="Thông tin bảng đi kèm câu hỏi">{question.graphic}</pre>}
        {question.audio&&<div className="study4-question-audio"><audio key={question.id} controls preload="none" src={audioUrl(question.audio)} aria-label="Nghe bản thu để trả lời">Trình duyệt chưa phát được bản thu.</audio><p className="form-note">Giọng Anh–Anh tổng hợp · có thể nghe lại trước khi nộp.</p></div>}
        <fieldset ref={answersRef} disabled={busy||showResult} aria-labelledby="noun-prompt" className={written?'noun-written-answer':undefined}>
          <legend className="sr-only">{written?'Gõ câu trả lời':'Chọn một đáp án'}</legend>
          {written?<><label htmlFor="study4-written-answer">Nhập câu trả lời</label><textarea rows={question.kind==='dictation'?3:1} id="study4-written-answer" value={typeof selectedAnswer==='string'?selectedAnswer:''} onChange={e=>{setChoice(e.target.value);setAnswerError('');}} maxLength={500} autoComplete="off" autoCapitalize="none" spellCheck={false} lang="en"/></>:question.options.slice(0,question.optionCount??question.options.length).map((option,index)=>{
            const correct=showResult&&index===question.answer,wrong=showResult&&!question.correct&&index===question.response,selected=index===selectedAnswer;
            const state=correct?'correct':wrong?'incorrect':selected?'selected':showResult?'muted':'idle';
            return <label key={question.id+index} className={'noun-option is-'+state} data-answer-state={state}>
              <input className="sr-only" type="radio" name="noun-answer" checked={selected} onChange={()=>{setChoice(index);setAnswerError('');}} />
              <span className="noun-option-letter" aria-hidden="true">{String.fromCharCode(65+index)}</span>
              <span className="noun-option-text">{option}</span>
              {(correct||wrong||selected)&&<span className="noun-option-state">{correct?icon('check'):wrong?icon('close'):null}{correct?(question.correct?'Bạn chọn · Đúng':'Đáp án đúng'):wrong?'Bạn chọn · Sai':'Đang chọn'}</span>}
            </label>;
          })}
        </fieldset>
        {!showResult&&<div className="noun-question-actions"><button type="button" className="primary" disabled={choice===null||typeof choice==='string'&&!choice.trim()||busy} onClick={submit}>{busy?'Đang kiểm tra và lưu…':retrying?'Kiểm tra lại':'Kiểm tra đáp án'}</button>{retrying&&<button type="button" className="text-button" disabled={busy} onClick={restoreSavedResult}>Xem kết quả đã lưu</button>}</div>}
        {answerError&&<p role="alert" className="noun-answer-error">{answerError} Lựa chọn của bạn vẫn được giữ; hãy thử kiểm tra lại.</p>}
        {showResult&&<div ref={feedbackRef} tabIndex={-1} className={'noun-feedback noun-answer-feedback '+(question.correct?'is-correct':'is-incorrect')} role="status" aria-live="polite" aria-atomic="true">
          <div className="noun-feedback-heading">{icon(question.correct?'check':'close')}<h4>{question.correct?'Chính xác':'Chưa đúng'}</h4></div>
          <p className="noun-feedback-summary">{written?(question.correct?`Bạn đã viết đúng: ${question.options[question.answer]}.`:`Bạn đã viết “${question.response}”. Đáp án cần viết: ${question.options[question.answer]}.`):question.correct?`Bạn đã chọn đúng đáp án ${String.fromCharCode(65+question.answer)}.`:`Bạn chọn ${String.fromCharCode(65+Number(question.response))}. Đáp án đúng là ${String.fromCharCode(65+question.answer)}.`}</p>
          <p className="noun-feedback-explanation"><strong>Vì sao?</strong> {question.explanation}</p>
          {!question.correct&&<p className="noun-feedback-hint">Đọc giải thích, rồi thử chọn lại để đi tiếp.</p>}
        </div>}
        {lessonCompletion}
        <div ref={answerActionsRef} className="noun-question-actions">
          {showResult&&!question.correct&&<button type="button" className="primary" disabled={busy} onClick={retry}>Thử lại câu này</button>}
          {showResult&&question.correct&&questionIndex<step.questions.length-1&&<button type="button" className="primary" disabled={busy} onClick={()=>chooseQuestion(questionIndex+1)}>Câu tiếp theo</button>}
          {showResult&&question.correct&&questionIndex===step.questions.length-1&&course.completed.includes(step.id)&&stepIndex<course.steps.length-1&&<button type="button" className="primary" disabled={busy} onClick={()=>chooseStep(stepIndex+1)}>Học chặng tiếp theo</button>}
          {showResult&&question.correct&&<button type="button" className="secondary" disabled={busy} onClick={retry}>Làm lại câu này</button>}
          <button type="button" className="text-button" disabled={busy||questionIndex===0} onClick={()=>chooseQuestion(questionIndex-1)}>Câu trước</button>
        </div>
      </section>:<><p className="form-note">Chặng hướng dẫn này không có bài chấm điểm riêng trong Aucora. Đọc hướng dẫn không được tính là đã hoàn thành bài gốc.</p>{lessonCompletion}</>}
      {course.relatedId&&<button type="button" className="secondary" disabled={busy} onClick={()=>chooseLesson(course.relatedId!)}>Ôn phần ngữ pháp liên quan trong Aucora</button>}
      <details className="study-transcript"><summary>Hoạt động gốc trên Study4 · {course.activities.length} mục</summary><ul>{course.activities.map(a=><li key={a.url}><a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a></li>)}</ul></details>
      <details className="study-transcript"><summary>Về nội dung và cách lưu tiến độ</summary><p>{course.notice}</p><p>Khóa có {course.lessons.length} mục đã đối chiếu và {course.uniqueExerciseCount} câu luyện bổ trợ khác nhau. Số mục không phải số bài luyện đã chuyển về. Đề, flashcard và bản thu gốc vẫn mở qua Study4.</p>{course.nounStudy4CompletionReportedAt&&<p>Bạn đã báo học xong Danh từ trên Study4; kết quả làm câu luyện trong Aucora vẫn tính riêng.</p>}<p>Tiến độ lưu trên máy chạy Aucora. Hai máy local riêng chưa tự đồng bộ.</p></details>
    </article>
    </div>
  </div>;
}
