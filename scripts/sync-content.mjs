// Maintainer-only importer. Nothing in this module runs in the browser.
import { load } from 'cheerio';
import { mkdir, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const handles = ['chimera', 'creeky-crawler', 'funky-p', 'purple-reign', 'micro-bugger', 'quick-caddis'].map(name => `yakoda-${name}-3-pack`);
const clean = text => text.replace(/\s+/g, ' ').trim();

export function eligibleHandles(allFlies, originals, essentials) {
  const members = new Set([...originals, ...essentials].map(product => product.handle));
  return [...new Set(allFlies.filter(product => members.has(product.handle) && /\([23]-pack\)\s*$/i.test(product.title)).map(product => product.handle))];
}

async function collectionProducts(handle) {
  const products = [];
  for (let page = 1; page <= 20; page++) {
    const data = await (await download(`https://yakodasupply.com/collections/${handle}/products.json?limit=250&page=${page}`)).json();
    if (!Array.isArray(data.products)) throw new Error(`${handle}: collection product feed missing`);
    products.push(...data.products);
    if (data.products.length < 250) return products;
  }
  throw new Error(`${handle}: collection pagination exceeded safety limit`);
}

export function colorPhotographs(product) {
  const index = product.options.findIndex(option => option.toLowerCase() === 'color');
  if (index < 0) return [];
  return [...new Set(product.variants.map(variant => variant.options[index]))].map(name => {
    const variants = product.variants.filter(variant => variant.options[index] === name);
    const variant = variants.find(item => item.featured_image?.src);
    if (!variant) throw new Error(`${product.handle}: missing variant photograph for ${name}`);
    const image = variant.featured_image;
    if (!image.width || !image.height) throw new Error(`Missing image dimensions for ${name}`);
    return { name, variantId: String(variant.id), src: image.src, width: image.width, height: image.height };
  });
}

export function parseProduct(html, handle, { allowIncomplete = false } = {}) {
  const $ = load(html);
  $('br').replaceWith(' ');
  // Parse JSON as data; never execute storefront scripts.
  const script = $('#back-in-stock-helper').text();
  const match = script.match(/_BISConfig\.product\s*=\s*(\{[^\n]+\})\s*;/);
  if (!match) throw new Error(`${handle}: embedded product data missing; inspect theme changes`);
  const product = JSON.parse(match[1]);
  if (product.handle !== handle) throw new Error('Unexpected product handle');
  const values = selector => $(selector).toArray().map(el => clean($(el).text())).filter(Boolean);
  const name = values('[class^="ai-fly-guide__fly-name-"]')[0];
  const description = values('[class^="ai-fly-guide__description-"] p');
  const fishingTips = values('[class^="ai-fly-guide__list-item-"]');
  const attributes = {};
  $('[class^="ai-fly-guide__spec-row-"]').each((_, el) => {
    const label = clean($(el).find('h4').text());
    attributes[label] = $(el).find('[class^="ai-fly-guide__badge-"]').toArray().map(el => clean($(el).text()));
  });
  if (!allowIncomplete && (!name || !description.length || !fishingTips.length || Object.keys(attributes).length !== 4)) {
    const error = new Error(`${handle}: incomplete Field Guide; refusing partial import`);
    error.code = 'INCOMPLETE_FIELD_GUIDE';
    throw error;
  }
  const tags = product.tags.map(tag => tag.toLowerCase());
  const type = tags.includes('dry fly') ? 'Dry flies' : tags.some(tag => tag.includes('streamer')) ? 'Streamers' : tags.some(tag => tag.includes('nymph')) ? 'Nymphs' : 'Other';
  const options = Object.fromEntries(product.options.map((option, index) => [option, [...new Set(product.variants.map(v => v.options[index]))]]));
  const pairings = $('[class^="ai-pair-it-with-card-"][data-product-id]').toArray().map(el => ({
    productId: $(el).attr('data-product-id'),
    name: clean($(el).find('h3').text()),
  }));
  const hero = product.media.find(media => media.src === product.featured_image);
  if (!hero || hero.media_type !== 'image') throw new Error(`${handle}: no product photograph`);
  if (!product.title) throw new Error(`${handle}: missing source product title`);
  return { id: handle, productId: String(product.id), name: name || product.title, productTitle: product.title, type, sourceTags: product.tags, description, fishingTips, attributes, options, pairings, colorSources: colorPhotographs(product), imageSource: hero.src, imageWidth: hero.width, imageHeight: hero.height };
}

async function download(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || !['yakodasupply.com', 'cdn.shopify.com'].includes(parsed.hostname)) throw new Error(`Unapproved source: ${url}`);
  const response = await fetch(parsed, { signal: AbortSignal.timeout(30000), redirect: 'error' });
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return response;
}

