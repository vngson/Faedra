import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const navigation = vi.hoisted(() => ({ pathname: '/vi/categories/food', locale: 'vi' }));
const renderedLinks = vi.hoisted(() => new Map<string, ComponentProps<'a'>>());
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));
vi.mock('next/link', () => ({
  default: ({ prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) => {
    renderedLinks.set(String(props.href), props);
    return <a data-prefetch={String(prefetch)} {...props} />;
  },
  useLinkStatus: () => ({ pending: false }),
}));
vi.mock('@/lib/i18n/locale-path', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/i18n/locale-path')>(),
  getLocale: () => navigation.locale,
}));

import { NavLinks } from './nav-links';
import { FaedraShell } from '@faedra/navigation';
import {FaedraSidebar} from '@faedra/navigation/sidebar';

describe('Perlora workspace navigation', () => {
  it('cancels repeated clicks on the open settings tab before Next starts loading', () => {
    navigation.locale = 'vi';
    navigation.pathname = '/vi/settings';
    renderToStaticMarkup(<NavLinks workspace />);
    const href = 'http://localhost:4173/perlora/vi/settings';
    vi.stubGlobal('window', { location: { href } });
    try {
      const preventDefault = vi.fn();
      renderedLinks.get('/vi/settings')!.onClick!({
        button: 0, currentTarget: { href, target: '' }, preventDefault,
      } as unknown as Parameters<NonNullable<ComponentProps<'a'>['onClick']>>[0]);
      expect(preventDefault).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each(['vi', 'en'])('keeps all seven destinations and the active nested route in %s', locale => {
    navigation.locale = locale;
    navigation.pathname = `/${locale}/categories/food`;
    const html = renderToStaticMarkup(<NavLinks workspace />);

    for (const destination of ['dashboard', 'transactions', 'accounts', 'budgets', 'categories', 'recurring', 'settings']) {
      expect(html).toContain(`href="/${locale}/${destination}"`);
    }
    const active = html.match(/<a\b[^>]*aria-current="page"[^>]*>/g) ?? [];
    expect(active).toHaveLength(1);
    expect(active[0]).toContain(`href="/${locale}/categories"`);
    expect(html.match(/data-prefetch="false"/g)).toHaveLength(7);
  });

  it('retains the four-link standalone header', () => {
    const html = renderToStaticMarkup(<NavLinks />);
    expect(html.match(/<a\b/g)).toHaveLength(4);
    expect(html).not.toContain('/categories"');
  });
});

describe('shared workspace shell', () => {
  it.each(['perlora', 'aucora', 'solora'] as const)('keeps the complete Faedra sidebar while using %s', app => {
    const html = renderToStaticMarkup(<FaedraShell app={app}><main>Nội dung ứng dụng</main></FaedraShell>);
    const sidebar = html.match(/<aside\b[\s\S]*?<\/aside>/)?.[0] ?? '';
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    const linksIn = (markup: string) => [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, content]) => ({
      href: attributes.match(/\bhref="([^"]+)"/)?.[1],
      text: content.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(),
      current: attributes.includes('aria-current="page"'),
    }));
    const links = linksIn(sidebar), headerLinks = linksIn(header);

    for (const [label, href] of [
      ['Tổng quan', '/'],
      ['Lịch gia đình', '/calendar'],
      ['Sức khỏe', '/health'],
      ['Bếp & mua sắm', '/kitchen'],
      ['Nhà cửa', '/house'],
      ['Thành viên', '/family'],
      ['Kỷ niệm', '/memories'],
      ['Giấy tờ', '/documents'],
      ['Phương tiện', '/vehicle'],
      ['Mục tiêu', '/goals'],
    ]) {
      expect(links.filter(link => link.href === href && link.text === label), label).toHaveLength(1);
      expect(headerLinks.some(link => link.href === href && link.text === label), label).toBe(false);
    }
    expect(links.some(link => link.href === '/settings' && link.text.startsWith('Cài đặt'))).toBe(true);
    expect(links.some(link=>link.href==='/tasks')).toBe(false);
    expect(sidebar).toContain('Không gian riêng');
    expect(sidebar).toContain('Gia đình');
    expect(sidebar).toContain('<p class="faedra-frame__label">Hệ sinh thái</p>');
    expect(sidebar).toContain('aria-label="Hệ sinh thái"');
    for (const [id, label, href] of [
      ['perlora', 'Tài chính cá nhân Perlora', '/perlora/vi/dashboard'],
      ['aucora', 'Học ngoại ngữ Aucora', '/aucora'],
      ['solora', 'Quản lý công việc Solora', '/solora'],
    ]) {
      expect(links.filter(link => link.href === href && link.text === label)).toEqual([
        { href, text: label, current: id === app },
      ]);
    }
  });

  it.each([
    ['perlora', 'Perlora', 'Tài chính cá nhân', '/assets/perlora-emblem.webp'],
    ['aucora', 'Aucora', 'Học ngoại ngữ', '/assets/aucora-emblem.webp'],
  ] as const)('provides unique topbar slots and the correct identity for %s', (app, name, caption, image) => {
    const html = renderToStaticMarkup(<FaedraShell app={app}><main>Nội dung ứng dụng</main></FaedraShell>);
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    const sidebar = html.match(/<aside\b[\s\S]*?<\/aside>/)?.[0] ?? '';
    for (const slot of ['faedra-app-navigation', 'faedra-app-tools']) {
      expect(html.match(new RegExp(`id="${slot}"`, 'g'))).toHaveLength(1);
      expect(header).toContain(`id="${slot}"`);
      expect(sidebar).not.toContain(`id="${slot}"`);
    }
    expect(header).toContain(`aria-label="Không gian ${name}"`);
    expect(header).toContain(`src="${image}"`);
    expect(header).toContain(caption);
    expect(header.match(/class="faedra-theme-toggle"/g)).toHaveLength(1);
    expect(html).toContain('</header><main>Nội dung ứng dụng</main>');
  });
});


describe('one ecosystem sidebar in every app',()=>{
  it('shares all markup and logos; only the current destination changes',()=>{
    const aside=(app:'home'|'perlora'|'aucora'|'solora')=>renderToStaticMarkup(<FaedraSidebar app={app}/>).replace(/ aria-current="page"/g,'');
    expect(aside('home')).toBe(aside('perlora'));expect(aside('home')).toBe(aside('aucora'));expect(aside('home')).toBe(aside('solora'));
    for(const image of ['perlora-emblem.webp','aucora-emblem.webp'])expect(aside('home')).toContain(image);
  });
  it('preserves custom app links and marks the exact Home section',()=>{
    const html=renderToStaticMarkup(<FaedraSidebar app="home" activeSection="calendar" appLinks={[{id:'custom',name:'App riêng',url:'https://example.com',icon:'grid'}]}/>);
    expect(html).toContain('href="/calendar" aria-current="page"');expect(html).toContain('https://example.com');expect(html).toContain('App riêng');
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  });
});
