import { describe, expect, it } from 'vitest';
import { mergeSavedTransactions } from './saved-transactions';
import type { TransactionListResult } from './actions';

type Row = TransactionListResult['rows'][number];
const saved: Row = {
  id: 'saved', user_id: 'owner', account_id: 'wallet', category_id: 'food',
  type: 'expense', amount: 20, occurred_at: '2026-12-12', note: 'Lunch 50%_off',
  created_at: '2026-12-12T10:00:00Z', updated_at: '2026-12-12T10:00:00Z',
  receipt_url: null, operation_id: null, operation_kind: null, operation_role: null,
  account: { id: 'wallet', name: 'Wallet', currency_code: 'VND', color: null, icon_name: null },
  category: null,
};

describe('confirmed saves during a slow page refresh', () => {
  it('shows the saved row immediately, including an initially empty ledger', () => {
    expect(mergeSavedTransactions([], [saved], { month: '2026-12' })).toEqual([saved]);
  });
  it('uses the refreshed row without duplicating it or overriding later edits', () => {
    const refreshed = { ...saved, note: 'Edited' };
    expect(mergeSavedTransactions([refreshed], [saved], {})).toEqual([refreshed]);
    expect(mergeSavedTransactions([], [], {})).toEqual([]);
  });
  it.each([
    { month: '2026-11' }, { start: '2026-12-13' }, { end: '2026-12-11' },
    { account_id: 'other' }, { category_id: 'none' }, { category_id: 'other' },
    { type: 'income' as const }, { type: 'transfer' as const }, { scope: 'internal' as const },
    { currency: 'USD' }, { min: 21 }, { max: 19 }, { q: 'Dinner' }, { offset: 50 },
  ])('respects the active filters and pagination: %j', filters => {
    expect(mergeSavedTransactions([], [saved], filters)).toEqual([]);
  });
  it('matches literal search, date range overriding month and inclusive amount bounds', () => {
    expect(mergeSavedTransactions([], [saved], {
      month: '2026-11', start: '2026-12-12', end: '2026-12-12', q: '50%_OFF',
      min: 20, max: 20, scope: 'actual', category_id: 'food', currency: 'VND',
    })).toEqual([saved]);
  });
  it('preserves sorting and the first-page size', () => {
    const older = { ...saved, id: 'older', created_at: '2026-12-12T09:00:00Z' };
    expect(mergeSavedTransactions([older], [saved], { limit: 1 })).toEqual([saved]);
  });
});
