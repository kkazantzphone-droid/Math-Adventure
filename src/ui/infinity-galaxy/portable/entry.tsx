import { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  decodeCheckpoint,
  type GalaxyCheckpoint,
} from '../../../domain/infinity-galaxy/checkpoint';
import { flightSaveCopy } from '../../../presentation/localisation/flight-save-copy';
import { galaxyCopy } from '../../../presentation/localisation/infinity-galaxy-copy';
import {
  isPrototypeLocale,
  type PrototypeLocale,
} from '../../../presentation/localisation/locales';
import { InfinityGalaxy } from '../InfinityGalaxy';
import { readFlightFile } from '../flight-save-file';
import { portableDocument } from './document';
import '../../styles.css';
import './portable.css';

const languages = {
  'el-GR': {
    name: 'Ελληνικά',
    menu: 'Γλώσσα',
    start: 'Νέα αποστολή',
    resume: 'Συνέχισε την πτήση',
  },
  'en-GB': {
    name: 'English',
    menu: 'Language',
    start: 'New mission',
    resume: 'Continue flight',
  },
  'de-DE': {
    name: 'Deutsch',
    menu: 'Sprache',
    start: 'Neue Mission',
    resume: 'Flug fortsetzen',
  },
};

function bundledText(selector: string) {
  const contents = document.querySelector(selector)?.textContent;
  if (!contents) throw new Error('incomplete_game_file');
  return contents;
}

const assets = {
  css: bundledText('head > style#galaxy-style'),
  licenses: bundledText('body > script#licenses[type="text/plain"]'),
  js: bundledText('body > script#galaxy-bundle'),
};
const header = document.doctype?.nextSibling;
const marker = 'INFINITY-GALAXY-CHECKPOINT:';
const initialCode =
  header?.nodeType === Node.COMMENT_NODE && header.nodeValue?.startsWith(marker)
    ? header.nodeValue.slice(marker.length)
    : null;
const initialCheckpoint = decodeCheckpoint(initialCode);
const invalidFile = initialCode !== null && initialCheckpoint === null;
const initialLocale = document.documentElement.lang;

export function Adventure() {
  const [locale, setLocale] = useState<PrototypeLocale>(
    isPrototypeLocale(initialLocale) ? initialLocale : 'el-GR',
  );
  const [checkpoint, setCheckpoint] = useState(initialCheckpoint);
  const [run, setRun] = useState(0);
  const [screen, setScreen] = useState<'flight' | 'menu' | 'invalid'>(
    invalidFile ? 'invalid' : 'flight',
  );
  const playing = screen === 'flight';
  const [loadError, setLoadError] = useState(invalidFile);
  const loadRequest = useRef(0);
  const picker = useRef<HTMLInputElement>(null);
  const flightHeading = useRef<HTMLHeadingElement>(null);
  const titleHeading = useRef<HTMLHeadingElement>(null);
  const copy = flightSaveCopy(locale);
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.title = galaxyCopy(locale).title;
  }, [locale]);
  useLayoutEffect(() => {
    (playing ? flightHeading : titleHeading).current?.focus({
      preventScroll: true,
    });
  }, [playing, run]);

  function resume() {
    loadRequest.current++;
    setLoadError(false);
    setScreen('flight');
  }
  function enter(newCheckpoint: GalaxyCheckpoint | null) {
    setCheckpoint(newCheckpoint);
    setRun((previous) => previous + 1);
    resume();
  }
  async function load(file: File) {
    const request = ++loadRequest.current;
    const selected = await readFlightFile(file).catch(() => null);
    if (request !== loadRequest.current) return;
    if (selected) enter(selected);
    else setLoadError(true);
  }

  return (
    <main className="portable">
      <label className="portable-language">
        <span>{languages[locale].menu}</span>
        <select
          value={locale}
          onChange={(event) => {
            const next = event.currentTarget.value;
            if (isPrototypeLocale(next)) setLocale(next);
          }}
        >
          {Object.entries(languages).map(([value, language]) => (
            <option key={value} value={value} lang={value}>
              {language.name}
            </option>
          ))}
        </select>
      </label>
      <div hidden={!playing}>
        <InfinityGalaxy
          key={run}
          uiLocale={locale}
          instructionLocale={locale}
          {...(checkpoint ? { initialCheckpoint: checkpoint } : {})}
          portableSave={(code: string) => {
            if (!decodeCheckpoint(code)) throw new Error('invalid_checkpoint');
            return new Blob([portableDocument(assets, locale, code)], {
              type: 'text/html;charset=utf-8',
            });
          }}
          disabled={!playing}
          onExit={() => setScreen('menu')}
          headingLevel={1}
          headingRef={flightHeading}
        />
      </div>
      {!playing && (
        <section className="portable-return">
          <h1 ref={titleHeading} tabIndex={-1}>
            {galaxyCopy(locale).title}
          </h1>
          {screen === 'menu' && (
            <button type="button" onClick={resume}>
              {languages[locale].resume}
            </button>
          )}
          <button type="button" onClick={() => picker.current?.click()}>
            {copy.open}
          </button>
          <input
            ref={picker}
            type="file"
            accept=".html,.txt"
            hidden
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) void load(file);
            }}
          />
          <button type="button" onClick={() => enter(null)}>
            {languages[locale].start}
          </button>
          {loadError && <p role="status">{copy.invalid}</p>}
        </section>
      )}
    </main>
  );
}
const game = document.getElementById('game');
if (game) createRoot(game).render(<Adventure />);
