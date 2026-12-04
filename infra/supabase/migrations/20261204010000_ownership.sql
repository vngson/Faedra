-- Applied only by the guarded local fixture runner, never by app startup.
create schema core authorization postgres;
create schema lexora authorization postgres;
revoke all on schema core,lexora from public,anon,authenticated;
grant usage on schema core,lexora to authenticated;
set role postgres;
alter default privileges in schema core revoke execute on functions from public;
alter default privileges in schema lexora revoke execute on functions from public;

create table core.users (
 id uuid primary key references auth.users(id) on delete restrict,
 status text not null default 'active' check(status in ('active','suspended','pending_deletion')),
 delete_after timestamptz,
 check ((status='pending_deletion')=(delete_after is not null))
);
create table core.user_app_access (
 user_id uuid not null references core.users(id), app text not null check(app in ('home','perlora','lexora')),
 status text not null default 'active' check(status in ('active','deletion_requested','purging','deleted')),
 delete_after timestamptz, primary key(user_id,app)
);
create table core.families (id uuid primary key default gen_random_uuid(),name text not null check(length(name) between 1 and 80));
create table core.memberships (
 family_id uuid not null references core.families(id),user_id uuid not null references core.users(id),
 role text not null check(role in ('owner','admin','member')),status text not null default 'active' check(status in ('active','revoked')),
 primary key(family_id,user_id)
);
create unique index one_family_owner on core.memberships(family_id) where role='owner' and status='active';
create table core.workspaces (
 id uuid primary key default gen_random_uuid(),owner_user_id uuid unique references core.users(id),family_id uuid unique references core.families(id),
 status text not null default 'active' check(status in ('active','deleted')),
 check(num_nonnulls(owner_user_id,family_id)=1)
);
create table lexora.learners (
 id uuid primary key default gen_random_uuid(),owner_user_id uuid not null references core.users(id),name text not null check(length(name) between 1 and 80),
 status text not null default 'active' check(status in ('active','deleted'))
);
create table lexora.learner_access (
 learner_id uuid not null references lexora.learners(id),user_id uuid not null references core.users(id),
 role text not null check(role in ('guardian','viewer')),status text not null default 'active' check(status in ('active','revoked')),
 primary key(learner_id,user_id)
);
create table core.invites (
 id uuid primary key default gen_random_uuid(),family_id uuid not null references core.families(id),
 email text not null,role text not null check(role in ('admin','member')),token_hash text not null unique,
 expires_at timestamptz not null,used_at timestamptz,created_by uuid not null references core.users(id)
);
create table core.source_instances (
 id uuid primary key,app text not null check(app in ('home','perlora','lexora')),installation_key text not null,
 snapshot_sha256 text not null check(snapshot_sha256~'^[a-f0-9]{64}$'),unique(app,installation_key)
);
create table core.entity_links (
 source_id uuid not null references core.source_instances(id),entity_kind text not null check(entity_kind in ('dataset','account','profile','auth_user')),
 legacy_id text not null check(length(legacy_id) between 1 and 120),user_id uuid not null references core.users(id),
 workspace_id uuid references core.workspaces(id),learner_id uuid references lexora.learners(id),
 proof_kind text not null check(proof_kind in ('explicit_fixture','operator_snapshot','legacy_password')),
 snapshot_sha256 text not null check(snapshot_sha256~'^[a-f0-9]{64}$'),linked_at timestamptz not null default now(),
 primary key(source_id,entity_kind,legacy_id),check(num_nonnulls(workspace_id,learner_id)<=1)
);
create table core.claim_tickets (
 id uuid primary key default gen_random_uuid(),source_id uuid not null references core.source_instances(id),entity_kind text not null,
 legacy_id text not null,user_id uuid not null references core.users(id),workspace_id uuid references core.workspaces(id),learner_id uuid references lexora.learners(id),
 token_hash text not null unique,proof_kind text not null check(proof_kind in ('operator_snapshot','legacy_password')),
 snapshot_sha256 text not null,approved_at timestamptz not null default now(),expires_at timestamptz not null,consumed_at timestamptz
);
create table core.deletion_jobs (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references core.users(id),
 app text check(app in ('home','perlora','lexora')),kind text not null check(kind in ('app','account')),
 state text not null default 'pending' check(state in ('pending','running','completed','cancelled')),
 not_before timestamptz not null,created_at timestamptz not null default now(),
 check ((kind='app')=(app is not null))
);
create unique index one_open_app_delete on core.deletion_jobs(user_id,app) where state in ('pending','running') and kind='app';
create unique index one_open_account_delete on core.deletion_jobs(user_id) where state in ('pending','running') and kind='account';
create table core.lifecycle_events (
 id uuid primary key default gen_random_uuid(),user_id uuid not null references core.users(id),app text,
 action text not null,created_at timestamptz not null default now()
);
create table core.schema_migrations(version text primary key,sha256 text not null);

