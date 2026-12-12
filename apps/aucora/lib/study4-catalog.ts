import index from '../content/study4-index.json' with { type: 'json' };
import { nounSteps } from './study4-nouns.ts';
import { pronounSteps } from './study4-pronouns.ts';
import { grammarSupplements, type TutorStep } from './study4-grammar.ts';
import { makeStudy4Guide } from './study4-guides.ts';
import { expandedGrammar } from './study4-grammar-expanded.ts';
import { listeningSupplements } from './study4-listening-expanded.ts';
import { readingSupplements } from './study4-reading-expanded.ts';
import { dictationSupplements } from './study4-dictation-expanded.ts';
import { vocabularySupplements } from './study4-vocabulary.ts';
import { listOneSourceSteps } from './study4-list-one-source.ts';
import { listTwoSourceSteps } from './study4-list-two-source.ts';
import { grammarSourceSupplements } from './study4-grammar-source.ts';
import { readingSourceSupplements } from './study4-reading-source.ts';
import { listeningSourceSupplements } from './study4-listening-source.ts';

export type Study4Lesson = {
  id: string; title: string; groupId: string; groupTitle: string; sourceUrl: string;
  activities: {title: string; url: string}[]; steps: TutorStep[]; relatedId?: string;
};
const activityId = (url: string) => url.match(/\/activities\/(\d+)\//)?.[1];
const relatedGrammar = [
  ['Đại từ','pronouns'],['Thì của động từ','s4-6480'],['Thể của động từ','s4-6481'],['Cấu trúc phân từ','s4-7398'],
  ['nguyên mẫu có','s4-6485'],['Danh động từ','s4-6486'],['nguyên mẫu (','s4-7400'],['Liên từ','s4-6492'],
  ['[Câu hỏi từ loại]','s4-6473'],['Câu hỏi từ loại','s4-6473'],
  ['Trạng từ','s4-6488'],['Tính từ','s4-6479'],['Danh từ','nouns'],['Động từ','s4-6473'],
];
export const study4Lessons: Record<string, Study4Lesson> = {};
for (const group of index.groups) {
  const groupId = group.url.match(/\/units\/(\d+)\//)![1];
  for (const row of group.lessons) {
    const first = row.activities[0], activity = activityId(first.url)!;
    const id = activity === '6475' ? 'nouns' : activity === '6477' ? 'pronouns' : 's4-' + activity;
    let steps: TutorStep[] = id === 'nouns' ? nounSteps : id === 'pronouns' ? pronounSteps :
      groupId === '187' ? grammarSupplements[activity] : vocabularySupplements[activity] || [makeStudy4Guide(groupId,row.title,activity)];
    if (groupId === '187') steps = [...steps,...expandedGrammar[activity]];
    const supplement = listeningSupplements[activity] || readingSupplements[activity] || dictationSupplements[activity];
    if (supplement) steps = [...steps.filter(step=>step.questions.length>0),...supplement];
    if (activity === '6784') steps = [...steps,...listOneSourceSteps];
    if (activity === '6790') steps = [...steps,...listTwoSourceSteps];
    steps = [...steps,...(grammarSourceSupplements[activity] || []),...(readingSourceSupplements[activity] || []),...(listeningSourceSupplements[activity] || [])];
    if (!steps?.length) throw Error('Thiếu bài bổ trợ đã đăng ký: ' + row.title);
    if (study4Lessons[id]) throw Error('Trùng mục Study4: ' + id);
    study4Lessons[id] = {id,title:row.title,groupId,groupTitle:group.title,steps,activities:row.activities,
      sourceUrl:id==='nouns'?'https://study4.com/courses/28/complete-toeic/learn/lessons/2650/':id==='pronouns'?'https://study4.com/courses/28/complete-toeic/learn/lessons/2652/':first.url,
      relatedId:groupId==='192'||groupId==='193'?relatedGrammar.find(([needle])=>row.title.includes(needle))?.[1]:undefined};
  }
}
export const study4Groups = index.groups.map(g=>({id:g.url.match(/\/units\/(\d+)\//)![1],title:g.title}));
export const study4Questions = new Map(Object.values(study4Lessons).flatMap(l=>l.steps.flatMap(s=>s.questions.map(q=>[q.id,q] as const))));
