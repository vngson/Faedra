import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { FormActions } from './form-actions';
import { ConfirmDeleteDialog } from './confirm-delete-dialog';
import { Button } from './button';
import { AlertDialogAction, AlertDialogCancel, AlertDialogDescription } from './alert-dialog';
import Icon from '@faedra/navigation/icon';
import aucoraIcon from '../../../../aucora/src/icon';

function find(node: ReactNode, type: unknown): ReactElement<Record<string, unknown>> {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{children?: ReactNode}>(child)) continue;
    if (child.type === type) return child as ReactElement<Record<string, unknown>>;
    try { return find(child.props.children, type); } catch { /* Try the next sibling. */ }
  }
  throw Error('Component not found');
}

describe('shared form controls', () => {
  it.each([[false, false, false], [true, false, true], [false, true, true]])('preserves submit gates: pending=%s disabled=%s', (pending, disabled, expected) => {
    const onCancel = vi.fn();
    const tree = FormActions({ pending, disabled, onCancel, submitLabel: 'Lưu giao dịch' });
    const buttons = Children.toArray(tree.props.children) as ReactElement<Record<string, unknown>>[];
    expect(buttons.every(button => button.type === Button)).toBe(true);
    expect(buttons[0].props.type).toBe('button');
    expect(buttons[0].props.onClick).toBe(onCancel);
    expect(buttons[1].props.type).toBe('submit');
    expect(buttons[1].props.disabled).toBe(expected);
    if (!pending) expect(buttons[1].props.children).toBe('Lưu giao dịch');
  });

  it.each([[false, false, false], [true, false, true], [false, true, true]])('preserves delete gates: pending=%s blocked=%s', (pending, disabled, expected) => {
    const onConfirm = vi.fn(), onOpenChange = vi.fn();
    const description = <span role="alert">Danh mục đang được sử dụng</span>;
    const tree = ConfirmDeleteDialog({ open: true, onOpenChange, title: 'Xóa danh mục?', description, pending, disabled, onConfirm });
    expect(tree.props.open).toBe(true);
    expect(tree.props.onOpenChange).toBe(onOpenChange);
    expect(find(tree, AlertDialogDescription).props.children).toBe(description);
    expect(find(tree, AlertDialogCancel)).toBeDefined();
    const confirm = find(tree, AlertDialogAction);
    expect(confirm.props.disabled).toBe(expected);
    expect(confirm.props.onClick).toBe(onConfirm);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe('shared icon renderer', () => {
  it('supports app sizing without changing the shared icon defaults', () => {
    const markup = renderToStaticMarkup(<Icon name="search" width={18} height={18} strokeWidth={1.5}/>);
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('width="18"');
    expect(markup).toContain('stroke-width="1.5"');
    expect(markup).toContain('<circle');
  });
  it('retains Aucora variants, dimensions and unknown-icon fallback', () => {
    expect(renderToStaticMarkup(aucoraIcon('settings'))).toContain('M4 7h16M4 17h16');
    expect(renderToStaticMarkup(aucoraIcon('book'))).toContain('width="18"');
    expect(renderToStaticMarkup(aucoraIcon('unknown'))).toBe(renderToStaticMarkup(aucoraIcon('book')));
  });
});
