export type FamilyRelation='grandparent'|'parent'|'child'|'other';
export type FamilyConnection={targetId:number;type:string;label?:string};
export type FamilyMember={id:number;name:string;relation:FamilyRelation;role:'Thành viên'|'Quản trị viên';color:number;connections?:FamilyConnection[];siblingOrder?:number};
type ConnectionDefinition={label:string;inverse:string;delta:number|null;category:string};
export const familyConnectionTypes:Record<string,ConnectionDefinition>={};
const define=(category:string,delta:number|null,entries:[string,string,string][])=>{for(const [type,label,inverse]of entries)familyConnectionTypes[type]={label,inverse,delta,category};};
define('parent',-1,[['father','Bố','child'],['mother','Mẹ','child'],['parent','Cha / mẹ','child']]);
define('parent',1,[['son','Con trai','parent'],['daughter','Con gái','parent'],['child','Con','parent']]);
define('adoptive',-1,[['adoptiveFather','Bố nuôi','adoptedChild'],['adoptiveMother','Mẹ nuôi','adoptedChild'],['adoptiveParent','Cha / mẹ nuôi','adoptedChild']]);
define('adoptive',1,[['adoptedChild','Con nuôi','adoptiveParent']]);
define('step',-1,[['stepfather','Bố dượng','stepchild'],['stepmother','Mẹ kế','stepchild'],['stepparent','Cha / mẹ kế','stepchild']]);
define('step',1,[['stepchild','Con riêng','stepparent']]);
define('spouse',0,[['husband','Chồng','spouse'],['wife','Vợ','spouse'],['spouse','Vợ / chồng','spouse']]);
define('partner',0,[['partner','Bạn đời','partner'],['fiance','Hôn phu / hôn thê','fiance']]);
define('formerSpouse',0,[['formerSpouse','Vợ / chồng cũ','formerSpouse']]);
define('sibling',0,[['olderBrother','Anh trai','youngerSibling'],['olderSister','Chị gái','youngerSibling'],['youngerBrother','Em trai','olderSibling'],['youngerSister','Em gái','olderSibling'],['olderSibling','Anh / chị','youngerSibling'],['youngerSibling','Em','olderSibling'],['sibling','Anh chị em ruột','sibling'],['twin','Anh chị em sinh đôi','twin'],['halfSibling','Anh chị em cùng cha / mẹ','halfSibling'],['stepSibling','Anh chị em kế','stepSibling']]);
define('grandparent',-2,[['paternalGrandfather','Ông nội','grandchild'],['paternalGrandmother','Bà nội','grandchild'],['maternalGrandfather','Ông ngoại','grandchild'],['maternalGrandmother','Bà ngoại','grandchild'],['grandparent','Ông / bà','grandchild']]);
define('grandparent',2,[['grandson','Cháu trai (ông bà – cháu)','grandparent'],['granddaughter','Cháu gái (ông bà – cháu)','grandparent'],['grandchild','Cháu (ông bà – cháu)','grandparent']]);
define('greatGrandparent',-3,[['greatGrandparent','Cụ','greatGrandchild']]);
define('greatGrandparent',3,[['greatGrandchild','Chắt','greatGrandparent']]);
define('greatGreatGrandparent',-4,[['greatGreatGrandparent','Kỵ','greatGreatGrandchild']]);
define('greatGreatGrandparent',4,[['greatGreatGrandchild','Chút','greatGreatGrandparent']]);
define('uncleAunt',-1,[['paternalUncle','Bác / chú','nephewNiece'],['paternalAunt','Bác / cô','nephewNiece'],['maternalUncle','Cậu','nephewNiece'],['maternalAunt','Dì','nephewNiece'],['uncleInLaw','Dượng / bác rể','nephewNiece'],['auntInLaw','Mợ / thím / bác dâu','nephewNiece'],['uncleAunt','Bác / chú / cô / cậu / dì','nephewNiece']]);
define('uncleAunt',1,[['nephew','Cháu trai (bác/chú/cô – cháu)','uncleAunt'],['niece','Cháu gái (bác/chú/cô – cháu)','uncleAunt'],['nephewNiece','Cháu (bác/chú/cô – cháu)','uncleAunt']]);
define('cousin',0,[['cousin','Anh chị em họ','cousin']]);
define('parentInLaw',-1,[['fatherInLaw','Bố vợ / bố chồng','childInLaw'],['motherInLaw','Mẹ vợ / mẹ chồng','childInLaw'],['parentInLaw','Cha / mẹ vợ hoặc chồng','childInLaw']]);
define('parentInLaw',1,[['sonInLaw','Con rể','parentInLaw'],['daughterInLaw','Con dâu','parentInLaw'],['childInLaw','Con dâu / con rể','parentInLaw']]);
define('siblingInLaw',0,[['brotherInLaw','Anh / em rể','siblingInLaw'],['sisterInLaw','Chị / em dâu','siblingInLaw'],['siblingInLaw','Anh chị em bên vợ / chồng','siblingInLaw']]);
define('guardian',null,[['guardian','Người giám hộ','ward'],['ward','Người được giám hộ','guardian']]);
define('custom',null,[['custom','Quan hệ khác (tự nhập)','custom']]);
export const familyConnectionGroups:Record<string,string>={parent:'Cha mẹ và con',adoptive:'Cha mẹ nuôi và con nuôi',step:'Cha mẹ kế và con riêng',spouse:'Vợ chồng',partner:'Bạn đời và đính hôn',formerSpouse:'Vợ chồng cũ',sibling:'Anh chị em',grandparent:'Ông bà và cháu',greatGrandparent:'Cụ và chắt',greatGreatGrandparent:'Kỵ và chút',uncleAunt:'Bác, chú, cô, cậu, dì và cháu',cousin:'Anh chị em họ',parentInLaw:'Cha mẹ vợ/chồng và dâu rể',siblingInLaw:'Anh chị em bên vợ/chồng',guardian:'Giám hộ',custom:'Khác'};
export const familyRelations:Record<FamilyRelation,string>={grandparent:'Ông bà',parent:'Cha mẹ',child:'Con cái',other:'Chưa xác định'};
export const familyColors=['#dfe9dc','#f1dfd3','#dfe7f2','#f3e7bd','#e9dff1'];
export const initialFamily:FamilyMember[]=[
  {id:1,name:'Bố',relation:'parent',role:'Thành viên',color:0,connections:[{targetId:2,type:'husband'}]},
  {id:2,name:'Mẹ',relation:'parent',role:'Thành viên',color:1,connections:[]},
  {id:3,name:'Bạn',relation:'child',role:'Quản trị viên',color:2,connections:[{targetId:1,type:'child'},{targetId:2,type:'child'}]},
  {id:4,name:'Em',relation:'child',role:'Thành viên',color:3,connections:[{targetId:1,type:'child'},{targetId:2,type:'child'}]},
];
export type FamilyEdge=FamilyConnection&{sourceId:number};
export type EditableFamilyConnection=FamilyConnection&{original?:FamilyEdge};
const definition=(type:string)=>Object.hasOwn(familyConnectionTypes,type)?familyConnectionTypes[type]:undefined;
function edgeKey(edge:FamilyEdge){const def=definition(edge.type)!;const ids=def.delta&&def.delta>0?[edge.targetId,edge.sourceId]:def.delta&&def.delta<0?[edge.sourceId,edge.targetId]:[edge.sourceId,edge.targetId].sort((a,b)=>a-b);return `${def.category}:${ids.join(':')}`;}
export function familyEdges(members:FamilyMember[]){
  const ids=new Set(members.map(m=>m.id)),seen=new Set<string>(),edges:FamilyEdge[]=[];
  for(const member of members)for(const link of member.connections??[]){if(!definition(link.type)||link.targetId===member.id||!ids.has(link.targetId))continue;const edge={...link,sourceId:member.id},key=edgeKey(edge);if(!seen.has(key)){seen.add(key);edges.push(edge);}}
  return edges;
}
export function editableFamilyConnections(members:FamilyMember[],id:number):EditableFamilyConnection[]{
  return familyEdges(members).filter(e=>e.sourceId===id||e.targetId===id).map(edge=>edge.sourceId===id?{targetId:edge.targetId,type:edge.type,label:edge.label,original:edge}:{targetId:edge.sourceId,type:definition(edge.type)!.inverse,label:edge.label,original:edge});
}
function generations(members:FamilyMember[],edges:FamilyEdge[]){
  const levels=new Map<number,number>(),fallback:Record<FamilyRelation,number>={grandparent:0,parent:1,child:2,other:2};
  const adjacency=new Map(members.map(m=>[m.id,[] as {id:number;delta:number}[]]));
  for(const edge of edges){const delta=definition(edge.type)!.delta;if(delta===null)continue;adjacency.get(edge.sourceId)!.push({id:edge.targetId,delta:-delta});adjacency.get(edge.targetId)!.push({id:edge.sourceId,delta});}
  for(const member of [...members].sort((a,b)=>Number(a.relation==='other')-Number(b.relation==='other'))){if(levels.has(member.id))continue;levels.set(member.id,fallback[member.relation]);const queue=[member.id];for(let i=0;i<queue.length;i++){const id=queue[i];for(const next of adjacency.get(id)??[]){const expected=levels.get(id)!+next.delta;if(levels.has(next.id)){if(levels.get(next.id)!==expected)throw Error('Các quan hệ đang mâu thuẫn về thế hệ. Kiểm tra lại người và mối quan hệ đã chọn.');}else{levels.set(next.id,expected);queue.push(next.id);}}}}
  return {levels,adjacency};
}
export function saveFamilyMember(members:FamilyMember[],member:FamilyMember,links:EditableFamilyConnection[]){
  if(!member.name.trim()||member.name.trim().length>40)throw Error('Tên hiển thị cần từ 1 đến 40 ký tự.');
  const ids=new Set(members.map(m=>m.id)),seen=new Set<string>();
  const next=members.filter(m=>m.id!==member.id).map(m=>({...m,connections:(m.connections??[]).filter(c=>c.targetId!==member.id)}));
  const updated={...members.find(m=>m.id===member.id),...member,name:member.name.trim(),connections:[] as FamilyConnection[]};
  // Preserve order and stable IDs while replacing every relationship touching this profile.
  const result=members.some(m=>m.id===member.id)?members.map(m=>m.id===member.id?updated:next.find(n=>n.id===m.id)!):[...next,updated];
  for(const link of links){
    const def=definition(link.type);if(!def||!ids.has(link.targetId))throw Error('Chọn mối quan hệ và thành viên cần nối.');
    if(link.targetId===member.id)throw Error('Không thể nối một người với chính họ.');
    if(link.type==='custom'&&(!link.label?.trim()||link.label.trim().length>60))throw Error('Nhập tên quan hệ khác, tối đa 60 ký tự.');
    const original=link.original;
    const unchanged=original&&((original.sourceId===member.id&&original.targetId===link.targetId&&original.type===link.type)||(original.targetId===member.id&&original.sourceId===link.targetId&&definition(original.type)?.inverse===link.type))&&original.label===link.label;
    const edge:FamilyEdge=unchanged?original:{sourceId:member.id,targetId:link.targetId,type:link.type,...(link.type==='custom'?{label:link.label!.trim()}:{})};
    const key=edgeKey(edge);if(seen.has(key))throw Error('Mối quan hệ với người này đã được chọn.');seen.add(key);
    result.find(m=>m.id===edge.sourceId)!.connections!.push({targetId:edge.targetId,type:edge.type,...(edge.label?{label:edge.label}:{})});
  }
  generations(result,familyEdges(result));
  return result;
}
export function removeFamilyMember(members:FamilyMember[],id:number){return members.filter(m=>m.id!==id).map(m=>({...m,connections:(m.connections??[]).filter(link=>link.targetId!==id)}));}
export function moveSibling(members:FamilyMember[],siblings:FamilyMember[],id:number,step:-1|1){
  const index=siblings.findIndex(m=>m.id===id);
  if(index<0||!siblings[index+step])return members;
  const order=siblings.map(m=>m.id);
  [order[index],order[index+step]]=[order[index+step],order[index]];
  return members.map(m=>{
    const position=order.indexOf(m.id);
    return position<0?m:{...m,siblingOrder:position===order.length-1?1:position-order.length};
  });
}
export function familyLayout(members:FamilyMember[]){
  const edges=familyEdges(members),{levels,adjacency}=generations(members,edges);
  const grouped=new Map<number|null,FamilyMember[]>();
  for(const member of members){const level=member.relation==='other'&&!adjacency.get(member.id)?.length?null:levels.get(member.id)!;grouped.set(level,[...(grouped.get(level)??[]),member]);}
  const label=(level:number|null)=>level===null?'Chưa xác định':level===0?'Ông bà':level===1?'Cha mẹ':level===2?'Con cái':level===3?'Cháu':level===4?'Chắt':level===5?'Chút':level===-1?'Cụ':level===-2?'Kỵ':`Thế hệ ${level+1}`;
  const spouses=edges.filter(e=>definition(e.type)!.category==='spouse');
  const children=new Map<number,Set<number>>();
  const siblingSets:Set<number>[]=[];
  for(const edge of edges){
    const def=definition(edge.type)!;
    if(def.category==='sibling')siblingSets.push(new Set([edge.sourceId,edge.targetId]));
    if(!['parent','adoptive','step'].includes(def.category))continue;
    const [parent,child]=def.delta!<0?[edge.sourceId,edge.targetId]:[edge.targetId,edge.sourceId];
    if(!children.has(parent))children.set(parent,new Set());
    children.get(parent)!.add(child);
  }
  const siblingsById=new Map<number,FamilyMember[]>();
  // The original demo profile “Bạn” is the youngest unless explicitly repositioned.
  const rank=(m:FamilyMember)=>m.siblingOrder??(m.id===3?1:0);
  for(const ids of [...children.values(),...siblingSets]){
    if(ids.size<2)continue;
    for(const id of ids)for(const relative of siblingsById.get(id)??[])ids.add(relative.id);
    const siblings=members.filter(m=>ids.has(m.id)).sort((a,b)=>rank(a)-rank(b));
    for(const sibling of siblings)siblingsById.set(sibling.id,siblings);
  }
  // Pair cards in the view only. Keep the source profiles and list order intact.
  function pairCards(items:FamilyMember[]){
    const remaining=new Map(items.map(item=>[item.id,item]));
    const ordered:FamilyMember[]=[];
    const placed=new Set<number>();
    const row=items.map(item=>{
      const siblings=siblingsById.get(item.id);
      if(!siblings)return item;
      const next=siblings.find(m=>!placed.has(m.id))!;
      placed.add(next.id);
      return next;
    });
    // Place partners after their sibling anchor even if they were entered earlier.
    const partners=new Set<number>();
    for(const {sourceId,targetId} of spouses){
      if(siblingsById.has(sourceId)&&!siblingsById.has(targetId))partners.add(targetId);
      if(siblingsById.has(targetId)&&!siblingsById.has(sourceId))partners.add(sourceId);
    }
    for(const item of row.sort((a,b)=>Number(partners.has(a.id))-Number(partners.has(b.id)))){
      if(!remaining.delete(item.id))continue;
      ordered.push(item);
      for(const {sourceId,targetId} of spouses){
        if(sourceId!==item.id&&targetId!==item.id)continue;
        const partner=remaining.get(sourceId===item.id?targetId:sourceId);
        if(!partner)continue;
        ordered.push(partner);
        remaining.delete(partner.id);
        break;
      }
    }
    return ordered;
  }
  const groups=[...grouped].sort(([a],[b])=>a===null?1:b===null?-1:a-b).map(([level,items])=>({level,label:label(level),members:pairCards(items)}));
  const width=Math.max(520,...groups.map(group=>group.members.length*198+40)),height=Math.max(200,groups.length*198-16);
  const nodes=groups.flatMap((group,row)=>group.members.map((member,column)=>({member,x:width/2+(column-(group.members.length-1)/2)*198,y:row*198+30})));
  const byId=new Map(nodes.map(n=>[n.member.id,n]));
  const branches:{d:string;ids:number[];dashed?:boolean;other?:boolean;label:string}[]=[],couples:{x:number;y:number;ids:number[]}[]=[];
  for(const edge of spouses){const a=byId.get(edge.sourceId)!,b=byId.get(edge.targetId)!;if(a.y===b.y&&Math.abs(a.x-b.x)===198)couples.push({x:(a.x+b.x)/2,y:a.y+63,ids:[a.member.id,b.member.id]});}
  const used=new Set<string>();
  for(const edge of edges){
    const a=byId.get(edge.sourceId)!,b=byId.get(edge.targetId)!,def=definition(edge.type)!,ids=[edge.sourceId,edge.targetId],description=`${a.member.name} là ${edge.label??def.label} của ${b.member.name}`;
    const parentCategory=['parent','adoptive','step'].includes(def.category);
    if(parentCategory){
      const parent=def.delta!<0?a:b,child=def.delta!<0?b:a;
      const couple=couples.find(c=>c.ids.includes(parent.member.id)&&c.ids.every(id=>edges.some(e=>{const d=definition(e.type)!;return ['parent','adoptive','step'].includes(d.category)&&(d.delta!<0?e.sourceId===id&&e.targetId===child.member.id:e.targetId===id&&e.sourceId===child.member.id);} )));
      const key=couple?`${couple.ids.join(':')}:${child.member.id}`:edgeKey(edge);if(used.has(key))continue;used.add(key);
      const x=couple?.x??parent.x,y=couple?couple.y+8:parent.y+126,mid=(parent.y+126+child.y)/2;
      branches.push({d:`M${x} ${y}V${mid}H${child.x}V${child.y}`,ids:couple?[...couple.ids,child.member.id]:ids,label:couple?`${couple.ids.map(id=>byId.get(id)!.member.name).join(' và ')} → ${child.member.name}`:description});
    }else{
      const direction=Math.sign(b.x-a.x)||1;
      const d=a.y===b.y&&Math.abs(a.x-b.x)===198?`M${a.x+direction*82} ${a.y+63}H${b.x-direction*82}`:a.y===b.y?`M${a.x} ${a.y}V${a.y-14}H${b.x}V${b.y}`:`M${a.x} ${a.y+126}V${(a.y+b.y+126)/2}H${b.x}V${b.y}`;
      branches.push({d,ids,dashed:def.category==='spouse',other:def.category!=='spouse',label:description});
    }
  }
  return {width,height,nodes,branches,couples,groups,siblingsById};
}
export const familyScale=(scale:number)=>Math.min(2,Math.max(.35,scale));
