set role postgres;
grant select,insert on core.source_instances,core.entity_links to faedra_lexora_operator;
create policy local_import_operator on core.source_instances for all to faedra_lexora_operator using(true) with check(true);
create policy local_import_operator on core.entity_links for all to faedra_lexora_operator using(true) with check(true);
reset role;
