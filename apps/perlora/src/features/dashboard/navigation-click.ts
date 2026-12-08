import type { MouseEvent } from 'react';

export function preventCurrentPageNavigation(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.currentTarget.target && event.currentTarget.target !== '_self') return;
  // Next can leave the link pending when navigating to the URL already on screen.
  if (event.currentTarget.href === window.location.href) event.preventDefault();
}
