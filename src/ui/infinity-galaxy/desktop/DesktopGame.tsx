import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  checkpointDifficulty,
  encodeCheckpoint,
  type GalaxyCheckpoint,
} from '../../../domain/infinity-galaxy/checkpoint';
import {
  beginExpedition,
  difficulties,
  type Difficulty,
} from '../../../domain/infinity-galaxy/expedition';
import { initialMission } from '../../../domain/infinity-galaxy/mission';
import { galaxyCopy } from '../../../presentation/localisation/infinity-galaxy-copy';
import { expeditionCopy } from '../../../presentation/localisation/expedition-copy';
import { tideglassCopy } from '../../../presentation/localisation/tideglass-copy';
import { campaignCopy } from '../../../presentation/localisation/galaxy-campaign-copy';
import {
  isPrototypeLocale,
  type PrototypeLocale,
} from '../../../presentation/localisation/locales';
import { InfinityGalaxy } from '../InfinityGalaxy';
import scoutArt from '../art/scout-ship.webp';
import { DesktopSound } from './DesktopSound';
import { desktopCopy } from './copy';
import {
  acquireSlot,
  readSlot,
  slotIds,
  slotKey,
  writeSlot,
  type Slot,
  type SlotId,
  type SlotLock,
} from './slots';
import './desktop.css';

const localeKey = 'math-adventure.desktop.language.v1';
type SaveState = 'saved' | 'manual' | 'failed' | 'conflict';
type MenuNotice = 'busy' | 'changed' | 'failed' | null;
type Flight = {
  id: SlotId | null;
  checkpoint: GalaxyCheckpoint;
  initial: GalaxyCheckpoint;
  difficulty: Difficulty;
  expected: string | null;
  lock: SlotLock | null;
  status: SaveState;
};
function localStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function preferredLocale(storage: Storage | null): PrototypeLocale {
  try {
    const saved = storage?.getItem(localeKey);
    if (isPrototypeLocale(saved)) return saved;
  } catch {
    /* The game can still run with a file or flight code. */
  }
  return 'el-GR';
}
function shelf(storage: Storage | null) {
  return {
    comet: readSlot(storage, 'comet'),
    moon: readSlot(storage, 'moon'),
    sun: readSlot(storage, 'sun'),
  };
}
function startPosition(
  mode: 'story' | 'worlds',
  difficulty: Difficulty,
): GalaxyCheckpoint {
  return mode === 'story'
    ? { kind: 'harbour', location: 'dock', mission: initialMission }
    : { kind: 'expedition', expedition: beginExpedition(difficulty) };
}
function slotCaption(slot: Slot, locale: PrototypeLocale) {
  const copy = desktopCopy(locale);
  if (slot.kind !== 'ready') return copy[slot.kind];
  const position = slot.checkpoint;
  if (position.kind === 'tideglass')
    return position.atGate
      ? expeditionCopy(locale).finale
      : tideglassCopy(locale).stageTitle[position.tideglass.stage];
  if (position.kind === 'harbour')
    return galaxyCopy(locale).destinations[position.location];
  if (position.kind === 'voyage')
    return (
      campaignCopy(locale).stops[position.voyage.sector + 1] ?? copy.rescue
    );
  const map = expeditionCopy(locale);
  const place = position.expedition.place;
  return place === 'hub'
    ? map.hub
    : place === 'ending'
      ? map.finale
      : map.worlds[place];
}

