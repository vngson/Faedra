import type {Metadata,Viewport} from 'next';
import {headers} from 'next/headers';
export const metadata:Metadata={title:'Lexora · Học ngoại ngữ mỗi ngày',description:'Lexora — học tiếng Anh và tiếng Trung qua bài nghe và những thử thách ngắn mỗi ngày.',icons:{icon:'/assets/emblem.webp'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#a32c24'};
export const dynamic='force-dynamic';
export default async function Layout({children}:{children:React.ReactNode}){const path=(await headers()).get('x-lexora-path');return <html lang="vi"><head><link rel="stylesheet" href="/styles.css"/><link rel="stylesheet" href="/components.css"/></head><body className={path==='/login'?'login-page':undefined}>{children}</body></html>;}
