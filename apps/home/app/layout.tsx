import '@faedra/navigation/styles.css';
import '@faedra/navigation/theme.css';
import {ThemeProvider} from '@faedra/navigation/theme';
import type { Metadata, Viewport } from 'next';
import {headers} from 'next/headers';
import {browserMetadata,titleForPath} from '@faedra/navigation/browser';
export async function generateMetadata():Promise<Metadata>{const path=(await headers()).get('x-faedra-path')||'/';return {...browserMetadata('home'),title:path.startsWith('/auth/')?(path.includes('link-aucora')?'Liên kết Aucora · Faedra':'Đăng nhập · Faedra'):titleForPath('home',path)};}
export const viewport: Viewport = {themeColor:'#81231e',viewportFit:'cover'};
export const dynamic = 'force-dynamic';
export default function RootLayout({children}: {children:React.ReactNode}) {
  return <html lang="vi" data-faedra-theme-app="home" suppressHydrationWarning><head><link rel="stylesheet" href="/styles.css"/><link rel="stylesheet" href="/enhancements.css"/>{process.env.FAEDRA_INTEGRATED==='1'&&<link rel="stylesheet" href="/auth.css"/>}</head><body><ThemeProvider>{children}</ThemeProvider></body></html>;
}
