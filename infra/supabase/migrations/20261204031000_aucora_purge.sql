set role postgres;
do $$declare definition text;begin
 select pg_get_functiondef('core.finish_app_purge(uuid)'::regprocedure) into definition;
 definition:=replace(definition,'elsif j.app=''aucora'' then',
 'elsif j.app=''aucora'' then
 delete from aucora_data.account_sessions where username in(select username from aucora_data.accounts where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id));
 delete from aucora_data.accounts where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.attempts where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.bookmarks where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.lesson_completion where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.review_cards where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.diagnostics where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.legacy_imports where profile_id in(select id::text from aucora.learners where owner_user_id=j.user_id);
 delete from aucora_data.profiles where id in(select id::text from aucora.learners where owner_user_id=j.user_id);');
 execute definition;
end $$;
reset role;
set role postgres;
grant usage on schema aucora to faedra_aucora_operator;
grant select,insert on aucora.learners to faedra_aucora_operator;
create policy local_import_operator on aucora.learners for all to faedra_aucora_operator using(true) with check(true);
create or replace function aucora_data.fold_text(value text) returns text language sql immutable set search_path='' as $$ select replace(lower(regexp_replace(normalize(coalesce(value,''),NFD),U&'[\0300-\036f]','','g')),'đ','d') $$;
create index attempts_profile on aucora_data.attempts(profile_id,question_id);
create index lessons_scope on aucora_data.lessons(language,level);
create index exercises_scope on aucora_data.exercises(language,level);
create index reference_lookup on aucora_data.reference_entries(source,entry_key);
reset role;
