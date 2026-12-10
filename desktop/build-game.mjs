import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const root = new URL('../', import.meta.url);
const target = process.argv[2];
if (!target) throw new Error('Provide the output path for the embedded game');
const built = await build({
  configFile: false,
  root: fileURLToPath(root),
  plugins: [react()],
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    lib: {
      entry: fileURLToPath(
        new URL('src/ui/infinity-galaxy/desktop/entry.tsx', root),
      ),
      formats: ['iife'],
      name: 'MathAdventureGame',
    },
    target: 'es2023',
    write: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    assetsInlineLimit: 2000000,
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
    'The desktop game must contain exactly one script and one stylesheet',
  );
const js = chunks[0].code.replace(/<\/script/gi, '<\\/script');
const digest = createHash('sha256').update(js).digest('base64');
const css = styles[0].source.replace(/<\/style/gi, '<\\/style');
const policy = `default-src 'none'; script-src 'sha256-${digest}'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'`;
const html = `<!doctype html>
<html lang="el-GR"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="dark"><title>Math Adventure</title><style>${css}</style></head>
<body><div id="game"></div><script>${js}</script></body></html>`;
await writeFile(target, html, 'utf8');
