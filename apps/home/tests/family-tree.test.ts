import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moveSibling,familyLayout,familyScale,initialFamily,familyEdges,editableFamilyConnections,saveFamilyMember,removeFamilyMember,familyConnectionTypes,type FamilyMember} from '../lib/family-tree.ts';
const profile=(id:number):FamilyMember=>({id,name:'Thành viên mới',relation:'other',role:'Thành viên',color:4});

test('two spouses added later sit beside their own partners without changing profiles or parent links',()=>{
 const siblings=saveFamilyMember(initialFamily,profile(5),[{targetId:1,type:'daughter'},{targetId:2,type:'daughter'}]);
 for(const [first,second] of [[4,5],[5,4]]){
   const one=saveFamilyMember(siblings,profile(6),[{targetId:first,type:'husband'}]);
   const members=saveFamilyMember(one,profile(7),[{targetId:second,type:'husband'}]);
   const before=structuredClone(members);
   const tree=familyLayout(members);
   assert.deepEqual(members,before);
   assert.equal(tree.couples.length,3);
   for(const [id,partner] of [[6,first],[7,second]]){
     const pair=tree.couples.find(c=>c.ids.includes(id));
     assert.ok(pair?.ids.includes(partner));
     assert.ok(tree.branches.every(b=>!b.ids.includes(id)||b.dashed));
     assert.ok(tree.branches.some(b=>!b.dashed&&b.ids.includes(partner)&&b.ids.includes(1)&&b.ids.includes(2)));
   }
 }
});

test('explicit parent links connect added children and determine sibling, ancestor and descendant generations',()=>{
 const initial=familyLayout(initialFamily);assert.equal(initial.branches.length,3);assert.equal(initial.couples.length,1);
 for(const a of initial.nodes)for(const b of initial.nodes)if(a!==b&&a.y===b.y)assert.ok(Math.abs(a.x-b.x)>=164);
 assert.equal(familyLayout([...initialFamily,profile(5)]).branches.length,3);
 const child=saveFamilyMember(initialFamily,profile(5),[{targetId:1,type:'daughter'},{targetId:2,type:'daughter'}]);
 assert.equal(familyLayout(child).branches.length,4);
 assert.ok(familyLayout(child).branches.some(b=>b.ids.includes(5)&&b.ids.includes(1)&&b.ids.includes(2)));
 for(const [type,targetId,level] of [['olderSister',3,2],['father',1,0],['son',3,3],['greatGrandparent',3,-1]] as const){const tree=familyLayout(saveFamilyMember(initialFamily,profile(5),[{targetId,type}]));assert.equal(tree.groups.find(g=>g.members.some(m=>m.id===5))?.level,level);assert.ok(tree.branches.some(b=>b.ids.includes(5)));}
});

test('editing reciprocal relationships preserves specific labels; unlinking and deletion clean both sides',()=>{
 const before=JSON.stringify(initialFamily),wife=initialFamily[1],links=editableFamilyConnections(initialFamily,2);
 assert.ok(links.some(l=>l.targetId===1&&l.type==='spouse'));
 const renamed=saveFamilyMember(initialFamily,{...wife,name:'Má'},links);
 assert.ok(familyEdges(renamed).some(e=>e.sourceId===1&&e.type==='husband'));assert.equal(familyLayout(renamed).branches.length,3);
 assert.equal(familyLayout(saveFamilyMember(renamed,wife,links.filter(l=>l.targetId!==1))).couples.length,0);
 const removed=removeFamilyMember(renamed,1);assert.ok(familyEdges(removed).every(e=>e.sourceId!==1&&e.targetId!==1));assert.equal(familyLayout(removed).branches.length,2);assert.equal(JSON.stringify(initialFamily),before);
});

test('invalid self links, missing targets, duplicates and contradictory ancestry are blocked',()=>{
 assert.throws(()=>saveFamilyMember(initialFamily,initialFamily[0],[{targetId:1,type:'father'}]),/chính họ/);
 assert.throws(()=>saveFamilyMember(initialFamily,profile(5),[{targetId:999,type:'father'}]),/Chọn/);
 assert.throws(()=>saveFamilyMember(initialFamily,profile(5),[{targetId:1,type:'constructor'}]),/Chọn/);
 assert.throws(()=>saveFamilyMember(initialFamily,profile(5),[{targetId:1,type:'daughter'},{targetId:1,type:'child'}]),/đã được chọn/);
 assert.throws(()=>saveFamilyMember(initialFamily,initialFamily[0],[...editableFamilyConnections(initialFamily,1),{targetId:3,type:'child'}]),/mâu thuẫn/);
 assert.throws(()=>saveFamilyMember(initialFamily,profile(5),[{targetId:1,type:'custom',label:' '}]),/Nhập tên/);
});

test('every relationship has an inverse; extended, adoptive, step, in-law and custom links render',()=>{
 for(const def of Object.values(familyConnectionTypes)){assert.ok(familyConnectionTypes[def.inverse]);assert.equal(familyConnectionTypes[def.inverse].delta,def.delta===null?null:def.delta===0?0:-def.delta);}
 for(const type of ['adoptedChild','stepchild','fatherInLaw','siblingInLaw','guardian','formerSpouse','maternalUncle','greatGrandparent'])assert.ok(familyLayout(saveFamilyMember(initialFamily,profile(5),[{targetId:3,type}])).branches.some(b=>b.ids.includes(5)),type);
 assert.ok(familyLayout(saveFamilyMember(initialFamily,profile(5),[{targetId:3,type:'custom',label:'Mẹ đỡ đầu'}])).branches.some(b=>b.label.includes('Mẹ đỡ đầu')));
 const empty=familyLayout([]);assert.equal(empty.nodes.length,0);assert.ok(empty.width>0&&empty.height>0);assert.equal(familyScale(.1),.35);assert.equal(familyScale(3),2);assert.equal(familyScale(1),1);
});

test('youngest comes last and reordering moves both partners without altering relationships',()=>{
 const kids=saveFamilyMember(initialFamily,profile(5),[{targetId:1,type:'daughter'},{targetId:2,type:'daughter'}]);
 const members=saveFamilyMember(saveFamilyMember(kids,profile(6),[{targetId:4,type:'husband'}]),profile(7),[{targetId:5,type:'husband'}]);
 const row=(family:FamilyMember[])=>familyLayout(family).groups[1].members.map(m=>m.id);
 const before=structuredClone(members);
 assert.deepEqual(row(members),[4,6,5,7,3]);
 const siblings=familyLayout(members).siblingsById.get(3)!;
 assert.deepEqual(siblings.map(m=>m.id),[4,5,3]);
 const moved=moveSibling(members,siblings,5,-1);
 assert.deepEqual(row(moved),[5,7,4,6,3]);
 assert.deepEqual(familyEdges(moved),familyEdges(members));
 assert.deepEqual(members,before);
 const renamed=saveFamilyMember(moved,{...profile(5),name:'Đổi tên'},editableFamilyConnections(moved,5));
 assert.deepEqual(row(renamed),[5,7,4,6,3]);
 assert.deepEqual(row(moveSibling(moved,familyLayout(moved).siblingsById.get(3)!,3,-1)),[5,7,3,4,6]);
});
