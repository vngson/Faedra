'use client';
import {useSyncExternalStore,type ReactNode} from 'react';
import {ThemeProvider as NextThemeProvider,useTheme} from 'next-themes';
import Icon from './icon';

// Keep Perlora's existing key so its saved choice applies across the ecosystem.
export function ThemeProvider({children}:{children:ReactNode}) {
  return <NextThemeProvider attribute="class" storageKey="theme" defaultTheme="system" enableSystem disableTransitionOnChange>{children}</NextThemeProvider>;
}
const subscribe=()=>()=>{};
const modes=['light','dark','system'] as const;
type Mode=typeof modes[number];
const defaultLabels={light:'Sáng',dark:'Tối',system:'Theo hệ thống'};
export function ThemeToggle({labels=defaultLabels,language='vi'}:{labels?:Record<Mode,string>;language?:string}) {
  const {theme,setTheme}=useTheme();
  const mounted=useSyncExternalStore(subscribe,()=>true,()=>false);
  const current=modes.includes(theme as Mode)?theme as Mode:'system';
  const next=modes[(modes.indexOf(current)+1)%modes.length];
  return <button type="button" className="faedra-theme-toggle" disabled={!mounted}
    aria-label={mounted?(language==='en'?`Theme ${labels[current]}. Switch to ${labels[next]}`:`Giao diện ${labels[current]}. Chuyển sang ${labels[next]}`):(language==='en'?'Change Faedra theme':'Đổi giao diện Faedra')}
    title={mounted?`${language==='en'?'Theme':'Giao diện'} ${labels[current]} · Faedra`:'Faedra'} onClick={()=>setTheme(next)}>
    <Icon name={mounted?current:'light'}/>
  </button>;
}
