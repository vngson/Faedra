import type {Metadata,Viewport} from 'next';
import {headers} from 'next/headers';
import {FaedraShell} from '@faedra/navigation';
import '@faedra/navigation/styles.css';
const integrated=process.env.FAEDRA_INTEGRATED==='1';
const prefix=integrated?'/lexora':'';
export const metadata:Metadata={title:'Lexora · Học ngoại ngữ mỗi ngày',description:'Lexora — học tiếng Anh và tiếng Trung qua bài nghe và những thử thách ngắn mỗi ngày.',icons:{icon:prefix+'/assets/emblem.webp'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#a32c24'};
export const dynamic='force-dynamic';
export default async function Layout({children}:{children:React.ReactNode}){const path=(await headers()).get('x-lexora-path');return <html lang="vi"><head><link rel="stylesheet" href={prefix+'/styles.css'}/><link rel="stylesheet" href={prefix+'/components.css'}/><link rel="stylesheet" href={prefix+'/redesign.css'}/></head><body className={path==='/login'?'login-page':undefined}>{integrated?<FaedraShell app="lexora">{children}</FaedraShell>:children}</body></html>;}
