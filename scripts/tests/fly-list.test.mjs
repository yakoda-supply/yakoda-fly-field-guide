import test from 'node:test';
import assert from 'node:assert/strict';
import { addToList, listKey } from '../../src/lib/fly-list.js';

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
