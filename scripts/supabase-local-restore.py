"""Restore only the synthetic local stack into a fresh network-none PostgreSQL."""
import datetime
import hashlib
import json
import os
import re
import argparse
from pathlib import Path
import subprocess
import time
import uuid

os.umask(0o077)
root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--archive-dir', type=Path, help='Verify an existing private local checkpoint instead of taking a new dump')
options = parser.parse_args()
archive_dir = options.archive_dir.resolve() if options.archive_dir else None
if archive_dir:
    assert archive_dir.is_relative_to(root / '.test-artifacts'), 'Only private local checkpoints are supported'
    assert archive_dir.is_dir(), 'Checkpoint directory does not exist'
out = root / '.test-artifacts/phase5a' / ('restore-' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ'))
out.mkdir(parents=True, mode=0o700)
env = {'PATH': os.environ['PATH'], 'HOME': os.environ['HOME'], 'DOCKER_HOST': 'unix:///var/run/docker.sock'}
source = 'faedra-local-5a-db-1'
target = 'faedra-5a-restore-' + uuid.uuid4().hex[:12]
snapshot_id = None
image = 'supabase/postgres:17.12.0.006@sha256:1fe65f6411963e7aee04b9bbf4dbec784879cf179e447ca54b040454bb01e6a7'


def run(args, data=None):
    result = subprocess.run(['docker', *args], input=data, capture_output=True, env=env, timeout=180)
    if result.returncode:
        (out / 'error.log').write_bytes(result.stderr)
        raise RuntimeError('Local restore failed; inspect private ' + str(out / 'error.log'))
    return result.stdout


def query(container, text):
    args = ['exec', '-i', container, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'supabase_admin', '-d', 'postgres']
    if container == target:
        args += ['-h', '/tmp']
    if container == source and snapshot_id:
        start = "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY; SET TRANSACTION SNAPSHOT '" + snapshot_id + "';"
        text = text.replace('BEGIN READ ONLY;', start, 1) if text.startswith('BEGIN READ ONLY;') else start + text + ';COMMIT;'
    return run(args, text.encode()).decode().strip()


if not archive_dir:
    assert run(['inspect', source, '--format', '{{index .Config.Labels "com.docker.compose.project"}}']).decode().strip() == 'faedra-local-5a'
    assert query(source, "select shobj_description(oid,'pg_database') from pg_database where datname=current_database();") == 'faedra-local-5a:fixtures-only'
    assert query(source, "select count(*)=2 and bool_and(email like '%@faedra.test') from auth.users;") == 't'

def table_hashes(container):
    tables = json.loads(query(container, "select json_agg(format('%I.%I',schemaname,tablename) order by schemaname,tablename) from pg_tables where schemaname in ('public','auth','storage','vault','core','lexora','faedra','lexora_data');"))
    return {table: json.loads(query(container, "select json_build_object('count',count(*),'hash',md5(coalesce(string_agg(to_jsonb(t)::text,E'\\n' order by to_jsonb(t)::text),''))) from " + table + ' t;')) for table in tables}


# Keep dump and every source hash on one MVCC snapshot while local apps run.
holder = None
scratch_created = False
if not archive_dir:
    holder = subprocess.Popen(['docker', 'exec', '-i', source, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'supabase_admin', '-d', 'postgres'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=env)
    holder.stdin.write('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY; SELECT pg_export_snapshot();\n')
    holder.stdin.flush()
    snapshot_id = holder.stdout.readline().strip()
    assert re.fullmatch(r'[0-9A-F]+-[0-9A-F]+-[0-9]+', snapshot_id), 'Could not export local snapshot'
try:
    archive = (archive_dir / 'local-fixtures.dump').read_bytes() if archive_dir else run(['exec', source, 'pg_dump', '-U', 'supabase_admin', '-Fc', '-d', 'postgres', '--snapshot=' + snapshot_id])
    (out / 'local-fixtures.dump').write_bytes(archive)
    roles = (archive_dir / 'local-roles.sql').read_text() if archive_dir else run(['exec', source, 'pg_dumpall', '-U', 'supabase_admin', '--roles-only', '--no-role-passwords']).decode()
    roles = roles.replace('CREATE ROLE supabase_admin;\n', '')
    (out / 'local-roles.sql').write_text(roles)


    expected = json.loads((archive_dir / 'source-table-hashes.json').read_text()) if archive_dir else table_hashes(source)
    (out / 'source-table-hashes.json').write_text(json.dumps(expected, indent=2))
    catalog_sql = (root / 'infra/supabase/baseline/catalog.sql').read_text()
    before = json.loads((archive_dir / 'source-catalog.json').read_text()) if archive_dir else json.loads(query(source, catalog_sql))
    (out / 'source-catalog.json').write_text(json.dumps(before, indent=2))
    run(['run', '-d', '--name', target, '--label', 'faedra.phase5a=restore', '--network', 'none', '--memory', '512m', '--cpus', '1', '--user', 'postgres', '--tmpfs', '/tmp:rw,size=384m,mode=1777', '--entrypoint', 'bash', image, '-c', 'initdb -D /tmp/restore -U supabase_admin --auth-local=trust --auth-host=trust --no-locale --encoding=UTF8 >/tmp/init.log 2>&1 && exec postgres -D /tmp/restore -c listen_addresses=127.0.0.1 -c unix_socket_directories=/tmp -c shared_preload_libraries=pg_stat_statements -c max_connections=20 -c shared_buffers=32MB'])
    scratch_created = True
    for attempt in range(100):
        ready = subprocess.run(['docker', 'exec', target, 'pg_isready', '-h', '/tmp', '-U', 'supabase_admin'], capture_output=True, env=env)
        if ready.returncode == 0:
            break
        time.sleep(.25)
    else:
        raise RuntimeError('Scratch PostgreSQL startup timed out')
    query(target, roles)
    run(['exec', '-i', target, 'pg_restore', '-h', '/tmp', '-U', 'supabase_admin', '-d', 'postgres', '--single-transaction', '--exit-on-error'], archive)
    # pg_dump without --create does not include the source database comment.
    # The fixed source marker was checked above; identify restored fixtures by their rows.
    assert query(target, "select count(*)=2 and bool_and(email like '%@faedra.test') from auth.users;") == 't'
    restored = table_hashes(target)
    assert restored == expected, 'Restored table counts/hashes differ'
    after = json.loads(query(target, catalog_sql))
    (out / 'source-catalog.json').write_text(json.dumps(before, indent=2))
    (out / 'restored-catalog.json').write_text(json.dumps(after, indent=2))
    for kind in ['tables', 'policies', 'functions', 'triggers', 'extensions', 'columns', 'constraints', 'indexes', 'enums', 'roles']:
        # ACL array order is immaterial; retain every role, grantor and grant option.
        def canonical(rows):
            return [{**row, **({'acl': sorted(row['acl'])} if 'acl' in row else {})} for row in rows]
        assert canonical(before[kind]) == canonical(after[kind]), 'Restored catalog mismatch: ' + kind
    for user_id in json.loads(query(target, 'select json_agg(id order by id) from auth.users;')):
        assert str(uuid.UUID(user_id)) == user_id
        visible = json.loads(query(target, "BEGIN; SET LOCAL ROLE authenticated; SET LOCAL request.jwt.claim.sub='" + user_id + "'; SELECT json_build_object('own',count(*) filter(where user_id='" + user_id + "'),'foreign',count(*) filter(where user_id<>'" + user_id + "')) FROM public.accounts; ROLLBACK;"))
        assert visible == {'own': 1, 'foreign': 0}, 'RLS failed after restore'
        home = json.loads(query(target, "BEGIN; SET LOCAL ROLE authenticated; SET LOCAL request.jwt.claim.sub='" + user_id + "'; SELECT json_build_object('visible',count(*),'forbidden',count(*) filter(where not core.can_workspace(workspace_id))) FROM faedra.stores; ROLLBACK;")) if 'faedra.stores' in expected else None
        if home is not None:
            assert home['forbidden'] == 0, 'Home workspace RLS failed after restore'
        if 'lexora_data.profiles' in expected:
            learning = json.loads(query(target, "BEGIN; SET LOCAL ROLE faedra_lexora_app; SET LOCAL request.jwt.claim.sub='" + user_id + "'; SELECT json_build_object('visible',count(*),'forbidden',count(*) filter(where not core.can_learner(id::uuid,false))) FROM lexora_data.profiles; ROLLBACK;"))
            assert learning['visible'] > 0 and learning['forbidden'] == 0, 'Lexora RLS failed after restore'
    report = {'checked_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'restored': True, 'tables_checked': len(expected), 'all_counts_hashes_match': True, 'consistent_exported_snapshot': True, 'schema_policies_functions_triggers_extensions_match': True, 'restored_rls_users_checked': 2, 'restored_home_workspace_rls_checked': 'faedra.stores' in expected, 'archive_sha256': hashlib.sha256(archive).hexdigest(), 'source': source, 'real_data_imported': False, 'scratch_network': 'none', 'scratch_removed': True}
    report.update({'archive_input': str(archive_dir) if archive_dir else None, 'source_stack_required': not bool(archive_dir), 'artifact_directory': str(out), 'restored_lexora_rls_checked': 'lexora_data.profiles' in expected})
    (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))
finally:
    if holder:
        holder.communicate('ROLLBACK;\n', timeout=15)
    # Only the unique scratch container created above; never delete stack volumes.
    if scratch_created:
        run(['rm', '-f', target])
