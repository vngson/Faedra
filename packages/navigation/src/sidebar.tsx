'use client';
import {useEffect,useState} from 'react';
import Icon from './icon';
import {applications,childApplications,type ApplicationId} from './apps';
import {applicationLink} from './paths';
import {screenUrl} from './browser';
export type SidebarApplication={id:string;name:string;url:string;icon:string};
const defaults:SidebarApplication[]=childApplications.map(app=>({id:app.id,name:app.label,url:app.href,icon:'grid'}));
const groups=[
  {title:'Hằng ngày',label:'Điều hướng Faedra',items:[['home','home'],['calendar','calendar'],['tasks','checklist']]},
  {title:'Gia đình',label:'Gia đình',items:[['health','heart'],['kitchen','food'],['house','tool'],['family','users']]},
  {title:'Không gian riêng',label:'Không gian riêng',items:[['memories','image'],['documents','shield'],['vehicle','car'],['goals','target']]},
];
const home=applications[0];
const sectionName=(key:string)=>(home.screens as Record<string,string>)[key];
export function FaedraSidebar({app,activeSection='home',appLinks,integrated=true}:{app:ApplicationId;activeSection?:string;appLinks?:SidebarApplication[];integrated?:boolean}){
  const [linked,setLinked]=useState(defaults);
  useEffect(()=>{
    if(app==='home'||!integrated)return;
    const controller=new AbortController();
    fetch('/api/state',{signal:controller.signal}).then(async response=>{if(response.ok){const state=await response.json();if(Array.isArray(state.apps))setLinked(state.apps);}}).catch(()=>{});
    return()=>controller.abort();
  },[app,integrated]);
  const links=appLinks??linked;
  const active=(section:string)=>app==='home'&&activeSection===section?'page' as const:undefined;
  const group=(index:number)=><><p className="faedra-frame__label">{groups[index].title}</p><nav className="faedra-frame__nav" aria-label={groups[index].label}>{groups[index].items.filter(([section])=>!integrated||section!=='tasks').map(([section,icon])=><a key={section} href={screenUrl('home',section)} aria-current={active(section)}><Icon name={icon}/><span>{sectionName(section)}</span></a>)}</nav></>;
  return <aside className="faedra-frame__sidebar" aria-label="Không gian Faedra">
    <a className="faedra-frame__brand" href="/"><span><img src={home.image} width="60" height="51" alt=""/></span><span><b>Faedra</b><small>Hệ sinh thái gia đình</small></span></a>
    <a className="faedra-frame__household" href="/family" aria-current={active('family')}><Icon name="users"/><span><b>Gia đình mình</b><small>Không gian chung</small></span></a>
    <div className="faedra-frame__side-scroll">
      {group(0)}
      <p className="faedra-frame__label">Hệ sinh thái</p>
      <nav className="faedra-frame__nav" aria-label="Hệ sinh thái">{links.map(item=>{
        const builtIn=childApplications.find(candidate=>candidate.id===item.id),link=applicationLink(item.id,item.url,integrated);
        return <a key={item.id} href={link.href} target={link.internal?undefined:'_blank'} rel={link.internal?undefined:'noopener noreferrer'} aria-label={builtIn?`${builtIn.purpose} (${item.name})`:item.name} aria-current={app===item.id?'page':undefined}>
          {builtIn?<img src={builtIn.image} width="30" height="30" alt=""/>:<Icon name={item.icon}/>}<span className="faedra-app-copy"><b>{builtIn?.purpose||item.name}</b>{builtIn&&<small>{item.name}</small>}</span>
        </a>;
      })}</nav>
      {group(1)}{group(2)}
    </div>
    <a className="faedra-frame__settings" href="/settings" aria-current={active('settings')}><Icon name="settings"/><span>Cài đặt Faedra</span></a>
    <div className="faedra-frame__pattern" aria-hidden="true"/>
  </aside>;
}
