"""Create/verify a private backup of the synthetic local ecosystem. Never restore over running apps."""
import argparse
import datetime
import hashlib
import json
import os
import re
from pathlib import Path, PurePosixPath
import shutil
import stat
import subprocess
import tempfile
import time
import uuid

ROOT = Path(__file__).resolve().parent.parent
TRIAL = ROOT / '.test-artifacts/phase5b/workspace'
OUT = ROOT / '.test-artifacts/phase5f'
ENV = {'PATH': os.environ['PATH'], 'HOME': os.environ['HOME'], 'DOCKER_HOST': 'unix:///var/run/docker.sock'}
EXCLUDED = {'.git', '.next', 'node_modules', 'runtime', 'backups', '.test-artifacts', '__pycache__', 'coverage', 'mockups', '.venv'}


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def safe_path(folder, value):
    parts = PurePosixPath(value)
    assert value and not parts.is_absolute() and '..' not in parts.parts and '\\' not in value, 'Unsafe backup path'
    path = folder / value
    assert path.resolve().is_relative_to(folder.resolve()), 'Backup path escapes private directory'
    assert not path.is_symlink(), 'Backup symlinks are not supported'
    return path


def files(folder):
    result = []
    for base, dirs, names in os.walk(folder, followlinks=False):
        for name in dirs:
            assert not (Path(base) / name).is_symlink(), 'Backup directory symlink rejected'
        for name in names:
            path = Path(base) / name
            assert stat.S_ISREG(path.lstat().st_mode), 'Only regular backup files are supported'
            result.append(path)
    return sorted(result)


def copy_tree(source, destination):
    # Effective code/config and immutable media; runtime credentials are copied explicitly below.
    assert source.is_dir() and not source.is_symlink(), 'Required source directory missing or unsafe: ' + str(source)
    for base, dirs, names in os.walk(source, followlinks=False):
        dirs[:] = sorted(d for d in dirs if d not in EXCLUDED)
        for directory in dirs:
            assert not (Path(base) / directory).is_symlink(), 'Unexpected source directory symlink'
        for name in sorted(names):
            if name == '.env' or name.startswith('.env.') and name != '.env.example' or name.endswith(('.sqlite', '.sqlite-wal', '.sqlite-shm', '.tsbuildinfo')):
                continue
            path = Path(base) / name
            assert stat.S_ISREG(path.lstat().st_mode), 'Unexpected source file type'
            target = destination / path.relative_to(source)
            target.parent.mkdir(parents=True, exist_ok=True)
            before = digest(path)
            shutil.copyfile(path, target)
            assert before == digest(target) == digest(path), 'Source changed during backup: ' + str(path.relative_to(source))


def copy_trial_metadata(source, destination):
    markers = {'ownership-overlay.json': 'synthetic-local-only', 'home-postgres-overlay.json': 'local-fixture-home-only', 'lexora-postgres-overlay.json': 'synthetic-local-only'}
    for name in ['prepared.json', *markers]:
        path = source / name
        assert path.is_file() and not path.is_symlink(), 'Required trial metadata missing or unsafe: ' + name
        before = digest(path)
        data = json.loads(path.read_text())
        if name == 'prepared.json':
            assert set(data) == {'prepared_utc', 'synthetic_users', 'no_production_data_copied'}, 'Invalid prepared trial metadata'
            assert data['synthetic_users'] == 2 and data['no_production_data_copied'] is True, 'Only synthetic trial metadata can be backed up'
            datetime.datetime.fromisoformat(data['prepared_utc'])
        else:
            assert data == {'version': 1, 'scope': markers[name]}, 'Invalid overlay marker: ' + name
        destination.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, destination / name)
        assert before == digest(destination / name) == digest(path), 'Trial metadata changed during backup: ' + name


def verify_migration_sources(directory, ledger):
    expected = {}
    for row in ledger:
        version = row['version']
        assert re.fullmatch(r'20261204\d+_[a-z_]+', version), 'Invalid migration version'
        assert version not in expected, 'Duplicate migration ledger entry'
        expected[version + '.sql'] = row['sha256']
    actual = {p.name for p in directory.glob('20261204*.sql')}
    assert actual == set(expected), 'Copied migrations differ from applied database ledger'
    for name, checksum in expected.items():
        path = directory / name
        assert path.is_file() and not path.is_symlink() and digest(path) == checksum, 'Copied migration checksum differs from database: ' + name