create function core.is_active() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from core.users where id=auth.uid() and status='active')
$$;
create function core.has_app_access(p_app text) returns boolean language sql stable security definer set search_path='' as $$
 select core.is_active() and exists(select from core.user_app_access where user_id=auth.uid() and app=p_app and status='active')
$$;
create function core.is_member(p_family uuid) returns boolean language sql stable security definer set search_path='' as $$
 select core.is_active() and exists(select from core.memberships where family_id=p_family and user_id=auth.uid() and status='active')
$$;
create function core.can_workspace(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select core.has_app_access('home') and exists(select from core.workspaces w where w.id=p_id and w.status='active' and (w.owner_user_id=auth.uid() or core.is_member(w.family_id)))
$$;
create function core.can_learner(p_id uuid,p_write boolean default false) returns boolean language sql stable security definer set search_path='' as $$
 select core.has_app_access('lexora') and exists(select from lexora.learners l where l.id=p_id and l.status='active' and
  (l.owner_user_id=auth.uid() or exists(select from lexora.learner_access a where a.learner_id=l.id and a.user_id=auth.uid() and a.status='active' and (not p_write or a.role='guardian'))))
$$;
create function core.require_recent_password() returns void language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) a
  where a->>'method'='password' and (a->>'timestamp')::numeric between extract(epoch from now())-300 and extract(epoch from now())+30)
 then raise exception 'Recent password authentication required' using errcode='42501'; end if;
end $$;

do $$declare t record;begin
 for t in select schemaname,tablename from pg_tables where schemaname in ('core','lexora') loop
  execute format('alter table %I.%I enable row level security',t.schemaname,t.tablename);
  execute format('revoke all on %I.%I from public,anon,authenticated,service_role',t.schemaname,t.tablename);
 end loop;
end $$;
grant select on core.users,core.user_app_access,core.families,core.memberships,core.workspaces,core.entity_links,core.deletion_jobs,core.lifecycle_events,lexora.learners,lexora.learner_access to authenticated;
create policy own_identity on core.users for select to authenticated using(id=auth.uid());
create policy own_app_access on core.user_app_access for select to authenticated using(user_id=auth.uid());
create policy family_read on core.families for select to authenticated using(core.is_member(id));
create policy membership_read on core.memberships for select to authenticated using(core.is_member(family_id));
create policy workspace_read on core.workspaces for select to authenticated using(core.can_workspace(id));
create policy own_links on core.entity_links for select to authenticated using(user_id=auth.uid() and core.is_active());
create policy own_jobs on core.deletion_jobs for select to authenticated using(user_id=auth.uid());
create policy own_events on core.lifecycle_events for select to authenticated using(user_id=auth.uid());
create policy learner_read on lexora.learners for select to authenticated using(core.can_learner(id));
create policy learner_grants_read on lexora.learner_access for select to authenticated using(core.can_learner(learner_id) and (user_id=auth.uid() or exists(select from lexora.learners l where l.id=learner_id and l.owner_user_id=auth.uid())));

