import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export default function offlineBuild() {
  let output;
  return {
    name: 'yakoda-offline', apply: 'build',
    configResolved(config) { output = path.resolve(config.root, config.build.outDir); },
    async closeBundle() {
      async function walk(directory, prefix = '') {
        const files = [];
        for (const item of await readdir(directory, { withFileTypes: true })) {
          const name = prefix + item.name;
          if (item.isDirectory()) files.push(...await walk(path.join(directory, item.name), name + '/'));
          else if (!['sw.js', '_headers'].includes(name)) files.push(name);
        }
        return files;
      }
      const files = await walk(output);
      const assets = await Promise.all(files.sort().map(async url => ({ url, hash: hash(await readFile(path.join(output, url))) })));
      const template = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
      const version = hash(template + JSON.stringify(assets)).slice(0, 20);
      await writeFile(path.join(output, 'sw.js'), template.replace('__OFFLINE_CONFIG__', JSON.stringify({ version, assets })));
    },
  };
}
