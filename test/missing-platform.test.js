import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { missingPlatformMessage } = require('../cli/npm/scripts/missing-platform.js');

test('on Windows it names the version, the way back and Docker', () => {
  const m = missingPlatformMessage('win32', '@almadar/orb-windows-x64', '20.0.0');
  assert.match(m, /@almadar\/orb-windows-x64@20\.0\.0/);
  assert.match(m, /takes some minutes/);
  assert.match(m, /npm view @almadar\/orb-windows-x64 version/);
  assert.match(m, /Docker/);
});

test('control: elsewhere nothing says a new version takes minutes', () => {
  const m = missingPlatformMessage('linux', '@almadar/orb-linux-x64', '20.0.0');
  assert.match(m, /@almadar\/orb-linux-x64@20\.0\.0/);
  assert.doesNotMatch(m, /takes some minutes|Windows/);
});
