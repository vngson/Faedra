import type {Metadata,Viewport} from 'next';
import {ThemeProvider} from '@faedra/navigation/theme';
import {FaedraShell} from '@faedra/navigation';
import {browserMetadata} from '@faedra/navigation/browser';
import '@faedra/navigation/styles.css';
import '@faedra/navigation/theme.css';
export const metadata:Metadata=browserMetadata('solora',process.env.FAEDRA_INTEGRATED==='1');
export const viewport:Viewport={themeColor:'#81231e',viewportFit:'cover'};
export const dynamic='force-dynamic';
export default function Layout({children}:{children:React.ReactNode}){
  const base=process.env.FAEDRA_INTEGRATED==='1'?'/solora':'';
  return <html lang="vi" data-faedra-theme-app="solora" suppressHydrationWarning><head><link rel="stylesheet" href={base+'/solora.css'}/></head><body><ThemeProvider>{base?<FaedraShell app="solora">{children}</FaedraShell>:children}</ThemeProvider></body></html>;
}
