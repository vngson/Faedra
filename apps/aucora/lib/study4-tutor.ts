import { assert } from './content.ts';
import { study4Lessons as lessons, study4Groups, study4Questions } from './study4-catalog.ts';
import speechAudio from '../content/study4-speech-audio.json' with {type:'json'};
import type { Store } from './store.ts';
import {gradeStudy4,isWrittenQuestion} from './study4-grading.ts';
const speech=speechAudio as Record<string,{url:string;status:string}>;
for(const question of study4Questions.values())if(question.audioId)
  assert(speech[question.audioId]?.status==='generated-unreviewed'&&/^\/assets\/audio\/[a-f0-9]{64}\.wav$/.test(speech[question.audioId].url),'Thiếu bản thu bài luyện: '+question.id);
type Position = { stepId: string; questionId?: string };
type Progress = { position?: Position; responses: Record<string, number|string>; completed: string[]; currentLesson?: string; nounStudy4CompletionReportedAt?: string };
const knownLesson = (id: unknown): id is string => typeof id === 'string' && Object.hasOwn(lessons,id);

export function initStudy4(s: Store) {
  s.db.exec('CREATE TABLE IF NOT EXISTS study_tutor(profile_id TEXT PRIMARY KEY REFERENCES profiles(id),email TEXT NOT NULL,data TEXT NOT NULL)');
}
// Enrollment is an operator action after verifying the existing account mapping, never a public API.
export function enrollStudy4(s: Store, profileId: string, email: string) {
  s.profile(profileId);
  assert(email === 'sonvo1611@gmail.com', 'Khóa này dành riêng cho tài khoản đã yêu cầu.');
  s.db.prepare('INSERT OR IGNORE INTO study_tutor VALUES(?,?,?)').run(profileId, email, JSON.stringify({ responses: {}, completed: [] }));
}
function enrolled(s: Store, profileId: string) {
  const row = s.db.prepare('SELECT data FROM study_tutor WHERE profile_id=?').get(profileId);
  assert(row, 'Hồ sơ chưa được gắn khóa TOEIC riêng. Đăng nhập đúng tài khoản và liên kết hồ sơ trước.');
  return JSON.parse(row.data) as Progress;
}
function validatePosition(data: Progress, lessonId: string, position: unknown): asserts position is Position {
  assert(position&&typeof position==='object'&&!Array.isArray(position),'Vị trí học không hợp lệ.');
  const value=position as Position,steps=lessons[lessonId].steps,index=steps.findIndex(step=>step.id===value.stepId);
  assert(index>=0,'Chặng học không thuộc bài.');
  assert(!steps.slice(0,index).some(step=>step.questions.length>0&&!data.completed.includes(step.id)),'Hoàn thành chặng trước để mở chặng này.');
  assert(steps[index].questions.length?steps[index].questions.some(q=>q.id===value.questionId):value.questionId===undefined,'Câu hỏi không thuộc chặng học.');
}
function migrateGuidePosition(data: Progress, lessonId: string) {
  const lesson=lessons[lessonId],activity=lesson.activities[0].url.match(/\/activities\/(\d+)\//)?.[1];
  if(data.position?.stepId==='guide-'+activity&&data.position.questionId===undefined&&!lesson.steps.some(step=>step.id===data.position!.stepId))
    data.position={stepId:lesson.steps[0].id,questionId:lesson.steps[0].questions[0]?.id};
}
function resumePosition(data: Progress, lessonId: string): Position {
  migrateGuidePosition(data,lessonId);
  if(data.position){validatePosition(data,lessonId,data.position);return data.position;}
  const steps=lessons[lessonId].steps;
  const lastAnswered=Object.keys(data.responses).reverse().find(id=>steps.some(step=>step.questions.some(q=>q.id===id)));
  const step=steps.find(step=>step.questions.some(q=>q.id===lastAnswered))||steps.find(step=>!data.completed.includes(step.id))||steps[0];
  return {stepId:step.id,questionId:lastAnswered||step.questions[0]?.id};
}
export function study4View(s: Store, profileId: string) {
  const data = enrolled(s, profileId);
  const lessonId = data.currentLesson || 'nouns';
  assert(knownLesson(lessonId),'Bài học đã lưu không còn trong danh mục.');
  const lesson = lessons[lessonId], steps = lesson.steps;
  const orderedLessons = Object.values(lessons), nextLesson = orderedLessons[orderedLessons.findIndex(l => l.id === lessonId) + 1];
  return {
    title: lesson.title + ' · Học cùng Study4', lessonId, position:resumePosition(data,lessonId), sourceUrl: lesson.sourceUrl, groupTitle:lesson.groupTitle, groupId:lesson.groupId,
    activities:lesson.activities, relatedId:lesson.relatedId, groups:study4Groups,
    nextLesson: nextLesson ? {id:nextLesson.id,title:nextLesson.title} : null,
    textExampleOnly:false,
    lessons: Object.values(lessons).map(l => ({id:l.id,title:l.title,groupId:l.groupId,hasExercises:l.steps.some(s=>s.questions.length>0),questionCount:l.steps.reduce((n,s)=>n+s.questions.length,0),wordCount:l.steps.reduce((n,s)=>n+(s.cards?.length||0),0)})),
    lessonQuestionCount:steps.reduce((n,step)=>n+step.questions.length,0),lessonWordCount:steps.reduce((n,step)=>n+(step.cards?.length||0),0),
    uniqueExerciseCount:study4Questions.size,assessmentStepCount:steps.filter(s=>s.questions.length>0).length,
    nounStudy4CompletionReportedAt: data.nounStudy4CompletionReportedAt,
    completed: data.completed.filter(id => steps.some(step => step.id === id)),
    notice: 'Bài bổ trợ và câu hỏi mới do Aucora biên soạn theo chủ đề đã đối chiếu. Chưa thay thế toàn bộ bài Study4; kết quả hai nơi lưu riêng.',
    steps: steps.map((step, i) => ({ ...step,
      translation:step.id.startsWith('reading-')&&step.id.includes('-text-')&&step.questions.some(q=>!(q.id in data.responses))?'':step.translation,
      locked: steps.slice(0,i).some(s=>s.questions.length>0&&!data.completed.includes(s.id)),
      questions: step.questions.map(full => {
        const {answer,explanation,acceptedAnswers,...question}=full,answered=question.id in data.responses;
        const audio=full.audioId?speech[full.audioId]?.url:full.audio;
        return {...question,...(audio?{audio}:{}),...(isWrittenQuestion(full)&&!answered?{options:[]}:{}),...(answered?{response:data.responses[question.id],correct:gradeStudy4(full,data.responses[question.id]),explanation,answer}:{})};
      }),
    })),
  };
}
export function answerStudy4(s: Store, profileId: string, input: { questionId?: unknown; response?: unknown; lessonId?: unknown; position?: unknown }) {
  return s.transaction(() => {
    const data = enrolled(s, profileId);
    assert(input && typeof input === 'object' && !Array.isArray(input), 'Dữ liệu bài học không hợp lệ.');
    const lessonId = input.lessonId ?? data.currentLesson ?? 'nouns';
    assert(knownLesson(lessonId), 'Bài học không hợp lệ.');
    if(lessonId!==(data.currentLesson||'nouns'))delete data.position;
    data.currentLesson = lessonId;
    if(input.position!==undefined){
      assert(input.questionId===undefined,'Không gửi đáp án cùng thay đổi vị trí.');
      validatePosition(data,lessonId,input.position);
      data.position={stepId:input.position.stepId,questionId:input.position.questionId};
    }
    if (input.questionId !== undefined) {
    const steps = lessons[lessonId].steps, index = steps.findIndex(step => step.questions.some(q => q.id === input.questionId));
    assert(index >= 0, 'Câu hỏi không thuộc bài học.');
    assert(!steps.slice(0,index).some(s=>s.questions.length>0&&!data.completed.includes(s.id)), 'Hoàn thành chặng trước để mở chặng này.');
    const step = steps[index], question = step.questions.find(q => q.id === input.questionId)!;
    gradeStudy4(question,input.response);
    data.responses[question.id] = input.response as number|string;
    data.position={stepId:step.id,questionId:question.id};
    if (step.questions.every(q => q.id in data.responses&&gradeStudy4(q,data.responses[q.id])) && !data.completed.includes(step.id)) data.completed.push(step.id);
    }
    s.db.prepare('UPDATE study_tutor SET data=? WHERE profile_id=?').run(JSON.stringify(data), profileId);
    return study4View(s, profileId);
  });
}
export function startPronounsAfterReportedNouns(s: Store, profileId: string) {
  const data = enrolled(s, profileId);
  if(data.currentLesson!=='pronouns')delete data.position;
  data.currentLesson = 'pronouns';
  data.nounStudy4CompletionReportedAt ||= new Date().toISOString();
  s.db.prepare('UPDATE study_tutor SET data=? WHERE profile_id=?').run(JSON.stringify(data), profileId);
}
export function exportStudy4(s: Store, profileId: string) {
  const row = s.db.prepare('SELECT email,data FROM study_tutor WHERE profile_id=?').get(profileId);
  return row ? { email: row.email, ...JSON.parse(row.data) } : null;
}
export function restoreStudy4(s: Store, profileId: string, data) {
  if (!data) return;
  assert(data.responses && typeof data.responses === 'object' && !Array.isArray(data.responses) && Array.isArray(data.completed), 'Tiến độ khóa học không hợp lệ.');
  for (const [id, response] of Object.entries(data.responses)) {
    const question = study4Questions.get(id);
    assert(question,'Đáp án khóa học không hợp lệ.');gradeStudy4(question,response);
  }
  const allStepIds = Object.values(lessons).flatMap(l => l.steps.filter(s=>s.questions.length>0).map(s => s.id));
  assert(data.completed.length <= allStepIds.length && new Set(data.completed).size === data.completed.length && data.completed.every(id => allStepIds.includes(id)), 'Chặng học không hợp lệ.');
  for (const lesson of Object.values(lessons)) {
    const assessmentSteps = lesson.steps.filter(s=>s.questions.length>0);
    const completed = data.completed.filter(id => assessmentSteps.some(step => step.id === id));
    assert(completed.every((id, index) => id === assessmentSteps[index]?.id), 'Thứ tự chặng học không hợp lệ.');
    assert(completed.every(id=>assessmentSteps.find(step=>step.id===id)!.questions.every(q=>Object.hasOwn(data.responses,q.id))),'Chặng hoàn thành chưa có đủ câu trả lời đã lưu.');
  }
  assert(!data.currentLesson || knownLesson(data.currentLesson), 'Bài hiện tại không hợp lệ.');
  assert(!data.nounStudy4CompletionReportedAt || typeof data.nounStudy4CompletionReportedAt === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(data.nounStudy4CompletionReportedAt) && Number.isFinite(Date.parse(data.nounStudy4CompletionReportedAt)), 'Ngày báo hoàn thành không hợp lệ.');
  migrateGuidePosition(data,data.currentLesson||'nouns');
  if(data.position!==undefined)validatePosition(data,data.currentLesson||'nouns',data.position);
  enrollStudy4(s, profileId, data.email);
  s.db.prepare('UPDATE study_tutor SET data=? WHERE profile_id=?').run(JSON.stringify({ responses: data.responses, completed: data.completed, currentLesson: data.currentLesson || 'nouns', position: data.position?{stepId:data.position.stepId,questionId:data.position.questionId}:undefined, nounStudy4CompletionReportedAt: data.nounStudy4CompletionReportedAt }), profileId);
}
