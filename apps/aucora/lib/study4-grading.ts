import {assert,normalizeAnswer} from './content.ts';
import type {TutorQuestion} from './study4-grammar.ts';

export function isWrittenQuestion(question:Pick<TutorQuestion,'kind'>){return question.kind==='recall'||question.kind==='dictation';}
export function gradeStudy4(question:TutorQuestion,response:unknown):boolean{
  if(isWrittenQuestion(question)){
    assert(typeof response==='string'&&response.trim().length>0&&response.length<=500,'Gõ câu trả lời hợp lệ, tối đa 500 ký tự.');
    const normalization={ignorePunctuation:question.kind==='dictation'};
    return (question.acceptedAnswers||[question.options[question.answer]]).some(answer=>normalizeAnswer(answer,normalization)===normalizeAnswer(response,normalization));
  }
  assert(Number.isInteger(response)&&Number(response)>=0&&Number(response)<(question.optionCount??question.options.length),'Chọn một đáp án hợp lệ.');
  return response===question.answer;
}
