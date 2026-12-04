create schema faedra authorization postgres;
revoke all on schema faedra from public,anon,authenticated;
grant usage on schema faedra to authenticated;
set role postgres;
alter default privileges in schema faedra revoke execute on functions from public;
create table faedra.backend_state (
 id boolean primary key default true check(id),backend text not null check(backend in ('sqlite','postgres')),frozen boolean not null default false
);
insert into faedra.backend_state values(true,'sqlite',false);
create table faedra.stores (workspace_id uuid primary key references core.workspaces(id) on delete cascade);
create function faedra.valid_due(value text) returns boolean language sql immutable set search_path='' as $$
 select case when value='' then true when value~'^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
 substring(value,6,2)::integer between 1 and 12 and substring(value,9,2)::integer between 1 and
 case substring(value,6,2)::integer when 2 then case when substring(value,1,4)::integer%4=0 and (substring(value,1,4)::integer%100<>0 or substring(value,1,4)::integer%400=0) then 29 else 28 end when 4 then 30 when 6 then 30 when 9 then 30 when 11 then 30 else 31 end
 else false end
$$;
create table faedra.tasks (
 workspace_id uuid not null references faedra.stores(workspace_id) on delete cascade,
 id text collate "C" not null check(id~'^[a-zA-Z0-9-]{1,80}$'),title text not null check(length(trim(title)) between 1 and 160),
 note text not null check(length(note)<=2000),due text not null check(faedra.valid_due(due)),done boolean not null,
 "createdAt" text collate "C" not null check(length("createdAt") between 1 and 64),primary key(workspace_id,id)
);
create table faedra.app_links (
 workspace_id uuid not null references faedra.stores(workspace_id) on delete cascade,
 id text collate "C" not null check(id~'^[a-zA-Z0-9-]{1,80}$'),name text not null check(length(trim(name)) between 1 and 60),
 description text not null check(length(description)<=200),url text not null check(length(url)<=2048 and url~'^https?://[^/?#[:space:]@]+' and url!~'^https?://[^/?#]*@'),
 icon text not null check(icon in ('wallet','book','grid','heart','home')),"createdAt" text collate "C" not null check(length("createdAt") between 1 and 64),primary key(workspace_id,id)
);
do $$declare t text;begin foreach t in array array['backend_state','stores','tasks','app_links'] loop
 execute format('alter table faedra.%I enable row level security',t);
 execute format('revoke all on faedra.%I from public,anon,authenticated,service_role',t);
end loop;end $$;
grant select on faedra.stores,faedra.tasks,faedra.app_links to authenticated;
create policy workspace_read on faedra.stores for select to authenticated using(core.can_workspace(workspace_id));
create policy workspace_read on faedra.tasks for select to authenticated using(core.can_workspace(workspace_id));
create policy workspace_read on faedra.app_links for select to authenticated using(core.can_workspace(workspace_id));

create function faedra.assert_backend(p_backend text) returns void language plpgsql security definer set search_path='' as $$
declare state faedra.backend_state;begin
 if not core.has_app_access('home') then raise insufficient_privilege;end if;
 select * into state from faedra.backend_state where id=true for share;
 if state.backend is distinct from p_backend or state.frozen then raise exception 'Home backend is frozen or mismatched' using errcode='55000';end if;
end $$;
create function faedra.lock_workspace(p_workspace uuid) returns void language plpgsql security definer set search_path='' as $$begin
 perform faedra.assert_backend('postgres');
 perform 1 from core.workspaces where id=p_workspace for update;
 if not core.can_workspace(p_workspace) then raise insufficient_privilege;end if;
