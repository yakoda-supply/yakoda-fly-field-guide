import { hasSourceTag } from './catalog-tags.js';

export const sameFilter = (a, b) => a.label === b.label && a.value === b.value;
export function toggleFilter(filters, next) {
  return filters.some(filter => sameFilter(filter, next))
    ? filters.filter(filter => !sameFilter(filter, next))
    : [...filters.filter(filter => !next.sourceTag || !filter.sourceTag), next];
}

// Match any selected value within a category, and every selected category.
export function matchesFilters(fly, type, filters) {
  if (type !== 'All flies' && fly.type !== type) return false;
  const groups = new Map();
  for (const filter of filters) {
    const key = filter.sourceTag ? 'Collection' : filter.label;
    groups.set(key, [...(groups.get(key) ?? []), filter]);
  }
  return [...groups.values()].every(group => group.some(filter => filter.sourceTag
    ? hasSourceTag(fly, filter.sourceTag)
    : fly.attributes[filter.label]?.includes(filter.value)));
}

export function applicableFilter(type, filter) {
  if (filter.label !== 'Insect Life Stage') return true;
  if (['Dry flies', 'Streamers'].includes(type)) return false;
  return type !== 'Nymphs' || filter.value.toLowerCase() !== 'adult';
}
