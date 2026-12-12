import test from 'node:test';
import assert from 'node:assert/strict';
import { collectionLabels, hasSourceTag, flyTypeTag } from '../../src/lib/catalog-tags.js';

test('collection labels use exact source tags, not assortment names', () => {
  assert.deepEqual(collectionLabels({sourceTags: ['originals', 'Summer Essentials', 'Dirty Dozen: Essentials 1']}), ['originals']);
  assert.deepEqual(collectionLabels({sourceTags: ['Essentials']}), ['essentials']);
  assert.deepEqual(collectionLabels({}), []);
});

test('fly type navigation includes shared tags across primary classifications', () => {
  const fly = {type: 'Streamers', sourceTags: ['nymph', 'streamer']};
  assert.ok(hasSourceTag(fly, flyTypeTag('Nymphs')));
  assert.ok(hasSourceTag(fly, flyTypeTag('Streamers')));
  assert.equal(hasSourceTag(fly, flyTypeTag('Dry flies')), false);
});
