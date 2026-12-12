import test from 'node:test';
import assert from 'node:assert/strict';
import { applicableFilter, matchesFilters, toggleFilter } from '../../src/lib/collection-filters.js';
const collection = {label:'Collection', value:'Essentials', sourceTag:'essentials'};
const creek = {label:'Type of Water', value:'Creek'};
const river = {label:'Type of Water', value:'River'};
const caddis = {label:'Insect Imitation', value:'Caddis'};
const midge = {label:'Insect Imitation', value:'Midge'};
const fly = {type:'Nymphs', sourceTags:['essentials'], attributes:{'Type of Water':['River'], 'Insect Imitation':['Midge']}};
test('filters match either value per group and require every group and fly category', () => {
  assert.equal(matchesFilters(fly, 'All flies', [collection, creek, river, caddis, midge]), true);
  assert.equal(matchesFilters(fly, 'Nymphs', [collection, creek, river, midge]), true);
  assert.equal(matchesFilters(fly, 'Dry flies', [collection, river, midge]), false);
  assert.equal(matchesFilters(fly, 'All flies', [collection, creek, caddis, midge]), false);
  assert.equal(matchesFilters(fly, 'All flies', [collection, river, caddis]), false);
  assert.equal(matchesFilters({...fly,sourceTags:['originals']}, 'All flies', [collection, river, midge]), false);
});
test('toggle preserves other selections and removes only the matching chip', () => {
  const selected = [collection, creek, midge];
  assert.deepEqual(toggleFilter(selected, river), [...selected, river]);
  assert.deepEqual(toggleFilter(selected, {...creek}), [collection, midge]);
  assert.equal(matchesFilters(fly, 'Nymphs', []), true);
});

test('collection selections replace each other while retaining attribute filters', () => {
  const originals = {label:'Collection', value:'Originals', sourceTag:'originals'};
  assert.deepEqual(toggleFilter([collection, creek, midge], originals), [creek, midge, originals]);
  assert.deepEqual(toggleFilter([creek, originals], originals), [creek]);
});

test('life stage availability follows the main fly category', () => {
  const adult = {label:'Insect Life Stage',value:'Adult'};
  const pupa = {label:'Insect Life Stage',value:'Pupa'};
  assert.equal(applicableFilter('All flies', adult), true);
  assert.equal(applicableFilter('Nymphs', adult), false);
  assert.equal(applicableFilter('Nymphs', pupa), true);
  for (const type of ['Dry flies', 'Streamers']) {
    assert.equal(applicableFilter(type, adult), false);
    assert.equal(applicableFilter(type, pupa), false);
    assert.equal(applicableFilter(type, creek), true);
  }
  assert.deepEqual([collection, creek, adult, pupa].filter(filter => applicableFilter('Nymphs', filter)), [collection, creek, pupa]);
});
