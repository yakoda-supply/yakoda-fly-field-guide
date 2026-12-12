import { addToList } from './fly-list.js';
import { productName } from './product-name.js';

const MAX_ENTRIES = 200;
const MAX_PAYLOAD = 50000;
export function encodeList(entries) {
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES) throw new Error('List too long');
  const data = JSON.stringify([1, entries.map(entry => [String(entry.productId), entry.options ?? {}])]);
  return btoa(Array.from(new TextEncoder().encode(data), byte => String.fromCharCode(byte)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decodeList(payload) {
  if (!payload || payload.length > MAX_PAYLOAD || !/^[\w-]+$/.test(payload)) throw new Error('Invalid list link');
  const encoded = payload.replaceAll('-','+').replaceAll('_','/');
  const raw = atob(encoded + '='.repeat((4 - encoded.length % 4) % 4));
  const data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(raw, char => char.charCodeAt(0))));
  if (!Array.isArray(data) || data.length !== 2 || data[0] !== 1 || !Array.isArray(data[1]) || data[1].length > MAX_ENTRIES) throw new Error('Unsupported list link');
  return data[1].map(item => {
    if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== 'string' || !/^\d{1,24}$/.test(item[0]) || !item[1] || Array.isArray(item[1]) || typeof item[1] !== 'object') throw new Error('Invalid list entry');
    const options = Object.entries(item[1]);
    if (options.length > 6 || options.some(([key,value]) => !['Color','Size'].includes(key) || typeof value !== 'string' || value.length > 120)) throw new Error('Invalid preferences');
    return {productId:item[0], options:Object.fromEntries(options)};
  });
}
export function listLink(entries, baseUrl) {
  const url = new URL(baseUrl);
  if (url.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(url.hostname)) throw new Error('Invalid guide address');
  url.hash = 'list=' + encodeList(entries);
  return url.href;
}
export function productLink(fly) {
  try {
    const url = new URL(fly?.source?.url);
    return url.protocol === 'https:' && ['yakodasupply.com','www.yakodasupply.com','yakoda.com','www.yakoda.com'].includes(url.hostname) && url.pathname.startsWith('/products/') ? url.href : null;
  } catch { return null; }
}
export function resolveList(items, flies) {
  let entries = [];
  for (const item of items) {
    const fly = flies.find(fly => String(fly.productId) === item.productId);
    const pairing = !fly && flies.flatMap(fly => fly.pairings ?? []).find(pair => String(pair.productId) === item.productId);
    const source = fly ? {...fly,name:productName(fly.productTitle)} : {productId:item.productId,name:pairing ? productName(pairing.name) : 'Pattern no longer in the guide'};
    entries = addToList(entries, source, item.options);
  }
  return entries;
}
