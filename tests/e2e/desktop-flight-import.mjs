// Run with node --test tests/e2e/desktop-flight-import.mjs and installed Chrome.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

test('a saved ship previews imports and preserves its route until confirmation', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'math-adventure-import-'));
  const document = join(directory, 'game.html');
  t.after(async () => {
    await unlink(document).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    await rmdir(directory);
  });
  const builder = fileURLToPath(
    new URL('../../desktop/build-game.mjs', import.meta.url),
  );
  execFileSync(process.execPath, [builder, document]);
  const html = await readFile(document);
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const context = await browser.newContext({ offline: true });
  const origin = 'https://game.math-adventure.invalid/index.html';
  await context.route('**/*', (route) =>
    route.request().url() === origin
      ? route.fulfill({ contentType: 'text/html', body: html })
      : route.abort(),
  );
  const page = await context.newPage();
  await page.goto(origin);
  await page.locator('[data-desktop-locale]').selectOption('en-GB');
  await page.locator('[data-desktop-slot="comet"]').click();
  await page.locator('[data-desktop-new]').click();
  await page.locator('[data-desktop-save-state="saved"]').waitFor();
  const key = 'math-adventure.desktop.flight.v1.comet';
  const original = await page.evaluate(
    (k) => window.localStorage.getItem(k),
    key,
  );
  assert.equal(JSON.parse(original).code, 'IG1-H-0-D');
  const preview = page.locator('[data-flight-import-preview]');
  const codeInput = page.locator('[data-flight-code-input]');
  const submit = page.locator('[data-flight-code-load]');
  const openFile = (code) =>
    page.locator('[data-flight-open]').setInputFiles({
      name: 'fixture.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(code),
    });
  await page.locator('[data-flight-code-toggle]').click();
  await codeInput.fill('IG1-H-2-D');
  await submit.click();
  await preview.waitFor();
  assert.match(await preview.textContent(), /Your current flight · Comet/);
  assert.match(
    await preview.locator('[data-flight-import-current]').textContent(),
    /Star Harbour.*IG1-H-0-D/,
  );
  assert.match(
    await preview.locator('[data-flight-import-incoming]').textContent(),
    /Star Harbour.*IG1-H-2-D/,
  );
  assert.equal(
    await page.evaluate((k) => window.localStorage.getItem(k), key),
    original,
  );
  await preview.locator('[data-flight-import-cancel]').click();
  await preview.waitFor({ state: 'detached' });
  assert.equal(
    await page.evaluate((k) => window.localStorage.getItem(k), key),
    original,
  );

  await openFile('IG1-H-1-M');
  await preview.waitFor();
  await page.keyboard.press('Escape');
  await preview.waitFor({ state: 'detached' });
  assert.equal(await page.locator('[data-desktop-paused]').count(), 0);
  assert.equal(
    await page.evaluate((k) => window.localStorage.getItem(k), key),
    original,
  );
  await openFile('IG1-H-1-M');
  await preview.waitFor();
  assert.match(
    await preview.locator('[data-flight-import-incoming]').textContent(),
    /Spark Moon.*IG1-H-1-M/,
  );
  await preview.locator('[data-flight-import-confirm]').click();
  await page.locator('[data-flight-save-status="loaded"]').waitFor();
  const updated = await page.evaluate(
    (k) => window.localStorage.getItem(k),
    key,
  );
  assert.equal(JSON.parse(updated).code, 'IG1-H-1-M');
  await openFile('IG1-H-1-M');
  await page.locator('[data-flight-save-status="same"]').waitFor();
  assert.equal(await preview.count(), 0);
  assert.equal(
    await page.evaluate((k) => window.localStorage.getItem(k), key),
    updated,
  );

  await openFile('IG1-H-0-O');
  await preview.waitFor();
  const other = await context.newPage();
  await other.goto(origin);
  await other.evaluate(
    (k) => window.localStorage.setItem(k, '{"version":2}'),
    key,
  );
  await page.locator('[data-desktop-save-state="conflict"]').waitFor();
  await preview.waitFor({ state: 'detached' });
  assert.equal(
    await page.locator('[data-flight-open-button]').isDisabled(),
    true,
  );
  assert.equal(await page.locator('[data-flight-save]').isEnabled(), true);
  assert.equal(
    await page.evaluate((k) => window.localStorage.getItem(k), key),
    '{"version":2}',
  );
});
