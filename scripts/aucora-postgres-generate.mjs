// Lift the existing validated synchronous domain code to async PostgreSQL calls.
// No business rules are copied: generated files are private build artifacts.
import{createRequire}from'node:module';import{readFileSync,writeFileSync,mkdirSync}from'node:fs';
const require=createRequire(import.meta.url);let ts;
const methods=new Set(['transaction','close','importPack','importLocalPacks','preferences','createProfile','profiles','profile','updatePreferences','entity','lesson','listLessons','publicQuestion','questions','session','history','state','attempt','bookmark','savedQuestions','migrateLegacy','exportProgress','restoreProgress','backup']);
const functions=new Set(['initLearning','scheduleReview','validDay','reviewQueue','learningPath','library','startDiagnostic','answerDiagnostic','extraProgress','restoreExtra','addDays','importReferences']);
const helpers=`\nasync function series(items,kind,fn){const result=[];for(let i=0;i<items.length;i++){const value=await fn(items[i],i,items);if(kind==='map')result.push(value);if(kind==='flatMap')result.push(...value);if(kind==='filter'&&value)result.push(items[i]);if(kind==='find'&&value)return items[i];if(kind==='some'&&value)return true;if(kind==='every'&&!value)return false;}return kind==='some'?false:kind==='every'?true:kind==='find'?undefined:result;}\n`;
export function lift(source,file){
 ts??=require('../.test-artifacts/phase5b/workspace/node_modules/.pnpm/typescript@5.9.3/node_modules/typescript');
 const original=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS),f=ts.factory;
 function hasAwait(n){if(ts.isAwaitExpression(n))return true;if(ts.isFunctionLike(n))return false;return ts.forEachChild(n,hasAwait)??false;}
 const result=ts.transform(original,[context=>{
  const visit=node=>{
   let n=ts.visitEachChild(node,visit,context);
   if(ts.isCallExpression(n)){
    const e=n.expression;
    if(ts.isPropertyAccessExpression(e)){
     const name=e.name.text,receiver=e.expression,asyncCallback=n.arguments.some(a=>(ts.isArrowFunction(a)||ts.isFunctionExpression(a))&&a.modifiers?.some(m=>m.kind===ts.SyntaxKind.AsyncKeyword));
     if(asyncCallback&&['map','flatMap','filter','find','some','every','forEach'].includes(name))return f.createAwaitExpression(f.createCallExpression(f.createIdentifier('series'),undefined,[receiver,f.createStringLiteral(name),...n.arguments]));
     const target=ts.isIdentifier(receiver)?receiver.text:ts.isPropertyAccessExpression(receiver)&&receiver.name.text==='db'?(receiver.expression.kind===ts.SyntaxKind.ThisKeyword?'this.db':ts.isIdentifier(receiver.expression)?receiver.expression.text+'.db':''):'';
     if(methods.has(name)&&(receiver.kind===ts.SyntaxKind.ThisKeyword||target==='s'||target==='store')||name==='run'||['get','all'].includes(name)&&ts.isCallExpression(receiver)&&ts.isPropertyAccessExpression(receiver.expression)&&receiver.expression.name.text==='prepare'||name==='exec'&&(target==='this.db'||target==='s.db'))return f.createAwaitExpression(n);
    }
    if(ts.isIdentifier(e)&&functions.has(e.text))return f.createAwaitExpression(n);
   }
   if(ts.isMethodDeclaration(n))return f.updateMethodDeclaration(n,[f.createModifier(ts.SyntaxKind.AsyncKeyword)],n.asteriskToken,n.name,n.questionToken,n.typeParameters,n.parameters,undefined,n.body);
   if(ts.isFunctionDeclaration(n)&&functions.has(n.name?.text))return f.updateFunctionDeclaration(n,[...(n.modifiers??[]),f.createModifier(ts.SyntaxKind.AsyncKeyword)],n.asteriskToken,n.name,n.typeParameters,n.parameters,undefined,n.body);
   if((ts.isArrowFunction(n)||ts.isFunctionExpression(n))&&n.body&&hasAwait(n.body)){
    if(ts.isArrowFunction(n))return f.updateArrowFunction(n,[f.createModifier(ts.SyntaxKind.AsyncKeyword)],n.typeParameters,n.parameters,undefined,n.equalsGreaterThanToken,n.body);
    return f.updateFunctionExpression(n,[f.createModifier(ts.SyntaxKind.AsyncKeyword)],n.asteriskToken,n.name,n.typeParameters,n.parameters,undefined,n.body);
   }
   return n;
  };return node=>ts.visitNode(node,visit);
 }]);
 const text=ts.createPrinter().printFile(result.transformed[0]);result.dispose();return text+helpers;
}
export function generateAucora(trial){
 const base=trial+'/apps/aucora/lib';mkdirSync(base,{recursive:true});
 let store=readFileSync('apps/aucora/lib/store.ts','utf8').replace("import { DatabaseSync, backup } from 'node:sqlite';",'');const start=store.indexOf("  constructor("),end=store.indexOf('  transaction(',start);
 store=store.slice(0,start)+`  constructor(db:any,root:string){this.root=root;this.db=db;this.curriculum=JSON.parse(readFileSync(resolve(root,'content/curriculum.json'),'utf8'));}\n`+store.slice(end);
 store=store.replace('this.db.close();','await this.db.close();');
 store=store.replace('const result=fn()','const result=await fn()');
 store=store.replace("from './learning-store.ts'","from './postgres-learning.ts'").replace(/async backup\(path\)\{[^\n]+\}/,"async backup(path){throw Error('Use aucora:trial:backup for a complete PostgreSQL checkpoint');}");
 writeFileSync(base+'/postgres-store.ts',lift(store,'store.ts'));
 let learning=readFileSync('apps/aucora/lib/learning-store.ts','utf8').replace("const addDays=(day,n)=>",'function addDays(day,n)').replace("};\nexport async",'};\nexport async');
 writeFileSync(base+'/postgres-learning.ts',lift(learning,'learning.ts'));
 let references=readFileSync('apps/aucora/scripts/import-references.mjs','utf8');references=references.slice(0,references.indexOf("if(process.argv[1]"));writeFileSync(trial+'/apps/aucora/scripts/postgres-import-references.mjs',lift(references,'references.ts'));

 let server=readFileSync(trial+'/apps/aucora/src/server-core.ts','utf8');
 if(!server.includes('injectedStore')){server=server.replace('portOverride=undefined}', 'portOverride=undefined,injectedStore=undefined}').replace('portOverride?:number}', 'portOverride?:number;injectedStore?:any}').replace('const store=new Store(database,root);','const store=injectedStore??new Store(database,root);').replace('const auth={...accountAuth(store.db),enabled:()=>true,current:trialCurrent};','const auth={enabled:()=>true,current:trialCurrent};').replace("if(seed){store.importLocalPacks();if(!store.profiles().length)store.createProfile('Gia đình');}",'');writeFileSync(trial+'/apps/aucora/src/server-core.ts',lift(server,'server.ts'));}

 const serverPath=trial+'/apps/aucora/src/server-core.ts';let patched=readFileSync(serverPath,'utf8');
 if(!patched.includes('sqliteLearning')){patched=patched.replace(/import \{ learningPath,\s*reviewQueue,\s*library,\s*startDiagnostic,\s*answerDiagnostic \} from ['"]..\/lib\/learning-store.js['"];?/,"import*as sqliteLearning from'../lib/learning-store.js';import*as postgresLearning from'../lib/postgres-learning.ts';");patched=patched.replace('const store=injectedStore??new Store(database,root);',"const store=injectedStore??new Store(database,root);const{learningPath,reviewQueue,library,startDiagnostic,answerDiagnostic}=injectedStore?postgresLearning:sqliteLearning;").replace('const store = injectedStore ?? new Store(database, root);',"const store = injectedStore ?? new Store(database, root);const{learningPath,reviewQueue,library,startDiagnostic,answerDiagnostic}=injectedStore?postgresLearning:sqliteLearning;");writeFileSync(serverPath,patched);}
 let errors=readFileSync(serverPath,'utf8');errors=errors.replace('send(res, { error: error.message }, 400);',"send(res,{error:error.code?'PostgreSQL local không thể thực hiện yêu cầu.':error.message},error.code==='42501'?403:error.code&&!['23505','23514','23503'].includes(error.code)?503:400);");writeFileSync(serverPath,errors);


}
