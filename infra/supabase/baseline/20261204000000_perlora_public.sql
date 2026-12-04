-- Local-only baseline. Schema only; never replay on the existing Perlora project.
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.12
-- Dumped by pg_dump version 18.6 (Ubuntu 18.6-0ubuntu0.26.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: account_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.account_type AS ENUM (
    'cash',
    'bank',
    'credit_card',
    'e_wallet',
    'savings',
    'investment',
    'other'
);


ALTER TYPE public.account_type OWNER TO postgres;

--
-- Name: category_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.category_type AS ENUM (
    'income',
    'expense'
);


ALTER TYPE public.category_type OWNER TO postgres;

--
-- Name: recurring_frequency; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.recurring_frequency AS ENUM (
    'daily',
    'weekly',
    'monthly',
    'yearly',
    'every_n_days'
);


ALTER TYPE public.recurring_frequency OWNER TO postgres;

--
-- Name: transaction_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.transaction_type AS ENUM (
    'income',
    'expense',
    'transfer'
);


ALTER TYPE public.transaction_type OWNER TO postgres;

--
-- Name: apply_transaction_to_balance(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.apply_transaction_to_balance() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  delta numeric(18, 2);
begin
  if (tg_op = 'INSERT') then
    if (new.type = 'income') then
      delta := new.amount;
    elsif (new.type = 'expense') then
      delta := -new.amount;
    elsif (new.type = 'transfer') then
      -- Legacy row transfer (approach cũ 2-row với type='transfer'): trừ
      -- amount từ account_id. Approach mới dùng 2 row income+expense,
      -- không tạo type='transfer' nữa.
      delta := -new.amount;
    else
      return new;
    end if;
    update public.accounts
       set current_balance = current_balance + delta,
           updated_at = now()
     where id = new.account_id
       and user_id = new.user_id;
    return new;

  elsif (tg_op = 'DELETE') then
    if (old.type = 'income') then
      delta := -old.amount;
    elsif (old.type = 'expense') then
      delta := old.amount;
    elsif (old.type = 'transfer') then
      delta := old.amount;
    else
      return old;
    end if;
    update public.accounts
       set current_balance = current_balance + delta,
           updated_at = now()
     where id = old.account_id
       and user_id = old.user_id;
    return old;

  elsif (tg_op = 'UPDATE') then
    if (old.type = 'income') then
      update public.accounts
         set current_balance = current_balance - old.amount,
             updated_at = now()
       where id = old.account_id and user_id = old.user_id;
    elsif (old.type = 'expense') then
      update public.accounts
         set current_balance = current_balance + old.amount,
             updated_at = now()
       where id = old.account_id and user_id = old.user_id;
    elsif (old.type = 'transfer') then
      update public.accounts
         set current_balance = current_balance + old.amount,
             updated_at = now()
       where id = old.account_id and user_id = old.user_id;
    end if;
    if (new.type = 'income') then
      update public.accounts
         set current_balance = current_balance + new.amount,
             updated_at = now()
       where id = new.account_id and user_id = new.user_id;
    elsif (new.type = 'expense') then
      update public.accounts
         set current_balance = current_balance - new.amount,
             updated_at = now()
       where id = new.account_id and user_id = new.user_id;
    elsif (new.type = 'transfer') then
      update public.accounts
         set current_balance = current_balance - new.amount,
             updated_at = now()
       where id = new.account_id and user_id = new.user_id;
    end if;
    return new;
  end if;
  return null;
end;
$$;


ALTER FUNCTION public.apply_transaction_to_balance() OWNER TO postgres;

--
-- Name: assert_transaction_operation(uuid, uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.assert_transaction_operation(p_user uuid, p_operation uuid) RETURNS void
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
declare
  n integer; movements integer; fees integer; kinds integer; dates integer;
  currencies integer; kind text; net numeric; smallest numeric; largest numeric;
begin
  select count(*), count(*) filter (where operation_role = 'movement'),
         count(*) filter (where operation_role = 'fee'), count(distinct operation_kind),
         count(distinct occurred_at), min(operation_kind),
         coalesce(sum(case when type = 'income' then amount else -amount end)
           filter (where operation_role = 'movement'), 0),
         min(amount) filter (where operation_role = 'movement'),
         max(amount) filter (where operation_role = 'movement')
  into n, movements, fees, kinds, dates, kind, net, smallest, largest
  from public.transactions where user_id = p_user and operation_id = p_operation;
  if n = 0 then return; end if;
  select count(distinct a.currency_code) into currencies
  from public.transactions t join public.accounts a on a.id = t.account_id and a.user_id = t.user_id
  where t.user_id = p_user and t.operation_id = p_operation;
  if kinds <> 1 or dates <> 1 or currencies <> 1 or net <> 0 or smallest <> largest
     or (kind = 'transfer' and (movements <> 2 or fees > 1))
     or (kind = 'withdrawal' and (movements not in (2, 4) or fees > 1))
     or exists (
       select 1 from public.transactions t left join public.accounts a
         on a.id = t.account_id and a.user_id = t.user_id
       where t.user_id = p_user and t.operation_id = p_operation and a.id is null
     ) then
    raise exception 'Invalid transaction operation' using errcode = '23514';
  end if;
  if (select count(distinct account_id) from public.transactions
      where user_id = p_user and operation_id = p_operation and operation_role = 'movement')
      <> (case when movements = 4 then 3 else 2 end) then
    raise exception 'Invalid operation accounts' using errcode = '23514';
  end if;
  if kind = 'withdrawal' and (
    (select count(*) from public.transactions t join public.accounts a on a.id = t.account_id
      where t.user_id = p_user and t.operation_id = p_operation and t.operation_role = 'movement'
        and a.type = 'cash' and t.type = 'income') <> 1
    or exists (
      select 1 from public.transactions t join public.accounts a on a.id = t.account_id
      where t.user_id = p_user and t.operation_id = p_operation and t.operation_role = 'movement'
        and a.type = 'cash' and t.type <> 'income'
    )
  ) then
    raise exception 'Withdrawal needs one cash destination' using errcode = '23514';
  end if;
  if kind = 'withdrawal' and exists (
    select 1 from public.transactions t join public.accounts a on a.id = t.account_id
    where t.user_id = p_user and t.operation_id = p_operation and t.operation_role = 'movement'
    group by t.account_id, a.type
    having (count(*) = 2 and sum(case when t.type = 'income' then t.amount else -t.amount end) <> 0)
        or (count(*) = 1 and a.type <> 'cash' and bool_or(t.type = 'income'))
  ) then
    raise exception 'Invalid withdrawal flow' using errcode = '23514';
  end if;
end;
$$;


ALTER FUNCTION public.assert_transaction_operation(p_user uuid, p_operation uuid) OWNER TO postgres;

--
-- Name: get_category_spending(date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.get_category_spending(p_month date) RETURNS TABLE(category_id uuid, amount numeric, category jsonb)
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  select c.id, sum(t.amount), jsonb_build_object('id',c.id,'name',c.name,'icon_name',c.icon_name,'color',c.color)
  from public.transactions t
  join public.accounts a on a.id=t.account_id and a.user_id=t.user_id
  left join public.categories c on c.id=t.category_id and c.user_id=t.user_id
  where t.user_id=auth.uid() and t.type='expense'
    and (t.operation_role is null or t.operation_role='fee')
    and t.occurred_at >= date_trunc('month',p_month)
    and t.occurred_at < date_trunc('month',p_month)+interval '1 month'
  group by c.id,c.name,c.icon_name,c.color;
$$;


ALTER FUNCTION public.get_category_spending(p_month date) OWNER TO postgres;

--
-- Name: get_income_expense_trend(date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.get_income_expense_trend(p_start date) RETURNS TABLE(period date, currency_code text, type public.transaction_type, amount numeric)
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  select date_trunc('month',t.occurred_at)::date, a.currency_code, t.type, sum(t.amount)
  from public.transactions t join public.accounts a on a.id=t.account_id and a.user_id=t.user_id
  where t.user_id=auth.uid() and t.type in ('income','expense')
    and (t.operation_role is null or t.operation_role='fee')
    and t.occurred_at >= date_trunc('month',p_start)
    and t.occurred_at < date_trunc('month',current_date)+interval '1 month'
  group by 1,2,3;
$$;


ALTER FUNCTION public.get_income_expense_trend(p_start date) OWNER TO postgres;

--
-- Name: get_month_comparison(date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.get_month_comparison(p_month date) RETURNS TABLE(period date, currency_code text, type public.transaction_type, category_id uuid, category_name text, amount numeric)
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  select date_trunc('month', t.occurred_at)::date, a.currency_code, t.type,
         t.category_id, c.name, sum(t.amount)
  from public.transactions t
  join public.accounts a on a.id = t.account_id and a.user_id = t.user_id
  left join public.categories c on c.id = t.category_id and c.user_id = t.user_id
  where t.user_id = auth.uid()
    and t.occurred_at >= date_trunc('month', p_month) - interval '1 month'
    and t.occurred_at < date_trunc('month', p_month) + interval '1 month'
    and t.type in ('income', 'expense')
    and (t.operation_role is null or t.operation_role = 'fee')
  group by 1, 2, 3, 4, 5;
$$;


ALTER FUNCTION public.get_month_comparison(p_month date) OWNER TO postgres;

--
-- Name: get_month_totals(date); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.get_month_totals(p_month date) RETURNS TABLE(currency_code text, income numeric, expense numeric, posting_count bigint)
    LANGUAGE sql STABLE
    SET search_path TO 'public'
    AS $$
  select a.currency_code,
         coalesce(sum(t.amount) filter (where t.type = 'income' and (t.operation_role is null or t.operation_role='fee')), 0),
         coalesce(sum(t.amount) filter (where t.type = 'expense' and (t.operation_role is null or t.operation_role='fee')), 0),
         count(distinct (t.operation_id is null, coalesce(t.operation_id,t.id)))
  from public.transactions t join public.accounts a on a.id=t.account_id and a.user_id=t.user_id
  where t.user_id=auth.uid()
    and t.occurred_at >= date_trunc('month',p_month)
    and t.occurred_at < date_trunc('month',p_month)+interval '1 month'
  group by a.currency_code;
$$;


ALTER FUNCTION public.get_month_totals(p_month date) OWNER TO postgres;

--
-- Name: seed_default_categories_for(uuid); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.seed_default_categories_for(p_user_id uuid) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  defaults jsonb := '[
    {"name": "Ăn uống",            "type": "expense", "icon_name": "Utensils",          "color": "#f97316", "sort_order": 10, "withdrawal_fee": null},
    {"name": "Cà phê",             "type": "expense", "icon_name": "Coffee",            "color": "#92400e", "sort_order": 20, "withdrawal_fee": null},
    {"name": "Di chuyển",          "type": "expense", "icon_name": "Car",               "color": "#3b82f6", "sort_order": 30, "withdrawal_fee": null},
    {"name": "Xăng xe",            "type": "expense", "icon_name": "Fuel",              "color": "#ef4444", "sort_order": 40, "withdrawal_fee": null},
    {"name": "Mua sắm",            "type": "expense", "icon_name": "ShoppingBag",       "color": "#ec4899", "sort_order": 50, "withdrawal_fee": null},
    {"name": "Giải trí",           "type": "expense", "icon_name": "Gamepad2",          "color": "#a855f7", "sort_order": 60, "withdrawal_fee": null},
    {"name": "Hóa đơn & điện",     "type": "expense", "icon_name": "Receipt",           "color": "#f59e0b", "sort_order": 70, "withdrawal_fee": null},
    {"name": "Thuê nhà",           "type": "expense", "icon_name": "Home",              "color": "#0ea5e9", "sort_order": 80, "withdrawal_fee": null},
    {"name": "Sức khỏe",           "type": "expense", "icon_name": "HeartPulse",        "color": "#10b981", "sort_order": 90, "withdrawal_fee": null},
    {"name": "Giáo dục",           "type": "expense", "icon_name": "GraduationCap",     "color": "#6366f1", "sort_order": 100, "withdrawal_fee": null},
    {"name": "Quà tặng & từ thiện","type": "expense", "icon_name": "Gift",              "color": "#f43f5e", "sort_order": 110, "withdrawal_fee": null},
    {"name": "Chi phí khác",       "type": "expense", "icon_name": "MoreHorizontal",    "color": "#64748b", "sort_order": 200, "withdrawal_fee": null},

    {"name": "Lương",              "type": "income",  "icon_name": "Wallet",            "color": "#16a34a", "sort_order": 10, "withdrawal_fee": null},
    {"name": "Thưởng",             "type": "income",  "icon_name": "Trophy",            "color": "#eab308", "sort_order": 20, "withdrawal_fee": null},
    {"name": "Thu nhập phụ",       "type": "income",  "icon_name": "TrendingUp",        "color": "#22c55e", "sort_order": 30, "withdrawal_fee": null},
    {"name": "Thu nhập khác",      "type": "income",  "icon_name": "PlusCircle",        "color": "#64748b", "sort_order": 90, "withdrawal_fee": null}
  ]'::jsonb;
  row jsonb;
begin
  -- Idempotent: chỉ seed nếu user chưa có category nào
  if exists (select 1 from public.categories where user_id = p_user_id) then
    return;
  end if;

  for row in select * from jsonb_array_elements(defaults)
  loop
    insert into public.categories (user_id, name, type, icon_name, color, is_default, sort_order, withdrawal_fee)
    values (
      p_user_id,
      row->>'name',
      (row->>'type')::public.category_type,
      row->>'icon_name',
      row->>'color',
      true,
      (row->>'sort_order')::int,
      (row->>'withdrawal_fee')::numeric
    )
    on conflict (user_id, name, type) do nothing;
  end loop;
end;
$$;


ALTER FUNCTION public.seed_default_categories_for(p_user_id uuid) OWNER TO postgres;

--
-- Name: touch_updated_at(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.touch_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at := now();
  return new;
end;
$$;


ALTER FUNCTION public.touch_updated_at() OWNER TO postgres;

--
-- Name: validate_transaction_operation(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.validate_transaction_operation() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
begin
  if tg_op <> 'INSERT' and old.operation_id is not null then
    perform public.assert_transaction_operation(old.user_id, old.operation_id);
  end if;
  if tg_op <> 'DELETE' and new.operation_id is not null then
    perform public.assert_transaction_operation(new.user_id, new.operation_id);
  end if;
  return null;
end;
$$;


ALTER FUNCTION public.validate_transaction_operation() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    type public.account_type DEFAULT 'cash'::public.account_type NOT NULL,
    currency_code text DEFAULT 'VND'::text NOT NULL,
    initial_balance numeric(18,2) DEFAULT 0 NOT NULL,
    current_balance numeric(18,2) DEFAULT 0 NOT NULL,
    icon_name text,
    color text,
    is_archived boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.accounts OWNER TO postgres;

--
-- Name: budgets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.budgets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    amount numeric(18,2) NOT NULL,
    period_month date NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT budgets_amount_check CHECK ((amount > (0)::numeric))
);


ALTER TABLE public.budgets OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    type public.category_type NOT NULL,
    icon_name text NOT NULL,
    color text NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    withdrawal_fee numeric(18,2)
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    username text NOT NULL,
    full_name text,
    avatar_url text,
    currency_code text DEFAULT 'VND'::text NOT NULL,
    locale text DEFAULT 'vi-VN'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone,
    scheduled_purge_at timestamp with time zone,
    CONSTRAINT profiles_username_format CHECK ((username ~ '^[a-z0-9_.]{3,32}$'::text))
);
ALTER TABLE ONLY public.profiles ALTER COLUMN deleted_at SET (pg_attver=30249320912);
ALTER TABLE ONLY public.profiles ALTER COLUMN scheduled_purge_at SET (pg_attver=30249324368);


ALTER TABLE public.profiles OWNER TO postgres;

--
-- Name: recurring_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.recurring_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    account_id uuid NOT NULL,
    category_id uuid,
    type public.transaction_type NOT NULL,
    amount numeric(18,2) NOT NULL,
    frequency public.recurring_frequency NOT NULL,
    start_date date NOT NULL,
    end_date date,
    next_run_at date NOT NULL,
    note text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    interval_days integer,
    CONSTRAINT recurring_no_transfer CHECK ((type <> 'transfer'::public.transaction_type)),
    CONSTRAINT recurring_transactions_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT recurring_transactions_interval_days_check CHECK (((interval_days IS NULL) OR ((interval_days >= 1) AND (interval_days <= 365))))
);


ALTER TABLE public.recurring_transactions OWNER TO postgres;

--
-- Name: transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    account_id uuid NOT NULL,
    category_id uuid,
    type public.transaction_type NOT NULL,
    amount numeric(18,2) NOT NULL,
    occurred_at date DEFAULT CURRENT_DATE NOT NULL,
    note text,
    receipt_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    operation_id uuid,
    operation_kind text,
    operation_role text,
    CONSTRAINT transactions_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT transactions_operation_metadata CHECK ((((operation_id IS NULL) AND (operation_kind IS NULL) AND (operation_role IS NULL)) OR ((operation_id IS NOT NULL) AND (operation_kind IS NOT NULL) AND (operation_role IS NOT NULL) AND (operation_kind = ANY (ARRAY['transfer'::text, 'withdrawal'::text])) AND (operation_role = ANY (ARRAY['movement'::text, 'fee'::text])) AND (type = ANY (ARRAY['income'::public.transaction_type, 'expense'::public.transaction_type])) AND ((operation_role <> 'fee'::text) OR (type = 'expense'::public.transaction_type)))))
);


ALTER TABLE public.transactions OWNER TO postgres;

--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: accounts accounts_user_id_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_user_id_name_key UNIQUE (user_id, name);


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (id);


--
-- Name: budgets budgets_user_id_category_id_period_month_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_user_id_category_id_period_month_key UNIQUE (user_id, category_id, period_month);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: categories categories_user_id_name_type_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_user_id_name_type_key UNIQUE (user_id, name, type);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_username_key UNIQUE (username);


--
-- Name: recurring_transactions recurring_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_pkey PRIMARY KEY (id);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: accounts_user_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX accounts_user_idx ON public.accounts USING btree (user_id) WHERE (is_archived = false);


--
-- Name: budgets_user_period_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX budgets_user_period_idx ON public.budgets USING btree (user_id, period_month);


--
-- Name: categories_user_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_user_idx ON public.categories USING btree (user_id, type);


--
-- Name: categories_withdrawal_fee_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_withdrawal_fee_idx ON public.categories USING btree (user_id, type) WHERE (withdrawal_fee IS NOT NULL);


--
-- Name: profiles_deleted_at_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX profiles_deleted_at_idx ON public.profiles USING btree (deleted_at, scheduled_purge_at) WHERE (deleted_at IS NOT NULL);


--
-- Name: profiles_username_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX profiles_username_idx ON public.profiles USING btree (username);


--
-- Name: recurring_user_active_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX recurring_user_active_idx ON public.recurring_transactions USING btree (user_id, is_active, next_run_at);


--
-- Name: transactions_user_account_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX transactions_user_account_idx ON public.transactions USING btree (user_id, account_id, occurred_at DESC);


--
-- Name: transactions_user_category_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX transactions_user_category_idx ON public.transactions USING btree (user_id, category_id, occurred_at DESC);


--
-- Name: transactions_user_occurred_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX transactions_user_occurred_idx ON public.transactions USING btree (user_id, occurred_at DESC);


--
-- Name: transactions_user_operation_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX transactions_user_operation_idx ON public.transactions USING btree (user_id, operation_id) WHERE (operation_id IS NOT NULL);


--
-- Name: accounts trg_accounts_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_accounts_updated_at BEFORE UPDATE ON public.accounts FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();


--
-- Name: profiles trg_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();


--
-- Name: transactions trg_transactions_balance; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_transactions_balance AFTER INSERT OR DELETE OR UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.apply_transaction_to_balance();


--
-- Name: transactions trg_transactions_operation; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE CONSTRAINT TRIGGER trg_transactions_operation AFTER INSERT OR DELETE OR UPDATE ON public.transactions DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.validate_transaction_operation();


--
-- Name: transactions trg_transactions_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();


--
-- Name: accounts accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: budgets budgets_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: budgets budgets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: categories categories_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: recurring_transactions recurring_transactions_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE RESTRICT;


--
-- Name: recurring_transactions recurring_transactions_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: recurring_transactions recurring_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: transactions transactions_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE RESTRICT;


--
-- Name: transactions transactions_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: transactions transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: accounts; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts accounts_delete_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY accounts_delete_own ON public.accounts FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: accounts accounts_insert_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY accounts_insert_own ON public.accounts FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: accounts accounts_select_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY accounts_select_own ON public.accounts FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: accounts accounts_update_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY accounts_update_own ON public.accounts FOR UPDATE USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: budgets; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;

--
-- Name: budgets budgets_delete_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY budgets_delete_own ON public.budgets FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: budgets budgets_insert_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY budgets_insert_own ON public.budgets FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: budgets budgets_select_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY budgets_select_own ON public.budgets FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: budgets budgets_update_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY budgets_update_own ON public.budgets FOR UPDATE USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: categories; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

--
-- Name: categories categories_delete_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY categories_delete_own ON public.categories FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: categories categories_insert_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY categories_insert_own ON public.categories FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: categories categories_select_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY categories_select_own ON public.categories FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: categories categories_update_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY categories_update_own ON public.categories FOR UPDATE USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles profiles_delete_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY profiles_delete_own ON public.profiles FOR DELETE USING ((auth.uid() = id));


--
-- Name: profiles profiles_insert_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = id));


--
-- Name: profiles profiles_select_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY profiles_select_own ON public.profiles FOR SELECT USING ((auth.uid() = id));


--
-- Name: profiles profiles_update_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));