def sql(query):
    result = subprocess.run(['docker', 'exec', '-i', 'faedra-local-5a-db-1', 'psql', '-X', '-qAt', '-U', 'supabase_admin', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1'], input=query, capture_output=True, text=True, env=ENV, timeout=30)
    assert result.returncode == 0, 'Local database inventory failed'
    return result.stdout.strip()


def local_guard():
    label = subprocess.run(['docker', 'inspect', 'faedra-local-5a-db-1', '--format', '{{index .Config.Labels "com.docker.compose.project"}}'], capture_output=True, text=True, env=ENV, timeout=15)
    assert label.returncode == 0 and label.stdout.strip() == 'faedra-local-5a', 'Unexpected Docker target'
    assert sql("select shobj_description(oid,'pg_database') from pg_database where datname=current_database();") == 'faedra-local-5a:fixtures-only'
    assert sql("select count(*)=2 and bool_and(email like '%@faedra.test') from auth.users;") == 't'
    config = json.loads((TRIAL / 'trial-env.json').read_text())
    assert config['FAEDRA_AUTH_TRIAL'] == '1' and config['FAEDRA_OWNERSHIP_TRIAL'] == '1'
    assert config['NEXT_PUBLIC_SUPABASE_URL'] == 'http://127.0.0.1:55431'
    for app in ['HOME', 'LEXORA']:
        assert config['FAEDRA_' + app + '_BACKEND'] == 'postgres', '5F backup requires both migrated trial backends'
    for schema in ['faedra', 'lexora_data']:
        assert sql(f"select backend='postgres' and not frozen from {schema}.backend_state where id=true;") == 't'
    if sql("select to_regclass('storage.objects') is not null;") == 't':
        assert sql('select count(*) from storage.objects;') == '0', 'Storage objects need their own bytes backup; refusing incomplete local bundle'


def restore_database(archive=None):
    command = ['python3', str(ROOT / 'scripts/supabase-local-restore.py')]
    if archive:
        command += ['--archive-dir', str(archive)]
    result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True, env=ENV, timeout=180)
    if result.returncode:
        OUT.mkdir(parents=True, exist_ok=True, mode=0o700)
        (OUT / 'restore-error.log').write_text(result.stderr + '\n' + result.stdout)
        raise RuntimeError('Restore failed; inspect .test-artifacts/phase5f/restore-error.log')
    return json.loads(result.stdout)


def verify(folder, restore=True):
    folder = folder.resolve()
    assert folder.is_relative_to(OUT.resolve()) and folder.is_dir(), 'Only private 5F bundles are accepted'
    manifest = json.loads((folder / 'manifest.json').read_text())
    assert manifest['format'] == 'faedra-local-5f-v1' and manifest['fixtures_only'] is True
    expected = manifest['files']
    actual = {p.relative_to(folder).as_posix() for p in files(folder)} - {'manifest.json'}
    assert set(expected) == actual, 'Bundle file set changed'
    for name, info in expected.items():
        path = safe_path(folder, name)
        assert path.stat().st_size == info['bytes'] and digest(path) == info['sha256'], 'Bundle checksum failed: ' + name
    started = time.monotonic()
    # Restore files to a new private tree, validate every byte, then remove only that tree.
    with tempfile.TemporaryDirectory(prefix='restore-files-', dir=OUT) as temporary:
        restored = Path(temporary)
        for name, info in expected.items():
            target = safe_path(restored, name)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(folder / name, target)
            assert digest(target) == info['sha256'], 'Restored file differs: ' + name
    report = {'checked_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'bundle': str(folder), 'files_checked': len(expected), 'file_restore_verified': True, 'file_restore_seconds': round(time.monotonic() - started, 3), 'scratch_files_removed': True, 'running_apps_touched': False}
    if restore:
        database = restore_database(folder / 'database')
        assert database['archive_sha256'] == expected['database/local-fixtures.dump']['sha256']
        report['database'] = database
    report['passed'] = True
    path = OUT / ('verify-' + uuid.uuid4().hex[:12] + '.json')
    path.write_text(json.dumps(report, indent=2))
    return report


def create():
    local_guard()
    OUT.mkdir(parents=True, exist_ok=True, mode=0o700)
    folder = OUT / ('bundle-' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ') + '-' + uuid.uuid4().hex[:8])
    folder.mkdir(mode=0o700)
    started = time.monotonic()
    initial_config = digest(TRIAL / 'trial-env.json')
    initial_ledger = sql('select coalesce(json_agg(t order by version),\'[]\') from core.schema_migrations t;')
    database_report = restore_database()
    shutil.copytree(database_report['artifact_directory'], folder / 'database')
    for source, destination in [(ROOT / 'scripts', 'code/scripts'), (ROOT / 'tests', 'code/tests'), (ROOT / 'infra', 'code/infra'), (ROOT / 'docs', 'code/docs'), (ROOT / 'packages/auth', 'code/packages/auth'), *[(TRIAL / 'apps' / app, 'workspace/apps/' + app) for app in ['home', 'perlora', 'lexora']], (TRIAL / 'packages', 'workspace/packages')]:
        copy_tree(source, folder / destination)
    copy_trial_metadata(TRIAL, folder / 'workspace')
    verify_migration_sources(folder / 'code/infra/supabase/migrations', json.loads(initial_ledger))
    for name in ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml']:
        shutil.copyfile(TRIAL / name, folder / 'workspace' / name)
        shutil.copyfile(ROOT / name, folder / 'code' / name)
    secrets = {'trial-env.json': TRIAL / 'trial-env.json', 'supabase.env': ROOT / 'infra/supabase/.env', 'lexora-database.json': ROOT / '.test-artifacts/phase5e/database.json', 'lexora-operator.json': ROOT / '.test-artifacts/phase5e/operator.json'}
    for name, source in secrets.items():
        target = folder / 'private' / name
        target.parent.mkdir(exist_ok=True, mode=0o700)
        shutil.copyfile(source, target)
        target.chmod(0o600)
    build_ids = {app: (TRIAL / 'apps' / app / '.next/BUILD_ID').read_text().strip() for app in ['home', 'perlora', 'lexora']}
    (folder / 'build-identities.json').write_text(json.dumps({'node': subprocess.check_output(['node', '--version'], text=True).strip(), 'build_ids': build_ids, 'build_output_included': False, 'requires_rebuild_and_dependency_install': True}, indent=2))
    (folder / 'migration-ledger.json').write_text(initial_ledger)
    (folder / 'processes-at-backup.json').write_text((ROOT / '.test-artifacts/phase5b/processes.json').read_text())
    (folder / 'scope.json').write_text(json.dumps({'fixtures_only': True, 'database_snapshot': database_report['checked_utc'], 'storage_objects': 0, 'storage_api_running': False, 'mail': 'local Mailpit; inbox not retained', 'jobs': 'No automatic purge/recurring worker installed by this backup', 'sqlite_checkpoints': 'Inactive rollback sources remain in earlier private phase5d/phase5e checkpoints, not authoritative', 'provider_config': 'Effective local Compose/templates included; no cloud configuration', 'secrets': 'Plaintext fixture secrets in private/; parent directories must remain private. Not an off-machine backup.'}, indent=2))
    assert initial_config == digest(TRIAL / 'trial-env.json'), 'Backend/env changed during backup'
    assert initial_ledger == sql('select coalesce(json_agg(t order by version),\'[]\') from core.schema_migrations t;'), 'Schema changed during backup'
    manifest = {'format': 'faedra-local-5f-v1', 'fixtures_only': True, 'created_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'database_sha256': database_report['archive_sha256'], 'files': {p.relative_to(folder).as_posix(): {'bytes': p.stat().st_size, 'sha256': digest(p)} for p in files(folder)}}
    (folder / 'manifest.json').write_text(json.dumps(manifest, indent=2))
    report = verify(folder)
    report['backup_and_verification_seconds'] = round(time.monotonic() - started, 3)
    (OUT / 'backup-latest.json').write_text(json.dumps(report, indent=2))
    return report


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['create', 'verify'])
    parser.add_argument('bundle', nargs='?', type=Path)
    args = parser.parse_args()
    if args.action == 'verify':
        assert args.bundle, 'Specify the existing private bundle'
        result = verify(args.bundle)
    else:
        assert args.bundle is None
        result = create()
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
