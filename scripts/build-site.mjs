#!/usr/bin/env node
/**
 * Build the static site from its .lolo organism: compile the installed
 * @almadar-io/behaviors organism (client mode), vite-build it, prerender
 * every route the compiler listed, and copy the static files beside it.
 *
 * Usage: node scripts/build-site.mjs --organism <name> --origin <https://site>
 *          [--static static] [--out build] [--recapture-posters] [--web-client]
 *          [--dev-packages <monorepo root>] [--docs-markdown] [--shell-origin <url>]
 * Demos shown as images (`presentation: "image"`) get their posters captured from their demo
 * behavior into the static dir when missing (or always, with --recapture-posters).
 * The compiler is the installed @almadar/orb (node_modules/.bin/orb), or ORB_BIN.
 *
 * --web-client ships the compiler's own prebuilt client instead of vite-building the generated app against the
 * installed packages: under a development ORB_BIN that is the local build of the shell and the kernel, for a site
 * that needs language work no release carries yet.
 *
 * --shell-origin <url> ships the prebuilt client compiled to load the shared shell from <url>/<build>/ (implies --web-client)
 * and writes <out>/web-client (the site) beside <out>/web-shell (the shell build to publish at that origin).
 *
 * --dev-packages builds the generated app against a monorepo checkout's own builds of the kernel, the shells, core and
 * std instead of the published packages: the in-browser path for a site deployed before a release carries its runtime.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { posterSources, releaseOverrides } from './site-lib.mjs';

const { values } = parseArgs({
  options: {
    organism: { type: 'string' },
    origin: { type: 'string' },
    static: { type: 'string', default: 'static' },
    out: { type: 'string', default: 'build' },
    'web-client': { type: 'boolean', default: false },
    'recapture-posters': { type: 'boolean', default: false },
    'dev-packages': { type: 'string' },
    'docs-markdown': { type: 'boolean', default: false },
    'shell-origin': { type: 'string' },
  },
});
if (!values.organism || !values.origin) {
  console.error('usage: build-site.mjs --organism <name> --origin <https://site> [--static dir] [--out dir]');
  process.exit(2);
}

const root = process.cwd();
const work = path.join(root, '.site');
const app = path.join(work, 'app');
const client = path.join(app, 'packages', 'client');
const out = path.resolve(values.out);
const orb = process.env.ORB_BIN ?? path.join(root, 'node_modules', '.bin', 'orb');
const run = (cmd, args, cwd, env = process.env) => execFileSync(cmd, args, { cwd, env, stdio: 'inherit' });

// --docs-markdown: the orb-docs-markdown behavior writes the site's English docs to docs/ as Markdown
if (values['docs-markdown']) {
  const exporter = execFileSync(orb, ['behaviors', 'which', 'almadar-behaviors/orb-docs-markdown'], { cwd: root, encoding: 'utf8' }).trim().replace(/ \(@[^)]*\)$/, '');
  fs.rmSync(path.join(root, 'docs'), { recursive: true, force: true });
  run(orb, ['run', exporter], root);
  console.log('[build-site] docs → docs/');
}

// `orb` resolves the organism through the installed package's manifest (the
// published package's materialized registry, or a workspace package's live
// `.lolo` — docs/Almadar_Behavior_Packages.md §15) and lowers it to its program.
const located = execFileSync(orb, ['behaviors', 'which', `almadar-behaviors/${values.organism}`], { cwd: root, encoding: 'utf8' }).trim();
const sourceFile = located.replace(/ \(@[^)]*\)$/, '');
const lowered = JSON.parse(execFileSync(orb, ['lower', sourceFile], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 30 }).trim().split('\n')[0]);
if (lowered.error !== undefined) throw new Error(`${values.organism}: ${lowered.error}`);
const program = lowered.orb;

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const programFile = path.join(work, `${values.organism}.orb`);
fs.writeFileSync(programFile, JSON.stringify(program, null, 2));

const resolvedFile = path.join(work, 'resolved', `${values.organism}.orb`);
fs.mkdirSync(path.dirname(resolvedFile), { recursive: true });
execFileSync(orb, ['resolve', programFile, '-o', resolvedFile], { cwd: root, stdio: 'inherit' });
const resolved = JSON.parse(fs.readFileSync(resolvedFile, 'utf8'));
const staticDir = path.resolve(values.static);
const onDisk = values['recapture-posters'] ? () => false : (p) => fs.existsSync(path.join(staticDir, p.replace(/^\//, '')));
for (const from of posterSources(resolved, onDisk)) {
  const demo = execFileSync(orb, ['behaviors', 'which', from], { cwd: root, encoding: 'utf8' }).trim().replace(/ \(@[^)]*\)$/, '');
  console.log(`[build-site] posters ← ${from}`);
  run(orb, ['verify', demo, '--compiled', '--screenshot-frames', staticDir], root);
}

// orb.almadar.io is static hosting: no server, so the client runs the program in the browser.
// The site's program is validated as it is authored; the build keeps the core checks and skips the policy lints.
const shellOrigin = values['shell-origin'];
const prebuilt = values['web-client'] || shellOrigin !== undefined;
run(orb, ['compile', programFile, '--mode', 'client', '--backend-url', 'none', '--skip-lint', ...(prebuilt ? ['--web-client'] : []), ...(shellOrigin ? ['--shell-origin', shellOrigin] : []), '-o', app], root);
// the files the site serves as they are: vite copies `public` into its build, the prebuilt client takes them directly
const dist = prebuilt ? path.join(app, 'web-client') : path.join(client, 'dist');
const served = prebuilt ? dist : path.join(client, 'public');
if (fs.existsSync(values.static)) fs.cpSync(values.static, served, { recursive: true });
// The installers the site serves are the CLI's own (cli/), never a second copy.
for (const installer of ['install.sh', 'install.ps1']) {
  fs.copyFileSync(path.join(import.meta.dirname, '..', 'cli', installer), path.join(served, installer));
}
// The program a video page offers for download is the one it plays (almadar-behaviors/<game>), never a second copy.
for (const name of ['fishing-game', 'lamplighter-game', 'ghoul-game', 'duel-game', 'wreck-game', 'horde-game', 'night-monster']) {
  const game = execFileSync(orb, ['behaviors', 'which', `almadar-behaviors/${name}`], { cwd: root, encoding: 'utf8' }).trim().replace(/ \(@[^)]*\)$/, '');
  if (!game.endsWith('.lolo')) throw new Error(`${name}: expected its .lolo source, got ${game}`);
  fs.copyFileSync(game, path.join(served, `${name}.lolo`));
}
if (values['dev-packages']) {
  const repo = path.resolve(values['dev-packages']);
  const shell = path.join(repo, 'orbital-rust', 'crates', 'orbital-shell-typescript');
  const manifestFile = path.join(app, 'package.json');
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  manifest.pnpm = { ...manifest.pnpm, overrides: { ...manifest.pnpm?.overrides,
    '@almadar/kernel': `link:${path.join(repo, 'orbital-rust', 'crates', 'orbital-wasm', 'js')}`,
    '@almadar/core': `link:${path.join(shell, 'core')}`,
    '@almadar/shell-web': `link:${path.join(shell, 'renderers', 'web')}`,
    '@almadar/shell-browser': `link:${path.join(shell, 'hosts', 'browser')}`,
    '@almadar/shell-runtime': `link:${path.join(shell, 'runtime', 'kernel')}`,
    '@almadar/logger': `link:${path.join(shell, 'runtime', 'logger')}`,
    '@almadar/syntax': `link:${path.join(shell, 'tooling', 'syntax')}`,
    '@almadar/std': `link:${path.join(repo, 'packages', 'almadar-std')}`,
  } };
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
}
if (!values['dev-packages']) {
  const installed = {};
  for (const name of ['core', 'std', 'logger', 'syntax', 'kernel', 'shell-browser', 'shell-runtime', 'shell-web']) {
    const file = path.join(root, 'node_modules', '@almadar', name, 'package.json');
    if (fs.existsSync(file)) installed[`@almadar/${name}`] = JSON.parse(fs.readFileSync(file, 'utf8')).version;
  }
  const manifestFile = path.join(app, 'package.json');
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  const generated = fs.readdirSync(path.join(app, 'packages')).map((p) => path.join(app, 'packages', p, 'package.json')).filter((f) => fs.existsSync(f)).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
  const overrides = releaseOverrides(installed, [manifest, ...generated]);
  manifest.pnpm = { ...manifest.pnpm, overrides: { ...manifest.pnpm?.overrides, ...overrides } };
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
}
run('pnpm', ['install', '--no-frozen-lockfile'], app);
run('pnpm', ['exec', 'playwright', 'install', 'chromium'], client);
// 174 routes in one bundle: the default heap runs out mid-chunking.
if (!prebuilt) run('pnpm', ['exec', 'vite', 'build', '--logLevel', 'warn'], client, { ...process.env, NODE_OPTIONS: '--max-old-space-size=6144' });
const distArg = path.relative(client, dist);
run('node', ['scripts/route-documents.mjs', '--manifest', path.join(app, 'routes.json'), '--dist', distArg], client);
const shellArgs = shellOrigin ? ['--shell-origin', shellOrigin, '--shell-dir', path.join(app, 'web-shell')] : [];
run('node', ['scripts/prerender.mjs', '--routes', path.join(app, 'routes.json'), '--origin', values.origin, '--dist', distArg, ...shellArgs], client);

// a picture of each route for the first paint, and preload hints for the engine and the program
run('node', [path.join(import.meta.dirname, 'site-posters.mjs'), '--dist', dist, '--routes', path.join(app, 'routes.json'), '--client', client, ...shellArgs], root);
fs.rmSync(out, { recursive: true, force: true });
if (shellOrigin) {
  fs.cpSync(dist, path.join(out, 'web-client'), { recursive: true });
  fs.cpSync(path.join(app, 'web-shell'), path.join(out, 'web-shell'), { recursive: true });
} else {
  fs.cpSync(dist, out, { recursive: true });
}
console.log(`[build-site] ${values.organism} → ${path.relative(root, out)}`);