--
-- Name: recurring_transactions recurring_delete_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY recurring_delete_own ON public.recurring_transactions FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: recurring_transactions recurring_insert_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY recurring_insert_own ON public.recurring_transactions FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: recurring_transactions recurring_select_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY recurring_select_own ON public.recurring_transactions FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: recurring_transactions; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: recurring_transactions recurring_update_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY recurring_update_own ON public.recurring_transactions FOR UPDATE USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: transactions; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: transactions transactions_delete_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY transactions_delete_own ON public.transactions FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: transactions transactions_insert_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY transactions_insert_own ON public.transactions FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: transactions transactions_select_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY transactions_select_own ON public.transactions FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: transactions transactions_update_own; Type: POLICY; Schema: public; Owner: postgres
--

CREATE POLICY transactions_update_own ON public.transactions FOR UPDATE USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: FUNCTION apply_transaction_to_balance(); Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON FUNCTION public.apply_transaction_to_balance() TO anon;
GRANT ALL ON FUNCTION public.apply_transaction_to_balance() TO authenticated;
GRANT ALL ON FUNCTION public.apply_transaction_to_balance() TO service_role;


--
-- Name: FUNCTION assert_transaction_operation(p_user uuid, p_operation uuid); Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON FUNCTION public.assert_transaction_operation(p_user uuid, p_operation uuid) TO anon;
GRANT ALL ON FUNCTION public.assert_transaction_operation(p_user uuid, p_operation uuid) TO authenticated;
GRANT ALL ON FUNCTION public.assert_transaction_operation(p_user uuid, p_operation uuid) TO service_role;


