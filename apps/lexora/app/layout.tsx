import type {Metadata,Viewport} from 'next';
import {browserMetadata,titleForPath} from '@faedra/navigation/browser';
import {headers} from 'next/headers';
import {FaedraShell} from '@faedra/navigation';
import '@faedra/navigation/styles.css';
import '@faedra/navigation/theme.css';
import {ThemeProvider} from '@faedra/navigation/theme';
const integrated=process.env.FAEDRA_INTEGRATED==='1';
const prefix=integrated?'/lexora':'';
export async function generateMetadata():Promise<Metadata>{const path=(await headers()).get('x-lexora-path')||'/';return {...browserMetadata('lexora',integrated),title:titleForPath('lexora',path,false)};}
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#a32c24'};
export const dynamic='force-dynamic';
export default async function Layout({children}:{children:React.ReactNode}){const path=(await headers()).get('x-lexora-path');return <html lang="vi" data-faedra-theme-app="lexora" suppressHydrationWarning><head><link rel="stylesheet" href={prefix+'/styles.css'}/><link rel="stylesheet" href={prefix+'/components.css'}/><link rel="stylesheet" href={prefix+'/redesign.css'}/></head><body className={path==='/login'?'login-page':undefined}><ThemeProvider>{integrated?<FaedraShell app="lexora">{children}</FaedraShell>:children}</ThemeProvider></body></html>;}
