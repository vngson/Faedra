import type { ReactNode } from 'react';
import Icon from './icon';
import {childApplications} from './apps';

type App = 'perlora' | 'lexora';
const apps = [
  {id:'home',href:'/',label:'Faedra',purpose:'Tổng quan',shortPurpose:'Faedra',image:'/assets/reference-12e5fe163e82.webp'},
  ...childApplications,
];
const daily = [['/', 'Tổng quan', 'home'], ['/#calendar', 'Lịch gia đình', 'calendar'], ['/#tasks', 'Việc cần làm', 'checklist']];
const family = [['/#health', 'Sức khỏe', 'heart'], ['/#kitchen', 'Bếp & mua sắm', 'food'], ['/#house', 'Nhà cửa', 'tool'], ['/#family', 'Thành viên', 'users']];
const personal = [['/#memories', 'Kỷ niệm', 'image'], ['/#documents', 'Giấy tờ', 'shield'], ['/#vehicle', 'Phương tiện', 'car'], ['/#goals', 'Mục tiêu', 'target']];
const sectionLinks=(items:string[][])=>items.map(([href,label,icon])=><a key={href} href={href}><Icon name={icon}/><span>{label}</span></a>);

export function FaedraShell({app,children}:{app:App;children:ReactNode}) {
  const workspace=apps.find(item=>item.id===app)!;
  return <div className="faedra-frame" data-faedra-app={app}>
    <aside className="faedra-frame__sidebar" aria-label="Không gian Faedra">
      <a className="faedra-frame__brand" href="/"><span><img src="/assets/reference-12e5fe163e82.webp" width="60" height="51" alt=""/></span><span><b>Faedra</b><small>Hệ sinh thái gia đình</small></span></a>
      <a className="faedra-frame__household" href="/#family"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/></svg><span><b>Gia đình mình</b><small>Không gian chung</small></span></a>
      <div className="faedra-frame__side-scroll">
        <p className="faedra-frame__label">Hằng ngày</p>
        <nav className="faedra-frame__nav" aria-label="Điều hướng Faedra">{sectionLinks(daily)}</nav>
        <p className="faedra-frame__label">Hệ sinh thái</p>
        <nav className="faedra-frame__nav" aria-label="Hệ sinh thái">{childApplications.map(item=><a key={item.id} href={item.href} aria-label={`${item.purpose} (${item.label})`} aria-current={app===item.id?'page':undefined}><img src={item.image} width="30" height="30" alt=""/><span className="faedra-app-copy"><b>{item.purpose}</b><small>{item.label}</small></span></a>)}</nav>
        <p className="faedra-frame__label">Gia đình</p>
        <nav className="faedra-frame__nav" aria-label="Gia đình">{sectionLinks(family)}</nav>
        <p className="faedra-frame__label">Không gian riêng</p>
        <nav className="faedra-frame__nav" aria-label="Không gian riêng">{sectionLinks(personal)}</nav>
      </div>
      <a className="faedra-frame__settings" href="/#settings"><Icon name="settings"/><span>Cài đặt Faedra</span></a>
      <div className="faedra-frame__pattern" aria-hidden="true"/>
    </aside>
    <nav className="faedra-frame__mobile" aria-label="Chuyển ứng dụng Faedra">{apps.map(item=><a href={item.href} key={item.id} aria-label={item.id==='home'?'Faedra':`${item.purpose} (${item.label})`} aria-current={app===item.id?'page':undefined}><img src={item.image} width="25" height="25" alt=""/><span className="faedra-app-copy"><b>{item.shortPurpose}</b>{item.id!=='home'&&<small>{item.label}</small>}</span></a>)}</nav>
    <div className="faedra-frame__content">
      <header className="workspace-top" aria-label={'Không gian '+workspace.label}>
        <div className="workspace-head">
          <div className="workspace-identity"><img src={workspace.image} width="44" height="44" alt=""/><div><div className="workspace-crumb"><a href="/">Faedra</a><span aria-hidden="true"> / </span><span>Hệ sinh thái</span></div><span className="workspace-name">{workspace.label}<span className="workspace-description">{app==='perlora'?'Quản lý tài chính cá nhân':'Không gian học ngoại ngữ'}</span></span></div></div>
          <div id="faedra-app-tools" className="workspace-tools"/>
        </div>
        <div id="faedra-app-navigation" className="workspace-tabs"/>
      </header>
      {children}
    </div>
  </div>;
}