--
-- Name: FUNCTION get_category_spending(p_month date); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.get_category_spending(p_month date) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_category_spending(p_month date) TO anon;
GRANT ALL ON FUNCTION public.get_category_spending(p_month date) TO authenticated;
GRANT ALL ON FUNCTION public.get_category_spending(p_month date) TO service_role;


--
-- Name: FUNCTION get_income_expense_trend(p_start date); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.get_income_expense_trend(p_start date) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_income_expense_trend(p_start date) TO anon;
GRANT ALL ON FUNCTION public.get_income_expense_trend(p_start date) TO authenticated;
GRANT ALL ON FUNCTION public.get_income_expense_trend(p_start date) TO service_role;


--
-- Name: FUNCTION get_month_comparison(p_month date); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.get_month_comparison(p_month date) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_month_comparison(p_month date) TO anon;
GRANT ALL ON FUNCTION public.get_month_comparison(p_month date) TO authenticated;
GRANT ALL ON FUNCTION public.get_month_comparison(p_month date) TO service_role;


--
-- Name: FUNCTION get_month_totals(p_month date); Type: ACL; Schema: public; Owner: postgres
--

REVOKE ALL ON FUNCTION public.get_month_totals(p_month date) FROM PUBLIC;
GRANT ALL ON FUNCTION public.get_month_totals(p_month date) TO anon;
GRANT ALL ON FUNCTION public.get_month_totals(p_month date) TO authenticated;
GRANT ALL ON FUNCTION public.get_month_totals(p_month date) TO service_role;


