set role postgres;
-- Existing row IDs and balances stay intact; new writes cannot cross owners via an FK.
create policy owned_references on public.transactions as restrictive for all to authenticated using(true) with check(
 exists(select from public.accounts a where a.id=account_id and a.user_id=auth.uid()) and
 (category_id is null or exists(select from public.categories c where c.id=category_id and c.user_id=auth.uid()))
);
create policy owned_references on public.recurring_transactions as restrictive for all to authenticated using(true) with check(
 exists(select from public.accounts a where a.id=account_id and a.user_id=auth.uid()) and
 (category_id is null or exists(select from public.categories c where c.id=category_id and c.user_id=auth.uid()))
);
create policy owned_references on public.budgets as restrictive for all to authenticated using(true) with check(
 exists(select from public.categories c where c.id=category_id and c.user_id=auth.uid())
);
reset role;
