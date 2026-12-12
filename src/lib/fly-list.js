export function listKey(productId, options = {}) {
  return JSON.stringify([String(productId), Object.entries(options).filter(([,value]) => value).sort(([a], [b]) => a.localeCompare(b))]);
}
export function addToList(entries, fly, options = {}) {
  const selected = Object.fromEntries(Object.entries(options).filter(([,value]) => value));
  const key = listKey(fly.productId, selected);
  if (entries.some(entry => entry.key === key)) return entries;
  return [...entries, { key, productId: String(fly.productId), name: fly.name, image: fly.colors?.find(color => color.name === selected.Color)?.image ?? fly.image, options: selected }];
}

// Use the same concrete selection when displaying saved state and opening Add.
export function variantOptions(fly, initialOptions = {}) {
  return Object.fromEntries(Object.entries(fly.options ?? {}).filter(([,values]) => values.length > 0)
    .map(([label, values]) => [label, values.includes(initialOptions[label]) ? initialOptions[label] : values[0]]));
}
export function hasSavedVariant(entries, productId, options) {
  const key = listKey(productId, options);
  return entries.some(entry => entry.key === key);
}
