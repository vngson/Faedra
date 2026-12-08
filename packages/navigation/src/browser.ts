import {application,type ApplicationId} from '@faedra/navigation/apps';
export const brandVersion='20261208-framed';
export function validScreen(id:ApplicationId,value:string):boolean{
  const app=application(id),[screen,...detail]=value.split('/');
  return Object.hasOwn(app.screens,screen)&&(!detail.length||(app.details as readonly string[]).includes(screen)&&detail.length===1&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(detail[0]));
}
export function screenUrl(id:ApplicationId,screen:string,integrated=true,locale='vi'):string{
  const app=application(id);if(!validScreen(id,screen))throw Error('Unknown application screen: '+screen);
  if(app.localized&&!['vi','en'].includes(locale))throw Error('Unsupported locale');
  const prefix=integrated?app.prefix:'';
  return prefix+(app.localized?'/'+locale:'')+(screen===app.defaultScreen&&!app.localized?'':'/'+screen)||'/';
}
export function screenFromUrl(id:ApplicationId,pathname:string,hash='',integrated=true):string|null{
  const app=application(id),legacy=hash.replace(/^#/,'');
  let path=pathname;
  if(integrated&&app.prefix){if(path!==app.prefix&&!path.startsWith(app.prefix+'/'))return null;path=path.slice(app.prefix.length);}
  path=path.replace(/^\/+|\/+$/g,'');
  if(app.localized)path=path.replace(/^(vi|en)(?:\/|$)/,'');
  const screen=path||app.defaultScreen;
  if(!validScreen(id,screen))return null;
  return legacy&&validScreen(id,legacy)?legacy:screen;
}
export function browserTitle(id:ApplicationId,screen?:string):string{
  const app=application(id),name=screen||app.purpose;
  return name===app.label?(id==='home'?'Faedra':`${app.label} | Faedra`):name+(id==='home'?' · Faedra':` · ${app.label} | Faedra`);
}
export function titleForPath(id:ApplicationId,path:string,integrated=true):string{
  const app=application(id),screen=screenFromUrl(id,path,'',integrated)?.split('/')[0];
  const names:Readonly<Record<string,string>>=app.screens;
  return browserTitle(id,screen?names[screen]:undefined);
}
export function browserMetadata(id:ApplicationId,integrated=true){
  const app=application(id);
  return {title:browserTitle(id),description:app.purpose,icons:{icon:[{url:(integrated?`/branding/${id}/icon.svg`:app.standaloneIcon)+'?v='+brandVersion,type:'image/svg+xml'}]}};
}
