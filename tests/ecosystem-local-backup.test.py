import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('backup', Path(__file__).resolve().parents[1] / 'scripts/ecosystem-local-backup.py')
backup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)


class BackupTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        backup.OUT = self.root
        self.bundle = self.root / 'bundle'
        self.bundle.mkdir()
        (self.bundle / 'source.txt').write_text('Dữ liệu cần giữ 🏡')
        self.manifest = {'format': 'faedra-local-5f-v1', 'fixtures_only': True, 'files': {'source.txt': {'bytes': (self.bundle / 'source.txt').stat().st_size, 'sha256': backup.digest(self.bundle / 'source.txt')}}}
        self.write_manifest()

    def write_manifest(self):
        (self.bundle / 'manifest.json').write_text(json.dumps(self.manifest))

    def test_restores_each_file_to_a_new_tree(self):
        result = backup.verify(self.bundle, restore=False)
        self.assertTrue(result['passed'])
        self.assertEqual(result['files_checked'], 1)
        self.assertEqual(list(self.root.glob('restore-files-*')), [])

    def test_rejects_tampering_missing_and_extra_files(self):
        (self.bundle / 'source.txt').write_text('changed')
        with self.assertRaisesRegex(AssertionError, 'checksum'):
            backup.verify(self.bundle, restore=False)
        (self.bundle / 'source.txt').unlink()
        with self.assertRaisesRegex(AssertionError, 'file set'):
            backup.verify(self.bundle, restore=False)
        (self.bundle / 'extra').write_text('extra')
        with self.assertRaisesRegex(AssertionError, 'file set'):
            backup.verify(self.bundle, restore=False)

    def test_rejects_escape_and_symlinks(self):
        for path in ['../outside', '/tmp/outside', r'..\outside']:
            with self.assertRaises(AssertionError):
                backup.safe_path(self.bundle, path)
        (self.bundle / 'link').symlink_to(self.root)
        with self.assertRaisesRegex(AssertionError, 'symlink'):
            backup.files(self.bundle)

    def test_copy_excludes_runtime_secrets_and_build_output(self):
        source = self.root / 'source'
        source.mkdir()
        for directory in ['.next', 'node_modules', 'runtime']:
            (source / directory).mkdir()
            (source / directory / 'excluded').write_text('private')
        for name in ['.env', '.env.local', 'data.sqlite', '.env.example', 'code.ts']:
            (source / name).write_text('fixture')
        backup.copy_tree(source, self.root / 'copy')
        self.assertEqual({p.name for p in backup.files(self.root / 'copy')}, {'.env.example', 'code.ts'})

    def test_copy_rejects_a_missing_or_symlinked_required_source(self):
        with self.assertRaisesRegex(AssertionError, 'Required source directory'):
            backup.copy_tree(self.root / 'missing', self.root / 'copy')
        (self.root / 'linked-source').symlink_to(self.bundle)
        with self.assertRaisesRegex(AssertionError, 'Required source directory'):
            backup.copy_tree(self.root / 'linked-source', self.root / 'copy')

    def trial_metadata(self):
        source = self.root / 'trial'
        source.mkdir()
        values = {'prepared.json': {'prepared_utc': '2026-12-04T10:00:00Z', 'synthetic_users': 2, 'no_production_data_copied': True}, 'ownership-overlay.json': {'version': 1, 'scope': 'synthetic-local-only'}, 'home-postgres-overlay.json': {'version': 1, 'scope': 'local-fixture-home-only'}, 'aucora-postgres-overlay.json': {'version': 1, 'scope': 'synthetic-local-only'}}
        for name, data in values.items():
            (source / name).write_text(json.dumps(data))
        return source, values

    def test_copy_retains_validated_markers_without_copying_pids_or_other_state(self):
        source, values = self.trial_metadata()
        (source / 'processes.json').write_text('{"pid":123}')
        (source / 'trial-env.json').write_text('{"secret":"not-metadata"}')
        target = self.root / 'copied-markers'
        backup.copy_trial_metadata(source, target)
        self.assertEqual({p.name for p in target.iterdir()}, set(values))
        for name in values:
            self.assertEqual((source / name).read_bytes(), (target / name).read_bytes())

    def test_copy_rejects_missing_or_invalid_overlay_metadata(self):
        source, values = self.trial_metadata()
        marker = source / 'home-postgres-overlay.json'
        marker.unlink()
        with self.assertRaisesRegex(AssertionError, 'Required trial metadata'):
            backup.copy_trial_metadata(source, self.root / 'missing-marker-copy')
        marker.write_text(json.dumps({'version': 1, 'scope': 'production'}))
        with self.assertRaisesRegex(AssertionError, 'Invalid overlay marker'):
            backup.copy_trial_metadata(source, self.root / 'bad-marker-copy')
        values['prepared.json']['no_production_data_copied'] = False
        (source / 'prepared.json').write_text(json.dumps(values['prepared.json']))
        with self.assertRaisesRegex(AssertionError, 'Only synthetic'):
            backup.copy_trial_metadata(source, self.root / 'non-fixture-copy')

    def test_migration_sources_match_ledger_and_reject_drift_missing_or_extra_sql(self):
        directory = self.root / 'migrations'
        directory.mkdir()
        name = '20261204020000_home_postgres'
        path = directory / (name + '.sql')
        path.write_text('select 1;\n')
        ledger = [{'version': name, 'sha256': backup.digest(path)}]
        backup.verify_migration_sources(directory, ledger)
        path.write_text('select 2;\n')
        with self.assertRaisesRegex(AssertionError, 'migration checksum'):
            backup.verify_migration_sources(directory, ledger)
        path.unlink()
        with self.assertRaisesRegex(AssertionError, 'migrations differ'):
            backup.verify_migration_sources(directory, ledger)
        path.write_text('select 1;\n')
        (directory / '20261204099999_unapplied.sql').write_text('select 3;\n')
        with self.assertRaisesRegex(AssertionError, 'migrations differ'):
            backup.verify_migration_sources(directory, ledger)


if __name__ == '__main__':
    unittest.main()