function Emblem({ id }: { readonly id: SlotId }) {
  return (
    <svg
      className="desktop-emblem"
      data-emblem={id}
      viewBox="0 0 56 56"
      aria-hidden="true"
    >
      {id === 'comet' && (
        <g>
          <path
            fill="currentColor"
            opacity=".55"
            d="m3 15 27 9-3 3zm4 13 23 1-3 5zM10 6l24 16-3 2z"
          />
          <path
            fill="currentColor"
            d="m36 17 2.8 7.5 8 .5-6.2 5.2 1.8 7.9-6.8-4.4-6.9 4.2 2-7.9-6.2-5.3 8.1-.3z"
          />
        </g>
      )}
      {id === 'moon' && (
        <g fill="currentColor">
          <path d="M37 9a20 20 0 1 0 9 31A18 18 0 0 1 37 9Z" />
          <path d="m41 15 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
        </g>
      )}
      {id === 'sun' && (
        <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <circle cx="28" cy="28" r="9" fill="currentColor" />
          <path d="M28 7v7m0 28v7M7 28h7m28 0h7M13 13l5 5m20 20 5 5m0-30-5 5M18 38l-5 5" />
        </g>
      )}
    </svg>
  );
}

export function DesktopGame() {
  const [storage] = useState(localStore);
  const [locale, setLocale] = useState(() => preferredLocale(storage));
  const [slots, setSlots] = useState(() => shelf(storage));
  const [selected, select] = useState<SlotId | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('explorer');
  const [replaceRaw, setReplaceRaw] = useState<string | null>(null);
  const [notice, setNotice] = useState<MenuNotice>(null);
  const [opening, setOpening] = useState(false);
  const [current, setCurrent] = useState<Pick<Flight, 'id' | 'initial'> | null>(
    null,
  );
  const playing = current !== null;
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [playDifficulty, setPlayDifficulty] = useState<Difficulty>('explorer');
  const [leaving, setLeaving] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [guestOffer, setGuestOffer] = useState(false);
  const [guestSetup, setGuestSetup] = useState(false);
  const live = useRef<Flight | null>(null);
  const ticket = useRef({ generation: 0 });
  const wasPlaying = useRef(false);
  const heroHeading = useRef<HTMLHeadingElement>(null);
  const gameHeading = useRef<HTMLHeadingElement>(null);
  const launchPanel = useRef<HTMLDivElement>(null);
  const leaveHeading = useRef<HTMLParagraphElement>(null);
  const pauseDialog = useRef<HTMLDialogElement>(null);
  const copy = desktopCopy(locale);
  const slot = selected ? slots[selected] : null;
  const protectedSlot = slot && !['empty', 'ready'].includes(slot.kind);
  const manualAvailable =
    guestOffer ||
    Object.values(slots).some(
      (entry) => !['ready', 'empty'].includes(entry.kind),
    );

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.title = galaxyCopy(locale).title;
  }, [locale]);
  useLayoutEffect(() => {
    if (wasPlaying.current === playing) return;
    wasPlaying.current = playing;
    (playing ? gameHeading : heroHeading).current?.focus({
      preventScroll: true,
    });
  }, [playing]);
  useLayoutEffect(() => {
    if (leaving) leaveHeading.current?.focus();
  }, [leaving]);
  useLayoutEffect(() => {
    if (selected || guestSetup)
      launchPanel.current?.scrollIntoView({
        block: 'nearest',
        behavior: 'instant',
      });
  }, [selected, guestSetup, replaceRaw]);
  useLayoutEffect(() => {
    if (!playing || leaving || paused) return;
    function pauseKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.repeat && !event.defaultPrevented) {
        event.preventDefault();
        setPaused(true);
      }
    }
    window.addEventListener('keydown', pauseKey);
    return () => window.removeEventListener('keydown', pauseKey);
  }, [playing, leaving, paused]);
  useLayoutEffect(() => {
    const dialog = pauseDialog.current;
    if (!paused || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [paused]);
  useLayoutEffect(() => {
    const lifetime = ticket.current;
    function externalChange(event: StorageEvent) {
      if (
        event.storageArea !== storage ||
        (event.key !== null && !slotIds.some((id) => slotKey(id) === event.key))
      )
        return;
      setSlots(shelf(storage));
      setReplaceRaw(null);
      const current = live.current;
      if (
        current?.id &&
        (event.key === null || event.key === slotKey(current.id)) &&
        event.newValue !== current.expected
      ) {
        current.status = 'conflict';
        setSaveState('conflict');
      } else if (!current) {
        setNotice('changed');
        select(null);
      }
    }
    window.addEventListener('storage', externalChange);
    return () => {
      window.removeEventListener('storage', externalChange);
      lifetime.generation++;
      live.current?.lock?.release();
    };
  }, [storage]);

  const storePosition = useCallback(
    (checkpoint: GalaxyCheckpoint) => {
      const session = live.current;
      if (!session) return;
      session.checkpoint = checkpoint;
      const level = checkpointDifficulty(checkpoint);
      if (level && session.difficulty !== level) {
        session.difficulty = level;
        setPlayDifficulty(session.difficulty);
      }
      if (!session.id || session.status === 'conflict') return;
      const result = writeSlot(
        storage,
        session.id,
        session.expected,
        session.difficulty,
        encodeCheckpoint(checkpoint),
      );
      if (result.kind === 'saved') session.expected = result.raw;
      session.status = result.kind;
      setSaveState(result.kind);
    },
    [storage],
  );

  function enter(session: Flight) {
    live.current = session;
    setLeaving(null);
    setPlayDifficulty(session.difficulty);
    setSaveState(session.status);
    setCurrent({ id: session.id, initial: session.initial });
    window.scrollTo(0, 0);
  }
  async function launch(mode: 'story' | 'worlds' | 'resume') {
    if (guestSetup && mode !== 'resume') {
      const checkpoint = startPosition(mode, difficulty);
      enter({
        id: null,
        checkpoint,
        initial: checkpoint,
        difficulty,
        expected: null,
        lock: null,
        status: 'manual',
      });
      return;
    }
    if (
      !selected ||
      !slot ||
      (slot.kind !== 'empty' && slot.kind !== 'ready') ||
      opening
    )
      return;
    if (slot.kind === 'ready' && mode !== 'resume' && replaceRaw !== slot.raw)
      return;
    if (mode === 'resume' && slot.kind !== 'ready') return;
    const generation = ++ticket.current.generation;
    setOpening(true);
    let lock: SlotLock | 'busy' | 'unavailable';
    try {
      lock = await acquireSlot(selected);
    } catch {
      lock = 'unavailable';
    }
    if (generation !== ticket.current.generation) {
      if (typeof lock === 'object') lock.release();
      return;
    }
    setOpening(false);
    if (typeof lock === 'string') {
      setNotice(lock === 'busy' ? 'busy' : 'failed');
      setGuestOffer(true);
      return;
    }
    const expected = slot.kind === 'ready' ? slot.raw : null;
    const level =
      mode === 'resume' && slot.kind === 'ready' ? slot.difficulty : difficulty;
    const checkpoint =
      mode === 'resume' && slot.kind === 'ready'
        ? slot.checkpoint
        : startPosition(mode === 'worlds' ? 'worlds' : 'story', level);
    const result = writeSlot(
      storage,
      selected,
      expected,
      level,
      encodeCheckpoint(checkpoint),
    );
    if (result.kind !== 'saved') {
      lock.release();
      setSlots(shelf(storage));
      setReplaceRaw(null);
      setNotice(result.kind === 'conflict' ? 'changed' : 'failed');
      setGuestOffer(true);
      return;
    }
    enter({
      id: selected,
      checkpoint,
      initial: checkpoint,
      difficulty: level,
      expected: result.raw,
      lock,
      status: 'saved',
    });
  }
  function returnToMenu() {
    live.current?.lock?.release();
    live.current = null;
    setPaused(false);
    setSlots(shelf(storage));
    setReplaceRaw(null);
    setGuestSetup(false);
    setNotice(null);
    setLeaving(null);
    setCurrent(null);
    window.scrollTo(0, 0);
  }
  function exitFlight() {
    const current = live.current;
    if (!current) return;
    storePosition(current.checkpoint);
    if (current.status === 'saved') returnToMenu();
    else {
      setPaused(false);
      setLeaving(encodeCheckpoint(current.checkpoint));
    }
  }
  function choose(id: SlotId) {
    const entry = slots[id];
    select(id);
    setReplaceRaw(null);
    setNotice(null);
    setGuestSetup(false);
    setDifficulty(entry.kind === 'ready' ? entry.difficulty : 'explorer');
  }
  return (
    <main className="desktop-game" lang={locale}>
      <header className="desktop-bar">
        <span className="desktop-brand">
          <span aria-hidden="true">✦</span> Math Adventure
        </span>
        <div className="desktop-tools">
          <DesktopSound locale={locale} />
          <label>
            <span>{copy.language}</span>
            <select
              data-desktop-locale
              value={locale}
              onChange={(event) => {
                const language = event.currentTarget.value;
                if (!isPrototypeLocale(language)) return;
                setLocale(language);
                try {
                  storage?.setItem(localeKey, language);
                } catch {
                  /* The language still changes for this visit. */
                }
              }}
            >
              <option value="el-GR" lang="el">
                Ελληνικά
              </option>
              <option value="en-GB" lang="en">
                English
              </option>
              <option value="de-DE" lang="de">
                Deutsch
              </option>
            </select>
          </label>
        </div>
      </header>
      {playing && current ? (
        <div className="desktop-play">
          <div
            className="desktop-slot-status"
            data-desktop-save-state={saveState}
            data-slot={current.id ?? 'guest'}
          >
            {current.id && (
              <>
                <Emblem id={current.id} />
                <strong>{copy.slots[current.id]}</strong>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{copy[saveState === 'failed' ? 'failed' : saveState]}</span>
            {saveState === 'failed' && (
              <button
                type="button"
                onClick={() => {
                  if (live.current) storePosition(live.current.checkpoint);
                }}
              >
                {copy.retry}
              </button>
            )}
            <button
              type="button"
              className="desktop-pause"
              data-desktop-pause
              onClick={() => setPaused(true)}
            >
              {copy.pause}
            </button>
          </div>
          {paused && (
            <dialog
              ref={pauseDialog}
              className="desktop-pause-dialog"
              data-desktop-paused
              aria-labelledby="desktop-paused-title"
              onCancel={(event) => {
                event.preventDefault();
                setPaused(false);
              }}
            >
              <h2 id="desktop-paused-title">{copy.paused}</h2>
              <p>{copy.controlHint}</p>
              <div className="desktop-actions">
                <button
                  type="button"
                  data-desktop-unpause
                  onClick={() => setPaused(false)}
                >
                  {copy.stay}
                </button>
                <button type="button" onClick={exitFlight}>
                  {copy.menu}
                </button>
              </div>
            </dialog>
          )}
          {leaving && (
            <section className="desktop-exit-warning">
              <p ref={leaveHeading} tabIndex={-1}>
                {copy.leaveWarning} <strong>{leaving}</strong>
              </p>
              <button type="button" onClick={() => setLeaving(null)}>
                {copy.stay}
              </button>
              <button type="button" onClick={returnToMenu}>
                {copy.menu}
              </button>
            </section>
          )}
          <InfinityGalaxy
            uiLocale={locale}
            instructionLocale={locale}
            initialCheckpoint={current.initial}
            difficulty={playDifficulty}
            onCheckpointChange={storePosition}
            onExit={exitFlight}
            disabled={paused || leaving !== null}
            headingLevel={1}
            headingRef={gameHeading}
          />
        </div>
      ) : (
        <div data-desktop-menu>
          <header className="desktop-hero">
            <div className="desktop-landscape" aria-hidden="true">
              <img src={scoutArt} alt="" />
            </div>
            <div className="desktop-heading">
              <h1 tabIndex={-1} ref={heroHeading}>
                {galaxyCopy(locale).title}
              </h1>
              <p>{copy.premise}</p>
            </div>
          </header>
          <section className="desktop-hangar" aria-labelledby="desktop-choose">
            <h2 id="desktop-choose">{copy.choose}</h2>
            <p>{copy.slotHint}</p>
            <div className="desktop-ships">
              {slotIds.map((id) => (
                <button
                  type="button"
                  className="desktop-slot"
                  key={id}
                  data-desktop-slot={id}
                  data-slot-kind={slots[id].kind}
                  aria-pressed={selected === id && !guestSetup}
                  disabled={opening}
                  onClick={() => choose(id)}
                >
                  <Emblem id={id} />
                  <span>
                    <strong>{copy.slots[id]}</strong>
                    <small>{slotCaption(slots[id], locale)}</small>
                  </span>
                </button>
              ))}
            </div>
            {notice && (
              <p className="desktop-notice" role="status">
                {copy[notice]}
              </p>
            )}
            {protectedSlot && !guestSetup && (
              <p className="desktop-notice">{copy.locked}</p>
            )}
            {guestSetup ||
            slot?.kind === 'empty' ||
            (slot?.kind === 'ready' && replaceRaw === slot.raw) ? (
              <div className="desktop-launch" ref={launchPanel}>
                {replaceRaw && !guestSetup && <p>{copy.replace}</p>}
                <fieldset>
                  <legend>{copy.difficulty}</legend>
                  <div className="desktop-levels">
                    {difficulties.map((level) => (
                      <button
                        type="button"
                        data-desktop-difficulty={level}
                        key={level}
                        disabled={opening}
                        aria-pressed={level === difficulty}
                        onClick={() => setDifficulty(level)}
                      >
                        {copy.levels[level]}
                      </button>
                    ))}
                  </div>
                  <p>{copy.levelHint[difficulty]}</p>
                </fieldset>
                <div className="desktop-actions">
                  <button
                    type="button"
                    className="desktop-primary"
                    data-desktop-new
                    data-desktop-confirm-restart={replaceRaw ? '' : undefined}
                    disabled={opening}
                    onClick={() => {
                      void launch('story');
                    }}
                  >
                    {replaceRaw ? copy.replaceStory : copy.start}{' '}
                    <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    data-desktop-explore
                    disabled={opening}
                    onClick={() => {
                      void launch('worlds');
                    }}
                  >
                    {replaceRaw ? copy.replaceFree : copy.free}
                  </button>
                  {replaceRaw && (
                    <button
                      type="button"
                      disabled={opening}
                      onClick={() => setReplaceRaw(null)}
                    >
                      {copy.keep}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              slot?.kind === 'ready' && (
                <div className="desktop-launch" ref={launchPanel}>
                  <div className="desktop-actions">
                    <button
                      type="button"
                      className="desktop-primary"
                      data-desktop-continue
                      disabled={opening}
                      onClick={() => {
                        void launch('resume');
                      }}
                    >
                      {copy.resume} <span aria-hidden="true">→</span>
                    </button>
                    <button
                      type="button"
                      data-desktop-restart
                      disabled={opening}
                      onClick={() => setReplaceRaw(slot.raw)}
                    >
                      {copy.restart}
                    </button>
                  </div>
                  <p>
                    {copy.difficulty} · {copy.levels[slot.difficulty]}
                  </p>
                </div>
              )
            )}
            {manualAvailable && !guestSetup && (
              <button
                type="button"
                data-desktop-guest
                disabled={opening}
                onClick={() => {
                  select(null);
                  setGuestSetup(true);
                  setReplaceRaw(null);
                  setNotice(null);
                }}
              >
                {copy.guest}
              </button>
            )}
            <details className="desktop-controls" data-desktop-controls>
              <summary>{copy.controls}</summary>
              <p>{copy.controlHint}</p>
            </details>
          </section>
        </div>
      )}
    </main>
  );
}
