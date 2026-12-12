'use client';

import type { ReactNode } from 'react';
import { Button } from './button';
import { DialogFooter } from './dialog';
import * as m from '@/paraglide/messages';

export function FormActions({ pending, disabled = false, onCancel, submitLabel }: {
  pending: boolean;
  disabled?: boolean;
  onCancel: () => void;
  submitLabel: ReactNode;
}) {
  return <DialogFooter className="mt-6">
    <Button type="button" variant="outline" onClick={onCancel}>{m.common_cancel()}</Button>
    <Button type="submit" disabled={pending || disabled}>{pending ? m.common_saving() : submitLabel}</Button>
  </DialogFooter>;
}
