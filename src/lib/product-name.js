export function productName(title) {
  return title.replace(/^Yakoda\s+/i, '').replace(/\s*\(?[23]-pack\)?\s*$/i, '').trim();
}
