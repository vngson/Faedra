import type {DatabaseSync,StatementSync,SQLInputValue} from 'node:sqlite';
export type Language='en'|'zh';
export interface Preferences {language:Language;level:string;goal:'both'|'communication'|'exam'}
export interface Profile {id:string;name:string;preferences:Preferences}
export interface HistoryEntry {language:string;date:string;correct:boolean;hinted?:boolean;lessonId?:string;unitId?:string;skill?:string}
export interface Normalization {caseSensitive?:boolean;ignorePunctuation?:boolean}
export interface Exercise {id:string;language:Language;level:string;format?:string;options?:string[];answer?:number;acceptedAnswers?:string[];normalization?:Normalization;[key:string]:any}
// Content pack entities are versioned JSON; runtime validation remains the trust boundary.
export type ContentEntity=Record<string,any>;
export type SqlDatabase=Omit<DatabaseSync,'prepare'> & {prepare(sql:string):Omit<StatementSync,'get'|'all'> & {get(...values:SQLInputValue[]):ContentEntity;all(...values:SQLInputValue[]):ContentEntity[]}};
