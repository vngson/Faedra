import {browserMetadata,titleForPath} from '@faedra/navigation/browser';
import type { Metadata } from "next";
import { headers } from "next/headers";
import { FaedraShell } from '@faedra/navigation';
import '@faedra/navigation/styles.css';
import '@faedra/navigation/theme.css';
import "./fonts.css";
import {BrowserTitle} from "@/components/branding/browser-title";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SkipLink } from "@/components/a11y/skip-link";
import { baseLocale, locales } from "@/paraglide/runtime";
import * as m from "@/paraglide/messages";
import "./globals.css";

export async function generateMetadata():Promise<Metadata>{const path=(await headers()).get('x-faedra-path')||'/vi/dashboard';return {...browserMetadata('perlora',process.env.FAEDRA_INTEGRATED==='1'),title:titleForPath('perlora',path,false),description:m.app_tagline()};}

// Resolve <html lang> server-side từ x-paraglide-locale header do proxy set
// sau khi phát hiện locale từ URL prefix. Header này ổn định trong cùng
// request (cookie mutation trên NextRequest không reach layout vì paraglide
// cloneRequestWithFallback tạo plain Request mới). Suppress warning vì client
// có thể set cookie trước khi script chạy.
async function resolveHtmlLang(): Promise<string> {
  try {
    const h = await headers();
    const value = h.get("x-paraglide-locale");
    if (value && (locales as readonly string[]).includes(value)) {
      return value;
    }
  } catch {}
  return baseLocale;
}

// Root layout cho mọi route (locale + non-locale như /_not-found).
// <html lang> resolved từ URL prefix server-side; không cần inline script.
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontClassName = "perlora-fonts h-full antialiased";
  const htmlLang = await resolveHtmlLang();
  return (
    <html lang={htmlLang} data-faedra-theme-app="perlora" className={fontClassName} suppressHydrationWarning>
      <body className="perlora-app min-h-full flex flex-col font-body">
        <SkipLink />
        <BrowserTitle/>
        <ThemeProvider>
          {process.env.FAEDRA_INTEGRATED === '1' ? <FaedraShell app="perlora">{children}</FaedraShell> : children}
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
