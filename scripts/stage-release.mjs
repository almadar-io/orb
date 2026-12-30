#!/usr/bin/env node
// Stages one orb release from a local build tree: the @almadar/orb-<platform> packages, the @almadar/orb wrapper,
// the GitHub release archives and the symbol files. `orb release` runs it as a declared step after the build.
// Usage: node scripts/stage-release.mjs --version <x.y.z> --from <dir of cargo target dirs, one per build> --profile <dist|release> --out <dir> --platforms <a,b,…>
// --platforms states which platform packages and archives are built now; the @almadar/orb wrapper always names all five.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const splitSymbols = path.resolve(repo, '../../orbital-rust/crates/orbital-core/scripts/split-symbols.sh');
const LEGAL = ['LICENSE', 'NOTICE'];

export const PLATFORMS = [
  { name: 'darwin-arm64', os: 'darwin', cpu: 'arm64', build: 'darwin', addonBuild: 'darwin', target: 'aarch64-apple-darwin', addonTarget: 'aarch64-apple-darwin', exe: '', node: 'liborbital_node.dylib' },
  { name: 'darwin-x64', os: 'darwin', cpu: 'x64', build: 'darwin', addonBuild: 'darwin', target: 'x86_64-apple-darwin', addonTarget: 'x86_64-apple-darwin', exe: '', node: 'liborbital_node.dylib' },
  { name: 'linux-x64', os: 'linux', cpu: 'x64', build: 'linux', addonBuild: 'linux-gnu', target: 'x86_64-unknown-linux-musl', addonTarget: 'x86_64-unknown-linux-gnu', exe: '', node: 'liborbital_node.so' },
  { name: 'linux-arm64', os: 'linux', cpu: 'arm64', build: 'linux', addonBuild: 'linux-gnu', target: 'aarch64-unknown-linux-musl', addonTarget: 'aarch64-unknown-linux-gnu', exe: '', node: 'liborbital_node.so' },
  { name: 'windows-x64', os: 'win32', cpu: 'x64', build: 'windows', addonBuild: 'windows', target: 'x86_64-pc-windows-msvc', addonTarget: 'x86_64-pc-windows-msvc', exe: '.exe', node: 'orbital_node.dll' },
];

export function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    if (!flag.startsWith('--') || argv[i + 1] === undefined) throw new Error(`expected --flag value pairs, got ${flag}`);
    args[flag.slice(2)] = argv[i + 1];
  }
  for (const required of ['version', 'from', 'profile', 'out', 'platforms']) {
    if (!args[required]) throw new Error(`--${required} is required`);
  }
  return args;
}

export function askedPlatforms(list) {
  const names = list.split(',');
  const unknown = names.filter((name) => !PLATFORMS.some((p) => p.name === name));
  if (unknown.length) throw new Error(`unknown platform ${unknown.join(', ')} (expected ${PLATFORMS.map((p) => p.name).join(', ')})`);
  if (new Set(names).size !== names.length) throw new Error(`--platforms names a platform twice: ${list}`);
  return PLATFORMS.filter((p) => names.includes(p.name));
}

/** The language range `orb --version` names: `orb 19.1.0 (language ^1)` reads `^1`. */
export function languageRange(versionLine) {
  const match = /^orb \S+ \(language (.+)\)$/.exec(versionLine.trim());
  if (!match) throw new Error(`'${versionLine.trim()}' names no language range`);
  return match[1];
}

/** The IR version `orb --ir-version` answers, the one a shell must accept. */
export function irVersion(text) {
  const match = /^(\d+)$/.exec(text.trim());
  if (!match) throw new Error(`'${text.trim()}' is no IR version`);
  return Number(match[1]);
}

export function platformManifest(platform, version, reads, ir) {
  return {
    name: `@almadar/orb-${platform.name}`,
    version,
    description: `Orb CLI binary for ${platform.name}`,
    license: 'Apache-2.0',
    repository: { type: 'git', url: 'https://github.com/almadar-io/orb.git' },
    os: [platform.os],
    cpu: [platform.cpu],
    orbReads: reads,
    orbIr: ir,
  };
}

