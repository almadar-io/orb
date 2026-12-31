// Orb 20 cannot update the packages of Orb 19 in place: the installer moves them aside, installs fresh and adds the rest again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SCRIPT = path.join(import.meta.dirname, '..', 'cli', 'install.sh');
const OLD = { std: '17.9.0', 'orb-darwin-arm64': '19.8.0' };

function run(tag, installed, after) {
  const home = mkdtempSync(path.join(tmpdir(), 'orb-old-store-'));
  for (const [name, version] of Object.entries(installed)) {
    const dir = path.join(home, '.orb', 'node_modules', '@almadar', name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: `@almadar/${name}`, version }, null, 2));
  }
  if (Object.keys(installed).length > 0) writeFileSync(path.join(home, '.orb', 'orb.lock.json'), '{"packages":[]}');
  const orb = path.join(home, 'orb');
  writeFileSync(orb, '#!/bin/sh\necho "orb $*"\n');
  chmodSync(orb, 0o755);
  const program = `. "${SCRIPT}"; PLATFORM_ARCH=darwin-arm64; set_old_store_aside "${tag}"; ${after}`;
  const ran = spawnSync('sh', ['-ec', program], { env: { PATH: process.env.PATH, HOME: home, ORB_INSTALL_SOURCE_ONLY: '1' }, encoding: 'utf8' });
  assert.equal(ran.status, 0, ran.stderr);
  return { out: ran.stdout, store: path.join(home, '.orb') };
}

test('orb 20 over an orb 19 store: the old packages and lockfile are moved, not deleted', () => {
  const { store } = run('v20.0.0', OLD, 'true');
  assert.ok(!existsSync(path.join(store, 'node_modules')) && !existsSync(path.join(store, 'orb.lock.json')));
  assert.match(readFileSync(path.join(store, 'old-19.8.0/node_modules/@almadar/std/package.json'), 'utf8'), /17\.9\.0/);
  assert.ok(existsSync(path.join(store, 'old-19.8.0/orb.lock.json')));
});

test('what was added by hand is added again, without the baseline and the platform packages', () => {
  const { out } = run('v20.0.0', { ...OLD, 'orb-shell-rust': '18.4.0', 'orb-shell-rust-darwin-arm64': '18.4.0' }, 'mkdir -p "$HOME/.orb/node_modules/@almadar/std"; add_old_packages "$HOME/orb"');
  assert.deepEqual(out.split('\n').filter((line) => line.startsWith('orb ')), ['orb add @almadar/orb-shell-rust --global']);
});

test('a failed install puts the old store back', () => {
  const { store } = run('v20.0.0', OLD, 'mkdir -p "$HOME/.orb/node_modules/half"; put_old_store_back');
  assert.deepEqual(readdirSync(store).sort(), ['node_modules', 'orb.lock.json']);
  assert.deepEqual(readdirSync(path.join(store, 'node_modules')), ['@almadar']);
});

for (const [name, tag, installed] of [['an empty home', 'v20.0.0', {}], ['a store orb 20 reads', 'v20.1.0', { std: '18.0.0' }], ['orb 19 over orb 19', 'v19.8.0', { std: '17.8.0' }]]) {
  test(`control: ${name} is left alone`, () => {
    const { out, store } = run(tag, installed, 'echo "aside:[$OLD_STORE]"');
    assert.match(out, /aside:\[\]/);
    assert.equal(existsSync(path.join(store, 'node_modules')), Object.keys(installed).length > 0);
  });
}
