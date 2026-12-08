import {application,childApplications} from '@faedra/navigation/apps';
export function integratedPath(path: string, prefix: '/perlora' | '/lexora' | '/nodora', integrated: boolean): string {
  if (!integrated || !path.startsWith('/') || path.startsWith('//') || path === prefix || path.startsWith(prefix + '/')) return path;
  return prefix + path;
}

// Scope resource URLs for rendering while leaving the stored API data unchanged.
export function resourcePaths<T>(value:T,prefix:'/perlora'|'/lexora'|'/nodora',integrated:boolean):T {
  if(!integrated)return value;
  if(typeof value==='string')return (value.startsWith('/assets/')?integratedPath(value,prefix,true):value) as T;
  if(Array.isArray(value))return value.map(item=>resourcePaths(item,prefix,true)) as T;
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,resourcePaths(item,prefix,true)])) as T;
  return value;
}

export function applicationLink(id: string, value: string, integrated: boolean): {href:string;internal:boolean} {
  if (!integrated) return {href:value,internal:false};
  const target=childApplications.find(app=>app.id===id)?.href;
  if (!target) return {href:value,internal:false};
  if (value === target || value === target + '/') return {href:target,internal:true};
  try {
    const url = new URL(value);
    const port = String(application(id).legacyPort);
    if (['http:','https:'].includes(url.protocol) && ['localhost','127.0.0.1','[::1]'].includes(url.hostname) && url.port === port && url.pathname === '/' && !url.search && !url.hash && !url.username && !url.password) return {href:target,internal:true};
  } catch {}
  return {href:value,internal:false};
}
