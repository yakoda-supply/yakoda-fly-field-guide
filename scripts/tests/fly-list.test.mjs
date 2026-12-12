import test from 'node:test';
import assert from 'node:assert/strict';
import { addToList, listKey, hasSavedVariant, variantOptions } from '../../src/lib/fly-list.js';

test('fly-only and variant picks remain distinct, exact duplicates are ignored', () => {
  const fly = {productId: '1', name: 'Test fly', image: {path: 'hero.jpg'}, colors: [{name:'Purple',image:{path:'purple.jpg'}}]};
  let entries = addToList([], fly);
  entries = addToList(entries, fly, {Color:'Purple', Size:'14'});
  assert.equal(entries.length, 2);
  assert.deepEqual(entries[0].options, {});
  assert.equal(entries[1].image.path, 'purple.jpg');
  assert.equal(addToList(entries, fly, {Size:'14',Color:'Purple'}), entries);
  assert.equal(listKey('1', {Color:''}), listKey('1', {}));
});

test('a recommended fly without imported media or options can be saved', () => {
  const [entry] = addToList([], {productId: '2', name: 'Recommended fly'});
  assert.equal(entry.name, 'Recommended fly');
  assert.deepEqual(entry.options, {});
});

test('detail saved state distinguishes selected color and size and shares add-dialog defaults', () => {
  const fly = {productId:'123',name:'Micro Bugger',options:{Color:['Purple','Orange'],Size:['10','12']}};
  let entries = addToList([],fly,{Color:'Purple',Size:'10'});
  assert.equal(hasSavedVariant(entries,'123',variantOptions(fly,{Color:'Purple'})),true);
  assert.equal(hasSavedVariant(entries,'123',variantOptions(fly,{Color:'Orange'})),false);
  assert.equal(hasSavedVariant(entries,'123',variantOptions(fly,{Color:'Purple',Size:'12'})),false);
  entries = addToList(entries,fly,variantOptions(fly,{Color:'Orange'}));
  assert.equal(entries.length,2);
  assert.equal(hasSavedVariant(entries,'123',variantOptions(fly,{Color:'Orange'})),true);
});