--
-- Name: FUNCTION seed_default_categories_for(p_user_id uuid); Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON FUNCTION public.seed_default_categories_for(p_user_id uuid) TO anon;
GRANT ALL ON FUNCTION public.seed_default_categories_for(p_user_id uuid) TO authenticated;
GRANT ALL ON FUNCTION public.seed_default_categories_for(p_user_id uuid) TO service_role;


--
-- Name: FUNCTION touch_updated_at(); Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON FUNCTION public.touch_updated_at() TO anon;
GRANT ALL ON FUNCTION public.touch_updated_at() TO authenticated;
GRANT ALL ON FUNCTION public.touch_updated_at() TO service_role;


--
-- Name: FUNCTION validate_transaction_operation(); Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON FUNCTION public.validate_transaction_operation() TO anon;
GRANT ALL ON FUNCTION public.validate_transaction_operation() TO authenticated;
GRANT ALL ON FUNCTION public.validate_transaction_operation() TO service_role;


--
-- Name: TABLE accounts; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.accounts TO anon;
GRANT ALL ON TABLE public.accounts TO authenticated;
GRANT ALL ON TABLE public.accounts TO service_role;


--
-- Name: TABLE budgets; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.budgets TO anon;
GRANT ALL ON TABLE public.budgets TO authenticated;
GRANT ALL ON TABLE public.budgets TO service_role;


--
-- Name: TABLE categories; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.categories TO anon;
GRANT ALL ON TABLE public.categories TO authenticated;
GRANT ALL ON TABLE public.categories TO service_role;


--
-- Name: TABLE profiles; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.profiles TO anon;
GRANT ALL ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;


--
-- Name: TABLE recurring_transactions; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.recurring_transactions TO anon;
GRANT ALL ON TABLE public.recurring_transactions TO authenticated;
GRANT ALL ON TABLE public.recurring_transactions TO service_role;


--
-- Name: TABLE transactions; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.transactions TO anon;
GRANT ALL ON TABLE public.transactions TO authenticated;
GRANT ALL ON TABLE public.transactions TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--
