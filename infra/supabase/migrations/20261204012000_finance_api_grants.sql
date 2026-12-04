set role postgres;
-- RLS does not govern TRUNCATE/TRIGGER/REFERENCES/MAINTAIN privileges.
revoke all on public.accounts,public.budgets,public.categories,public.profiles,public.recurring_transactions,public.transactions from anon,authenticated;
grant select,insert,update,delete on public.accounts,public.budgets,public.categories,public.profiles,public.recurring_transactions,public.transactions to authenticated;
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function public.get_category_spending(date),public.get_income_expense_trend(date),public.get_month_comparison(date),public.get_month_totals(date),public.seed_default_categories_for(uuid),public.assert_transaction_operation(uuid,uuid) to authenticated;
reset role;