end $$;
create function faedra.snapshot(p_workspace uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$begin
 -- Read-only functions cannot acquire a row lock; the snapshot uses one MVCC view.
 if not core.can_workspace(p_workspace) then raise insufficient_privilege;end if;
 if not exists(select from faedra.backend_state where id=true and backend='postgres' and not frozen) then raise exception 'Home backend is frozen or mismatched' using errcode='55000';end if;
 return jsonb_build_object('version',1,
 'tasks',(select coalesce(jsonb_agg(to_jsonb(t)-'workspace_id' order by t."createdAt" desc,t.id),'[]') from faedra.tasks t where workspace_id=p_workspace),
 'apps',(select coalesce(jsonb_agg(to_jsonb(a)-'workspace_id' order by a."createdAt",a.id),'[]') from faedra.app_links a where workspace_id=p_workspace));
end $$;
create function faedra.restore_snapshot(p_workspace uuid,p_snapshot jsonb,p_initialize boolean default false) returns void language plpgsql security definer set search_path='' as $$
declare item jsonb;begin
 perform faedra.lock_workspace(p_workspace);
 if p_initialize and exists(select from faedra.stores where workspace_id=p_workspace) then return;end if;
 if p_snapshot->'version' is distinct from '1'::jsonb or jsonb_typeof(p_snapshot->'tasks') is distinct from 'array' or jsonb_typeof(p_snapshot->'apps') is distinct from 'array' then raise invalid_parameter_value;end if;
 if jsonb_array_length(p_snapshot->'tasks')>10000 or jsonb_array_length(p_snapshot->'apps')>500 then raise invalid_parameter_value;end if;
 insert into faedra.stores values(p_workspace) on conflict do nothing;
 delete from faedra.tasks where workspace_id=p_workspace;delete from faedra.app_links where workspace_id=p_workspace;
 for item in select value from jsonb_array_elements(p_snapshot->'tasks') loop
  if jsonb_typeof(item->'done') is distinct from 'boolean' or jsonb_typeof(item->'title') is distinct from 'string' or jsonb_typeof(item->'note') is distinct from 'string' or jsonb_typeof(item->'id') is distinct from 'string' or jsonb_typeof(item->'due') is distinct from 'string' or jsonb_typeof(item->'createdAt') is distinct from 'string' then raise invalid_parameter_value;end if;
  insert into faedra.tasks values(p_workspace,item->>'id',item->>'title',item->>'note',item->>'due',(item->>'done')::boolean,item->>'createdAt');
 end loop;
 for item in select value from jsonb_array_elements(p_snapshot->'apps') loop
  if jsonb_typeof(item->'name') is distinct from 'string' or jsonb_typeof(item->'description') is distinct from 'string' or jsonb_typeof(item->'id') is distinct from 'string' or jsonb_typeof(item->'url') is distinct from 'string' or jsonb_typeof(item->'icon') is distinct from 'string' or jsonb_typeof(item->'createdAt') is distinct from 'string' then raise invalid_parameter_value;end if;
  insert into faedra.app_links values(p_workspace,item->>'id',item->>'name',item->>'description',item->>'url',item->>'icon',item->>'createdAt');
 end loop;
end $$;
create function faedra.save_item(p_workspace uuid,p_kind text,p_value jsonb,p_id text,p_created_at text) returns text language plpgsql security definer set search_path='' as $$
declare key text:=coalesce(p_id,gen_random_uuid()::text);begin
 perform faedra.lock_workspace(p_workspace);
 if p_kind not in ('tasks','apps') or p_kind is null then raise invalid_parameter_value;end if;
 if p_kind='tasks' then
  if jsonb_typeof(p_value->'done') is distinct from 'boolean' or jsonb_typeof(p_value->'title') is distinct from 'string' or jsonb_typeof(p_value->'note') is distinct from 'string' or jsonb_typeof(p_value->'due') is distinct from 'string' then raise invalid_parameter_value;end if;
  if p_id is null then insert into faedra.tasks values(p_workspace,key,p_value->>'title',p_value->>'note',p_value->>'due',(p_value->>'done')::boolean,p_created_at);
  else update faedra.tasks set title=p_value->>'title',note=p_value->>'note',due=p_value->>'due',done=(p_value->>'done')::boolean where workspace_id=p_workspace and id=p_id;
   if not found then return null;end if;
  end if;
 else
  if jsonb_typeof(p_value->'name') is distinct from 'string' or jsonb_typeof(p_value->'description') is distinct from 'string' or jsonb_typeof(p_value->'url') is distinct from 'string' or jsonb_typeof(p_value->'icon') is distinct from 'string' then raise invalid_parameter_value;end if;
  if p_id is null then insert into faedra.app_links values(p_workspace,key,p_value->>'name',p_value->>'description',p_value->>'url',p_value->>'icon',p_created_at);
  else update faedra.app_links set name=p_value->>'name',description=p_value->>'description',url=p_value->>'url',icon=p_value->>'icon' where workspace_id=p_workspace and id=p_id;
   if not found then return null;end if;
  end if;
 end if;return key;
end $$;
create function faedra.remove_item(p_workspace uuid,p_kind text,p_id text) returns boolean language plpgsql security definer set search_path='' as $$begin
 perform faedra.lock_workspace(p_workspace);
 if p_kind='tasks' then delete from faedra.tasks where workspace_id=p_workspace and id=p_id;
 elsif p_kind='apps' then delete from faedra.app_links where workspace_id=p_workspace and id=p_id;
 else raise invalid_parameter_value;end if;return found;
end $$;

-- Existing lifecycle worker remains operator-only and now purges the active PG store too.
do $$declare definition text;begin
 select pg_get_functiondef('core.finish_app_purge(uuid)'::regprocedure) into definition;
 definition:=replace(definition,'elsif j.app=''home'' then update core.workspaces',
 'elsif j.app=''home'' then delete from faedra.stores where workspace_id in(select id from core.workspaces where owner_user_id=j.user_id); update core.workspaces');
 execute definition;
end $$;
revoke all on all functions in schema faedra from public,anon,authenticated,service_role;
grant execute on function faedra.assert_backend(text),faedra.snapshot(uuid),faedra.restore_snapshot(uuid,jsonb,boolean),faedra.save_item(uuid,text,jsonb,text,text),faedra.remove_item(uuid,text,text) to authenticated;
reset role;
