import type { Metadata, Viewport } from 'next';
export const metadata: Metadata = { title:'Faedra — Hệ sinh thái gia đình', icons:{icon:'/assets/reference-12e5fe163e82.webp'} };
export const viewport: Viewport = {themeColor:'#81231e',viewportFit:'cover'};
export const dynamic = 'force-dynamic';
export default function RootLayout({children}: {children:React.ReactNode}) {
  return <html lang="vi"><head><link rel="stylesheet" href="/styles.css"/><link rel="stylesheet" href="/enhancements.css"/>{process.env.FAEDRA_INTEGRATED==='1'&&<link rel="stylesheet" href="/auth.css"/>}</head><body>{children}</body></html>;
}
