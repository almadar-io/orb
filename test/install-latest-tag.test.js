// The orb CLI installers pick the newest `v<semver>` release of almadar-io/orb.
// The same repo also carries Almadar Studio's `studio-v*` releases, so "the
// latest release" is not the CLI's — a studio tag must never be installed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
const SCRIPTS = ['cli/install.sh'].map((p) => path.join(ROOT, p));

function pick(script, releasesJson) {
  return execFileSync('sh', ['-c', `. "${script}"; pick_cli_tag orb-windows-x64.zip`], {
    input: releasesJson,
    env: { ...process.env, ORB_INSTALL_SOURCE_ONLY: '1' },
  }).toString().trim();
}

const release = (tag_name, ...names) => ({ tag_name, name: `orb ${tag_name}`, assets: names.map((name) => ({ name })), body: 'notes, "name": "orb-windows-x64.zip"' });
const win = 'orb-windows-x64.zip';
const mac = 'orb-darwin-arm64.tar.gz';

for (const script of SCRIPTS) {
  const name = path.relative(ROOT, script);
  for (const [layout, indent] of [['pretty', 2], ['compact', 0]]) {
    const list = (...releases) => JSON.stringify(releases, null, indent);

    test(`${name} (${layout}): a release without this platform's file is passed over`, () => {
      assert.equal(pick(script, list(release('v20.0.0', mac), release('v19.8.0', mac, win))), 'v19.8.0');
    });

    test(`${name} (${layout}): the newest CLI release with the file wins (control)`, () => {
      assert.equal(pick(script, list(release('v20.0.0', mac, win), release('v19.8.0', win))), 'v20.0.0');
    });

    test(`${name} (${layout}): a studio release never wins, and none prints nothing`, () => {
      assert.equal(pick(script, list(release('studio-v0.2.0', win), release('v17.8.0', win))), 'v17.8.0');
      assert.equal(pick(script, list(release('studio-v0.2.0', win))), '');
    });
  }
}
