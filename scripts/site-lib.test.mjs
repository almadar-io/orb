import { test } from 'node:test';
import assert from 'node:assert/strict';
import { posterSources, releaseOverrides } from './site-lib.mjs';

const tourTrait = (name, from, config) => ({
  name,
  sourceBehavior: { behavior: from, alias: 'Demo', originalName: 'DemoTour' },
  config: Object.fromEntries(Object.entries(config).map(([k, v]) => [k, { default: v }])),
});
const site = (...traits) => ({ orbitals: [{ name: 'Home', traits }] });
const none = () => false;

test('an image-presented demo asks for its source behavior to be captured, once', () => {
  const schema = site(
    tourTrait('CrmEN', 'almadar-behaviors/std-demo-crm', { presentation: 'image', poster: '/posters/crm.webp' }),
    tourTrait('CrmAR', 'almadar-behaviors/std-demo-crm', { presentation: 'image', poster: '/posters/crm.webp' }),
  );
  assert.deepEqual(posterSources(schema, none), ['almadar-behaviors/std-demo-crm']);
});

test('control: a live demo is not captured even when it declares a poster', () => {
  const schema = site(tourTrait('Crm', 'almadar-behaviors/std-demo-crm', { presentation: 'live', poster: '/posters/crm.webp' }));
  assert.deepEqual(posterSources(schema, none), []);
});

test('a poster already on disk is not recaptured; a missing dark variant is', () => {
  const have = (p) => p === '/posters/crm.webp';
  const schema = site(
    tourTrait('Crm', 'almadar-behaviors/std-demo-crm', { presentation: 'image', poster: '/posters/crm.webp' }),
    tourTrait('Shop', 'almadar-behaviors/std-demo-shop', { presentation: 'image', poster: '/posters/crm.webp', posterDark: '/posters/shop-dark.webp' }),
  );
  assert.deepEqual(posterSources(schema, have), ['almadar-behaviors/std-demo-shop']);
});

test('edge: an image demo with no poster is refused, naming the trait', () => {
  assert.throws(() => posterSources(site(tourTrait('Crm', 'x', { presentation: 'image', poster: '' })), none), /Crm/);
});

test('edge: an image demo that is not composed from a behavior is refused', () => {
  const schema = site({ name: 'Inline', config: { presentation: { default: 'image' }, poster: { default: '/p.webp' } } });
  assert.throws(() => posterSources(schema, none), /Inline/);
});

test('the generated app is held to the installed release for every @almadar package it names', () => {
  const manifests = [{ dependencies: { '@almadar/core': '^11.8.0', react: '^18.0.0' } }, { devDependencies: { '@almadar/std': '^17.6.0', '@almadar/kernel': '^19.6.0' } }];
  assert.deepEqual(releaseOverrides({ '@almadar/core': '11.9.0', '@almadar/std': '17.7.0' }, manifests), { '@almadar/core': '11.9.0', '@almadar/std': '17.7.0' });
});

test('control: a package the site did not install keeps the generated range', () => {
  assert.deepEqual(releaseOverrides({}, [{ dependencies: { '@almadar/kernel': '^19.6.0' } }]), {});
});
