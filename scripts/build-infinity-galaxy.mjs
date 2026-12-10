import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { portableDocument } from '../src/ui/infinity-galaxy/portable/document.ts';

const root = new URL('../', import.meta.url);
const built = await build({
  root: fileURLToPath(root),
  configFile: false,
  plugins: [react()],
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    lib: {
      entry: fileURLToPath(
        new URL('src/ui/infinity-galaxy/portable/entry.tsx', root),
      ),
      formats: ['iife'],
      name: 'InfinityGalaxyPreview',
    },
    target: 'es2023',
    write: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    assetsInlineLimit: 1000000,
  },
});
const outputs = (Array.isArray(built) ? built : [built]).flatMap(
  (result) => result.output,
);
const chunks = outputs.filter((o) => o.type === 'chunk');
const styles = outputs.filter(
  (o) => o.type === 'asset' && o.fileName.endsWith('.css'),
);
if (chunks.length !== 1 || styles.length !== 1 || outputs.length !== 2)
  throw new Error(
    'Unbundled portable resources: ' +
      outputs.map((o) => o.fileName).join(', '),
  );
const notices = await readFile(
  new URL('public/THIRD_PARTY_NOTICES.txt', root),
  'utf8',
);
const license = await readFile(new URL('LICENSE', root), 'utf8');
const html = portableDocument(
  {
    js: chunks[0].code,
    css: styles[0].source,
    licenses: notices + '\n\n' + license,
  },
  'el-GR',
  null,
);
const directory = resolve(
  process.argv[2] ?? fileURLToPath(new URL('.cache/galaxy-delivery/', root)),
);
await mkdir(directory, { recursive: true });
await writeFile(join(directory, 'Infinity-Galaxy.html'), html, 'utf8');
console.log('Portable game size:', Buffer.byteLength(html), 'bytes');