create function core.create_family(p_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare f uuid;begin
 if not core.has_app_access('home') then raise insufficient_privilege;end if;
 insert into core.families(name) values(trim(p_name)) returning id into f;
 insert into core.memberships values(f,auth.uid(),'owner','active');
 insert into core.workspaces(family_id) values(f);return f;
end $$;
create function core.invite_member(p_family uuid,p_email text,p_role text default 'member') returns text language plpgsql security definer set search_path='' as $$
declare mine text;token text;begin
 if not core.has_app_access('home') then raise insufficient_privilege;end if;
 select role into mine from core.memberships where family_id=p_family and user_id=auth.uid() and status='active';
 if mine is null or mine not in ('owner','admin') or p_role not in ('member','admin') or p_role='admin' and mine<>'owner' or p_email!~'^[^[:space:]@]+@[^[:space:]@]+$' then raise insufficient_privilege;end if;
 token:=encode(extensions.gen_random_bytes(32),'hex');
 insert into core.invites(family_id,email,role,token_hash,expires_at,created_by) values(p_family,lower(trim(p_email)),p_role,encode(extensions.digest(token,'sha256'),'hex'),now()+interval '2 days',auth.uid());return token;
end $$;
create function core.accept_invite(p_token text) returns uuid language plpgsql security definer set search_path='' as $$
declare invitation core.invites;mail text;begin
 if not core.has_app_access('home') or length(p_token)<>64 then raise insufficient_privilege;end if;
 select email into mail from auth.users where id=auth.uid() and email_confirmed_at is not null;
 select * into invitation from core.invites where token_hash=encode(extensions.digest(p_token,'sha256'),'hex') for update;
 if invitation.id is null or invitation.used_at is not null or invitation.expires_at<=now() or invitation.email<>lower(mail) or mail is null then raise insufficient_privilege;end if;
 if exists(select from core.memberships where family_id=invitation.family_id and user_id=auth.uid() and role='owner') then raise insufficient_privilege;end if;
 insert into core.memberships values(invitation.family_id,auth.uid(),invitation.role,'active') on conflict(family_id,user_id) do update set role=excluded.role,status='active';
 update core.invites set used_at=now() where id=invitation.id;return invitation.family_id;
end $$;
create function core.revoke_member(p_family uuid,p_user uuid) returns void language plpgsql security definer set search_path='' as $$
declare mine text;other text;begin
 if not core.has_app_access('home') then raise insufficient_privilege;end if;
 select role into mine from core.memberships where family_id=p_family and user_id=auth.uid() and status='active';
 select role into other from core.memberships where family_id=p_family and user_id=p_user and status='active';
 if mine is null or other is null or mine not in ('owner','admin') or other='owner' or mine='admin' and other='admin' then raise insufficient_privilege;end if;
 update core.memberships set status='revoked' where family_id=p_family and user_id=p_user;
end $$;
create function core.set_learner_access(p_learner uuid,p_user uuid,p_role text,p_active boolean default true) returns void language plpgsql security definer set search_path='' as $$
begin
 if not core.has_app_access('lexora') or not exists(select from lexora.learners where id=p_learner and owner_user_id=auth.uid() and status='active') or p_user=auth.uid() or p_role not in ('guardian','viewer') then raise insufficient_privilege;end if;
 insert into lexora.learner_access values(p_learner,p_user,p_role,case when p_active then 'active' else 'revoked' end)
 on conflict(learner_id,user_id) do update set role=excluded.role,status=excluded.status;
end $$;
create function core.claim_legacy(p_token text) returns jsonb language plpgsql security definer set search_path='' as $$
declare ticket core.claim_tickets;source core.source_instances;existing core.entity_links;begin
 if not core.is_active() or length(p_token)<>64 then raise insufficient_privilege;end if;
 select * into ticket from core.claim_tickets where token_hash=encode(extensions.digest(p_token,'sha256'),'hex') for update;
 if ticket.id is null or ticket.user_id<>auth.uid() or ticket.consumed_at is not null or ticket.expires_at<=now() then raise insufficient_privilege;end if;
 select * into source from core.source_instances where id=ticket.source_id for share;
 if source.snapshot_sha256<>ticket.snapshot_sha256 then raise exception 'Source snapshot changed';end if;
 if source.app='perlora' and (ticket.entity_kind<>'auth_user' or ticket.legacy_id<>auth.uid()::text) then raise insufficient_privilege;end if;
 if source.app='home' and not exists(select from core.workspaces where id=ticket.workspace_id and owner_user_id=auth.uid() and status='active') then raise insufficient_privilege;end if;
 if source.app='lexora' and (ticket.proof_kind<>'legacy_password' or not exists(select from lexora.learners where id=ticket.learner_id and owner_user_id=auth.uid() and status='active')) then raise insufficient_privilege;end if;
 insert into core.entity_links(source_id,entity_kind,legacy_id,user_id,workspace_id,learner_id,proof_kind,snapshot_sha256)
 values(ticket.source_id,ticket.entity_kind,ticket.legacy_id,auth.uid(),ticket.workspace_id,ticket.learner_id,ticket.proof_kind,ticket.snapshot_sha256)
 on conflict do nothing;
 select * into existing from core.entity_links where source_id=ticket.source_id and entity_kind=ticket.entity_kind and legacy_id=ticket.legacy_id;
 if existing.user_id<>auth.uid() or existing.workspace_id is distinct from ticket.workspace_id or existing.learner_id is distinct from ticket.learner_id or existing.snapshot_sha256<>ticket.snapshot_sha256 then raise exception 'Conflicting legacy mapping';end if;
 update core.claim_tickets set consumed_at=now() where id=ticket.id;
 return jsonb_build_object('source_id',source.id,'legacy_id',ticket.legacy_id,'user_id',auth.uid(),'workspace_id',ticket.workspace_id,'learner_id',ticket.learner_id);
end $$;

create function core.request_app_deletion(p_app text,p_confirmation text) returns uuid language plpgsql security definer set search_path='' as $$
declare job uuid;begin
 perform core.require_recent_password();
 if not core.is_active() or p_confirmation<>'DELETE '||upper(p_app) or p_app not in ('home','perlora','lexora') then raise insufficient_privilege;end if;
 perform 1 from core.user_app_access where user_id=auth.uid() and app=p_app and status='active' for update;
 if not found then raise exception 'App is not active';end if;
 update core.user_app_access set status='deletion_requested',delete_after=now()+interval '30 days' where user_id=auth.uid() and app=p_app;
 insert into core.deletion_jobs(user_id,app,kind,not_before) values(auth.uid(),p_app,'app',now()+interval '30 days') returning id into job;
 if p_app='perlora' then update public.profiles set deleted_at=now(),scheduled_purge_at=now()+interval '30 days' where id=auth.uid();end if;
 insert into core.lifecycle_events(user_id,app,action) values(auth.uid(),p_app,'app_deletion_requested');return job;
end $$;
create function core.restore_app(p_app text) returns void language plpgsql security definer set search_path='' as $$
begin
 perform core.require_recent_password();if not core.is_active() then raise insufficient_privilege;end if;
 perform 1 from core.user_app_access where user_id=auth.uid() and app=p_app and status='deletion_requested' and delete_after>now() for update;
 if not found then raise exception 'App cannot be restored';end if;
 update core.user_app_access set status='active',delete_after=null where user_id=auth.uid() and app=p_app;
 update core.deletion_jobs set state='cancelled' where user_id=auth.uid() and app=p_app and kind='app' and state='pending';
 if p_app='perlora' then update public.profiles set deleted_at=null,scheduled_purge_at=null where id=auth.uid();end if;
 insert into core.lifecycle_events(user_id,app,action) values(auth.uid(),p_app,'app_restored');
end $$;
create function core.request_account_deletion(p_confirmation text) returns uuid language plpgsql security definer set search_path='' as $$
declare job uuid;begin
 perform core.require_recent_password();if not core.is_active() or p_confirmation<>'DELETE FAEDRA' then raise insufficient_privilege;end if;
 update core.users set status='pending_deletion',delete_after=now()+interval '30 days' where id=auth.uid();
 insert into core.deletion_jobs(user_id,kind,not_before) values(auth.uid(),'account',now()+interval '30 days') returning id into job;
 insert into core.lifecycle_events(user_id,action) values(auth.uid(),'account_deletion_requested');return job;
end $$;
create function core.restore_account() returns void language plpgsql security definer set search_path='' as $$
begin
 perform core.require_recent_password();
 update core.users set status='active',delete_after=null where id=auth.uid() and status='pending_deletion' and delete_after>now();
 if not found then raise insufficient_privilege;end if;
 update core.deletion_jobs set state='cancelled' where user_id=auth.uid() and kind='account' and state='pending';
 insert into core.lifecycle_events(user_id,action) values(auth.uid(),'account_restored');
end $$;

-- Operator-only worker entrypoints. Never grant these to API roles.
create function core.start_app_purge(p_job uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare j core.deletion_jobs;begin
 select * into j from core.deletion_jobs where id=p_job and kind='app' and state in ('pending','running') and not_before<=now() for update;
 if j.id is null then raise exception 'No due app job';end if;
 perform 1 from core.user_app_access where user_id=j.user_id and app=j.app and status in ('deletion_requested','purging') for update;
 if not found then raise exception 'App state changed';end if;
 update core.user_app_access set status='purging' where user_id=j.user_id and app=j.app;
 update core.deletion_jobs set state='running' where id=j.id;
 return jsonb_build_object('job_id',j.id,'user_id',j.user_id,'app',j.app,
 'workspaces',(select coalesce(jsonb_agg(id),'[]') from core.workspaces where owner_user_id=j.user_id and status='active'),
 'learners',(select coalesce(jsonb_agg(id),'[]') from lexora.learners where owner_user_id=j.user_id and status='active'));
end $$;
create function core.finish_app_purge(p_job uuid) returns void language plpgsql security definer set search_path='' as $$
declare j core.deletion_jobs;begin
 select * into j from core.deletion_jobs where id=p_job and kind='app' and state='running' for update;
 if j.id is null then raise exception 'No running app job';end if;
 if j.app='perlora' then
  delete from public.transactions where user_id=j.user_id;delete from public.recurring_transactions where user_id=j.user_id;
  delete from public.budgets where user_id=j.user_id;delete from public.accounts where user_id=j.user_id;
  delete from public.categories where user_id=j.user_id;delete from public.profiles where id=j.user_id;
 elsif j.app='home' then update core.workspaces set status='deleted' where owner_user_id=j.user_id;
 elsif j.app='lexora' then
  update lexora.learners set status='deleted' where owner_user_id=j.user_id;
  update lexora.learner_access set status='revoked' where learner_id in(select id from lexora.learners where owner_user_id=j.user_id);
 end if;
 update core.user_app_access set status='deleted' where user_id=j.user_id and app=j.app;
 update core.deletion_jobs set state='completed' where id=j.id;
 insert into core.lifecycle_events(user_id,app,action) values(j.user_id,j.app,'app_purged');
end $$;

-- Restrictive gates supplement every existing financial owner policy.
do $$declare t text;begin
 foreach t in array array['profiles','accounts','transactions','categories','budgets','recurring_transactions'] loop
  execute format('create policy faedra_app_gate on public.%I as restrictive for all to authenticated using(core.has_app_access(''perlora'')) with check(core.has_app_access(''perlora''))',t);
 end loop;
end $$;
-- The one callable SECURITY DEFINER RPC must not bypass app lifecycle or ownership.
create function core.finance_seed_gate() returns void language plpgsql security definer set search_path='' as $$begin
 if not core.has_app_access('perlora') then raise insufficient_privilege;end if;
end $$;
do $$declare definition text;begin
 select pg_get_functiondef('public.seed_default_categories_for(uuid)'::regprocedure) into definition;
 definition:=regexp_replace(definition,E'begin[\r\n]+',E'begin\n  perform core.finance_seed_gate();\n  if p_user_id is distinct from auth.uid() then raise insufficient_privilege;end if;\n','i');
 execute definition;
end $$;
revoke all on all functions in schema core from public,anon,authenticated,service_role;
grant execute on function core.is_active(),core.has_app_access(text),core.is_member(uuid),core.can_workspace(uuid),core.can_learner(uuid,boolean),core.create_family(text),core.invite_member(uuid,text,text),core.accept_invite(text),core.revoke_member(uuid,uuid),core.set_learner_access(uuid,uuid,text,boolean),core.claim_legacy(text),core.request_app_deletion(text,text),core.restore_app(text),core.request_account_deletion(text),core.restore_account() to authenticated;
-- Invoker public functions still need this gate, which only checks auth.uid().
grant execute on function core.finance_seed_gate() to authenticated;
reset role;
