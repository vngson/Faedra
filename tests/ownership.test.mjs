import test from'node:test';
import assert from'node:assert/strict';
import{appAccess,workspace,learnerScope,AccessDenied}from'../packages/auth/src/ownership.ts';
function client({allowed=true,rows=[],writeAllowed=true,error=null}={}){return{schema:()=>({rpc:async(name,args)=>({data:name==='can_learner'?writeAllowed:allowed,error}),from:()=>({select:()=>({order:async()=>({data:rows,error})})})})};}
test('workspace selection only uses rows authorized by RLS, never caller identity or an arbitrary ID',async()=>{
 const own={id:'workspace-own',owner_user_id:'alice',family_id:null},shared={id:'workspace-family',owner_user_id:null,family_id:'family'};
 const c=client({rows:[shared,own]});assert.equal(await workspace(c,'alice'),'workspace-own');assert.equal(await workspace(c,'alice','workspace-family'),'workspace-family');
 await assert.rejects(workspace(c,'alice','workspace-bob'),AccessDenied);
 await assert.rejects(workspace(client({allowed:false,rows:[own]}),'alice'),AccessDenied);
 await assert.rejects(workspace(client({rows:[],error:{code:'unavailable'}}),'alice'),/unavailable/);
});
test('learner writes are independently authorized; outage is not a guest fallback',async()=>{
 const rows=[{id:'learner-own',owner_user_id:'alice'},{id:'learner-shared',owner_user_id:'bob'}];
 assert.equal((await learnerScope(client({rows}),'alice')).profileId,'learner-own');
 assert.equal((await learnerScope(client({rows}),'alice','learner-shared')).profileId,'learner-shared');
 assert.equal((await learnerScope(client({rows:[rows[1]]}),'alice')).profileId,'learner-shared','A guardian need not own a separate learner');
 await assert.rejects(learnerScope(client({rows,writeAllowed:false}),'alice','learner-shared',true),AccessDenied);
 await assert.rejects(learnerScope(client({rows}),'alice','unclaimed'),AccessDenied);
 await assert.rejects(appAccess(client({error:{code:'unavailable'}}),'aucora'),/unavailable/);
 assert.equal(await appAccess(client({allowed:null}),'home'),false);
});
