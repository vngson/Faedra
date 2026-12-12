set role postgres;
-- Shared access follows the data owner's lifecycle as well as the caller's grant.
create or replace function core.is_member(p_family uuid) returns boolean language sql stable security definer set search_path='' as $$
 select core.has_app_access('home') and exists(select from core.memberships where family_id=p_family and user_id=auth.uid() and status='active')
$$;
create or replace function core.can_learner(p_id uuid,p_write boolean default false) returns boolean language sql stable security definer set search_path='' as $$
 select core.has_app_access('aucora') and exists(select from aucora.learners l
 join core.users owner_identity on owner_identity.id=l.owner_user_id and owner_identity.status='active'
 join core.user_app_access owner_app on owner_app.user_id=l.owner_user_id and owner_app.app='aucora' and owner_app.status='active'
 where l.id=p_id and l.status='active' and
 (l.owner_user_id=auth.uid() or exists(select from aucora.learner_access a where a.learner_id=l.id and a.user_id=auth.uid() and a.status='active' and (not p_write or a.role='guardian'))))
$$;
-- SQL NULL must never bypass an explicit destructive confirmation.
do $$declare definition text;begin
 select pg_get_functiondef('core.request_app_deletion(text,text)'::regprocedure) into definition;
 definition:=replace(definition,'p_confirmation<>''DELETE ''||upper(p_app)','p_confirmation is distinct from ''DELETE ''||upper(p_app)');execute definition;
 select pg_get_functiondef('core.request_account_deletion(text)'::regprocedure) into definition;
 definition:=replace(definition,'p_confirmation<>''DELETE FAEDRA''','p_confirmation is distinct from ''DELETE FAEDRA''');execute definition;
end $$;
reset role;
