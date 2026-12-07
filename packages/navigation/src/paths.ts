export function integratedPath(path: string, prefix: '/perlora' | '/lexora', integrated: boolean): string {
  if (!integrated || !path.startsWith('/') || path.startsWith('//') || path === prefix || path.startsWith(prefix + '/')) return path;
  return prefix + path;
}

// Scope resource URLs for rendering while leaving the stored API data unchanged.
export function resourcePaths<T>(value:T,prefix:'/perlora'|'/lexora',integrated:boolean):T {
  if(!integrated)return value;
  if(typeof value==='string')return (value.startsWith('/assets/')?integratedPath(value,prefix,true):value) as T;
  if(Array.isArray(value))return value.map(item=>resourcePaths(item,prefix,true)) as T;
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,resourcePaths(item,prefix,true)])) as T;
  return value;
}

export function applicationLink(id: string, value: string, integrated: boolean): {href:string;internal:boolean} {
  if (!integrated) return {href:value,internal:false};
  const targets:Record<string,string|undefined> = {perlora:'/perlora/vi/dashboard',lexora:'/lexora'};
  const target = Object.hasOwn(targets,id) ? targets[id] : undefined;
  if (!target) return {href:value,internal:false};
  if (value === target || value === target + '/') return {href:target,internal:true};
  try {
    const url = new URL(value);
    const port = id === 'perlora' ? '3456' : '5173';
    if (['http:','https:'].includes(url.protocol) && ['localhost','127.0.0.1','[::1]'].includes(url.hostname) && url.port === port && url.pathname === '/' && !url.search && !url.hash && !url.username && !url.password) return {href:target,internal:true};
  } catch {}
  return {href:value,internal:false};
}
