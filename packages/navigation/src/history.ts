import {application,type ApplicationId} from '@faedra/navigation/apps';
import {screenFromUrl,screenUrl,validScreen} from '@faedra/navigation/browser';
export function currentScreen(id:ApplicationId,integrated=true){return screenFromUrl(id,location.pathname,location.hash,integrated)||application(id).defaultScreen;}
export function navigateScreen(id:ApplicationId,screen:string,integrated=true,replace=false){
  const url=screenUrl(id,screen,integrated);
  if(location.pathname+location.search+location.hash===url)return;
  history[replace?'replaceState':'pushState'](null,'',url);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
// Native history keeps clean URLs, Back/Forward and old hash bookmarks in sync.
export function installScreenNavigation(id:ApplicationId,integrated:boolean,onNavigate:()=>void){
  const canonicalize=()=>{const route=screenFromUrl(id,location.pathname,location.hash,integrated);if(route&&location.hash&&validScreen(id,location.hash.slice(1)))history.replaceState(null,'',screenUrl(id,route,integrated));};
  canonicalize();
  const change=()=>{canonicalize();onNavigate();};
  const click=(event:MouseEvent)=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null;
    if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download'))return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.hash&&!validScreen(id,url.hash.slice(1))||url.search)return;
    const route=screenFromUrl(id,url.pathname,url.hash,integrated);
    if(!route)return;
    event.preventDefault();navigateScreen(id,route,integrated);
  };
  document.addEventListener('click',click);window.addEventListener('popstate',change);window.addEventListener('hashchange',change);
  return()=>{document.removeEventListener('click',click);window.removeEventListener('popstate',change);window.removeEventListener('hashchange',change);};
}
