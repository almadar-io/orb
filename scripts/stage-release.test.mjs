import { test } from 'node:test';
import assert from 'node:assert/strict';
import { irVersion, languageRange, platformManifest } from './stage-release.mjs';

test('the platform package records the language range and the IR version the built orb states', () => {
  const m = platformManifest({ name: 'darwin-arm64', os: 'darwin', cpu: 'arm64' }, '19.6.0', '^1.7', 3);
  assert.equal(m.orbReads, '^1.7');
  assert.equal(m.orbIr, 3);
});

test('--ir-version answers a bare number; anything else stops the staging', () => {
  assert.equal(irVersion('3\n'), 3);
  assert.throws(() => irVersion('orb 19.6.0 (language ^1.7)'), /IR version/);
  assert.throws(() => irVersion(''), /IR version/);
});

test('control: the version line keeps naming only the language range', () => {
  assert.equal(languageRange('orb 19.6.0 (language ^1.7)\n'), '^1.7');
});
