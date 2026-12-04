set role postgres;
do $$declare definition text;begin
 select pg_get_functiondef('core.finish_app_purge(uuid)'::regprocedure) into definition;
 definition:=replace(definition,'elsif j.app=''lexora'' then',
 'elsif j.app=''lexora'' then
 delete from lexora_data.account_sessions where username in(select username from lexora_data.accounts where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id));
 delete from lexora_data.accounts where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.attempts where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.bookmarks where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.lesson_completion where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.review_cards where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.diagnostics where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.legacy_imports where profile_id in(select id::text from lexora.learners where owner_user_id=j.user_id);
 delete from lexora_data.profiles where id in(select id::text from lexora.learners where owner_user_id=j.user_id);');
 execute definition;
end $$;
reset role;
set role postgres;
grant usage on schema lexora to faedra_lexora_operator;
grant select,insert on lexora.learners to faedra_lexora_operator;
create policy local_import_operator on lexora.learners for all to faedra_lexora_operator using(true) with check(true);
create or replace function lexora_data.fold_text(value text) returns text language sql immutable set search_path='' as $$ select replace(lower(regexp_replace(normalize(coalesce(value,''),NFD),U&'[\0300-\036f]','','g')),'đ','d') $$;
create index attempts_profile on lexora_data.attempts(profile_id,question_id);
create index lessons_scope on lexora_data.lessons(language,level);
create index exercises_scope on lexora_data.exercises(language,level);
create index reference_lookup on lexora_data.reference_entries(source,entry_key);
reset role;
