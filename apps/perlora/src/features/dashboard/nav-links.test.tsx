import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const navigation = vi.hoisted(() => ({ pathname: '/vi/categories/food', locale: 'vi' }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));
vi.mock('next/link', () => ({
  default: ({ prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) => <a data-prefetch={String(prefetch)} {...props} />,
  useLinkStatus: () => ({ pending: false }),
}));
vi.mock('@/lib/i18n/locale-path', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/i18n/locale-path')>(),
  getLocale: () => navigation.locale,
}));

import { NavLinks } from './nav-links';
import { FaedraShell } from '@faedra/navigation';

describe('Perlora workspace navigation', () => {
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
  it.each(['perlora', 'lexora'] as const)('keeps the complete Faedra sidebar while using %s', app => {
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
      ['Lịch gia đình', '/#calendar'],
      ['Việc cần làm', '/#tasks'],
      ['Sức khỏe', '/#health'],
      ['Bếp & mua sắm', '/#kitchen'],
      ['Nhà cửa', '/#house'],
      ['Thành viên', '/#family'],
      ['Kỷ niệm', '/#memories'],
      ['Giấy tờ', '/#documents'],
      ['Phương tiện', '/#vehicle'],
      ['Mục tiêu', '/#goals'],
    ]) {
      expect(links.filter(link => link.href === href && link.text === label), label).toHaveLength(1);
      expect(headerLinks.some(link => link.href === href && link.text === label), label).toBe(false);
    }
    expect(links.some(link => link.href === '/#settings' && link.text.startsWith('Cài đặt'))).toBe(true);
    expect(sidebar).toContain('Không gian riêng');
    expect(sidebar).toContain('Gia đình');
    expect(sidebar).toContain('<p class="faedra-frame__label">Hệ sinh thái</p>');
    expect(sidebar).toContain('aria-label="Hệ sinh thái"');
    for (const [id, label, href] of [
      ['perlora', 'Tài chính cá nhân Perlora', '/perlora/vi/dashboard'],
      ['lexora', 'Học ngoại ngữ Lexora', '/lexora'],
    ]) {
      expect(links.filter(link => link.href === href && link.text === label)).toEqual([
        { href, text: label, current: id === app },
      ]);
    }
  });

  it.each([
    ['perlora', 'Perlora', 'Quản lý tài chính cá nhân', '/assets/perlora-emblem.webp'],
    ['lexora', 'Lexora', 'Không gian học ngoại ngữ', '/assets/lexora-emblem.webp'],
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
    expect(html).toContain('</header><main>Nội dung ứng dụng</main>');
  });
});
