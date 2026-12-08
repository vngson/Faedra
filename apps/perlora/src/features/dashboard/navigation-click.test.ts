import type { MouseEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { preventCurrentPageNavigation } from './navigation-click';

afterEach(() => vi.unstubAllGlobals());

describe('current-page navigation', () => {
  const settings = 'http://localhost:4173/perlora/vi/settings';
  function click(href: string, overrides = {}) {
    const event = {
      button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false,
      currentTarget: { href, target: '' }, preventDefault: vi.fn(), ...overrides,
    };
    preventCurrentPageNavigation(event as unknown as MouseEvent<HTMLAnchorElement>);
    return event.preventDefault;
  }

  it.each([settings, 'http://localhost:3456/en/settings'])('keeps repeated clicks on %s idle', href => {
    vi.stubGlobal('window', { location: { href } });
    for (let i = 0; i < 3; i++) expect(click(href)).toHaveBeenCalledOnce();
  });

  it('allows other pages, parent routes, and query/hash changes to navigate', () => {
    for (const current of [settings, `${settings}/sessions`, `${settings}?tab=security`, `${settings}#security`]) {
      vi.stubGlobal('window', { location: { href: current } });
      expect(click('http://localhost:4173/perlora/vi/accounts')).not.toHaveBeenCalled();
      if (current !== settings) expect(click(settings)).not.toHaveBeenCalled();
    }
  });

  it('preserves modified clicks and opening in another tab', () => {
    vi.stubGlobal('window', { location: { href: settings } });
    for (const overrides of [{ button: 1 }, { ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { currentTarget: { href: settings, target: '_blank' } }]) {
      expect(click(settings, overrides)).not.toHaveBeenCalled();
    }
  });
});