async function sync() {
  const flies = [];
  const fetchedAt = new Date().toISOString();
  let selectedHandles = handles;
  if (process.argv.includes('--expand')) {
    const collections = await Promise.all(['all-flies', 'yakoda-originals', 'yakoda-essentials'].map(collectionProducts));
    selectedHandles = eligibleHandles(...collections);
    if (!selectedHandles.length || handles.some(handle => !selectedHandles.includes(handle))) throw new Error('Collection discovery is incomplete; refusing to replace the current catalog');
    console.log(`Found ${selectedHandles.length} Originals / Essentials 2-packs and 3-packs.`);
  }
  for (const handle of selectedHandles) {
    const sourceUrl = `https://yakodasupply.com/products/${handle}`;
    const html = await (await download(sourceUrl)).text();
    const fly = parseProduct(html, handle, { allowIncomplete: process.argv.includes('--expand') });
    const images = new Map();
    async function saveImage(src, width, height, alt) {
      const imageUrl = new URL(src, sourceUrl).href;
      if (images.has(imageUrl)) return { ...images.get(imageUrl), alt };
      const response = await download(imageUrl);
      if (!response.headers.get('content-type')?.startsWith('image/')) throw new Error('Expected image response');
      const bytes = Buffer.from(await response.arrayBuffer());
      const hash = createHash('sha256').update(bytes).digest('hex');
      const extension = path.extname(new URL(imageUrl).pathname);
      if (!['.jpg', '.jpeg', '.png', '.webp'].includes(extension)) throw new Error('Unsupported photograph format');
      const localPath = `media/images/${handle}-${hash.slice(0,12)}${extension}`;
      await mkdir(path.join(root, 'public/media/images'), { recursive: true });
      await writeFile(path.join(root, 'public', localPath), bytes);
      const image = { path: localPath, alt, width, height, sourceUrl: imageUrl, sha256: hash };
      images.set(imageUrl, image);
      return image;
    }
    const { imageSource, imageWidth, imageHeight, colorSources, ...content } = fly;
    const image = await saveImage(imageSource, imageWidth, imageHeight, `${fly.name} — product photograph`);
    const colors = [];
    for (const color of colorSources) {
      colors.push({ name: color.name, variantId: color.variantId, image: await saveImage(color.src, color.width, color.height, `${fly.name} — ${color.name}`) });
    }
    flies.push({ ...content, image, colors, source: { url: sourceUrl, fetchedAt, htmlSha256: createHash('sha256').update(html).digest('hex') } });
    console.log(`${fly.name}: ${colors.length} colors, ${images.size} photographs`);
  }
  // Publish only after every included product and photograph succeeds.
  const catalog = path.join(root, 'public/content/catalog.json');
  await writeFile(`${catalog}.tmp`, `${JSON.stringify({ schemaVersion: 1, fetchedAt, flies }, null, 2)}\n`);
  await rename(`${catalog}.tmp`, catalog);
  console.log(`Imported ${flies.length} flies. Existing unused photos are retained; review before removing.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  sync().catch(error => { console.error(error.message); process.exitCode = 1; });
}
