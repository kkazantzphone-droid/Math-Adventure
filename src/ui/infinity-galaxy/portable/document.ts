import type { PrototypeLocale } from '../../../presentation/localisation/locales';

export interface PortableAssets {
  readonly css: string;
  readonly licenses: string;
  readonly js: string;
}

/** Rebuild a fresh document from the three bundled resources. The current DOM
 * can contain a pasted code, a file name or an extension's UI. None of those
 * belong in a saved game. Only the canonical position and UI locale vary. */
export function portableDocument(
  assets: PortableAssets,
  locale: PrototypeLocale,
  code: string | null,
): string {
  let marker = '';
  if (code !== null) {
    if (
      code.length > 32 ||
      !/^(?:IG1-[HV]|IG2-E|IG3-[TG])-/.test(code) ||
      /[^A-Z0-9-]/.test(code)
    )
      throw new RangeError('invalid_checkpoint');
    marker = `<!--INFINITY-GALAXY-CHECKPOINT:${code}-->\n`;
  }
  const csp =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  return `<!doctype html>
${marker}<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="color-scheme" content="dark"><title>Infinity Galaxy</title><style id="galaxy-style">${assets.css.replace(/<\/style/gi, '<\\/style')}</style></head>
<body><div id="game"></div><script type="text/plain" id="licenses">${assets.licenses.replace(/<\/script/gi, '<\\/script')}</script><script id="galaxy-bundle">${assets.js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
}
