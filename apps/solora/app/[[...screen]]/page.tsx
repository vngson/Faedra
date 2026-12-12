import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import Script from 'next/script';
import {notFound} from 'next/navigation';
import {applications} from '@faedra/navigation/apps';
import {validScreen} from '@faedra/navigation/browser';
import Theme from '../../components/theme';
export default async function Page({params}:{params:Promise<{screen?:string[]}>}){
  const {screen=[]}=await params,route=screen.join('/');
  if(route&&!validScreen('solora',route))notFound();
  const integrated=process.env.FAEDRA_INTEGRATED==='1',base=integrated?'/solora':'',home=integrated?'/':'http://localhost:4173/';
  const links=applications.filter(app=>app.id!=='solora').map(app=>`<a href="${integrated?app.href:`http://localhost:${app.legacyPort}/`}">${app.label}</a>`).join('');
  // Trusted, repository-owned markup extracted from the supplied design.
  const template=(await readFile(resolve(process.cwd(),'lib/template.html'),'utf8')).replaceAll('__BASE__',base).replaceAll('__HOME__',home).replaceAll('__LINKS__',links);
  return <><div id="soloraRoot" data-base={base} data-home={home} dangerouslySetInnerHTML={{__html:template}}/>{!integrated&&<Theme/>}<Script src={base+'/solora-calendar.js'} strategy="afterInteractive"/></>;
}
