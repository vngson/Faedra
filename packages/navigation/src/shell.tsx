import type { ReactNode } from 'react';
import {FaedraSidebar} from './sidebar';
import {applications,type ApplicationId} from './apps';
import {ThemeToggle} from './theme';

type App=Exclude<ApplicationId,'home'>;
const apps=applications;

export function FaedraShell({app,children}:{app:App;children:ReactNode}) {
  const workspace=apps.find(item=>item.id===app)!;
  return <div className="faedra-frame" data-faedra-app={app}>
    <FaedraSidebar app={app}/>
    <nav className="faedra-frame__mobile" aria-label="Chuyển ứng dụng Faedra">{apps.map(item=><a href={item.href} key={item.id} aria-label={item.id==='home'?'Faedra':`${item.purpose} (${item.label})`} aria-current={app===item.id?'page':undefined}><img src={item.image} width="25" height="25" alt=""/><span className="faedra-app-copy"><b>{item.shortPurpose}</b>{item.id!=='home'&&<small>{item.label}</small>}</span></a>)}</nav>
    <div className="faedra-frame__content">
      <header className="workspace-top" aria-label={'Không gian '+workspace.label}>
        <div className="workspace-head">
          <div className="workspace-identity"><img src={workspace.image} width="44" height="44" alt=""/><div><div className="workspace-crumb"><a href="/">Faedra</a><span aria-hidden="true"> / </span><span>Hệ sinh thái</span></div><span className="workspace-name">{workspace.label}<span className="workspace-description">{workspace.purpose}</span></span></div></div>
          <div className="workspace-tools"><div id="faedra-app-tools" className="workspace-tools"/><ThemeToggle/></div>
        </div>
        <div id="faedra-app-navigation" className="workspace-tabs"/>
      </header>
      {children}
    </div>
  </div>;
}