export function wrapperManifest(source, version) {
  const optional = Object.fromEntries(PLATFORMS.map((p) => [`@almadar/orb-${p.name}`, version]));
  return { ...source, version, optionalDependencies: optional };
}

export function built(from, build, target, profile, file) {
  const at = path.join(from, build, target, profile, file);
  if (!fs.existsSync(at)) throw new Error(`missing build output ${at}`);
  return at;
}

function copyExecutable(source, dest) {
  fs.copyFileSync(source, dest);
  fs.chmodSync(dest, 0o755);
}

function stage({ version, from, profile, out, platforms }) {
  const asked = askedPlatforms(platforms);
  fs.rmSync(out, { recursive: true, force: true });
  const packages = path.join(out, 'npm');
  const archives = path.join(out, 'release');
  const symbols = path.join(out, 'symbols');
  for (const dir of [packages, archives, symbols]) fs.mkdirSync(dir, { recursive: true });

  const host = PLATFORMS.find((p) => p.target === `${process.arch === 'arm64' ? 'aarch64' : 'x86_64'}-apple-darwin`);
  if (!host) throw new Error('stage-release runs on a macOS host');
  const reads = languageRange(
    execFileSync(built(from, host.build, host.target, profile, 'orb'), ['--version'], { env: { ...process.env, ORB_HANDED_OFF: '1' } }).toString(),
  );
  const ir = irVersion(
    execFileSync(built(from, host.build, host.target, profile, 'orb'), ['--ir-version'], { env: { ...process.env, ORB_HANDED_OFF: '1' } }).toString(),
  );

  for (const platform of asked) {
    const dir = path.join(packages, `orb-${platform.name}`);
    fs.mkdirSync(dir, { recursive: true });
    const orb = path.join(dir, `orb${platform.exe}`);
    copyExecutable(built(from, platform.build, platform.target, profile, `orb${platform.exe}`), orb);
    if (platform.exe) fs.copyFileSync(built(from, platform.build, platform.target, profile, 'orb.pdb'), path.join(dir, 'orb.pdb'));
    execFileSync('bash', [splitSymbols, orb, path.join(symbols, `orb-${platform.name}.symbols`)], { stdio: 'inherit' });
    fs.rmSync(path.join(dir, 'orb.pdb'), { force: true });

    const addons = [
      [platform.node, 'kernel.node', 'kernel-node', 'orbital_node.pdb'],
    ];
    for (const [file, outName, label, pdb] of addons) {
      const dest = path.join(dir, outName);
      fs.copyFileSync(built(from, platform.addonBuild, platform.addonTarget, profile, file), dest);
      if (platform.exe) fs.copyFileSync(built(from, platform.addonBuild, platform.addonTarget, profile, pdb), path.join(dir, `${path.parse(outName).name}.pdb`));
      execFileSync('bash', [splitSymbols, dest, path.join(symbols, `orb-${platform.name}.symbols.${label}`)], { stdio: 'inherit' });
      fs.rmSync(path.join(dir, `${path.parse(outName).name}.pdb`), { force: true });
    }
    fs.writeFileSync(path.join(dir, 'package.json'), `${JSON.stringify(platformManifest(platform, version, reads, ir), null, 2)}\n`);
    for (const file of LEGAL) fs.copyFileSync(path.join(repo, file), path.join(dir, file));

    if (platform.exe) {
      execFileSync('zip', ['-j', '-q', path.join(archives, `orb-${platform.name}.zip`), orb, ...LEGAL.map((file) => path.join(dir, file))]);
    } else {
      execFileSync('tar', ['-czf', path.join(archives, `orb-${platform.name}.tar.gz`), '-C', dir, 'orb', ...LEGAL]);
    }
  }

  const wrapperSource = path.join(repo, 'cli', 'npm');
  const wrapper = path.join(packages, 'orb');
  fs.cpSync(wrapperSource, wrapper, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(wrapperSource, 'package.json'), 'utf8'));
  fs.writeFileSync(path.join(wrapper, 'package.json'), `${JSON.stringify(wrapperManifest(manifest, version), null, 2)}\n`);
  console.log(`staged orb ${version} (language ${reads}) into ${out}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  stage(parseArgs(process.argv.slice(2)));
}
