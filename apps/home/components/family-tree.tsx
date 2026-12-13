'use client';

import {useCallback,useEffect,useMemo,useRef,useState,type FormEvent,type PointerEvent} from 'react';
import {familyColors,moveSibling,familyLayout,familyRelations,familyScale,familyConnectionTypes,familyConnectionGroups,editableFamilyConnections,saveFamilyMember,removeFamilyMember,type EditableFamilyConnection,type FamilyMember,type FamilyRelation} from '../lib/family-tree';
import Icon from './icon';
import Select,{SelectProvider} from '../../aucora/src/select';

const shortcuts = {
  child: {title:'Thêm con', types:['child','son','daughter']},
  parent: {title:'Thêm cha mẹ', types:['parent','father','mother']},
  spouse: {title:'Thêm vợ/chồng', types:['spouse','wife','husband']},
  sibling: {title:'Thêm anh chị em', types:['sibling','olderBrother','olderSister','youngerBrother','youngerSister']},
};
type Shortcut=keyof typeof shortcuts;

export default function FamilyTree({members,onChange}:{members:FamilyMember[];onChange:(members:FamilyMember[])=>Promise<void>}){
  const [mode,setMode]=useState<'tree'|'list'>('tree'),[search,setSearch]=useState(''),[selected,setSelected]=useState<number|null>(null),[editing,setEditing]=useState<FamilyMember|null>(null),[dragging,setDragging]=useState(false);
  const [camera,setCamera]=useState({x:0,y:0,scale:1}),[message,setMessage]=useState(''),[editSerial,setEditSerial]=useState(0);
  const [connections,setConnections]=useState<EditableFamilyConnection[]>([]),[formError,setFormError]=useState('');
  const [shortcut,setShortcut]=useState<Shortcut|null>(null);
  const [kind,setKind]=useState(''),[confirmed,setConfirmed]=useState<number[]>([]);
  const viewport=useRef<HTMLDivElement>(null),drawer=useRef<HTMLDialogElement>(null),editor=useRef<HTMLDialogElement>(null),confirmation=useRef<HTMLDialogElement>(null);
  const drag=useRef<{x:number;y:number;tx:number;ty:number}|null>(null),nextId=useRef(Math.max(4,...members.map(m=>m.id))+1);
  const layout=useMemo(()=>familyLayout(members),[members]),member=members.find(m=>m.id===selected);
  const fit=useCallback(()=>{const box=viewport.current;if(!box?.clientWidth)return;const contentWidth=Math.max(164,...layout.groups.map(g=>g.members.length*198-34));const scale=familyScale(Math.min(1,(box.clientWidth-20)/contentWidth,(box.clientHeight-85)/layout.height));setCamera({scale,x:(box.clientWidth-layout.width*scale)/2,y:Math.max(12,(box.clientHeight-60-layout.height*scale)/2)});},[layout.width,layout.height]);
  useEffect(()=>{const box=viewport.current;if(!box)return;const observer=new ResizeObserver(fit);observer.observe(box);return()=>observer.disconnect();},[fit]);
  useEffect(()=>{if(mode==='tree')fit();},[mode,fit]);
  useEffect(()=>{if(!message)return;const timer=setTimeout(()=>setMessage(''),3000);return()=>clearTimeout(timer);},[message]);
  const zoom=useCallback((factor:number,x=(viewport.current?.clientWidth??0)/2,y=(viewport.current?.clientHeight??0)/2)=>{setCamera(old=>{const scale=familyScale(old.scale*factor);return {scale,x:x-(x-old.x)*scale/old.scale,y:y-(y-old.y)*scale/old.scale};});},[]);
  useEffect(()=>{const box=viewport.current;if(!box)return;const wheel=(event:WheelEvent)=>{if(!event.ctrlKey&&!event.metaKey)return;event.preventDefault();const rect=box.getBoundingClientRect();zoom(Math.exp(-event.deltaY*.003),event.clientX-rect.left,event.clientY-rect.top);};box.addEventListener('wheel',wheel,{passive:false});return()=>box.removeEventListener('wheel',wheel);},[zoom]);
  function openMember(id:number){setSelected(id);drawer.current?.showModal();}
  const siblings=member?layout.siblingsById.get(member.id):undefined;
  const relatives=member?editableFamilyConnections(members,member.id):[];
  const candidates=relatives.filter(link=>{
    const def=familyConnectionTypes[link.type];
    return shortcut==='child'?def.category==='spouse':shortcut==='sibling'&&def.category==='parent'&&def.delta===1;
  });
  function openEditor(value:FamilyMember|null,action:Shortcut|null=null){
    setEditing(value);
    setShortcut(action);
    setKind(action??'');
    setConfirmed([]);
    setConnections(value?editableFamilyConnections(members,value.id):action||!members.length?[]:[{type:'child',targetId:0}]);
    setFormError('');
    setEditSerial(serial=>serial+1);
    editor.current?.showModal();
    editor.current!.scrollTop=0;
  }
  function branchLinks(){
    if(!shortcut||!member)return connections;
    return [{type:kind,targetId:member.id},...confirmed.map(targetId=>({targetId,type:shortcut==='child'?kind:'child'}))];
  }
  const [saving,setSaving]=useState(false);
  async function persist(next:FamilyMember[]){
    setSaving(true);
    setFormError('');
    try{await onChange(next);return true;}
    catch(error){setFormError(error instanceof Error?error.message:'Không thể lưu cây gia đình.');return false;}
    finally{setSaving(false);}
  }
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(saving)return;const data=new FormData(event.currentTarget),name=String(data.get('name')??'').trim();if(!name){setFormError('Nhập tên hiển thị.');return;}
    const relation=(data.get('relation')??editing?.relation??'other') as FamilyRelation,role=(data.get('role')??'Thành viên') as FamilyMember['role'];
    if(!Object.hasOwn(familyRelations,relation)||!['Thành viên','Quản trị viên'].includes(role))return;
    const value:FamilyMember={id:editing?.id??Math.max(nextId.current++, ...members.map(m=>m.id+1)),name,relation,role,color:editing?.color??members.length%familyColors.length};
    try{if(!await persist(saveFamilyMember(members,value,branchLinks())))return;}catch(error){setFormError(error instanceof Error?error.message:'Chưa lưu được hồ sơ.');return;}
    if(!editor.current?.open)return;
    editor.current.close();
    if(shortcut){
      drawer.current?.close();
      setSearch('');
      setMode('tree');
      requestAnimationFrame(()=>viewport.current?.querySelector<HTMLButtonElement>('[data-member="'+value.id+'"]')?.focus({preventScroll:true}));
    }else{
      setSelected(value.id);
      if(!drawer.current?.open)drawer.current?.showModal();
      drawer.current!.scrollTop=0;
    }
    setMessage('Đã lưu hồ sơ và các mối quan hệ.');
  }
  async function remove(){if(!await persist(removeFamilyMember(members,selected!)))return;confirmation.current?.close();drawer.current?.close();setSelected(null);setMessage('Đã xóa hồ sơ và các liên kết liên quan.');}
  function startDrag(event:PointerEvent<HTMLDivElement>){if(event.button!==0||(event.target as Element).closest('button,.family-controls'))return;drag.current={x:event.clientX,y:event.clientY,tx:camera.x,ty:camera.y};event.currentTarget.setPointerCapture(event.pointerId);setDragging(true);}
  function stopDrag(){drag.current=null;setDragging(false);}
  function avatar(value:FamilyMember){return <span className="family-avatar" style={{background:familyColors[value.color%familyColors.length]}}>{value.name.trim().charAt(0).toUpperCase()}</span>;}
  function badge(value:FamilyMember){return <span className={'family-role'+(value.role==='Quản trị viên'?' is-admin':'')}>{value.role}</span>;}
  const generationName=(id:number)=>layout.groups.find(group=>group.members.some(m=>m.id===id))?.label??'Chưa xác định';
  const query=search.toLocaleLowerCase('vi'),filtered=members.filter(m=>(m.name+' '+m.role+' '+generationName(m.id)).toLocaleLowerCase('vi').includes(query));
  return <SelectProvider><section className="family-view" aria-label="Thành viên gia đình">
    <link rel="stylesheet" href="/family.css"/>
    <div className="family-heading"><div className="family-summary">
      <div><strong>{members.length}</strong><span>thành viên</span></div><div><strong>{layout.groups.filter(g=>g.level!==null).length}</strong><span>thế hệ</span></div><div><strong>{members.filter(m=>m.role==='Quản trị viên').length}</strong><span>quản trị viên</span></div>
    </div><button className="primary" type="button" onClick={()=>openEditor(null)}><Icon name="plus"/>Thêm thành viên</button></div>
    <section className="family-panel"><header className="family-toolbar"><div><h2>Gia đình mình</h2><p>Mỗi thành viên, một phần của tổ ấm.</p></div><div className="family-segment" role="group" aria-label="Chế độ hiển thị">
      <button type="button" aria-pressed={mode==='tree'} onClick={()=>setMode('tree')}><Icon name="users"/>Cây gia đình</button><button type="button" aria-pressed={mode==='list'} onClick={()=>setMode('list')}><Icon name="checklist"/>Danh sách</button>
    </div></header>
    <div hidden={mode!=='tree'}><div className={'family-viewport'+(dragging?' is-dragging':'')} ref={viewport} tabIndex={0} role="region" aria-label="Sơ đồ gia đình" aria-describedby="family-tree-help"
      onPointerDown={startDrag} onPointerMove={event=>{if(drag.current){const start=drag.current;setCamera(old=>({...old,x:start.tx+event.clientX-start.x,y:start.ty+event.clientY-start.y}));}}} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}
      onKeyDown={event=>{if(event.target!==event.currentTarget)return;const shifts:Record<string,[number,number]>={ArrowLeft:[32,0],ArrowRight:[-32,0],ArrowUp:[0,32],ArrowDown:[0,-32]};if(shifts[event.key]){event.preventDefault();const [x,y]=shifts[event.key];setCamera(old=>({...old,x:old.x+x,y:old.y+y}));}else if(['+','=','-','0'].includes(event.key)){event.preventDefault();if(event.key==='0')fit();else zoom(event.key==='-'?1/1.18:1.18);}}}>
      <div className="family-world" style={{width:layout.width,height:layout.height,transform:`translate(${camera.x}px,${camera.y}px) scale(${camera.scale})`}}>
        <svg width={layout.width} height={layout.height} aria-hidden="true">{layout.branches.map((branch,index)=><path key={index} className={'family-branch'+(selected!==null&&branch.ids.includes(selected)?' is-selected':'')} strokeDasharray={branch.dashed?'4 4':branch.other?'2 4':undefined} d={branch.d}><title>{branch.label}</title></path>)}{layout.couples.map(couple=><g key={couple.ids.join(':')}><circle cx={couple.x} cy={couple.y} r="8"/><text x={couple.x} y={couple.y+3} textAnchor="middle">♥</text></g>)}</svg>
        {layout.groups.map((group,index)=><span className="family-generation" key={group.level??'other'} style={{left:12,top:index*198+5}}>{group.label}</span>)}
        {layout.nodes.map(({member:value,x,y})=><button className={'family-node'+(selected===value.id?' is-selected':'')} type="button" key={value.id} data-member={value.id} style={{left:x-82,top:y}} aria-label={'Xem hồ sơ '+value.name} onClick={()=>openMember(value.id)}>{avatar(value)}<strong>{value.name}</strong>{badge(value)}</button>)}
        {!members.length&&<p className="family-empty">Chưa có thành viên. Thêm hồ sơ đầu tiên để tạo cây gia đình.</p>}
      </div>
      <div className="family-legend" aria-hidden="true"><span><i/>Cha mẹ – con cái</span><span><i className="is-dashed"/>Vợ chồng</span><span><i className="is-dotted"/>Quan hệ khác</span></div>
      <div className="family-controls"><button type="button" aria-label="Thu nhỏ" disabled={camera.scale<=.35} onClick={()=>zoom(1/1.18)}>−</button><output aria-label="Mức thu phóng">{Math.round(camera.scale*100)}%</output><button type="button" aria-label="Phóng to" disabled={camera.scale>=2} onClick={()=>zoom(1.18)}>+</button><button type="button" aria-label="Vừa khung" onClick={fit}>⛶</button></div>
    </div></div>
    <div className="family-list" hidden={mode!=='list'}><label className="family-search">Tìm thành viên<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Tìm tên hoặc vai trò thành viên…"/></label>
      {filtered.map(value=><button type="button" className="family-row" key={value.id} onClick={()=>openMember(value.id)}>{avatar(value)}<span className="family-person"><strong>{value.name}</strong><small>{generationName(value.id)}</small></span>{badge(value)}<span aria-hidden="true">›</span></button>)}{!filtered.length&&<p className="family-empty">Không tìm thấy thành viên phù hợp.</p>}
    </div><footer className="family-foot"><span id="family-tree-help">Chọn hồ sơ để xem · Kéo để di chuyển · Phím + / − để thu phóng</span><span>{saving?'Đang lưu…':'Hồ sơ gia đình lưu trên máy chủ Faedra'}</span></footer></section>
    <dialog onCancel={event=>{if(saving)event.preventDefault();}} className="family-drawer" ref={drawer} aria-labelledby="family-profile-title" onClose={()=>{setFormError('');setSelected(null);}}><header className="family-drawer-head"><span>HỒ SƠ THÀNH VIÊN</span><button type="button" aria-label="Đóng hồ sơ" onClick={()=>drawer.current?.close()}><Icon name="x"/></button></header>{member&&<>
      {formError&&<p role="alert">{formError}</p>}
      <div className="family-profile">{avatar(member)}<h2 id="family-profile-title">{member.name}</h2><p>Thành viên gia đình</p></div>
      <div className="family-shortcuts">
        {(Object.keys(shortcuts) as Shortcut[]).map(action=><button type="button" key={action} className="secondary" onClick={()=>openEditor(null,action)}><Icon name="plus"/>{shortcuts[action].title}</button>)}
      </div>
      <button type="button" className="primary" onClick={()=>openEditor(member)}>Chỉnh sửa hồ sơ</button>
      {siblings&&<section className="family-order" aria-label="Thứ tự anh chị em">
        <h3>Thứ tự anh chị em</h3>
        <p>Từ lớn đến nhỏ, theo chiều trái sang phải trên cây.</p>
        <ol aria-live="polite">{siblings.map((person,index)=><li key={person.id}>
          <span>{index===0?'Cả':index===siblings.length-1?'Út':index+1}</span>
          <strong>{person.name}</strong>
          <button type="button" disabled={saving||!index} aria-label={'Đưa '+person.name+' lên trước'} onClick={()=>void persist(moveSibling(members,siblings,person.id,-1))}>↑</button>
          <button type="button" disabled={saving||index===siblings.length-1} aria-label={'Đưa '+person.name+' xuống sau'} onClick={()=>void persist(moveSibling(members,siblings,person.id,1))}>↓</button>
        </li>)}</ol>
      </section>}
      <dl className="family-details"><div><dt>Thế hệ</dt><dd>{generationName(member.id)}</dd></div><div><dt>Vai trò hồ sơ</dt><dd>{badge(member)}</dd></div><div><dt>Tài khoản</dt><dd>Chưa liên kết</dd></div></dl>
      <section className="family-connections"><h3>Quan hệ đã nối</h3>{relatives.map((link,index)=><div key={index}><span>{link.type==='custom'?link.label:familyConnectionTypes[link.type].label} {link.type==='custom'?'với':'của'}</span><button type="button" onClick={()=>openMember(link.targetId)}>{members.find(m=>m.id===link.targetId)?.name}</button></div>)}{!relatives.length&&<p>Chưa có mối quan hệ. Chọn chỉnh sửa hồ sơ để nối với thành viên khác.</p>}</section>
      <details className="family-access"><summary>Quyền truy cập ứng dụng</summary>{[['P','Perlora','Tài chính'],['A','Aucora','Học tập'],['S','Solora','Công việc']].map(([letter,name,purpose])=><div key={name}><span className="family-app-icon">{letter}</span><span><strong>{name}</strong><small>{purpose}</small></span><small>Chưa thiết lập</small></div>)}<p>Quan hệ gia đình và vai trò hồ sơ không tự động cấp quyền xem dữ liệu cá nhân.</p></details>
      <button type="button" className="family-danger" onClick={()=>confirmation.current?.showModal()}>Xóa hồ sơ</button>
    </>}</dialog>
    <dialog onCancel={event=>{if(saving)event.preventDefault();}} className="family-editor" ref={editor} aria-labelledby="family-editor-title"><form key={editSerial} onSubmit={save}>
      <div className="family-form-body">
      <h2 id="family-editor-title">{shortcut?shortcuts[shortcut].title+' của '+member?.name:editing?'Chỉnh sửa hồ sơ':'Thêm thành viên'}</h2>
      <label>Tên hiển thị<input name="name" required maxLength={40} defaultValue={editing?.name??''} placeholder="Nhập tên hoặc cách gọi" autoFocus/></label>
      {shortcut&&member?<div className="family-quick">
        <fieldset><legend>Quan hệ với {member.name}</legend>
          {shortcuts[shortcut].types.map(type=><button key={type} type="button" aria-pressed={kind===type} onClick={()=>setKind(type)}>{familyConnectionTypes[type].label}</button>)}
        </fieldset>
        {candidates.map(({targetId})=><label key={targetId}>
          <input type="checkbox" checked={confirmed.includes(targetId)} onChange={e=>setConfirmed(e.target.checked?[...confirmed,targetId]:confirmed.filter(id=>id!==targetId))}/>
          Cũng là con của {members.find(m=>m.id===targetId)?.name}
        </label>)}
        <button type="button" className="plain-link" onClick={()=>{setConnections(branchLinks());setShortcut(null);}}>Chỉnh thêm quan hệ và vai trò</button>
      </div>:<>
      <fieldset className="family-relationship-fields"><legend>Mối quan hệ với thành viên</legend>
        {!connections.length&&<p>Hồ sơ này sẽ đứng riêng trên cây.</p>}
        {connections.map((link,index)=><div className="family-relationship-row" key={index}>
          <div className="family-select-field"><label htmlFor={`family-connection-type-${index}`} id={`family-connection-type-${index}-label`}>Là</label><Select searchable id={`family-connection-type-${index}`} aria-label={'Quan hệ '+(index+1)} value={link.type} onChange={event=>setConnections(rows=>rows.map((row,i)=>i===index?{...row,type:event.target.value,label:undefined}:row))}>{Object.entries(familyConnectionGroups).map(([category,label])=><optgroup key={category} label={label}>{Object.entries(familyConnectionTypes).filter(([,def])=>def.category===category).map(([type,def])=><option key={type} value={type}>{def.label}</option>)}</optgroup>)}</Select></div>
          <div className="family-select-field"><label htmlFor={`family-connection-person-${index}`} id={`family-connection-person-${index}-label`}>Của / với</label><Select id={`family-connection-person-${index}`} aria-label={'Nối với thành viên '+(index+1)} required value={link.targetId||''} onChange={event=>setConnections(rows=>rows.map((row,i)=>i===index?{...row,targetId:Number(event.target.value)}:row))}><option value="">Chọn người để nối</option>{members.filter(m=>m.id!==editing?.id).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</Select></div>
          <button type="button" className="family-remove-link" aria-label={'Xóa quan hệ '+(index+1)} onClick={()=>setConnections(rows=>rows.filter((_,i)=>i!==index))}><Icon name="x"/></button>
          {link.type==='custom'&&<label className="family-custom-relation">Tên quan hệ<input required maxLength={60} value={link.label??''} onChange={event=>setConnections(rows=>rows.map((row,i)=>i===index?{...row,label:event.target.value}:row))} placeholder="Ví dụ: Mẹ đỡ đầu"/></label>}
        </div>)}
        <button type="button" className="secondary" disabled={members.filter(m=>m.id!==editing?.id).length===0} onClick={()=>setConnections(rows=>[...rows,{type:'sibling',targetId:0}])}>+ Thêm mối quan hệ</button>
      </fieldset>
      <div hidden={connections.some(c=>familyConnectionTypes[c.type].delta!==null)} className="family-select-field"><label htmlFor="family-generation" id="family-generation-label">Thế hệ khi chưa nối</label><Select id="family-generation" name="relation" defaultValue={editing?.relation??'child'}><option value="parent">Cha mẹ</option><option value="child">Con cái</option><option value="grandparent">Ông bà</option><option value="other">Chưa xác định</option></Select></div>
      <div className="family-select-field"><label htmlFor="family-role" id="family-role-label">Vai trò hồ sơ</label><Select id="family-role" name="role" defaultValue={editing?.role??'Thành viên'}><option>Thành viên</option><option>Quản trị viên</option></Select></div>
      </>}
      </div>
      {formError&&<p className="family-form-error" role="alert">{formError}</p>}<div className="family-actions"><button type="button" className="secondary" disabled={saving} onClick={()=>{setFormError('');editor.current?.close();}}>Hủy</button><button disabled={saving} type="submit" className="primary">{saving?'Đang lưu…':'Lưu hồ sơ'}</button></div>
    </form></dialog>
    <dialog onCancel={event=>{if(saving)event.preventDefault();}} className="family-editor" ref={confirmation} aria-labelledby="family-remove-title"><h2 id="family-remove-title">Xóa hồ sơ {member?.name}?</h2><p>Hồ sơ và các liên kết gia đình sẽ bị xóa. Tài khoản và dữ liệu ứng dụng vẫn được giữ.</p>{formError&&<p role="alert">{formError}</p>}<div className="family-actions"><button type="button" className="secondary" disabled={saving} onClick={()=>{setFormError('');confirmation.current?.close();}}>Hủy</button><button disabled={saving} type="button" className="primary" onClick={remove}>Xóa hồ sơ</button></div></dialog>
    <p className="family-message" role="status">{message}</p>
  </section></SelectProvider>;
}
