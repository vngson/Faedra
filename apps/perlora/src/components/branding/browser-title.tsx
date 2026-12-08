'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {titleForPath} from '@faedra/navigation/browser';
export function BrowserTitle(){
  const path=usePathname();
  useEffect(()=>{document.title=titleForPath('perlora',path,path.startsWith('/perlora'));},[path]);
  return null;
}
