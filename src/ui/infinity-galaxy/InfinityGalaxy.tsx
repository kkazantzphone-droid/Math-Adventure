import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { KeyboardEvent, Ref } from 'react';
import {
  initialMission,
  interactAt,
  missionInventory,
} from '../../domain/infinity-galaxy/mission';
import type {
  Landmark,
  MissionState,
} from '../../domain/infinity-galaxy/mission';
import {
  encodeCheckpoint,
  type GalaxyCheckpoint,
} from '../../domain/infinity-galaxy/checkpoint';
import {
  beginExpedition,
  actInExpedition,
  completedExpeditionGate,
  type Difficulty,
  type ExpeditionState,
} from '../../domain/infinity-galaxy/expedition';
import { beginTideglass } from '../../domain/infinity-galaxy/tideglass';
import {
  beginVoyage,
  continueVoyage,
  moveVoyage,
  nextChart,
  sectorComplete,
  type VoyageState,
} from '../../domain/infinity-galaxy/voyage';
import { campaignCopy } from '../../presentation/localisation/galaxy-campaign-copy';
import { galaxyCopy } from '../../presentation/localisation/infinity-galaxy-copy';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { StarAtlas } from './StarAtlas';
import { CampaignRoute } from './CampaignRoute';
import { FlightSaves, type FlightRestoreMode } from './FlightSaves';
import { RescueVoyage } from './RescueVoyage';
import { ExpeditionWorlds } from './ExpeditionWorlds';
import { TideglassLighthouse } from './TideglassLighthouse';
import harbourArt from './art/lantern-harbour.webp';
import shipArt from './art/scout-ship.webp';
import './infinity-galaxy.css';
import './flight-motion.css';
import './harbour-atmosphere.css';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(update: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

function systemReducesMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

const landmarks: readonly Landmark[] = ['dock', 'moon', 'observatory'];
const berths = {
  dock: { x: 25, y: 67 },
  moon: { x: 52, y: 54 },
  observatory: { x: 71, y: 63 },
} as const satisfies Record<Landmark, { x: number; y: number }>;
const stageForCargo = {
  empty: 'findSpark',
  spark: 'buildLantern',
  lantern: 'lightObservatory',
} as const;
const glyph = { dock: '⚓', moon: '☾', observatory: '✦' } as const;

function expeditionAt(checkpoint?: GalaxyCheckpoint): ExpeditionState | null {
  if (checkpoint?.kind === 'expedition') return checkpoint.expedition;
  if (checkpoint?.kind === 'tideglass' && checkpoint.atGate)
    return completedExpeditionGate(
      checkpoint.tideglass.difficulty,
      checkpoint.tideglass.chart,
    );
  return null;
}

export function InfinityGalaxy({
  uiLocale,
  instructionLocale,
  onExit,
  disabled = false,
  headingLevel = 2,
  headingRef,
  initialCheckpoint,
  portableSave,
  restoreMode = 'direct',
  difficulty = 'explorer',
  onCheckpointChange,
}: {
  readonly uiLocale: PrototypeLocale;
  readonly instructionLocale: PrototypeLocale;
  readonly onExit: () => void;
  readonly disabled?: boolean;
  readonly headingLevel?: 1 | 2;
  readonly headingRef?: Ref<HTMLHeadingElement>;
  readonly initialCheckpoint?: GalaxyCheckpoint;
  readonly portableSave?: (code: string) => Blob;
  readonly restoreMode?: FlightRestoreMode;
  readonly difficulty?: Difficulty;
  readonly onCheckpointChange?: (checkpoint: GalaxyCheckpoint) => void;
}) {
  const [mission, setMission] = useState<MissionState>(
    initialCheckpoint && initialCheckpoint.kind !== 'harbour'
      ? { lit: true, cargo: 'empty' }
      : (initialCheckpoint?.mission ?? initialMission),
  );
  const [voyage, setVoyage] = useState<VoyageState | null>(
    initialCheckpoint?.kind === 'voyage' ? initialCheckpoint.voyage : null,
  );
  const [expedition, setExpedition] = useState(() =>
    expeditionAt(initialCheckpoint),
  );
  const [lighthouse, setLighthouse] = useState<Extract<
    GalaxyCheckpoint,
    { kind: 'tideglass' }
  > | null>(initialCheckpoint?.kind === 'tideglass' ? initialCheckpoint : null);
  const tideglass = lighthouse?.tideglass;
  const [chapterRestore, setChapterRestore] = useState(0);
  const [flight, setFlight] = useState<{
    location: Landmark;
    facing: 'left' | 'right' | null;
    loading: boolean;
  }>({
    location:
      initialCheckpoint?.kind === 'harbour'
        ? initialCheckpoint.location
        : 'dock',
    facing: null,
    loading: false,
  });
  const { location, facing } = flight;
  const shipRef = useRef<HTMLDivElement>(null);
  const [lookCount, setLookCount] = useState(0);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const systemReduced = useSyncExternalStore(
    subscribeToMotionPreference,
    systemReducesMotion,
    () => true,
  );
  const motionOn = !disabled && !systemReduced && !motionPaused;
  const id = useId();
  const ui = galaxyCopy(uiLocale);
  const story = galaxyCopy(instructionLocale);
  const stock = missionInventory(mission);
  const next = interactAt(mission, location);
  const stage = mission.lit ? 'complete' : stageForCargo[mission.cargo];
  const action =
    next === mission
      ? 'look'
      : next.lit
        ? 'light'
        : next.cargo === 'spark'
          ? 'collect'
          : 'build';
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const checkpoint = useMemo<GalaxyCheckpoint>(() => {
    if (lighthouse) return lighthouse;
    if (expedition) return { kind: 'expedition', expedition };
    if (voyage) return { kind: 'voyage', voyage };
    return { kind: 'harbour', location, mission };
  }, [lighthouse, expedition, voyage, location, mission]);
  const lastReported = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!onCheckpointChange || disabled) return;
    const code = encodeCheckpoint(checkpoint);
    if (lastReported.current === code) return;
    lastReported.current = code;
    onCheckpointChange(checkpoint);
  }, [checkpoint, disabled, onCheckpointChange]);

  function sound(cue: 'step' | 'pickup' | 'launch' | 'finish') {
    sectionRef.current?.dispatchEvent(
      new CustomEvent('galaxy-cue', { bubbles: true, detail: cue }),
    );
  }

  function launchRescue() {
    if (disabled) return;
    setMission({ lit: true, cargo: 'empty' });
    setVoyage(
      beginVoyage({ explorer: 0, navigator: 1, captain: 2 }[difficulty]),
    );
    sound('launch');
    setAtlasOpen(false);
  }

  function resume(saved: GalaxyCheckpoint) {
    if (disabled) return;
    setLighthouse(saved.kind === 'tideglass' ? saved : null);
    if (saved.kind === 'tideglass') setChapterRestore((count) => count + 1);
    setExpedition(expeditionAt(saved));
    if (saved.kind === 'harbour') {
      setVoyage(null);
      setMission(saved.mission);
      setFlight({ location: saved.location, facing: null, loading: false });
    } else {
      setVoyage(saved.kind === 'voyage' ? saved.voyage : null);
      setMission({ lit: true, cargo: 'empty' });
    }
    setLookCount(0);
    setAtlasOpen(false);
    requestAnimationFrame(() => {
      const section = sectionRef.current;
      if (!section) return;
      const target =
        saved.kind === 'tideglass' || saved.kind === 'expedition'
          ? section.querySelector<HTMLElement>(
              '[data-tideglass-heading], [data-expedition-heading]',
            )
          : saved.kind === 'voyage'
            ? (section.querySelector<HTMLElement>(
                '[data-expedition-launch], [data-voyage-continue]',
              ) ?? section.querySelector<HTMLElement>('[data-voyage-board]'))
            : section.querySelector<HTMLElement>('.galaxy-scene');
      target?.focus();
    });
  }

  function fly(destination: Landmark) {
    if (disabled) return;
    if (destination !== location) {
      // The pilot may turn before reaching the previous berth.
      const ship = shipRef.current;
      const sceneWidth = ship?.offsetParent?.clientWidth;
      const currentX =
        ship && sceneWidth
          ? (100 * ship.offsetLeft) / sceneWidth
          : berths[location].x;
      setFlight({
        location: destination,
        facing: berths[destination].x < currentX ? 'left' : 'right',
        loading: false,
      });
      sound('step');
    }
    setLookCount(0);
  }

  function interact() {
    if (disabled) return;
    if (mission.lit) {
      launchRescue();
      return;
    }
    setLookCount((previous) => (next === mission ? previous + 1 : 0));
    if (next !== mission && next.cargo !== 'empty') {
      setFlight({ ...flight, loading: true });
    }
    setMission(next);
    sound(next === mission ? 'step' : next.lit ? 'launch' : 'pickup');
  }

  function pilot(event: KeyboardEvent<HTMLDivElement>) {
    if (
      disabled ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (step !== 0) {
      event.preventDefault();
      const destination = landmarks.at(
        (landmarks.indexOf(location) + step + landmarks.length) %
          landmarks.length,
      );
      if (destination) {
        event.currentTarget.focus({ preventScroll: true });
        fly(destination);
      }
    } else if (
      event.target === event.currentTarget &&
      (event.key === 'Enter' || event.key === ' ')
    ) {
      event.preventDefault();
      if (!event.repeat) interact();
    }
  }

  const count =
    location === 'dock' ? stock.dockLights : stock.observatoryLanterns;
  return (
    <section
      ref={sectionRef}
      className="infinity-galaxy"
      data-motion={motionOn ? 'on' : 'off'}
      aria-labelledby={id + '-title'}
      data-galaxy-current={location}
      data-galaxy-cargo={mission.cargo}
      data-galaxy-lit={mission.lit}
      lang={uiLocale}
    >
      <header className="galaxy-header">
        <Heading
          id={id + '-title'}
          ref={headingRef}
          tabIndex={-1}
          data-galaxy-heading
        >
          {ui.title}
        </Heading>
        <button
          type="button"
          className="galaxy-motion-toggle"
          aria-pressed={motionOn}
          aria-disabled={systemReduced || undefined}
          disabled={disabled}
          onClick={() => {
            if (!systemReduced) setMotionPaused((paused) => !paused);
          }}
        >
          <span className="galaxy-motion-switch" aria-hidden="true" />
          {systemReduced ? ui.systemMotionOff : ui.sceneMotion}
        </button>
        <button
          type="button"
          className="galaxy-back"
          data-galaxy-exit
          disabled={disabled}
          onClick={onExit}
        >
          <span aria-hidden="true">←</span> {ui.exit}
        </button>
      </header>
      {!expedition && !tideglass && (
        <CampaignRoute
          mission={mission}
          voyage={voyage}
          uiLocale={uiLocale}
          instructionLocale={instructionLocale}
          onJump={launchRescue}
          disabled={disabled}
        />
      )}
      {tideglass && !lighthouse.atGate ? (
        <div inert={disabled}>
          <TideglassLighthouse
            key={chapterRestore}
            state={tideglass}
            uiLocale={uiLocale}
            instructionLocale={instructionLocale}
            onChange={(nextState) => {
              if (disabled || nextState === tideglass) return;
              setLighthouse({ kind: 'tideglass', tideglass: nextState });
              sound(
                nextState.stage === 'home'
                  ? 'finish'
                  : nextState.stage !== tideglass.stage
                    ? 'pickup'
                    : 'step',
              );
            }}
            onReturn={() => {
              if (disabled || tideglass.stage !== 'home') return;
              setExpedition(
                expedition ??
                  completedExpeditionGate(
                    tideglass.difficulty,
                    tideglass.chart,
                  ),
              );
              setLighthouse({ kind: 'tideglass', tideglass, atGate: true });
              setAtlasOpen(false);
              sound('launch');
            }}
          />
        </div>
      ) : expedition ? (
        <ExpeditionWorlds
          state={expedition}
          uiLocale={uiLocale}
          instructionLocale={instructionLocale}
          disabled={disabled}
          motionOn={motionOn}
          lighthouseHome={Boolean(lighthouse?.atGate)}
          onFollowSignal={() => {
            if (disabled || expedition.place !== 'ending') return;
            setLighthouse({
              kind: 'tideglass',
              tideglass:
                tideglass ??
                beginTideglass(expedition.difficulty, expedition.variant),
            });
            setAtlasOpen(false);
            sound('launch');
            requestAnimationFrame(() =>
              sectionRef.current
                ?.querySelector<HTMLElement>('[data-tideglass-heading]')
                ?.focus(),
            );
          }}
          onAction={(action) => {
            if (disabled) return;
            const changed = actInExpedition(expedition, action);
            if (changed === expedition) return;
            setLighthouse(null);
            setExpedition(changed);
            if (changed.place === 'ending') sound('finish');
            else if (changed.beacons !== expedition.beacons) sound('pickup');
            else sound(changed.place !== expedition.place ? 'launch' : 'step');
          }}
        />
      ) : voyage ? (
        <RescueVoyage
          state={voyage}
          uiLocale={uiLocale}
          instructionLocale={instructionLocale}
          disabled={disabled}
          onMove={(direction) => {
            if (disabled) return;
            const changed = moveVoyage(voyage, direction);
            if (changed === voyage) return;
            setVoyage(changed);
            sound(
              sectorComplete(changed)
                ? 'finish'
                : changed.collected !== voyage.collected
                  ? 'pickup'
                  : 'step',
            );
          }}
          onContinue={() => {
            if (!disabled) setVoyage((state) => state && continueVoyage(state));
          }}
          onReplay={() => {
            if (!disabled) setVoyage((state) => state && nextChart(state));
          }}
          onExplore={() => {
            if (disabled || voyage.sector !== 2 || !sectorComplete(voyage))
              return;
            setExpedition(beginExpedition(difficulty, voyage.chart));
            setVoyage(null);
            setAtlasOpen(false);
            sound('launch');
          }}
        />
      ) : (
        <>
          <div
            className="galaxy-scene"
            role="group"
            aria-label={ui.travel}
            aria-describedby={id + '-keys'}
            aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space"
            tabIndex={disabled ? -1 : 0}
            onKeyDown={pilot}
          >
            <img
              className="galaxy-painting"
              src={harbourArt}
              alt=""
              draggable={false}
            />
            <span className="galaxy-atmosphere" aria-hidden="true" />
            {lookCount > 0 && (
              <span
                key={lookCount}
                className="galaxy-scan"
                data-scan={location}
                aria-hidden="true"
              />
            )}
            {mission.lit && (
              <span className="galaxy-comet" aria-hidden="true" />
            )}
            {(mission.cargo === 'lantern' || mission.lit) && (
              <span className="galaxy-workshop-glow" aria-hidden="true" />
            )}
            {mission.lit && (
              <>
                <span className="galaxy-telescope-glow" aria-hidden="true" />
                <span className="galaxy-telescope-beam" aria-hidden="true" />
              </>
            )}
            {landmarks.map((destination) => (
              <button
                type="button"
                className="galaxy-hotspot"
                key={destination}
                tabIndex={-1}
                data-galaxy-hotspot={destination}
                aria-label={ui.destinations[destination]}
                aria-pressed={destination === location}
                disabled={disabled}
                onClick={() => fly(destination)}
              >
                <span aria-hidden="true">{glyph[destination]}</span>
              </button>
            ))}
            {!mission.lit && mission.cargo === 'empty' && (
              <span className="galaxy-moon-spark" aria-hidden="true">
                ✦
              </span>
            )}
            <div
              className="galaxy-ship"
              ref={shipRef}
              data-location={location}
              style={{
                left: `${berths[location].x}%`,
                top: `${berths[location].y}%`,
              }}
              aria-hidden="true"
            >
              <div className="galaxy-hover">
                <div
                  key={location}
                  className="galaxy-airframe"
                  data-launched={facing !== null}
                  data-facing={facing ?? 'right'}
                >
                  <div className="galaxy-hull">
                    <span className="galaxy-exhaust" />
                    <img src={shipArt} alt="" draggable={false} />
                  </div>
                  {mission.cargo !== 'empty' && (
                    <span
                      key={mission.cargo}
                      className={'galaxy-item ' + mission.cargo}
                      data-loading={flight.loading}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
          <p id={id + '-keys'} className="galaxy-keyboard-hint">
            {ui.keyboard}
          </p>
          <div
            className="galaxy-destinations"
            role="group"
            aria-label={ui.travel}
          >
            {landmarks.map((destination) => (
              <button
                type="button"
                key={destination}
                data-galaxy-landmark={destination}
                aria-pressed={location === destination}
                disabled={disabled}
                onClick={() => fly(destination)}
              >
                <span aria-hidden="true">{glyph[destination]}</span>{' '}
                {ui.destinations[destination]}
              </button>
            ))}
          </div>
          <div className="galaxy-console">
            <div
              className="galaxy-story"
              role="status"
              aria-atomic="true"
              lang={instructionLocale}
            >
              <strong>{story.destinations[location]}</strong>
              <p>{story.stageHints[stage]}</p>
              {lookCount > 0 && (
                <p className="galaxy-observation">
                  {story.observations[location]}
                </p>
              )}
            </div>
            <button
              type="button"
              className="galaxy-interact"
              data-galaxy-interact
              data-voyage-launch={mission.lit ? '' : undefined}
              disabled={disabled}
              onClick={interact}
            >
              {mission.lit
                ? campaignCopy(uiLocale).launch
                : ui.interactions[action]}
            </button>
            <div className="galaxy-inventory">
              <span className="galaxy-cargo-label">
                <span
                  className={'galaxy-item ' + mission.cargo}
                  aria-hidden="true"
                />
                {ui.inventoryLabel} · {ui.inventory[mission.cargo]}
              </span>
              {location !== 'moon' && (
                <div className="galaxy-station-count" lang={instructionLocale}>
                  <span className="galaxy-stock-dots" aria-hidden="true">
                    {Array.from(
                      { length: stock.lightsPerLantern },
                      (_, index) => (
                        <i key={index} data-filled={index < count} />
                      ),
                    )}
                  </span>
                  <span>
                    {location === 'dock'
                      ? story.harbourLights(count)
                      : story.observatoryLanterns(count)}
                  </span>
                </div>
              )}
            </div>
            {(mission.cargo === 'lantern' ||
              (mission.lit && location === 'observatory')) && (
              <details className="galaxy-lantern-case" data-galaxy-lantern>
                <summary
                  aria-disabled={disabled || undefined}
                  tabIndex={disabled ? -1 : undefined}
                  onClick={(event) => {
                    if (disabled) event.preventDefault();
                  }}
                >
                  {ui.inspectLantern}
                </summary>
                <div className="galaxy-open-lantern" aria-hidden="true">
                  {Array.from(
                    { length: stock.lightsPerLantern },
                    (_, index) => (
                      <i key={index} data-galaxy-lantern-spark />
                    ),
                  )}
                </div>
                <p lang={instructionLocale}>
                  {story.insideLantern(stock.lightsPerLantern)}
                </p>
              </details>
            )}
          </div>
        </>
      )}
      <FlightSaves
        checkpoint={checkpoint}
        restoreMode={restoreMode}
        uiLocale={uiLocale}
        disabled={disabled}
        onRestore={resume}
        {...(portableSave ? { portableSave } : {})}
      />
      <button
        type="button"
        className="galaxy-atlas-toggle"
        data-galaxy-atlas
        aria-controls={id + '-atlas'}
        aria-expanded={atlasOpen}
        disabled={disabled}
        onClick={() => setAtlasOpen(!atlasOpen)}
      >
        <span aria-hidden="true">✧</span> {atlasOpen ? ui.atlasClose : ui.atlas}
      </button>
      <div id={id + '-atlas'} hidden={!atlasOpen}>
        <StarAtlas
          motionOn={motionOn && atlasOpen}
          uiLocale={uiLocale}
          instructionLocale={instructionLocale}
          disabled={disabled}
        />
      </div>
    </section>
  );
}
