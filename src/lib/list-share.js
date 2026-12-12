const heading = 'Yakoda Fly Field Guide\nMy list';
const bytes = text => new TextEncoder().encode(text).length;

export function sharePages(entries, maxBytes = 650) {
  const blocks = entries.map((entry, index) => {
    const options = Object.entries(entry.options).filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value.replace(/\s*\(3-pack\)/i, '')}`);
    return `${index + 1}. ${entry.name}\n${options.join('\n') || 'Fly only — no variant preference'}`;
  });
  const pages = [];
  let page = [];
  for (const block of blocks) {
    if (page.length && bytes([...page, block].join('\n\n')) > maxBytes) {
      pages.push(page.join('\n\n'));
      page = [];
    }
    page.push(block);
  }
  if (page.length) pages.push(page.join('\n\n'));
  return pages.map((body, index) => `${heading}${pages.length > 1 ? ` — part ${index + 1} of ${pages.length}` : ''}\n\n${body}`);
}
