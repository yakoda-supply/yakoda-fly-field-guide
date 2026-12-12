import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseProduct, eligibleHandles } from '../sync-content.mjs';

const root = new URL('../../', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('public/content/catalog.json', root), 'utf8'));

test('sample is complete and all local photographs match their provenance hashes', async () => {
  assert.ok(catalog.flies.length >= 6);
  assert.equal(new Set(catalog.flies.map(fly => fly.id)).size, catalog.flies.length);
  for (const fly of catalog.flies) {
    assert.ok(fly.productTitle);
    assert.ok(Array.isArray(fly.description) && Array.isArray(fly.fishingTips));
    assert.ok(fly.attributes && typeof fly.attributes === 'object');
    assert.match(fly.image.path, /^media\/images\/[\w-]+\.(jpg|jpeg|png|webp)$/);
    const bytes = await readFile(new URL(`public/${fly.image.path}`, root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), fly.image.sha256);
    assert.ok(fly.image.width > 0 && fly.image.height > 0);
  }
});

test('expanded import includes only collection members sold as 2-packs or 3-packs', () => {
  const products = [
    {handle: 'original', title: 'Yakoda Original (3-Pack)'},
    {handle: 'essential', title: 'Essential (2-Pack)'},
    {handle: 'assortment', title: 'Dirty Dozen'},
    {handle: 'other', title: 'Other (3-Pack)'},
  ];
  assert.deepEqual(eligibleHandles(products, [products[0], products[2]], [products[1], products[0]]), ['original', 'essential']);
});

test('Chimera preserves source colors, guide attributes and three recommended pairings', () => {
  const chimera = catalog.flies.find(fly => fly.id === 'yakoda-chimera-3-pack');
  assert.deepEqual(chimera.options.Color, ['Cinnamon', 'Purple', 'Black']);
  assert.deepEqual(chimera.attributes['Insect Imitation'], ['Hopper', 'Beetle', 'Ant', 'Caddis']);
  assert.equal(chimera.pairings.length, 3);
  assert.ok(chimera.pairings.some(pair => pair.name.includes('Funky P')));
  assert.ok(chimera.pairings.some(pair => pair.name.includes('Hot Wire')));
  assert.ok(chimera.pairings.some(pair => pair.name.includes('Purple Reign')));
});

test('importer rejects changed markup instead of silently publishing an empty guide', () => {
  assert.throws(() => parseProduct('<html></html>', 'test'), /embedded product data missing/);
  const product = JSON.stringify({handle: 'test'});
  assert.throws(() => parseProduct(`<script id="back-in-stock-helper">_BISConfig.product = ${product};</script>`, 'test'), /incomplete Field Guide/);
});

test('every source color has a verified local variant photograph', async () => {
  for (const fly of catalog.flies) {
    assert.deepEqual(fly.colors.map(color => color.name), fly.options.Color ?? []);
    for (const color of fly.colors) {
      assert.ok(color.variantId);
      assert.match(color.image.path, /^media\/images\/[\w-]+\.(jpg|jpeg|png|webp)$/);
      const bytes = await readFile(new URL(`public/${color.image.path}`, root));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), color.image.sha256);
    }
  }
  const chimera = catalog.flies.find(fly => fly.id === 'yakoda-chimera-3-pack');
  assert.equal(new Set(chimera.colors.map(color => color.image.path)).size, 3);
});

test('color mapping follows option position and tolerates a size without a photo', async () => {
  const { colorPhotographs } = await import('../sync-content.mjs');
  const image = {src: '//yakodasupply.com/blue.jpg', width: 1400, height: 1050};
  const product = {handle: 'test', options: ['Size', 'Color'], variants: [
    {id: 1, options: ['12', 'Blue']},
    {id: 2, options: ['14', 'Blue'], featured_image: image},
  ]};
  assert.deepEqual(colorPhotographs(product), [{name:'Blue',variantId:'2',...image}]);
  product.variants.push({id:3,options:['12','Red']});
  assert.throws(() => colorPhotographs(product), /missing variant photograph for Red/);
});

 test('expanded parsing preserves missing guide content without inventing facts', () => {
  const product = {handle: 'partial', id: 123, title: 'Real Fly (2-Pack)', tags: [], options: ['Size'], variants: [{options: ['8']}], featured_image: '//yakodasupply.com/fly.jpg', media: [{src: '//yakodasupply.com/fly.jpg', media_type: 'image', width: 1400, height: 1050}]};
  const html = `<script id="back-in-stock-helper">_BISConfig.product = ${JSON.stringify(product)};</script>`;
  const fly = parseProduct(html, 'partial', {allowIncomplete: true});
  assert.equal(fly.name, product.title);
  assert.deepEqual(fly.description, []);
  assert.deepEqual(fly.fishingTips, []);
  assert.deepEqual(fly.attributes, {});
  assert.deepEqual(fly.options, {Size: ['8']});
  assert.throws(() => parseProduct(html, 'partial'), /incomplete Field Guide/);
});
