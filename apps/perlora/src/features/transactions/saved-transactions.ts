import type { ListFilters, TransactionListResult } from './actions';

type Row = TransactionListResult['rows'][number];

/** Merge confirmed saves while the server-rendered ledger refreshes. */
export function mergeSavedTransactions(rows: Row[], saved: Row[], filters: ListFilters): Row[] {
  // Later pages must retain the server's pagination boundaries.
  if (filters.offset) return rows;
  const additions = saved.filter(row => {
    if (rows.some(existing => existing.id === row.id)) return false;
    const date = row.occurred_at.slice(0, 10);
    if (filters.start && date < filters.start || filters.end && date > filters.end) return false;
    if (filters.month && !filters.start && !filters.end && !date.startsWith(filters.month)) return false;
    if (filters.account_id && row.account_id !== filters.account_id) return false;
    if (filters.category_id === 'none' ? row.category_id !== null : filters.category_id && row.category_id !== filters.category_id) return false;
    if (filters.type && row.type !== filters.type || filters.scope === 'internal') return false;
    if (filters.currency && row.account.currency_code !== filters.currency) return false;
    if (filters.min !== undefined && row.amount < filters.min || filters.max !== undefined && row.amount > filters.max) return false;
    return !filters.q || (row.note ?? '').toLowerCase().includes(filters.q.toLowerCase());
  });
  return [...rows, ...additions].sort((a, b) =>
    b.occurred_at.localeCompare(a.occurred_at) || b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id),
  ).slice(0, filters.limit ?? 50);
}
