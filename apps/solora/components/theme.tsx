'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {ThemeToggle} from '@faedra/navigation/theme';
export default function Theme(){
  const [target,setTarget]=useState<HTMLElement|null>(null);
  useEffect(()=>setTarget(document.getElementById('themeToggle')),[]);
  return target?createPortal(<ThemeToggle/>,target):null;
}
