import { test } from 'node:test';
import assert from 'node:assert/strict';
import { posterSources } from './site-lib.mjs';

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
