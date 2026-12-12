'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { TransactionListResult } from './actions';

type Row = TransactionListResult['rows'][number];
const SavedContext = createContext<{
  rows: Row[];
  add: (row: Row) => void;
  acknowledge: (ids: string[]) => void;
}>({ rows: [], add: () => {}, acknowledge: () => {} });
const UserContext = createContext('');

export function TransactionPreferenceScope({ userId, children }: { userId: string; children: ReactNode }) {
  const [saved, setSaved] = useState<{ user: string; rows: Row[] }>({ user: userId, rows: [] });
  const rows = saved.user === userId ? saved.rows : [];
  const add = useCallback((row: Row) => setSaved(previous => ({
    user: userId,
    rows: [...(previous.user === userId ? previous.rows : []).filter(item => item.id !== row.id), row],
  })), [userId]);
  const acknowledge = useCallback((ids: string[]) => setSaved(previous => {
    const rows = previous.rows.filter(row => !ids.includes(row.id));
    return rows.length === previous.rows.length ? previous : { ...previous, rows };
  }), []);
  return <UserContext value={userId}><SavedContext value={{ rows, add, acknowledge }}>{children}</SavedContext></UserContext>;
}

export function useTransactionPreferenceUser() { return useContext(UserContext); }

export function useSavedTransactions() { return useContext(SavedContext); }
