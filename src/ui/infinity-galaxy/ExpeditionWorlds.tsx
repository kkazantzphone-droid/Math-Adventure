import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  actInExpedition,
  expeditionView,
  hasBeacon,
  worlds,
} from '../../domain/infinity-galaxy/expedition';
import type {
  ExpeditionAction,
  ExpeditionState,
  World,
} from '../../domain/infinity-galaxy/expedition';
import type { Direction } from '../../domain/infinity-galaxy/voyage';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { expeditionCopy } from '../../presentation/localisation/expedition-copy';
import { tideglassCopy } from '../../presentation/localisation/tideglass-copy';
import scout from './art/scout-ship.webp';
import ferry from './art/rescue-ferry.webp';
import './expedition-worlds.css';

type View = ReturnType<typeof expeditionView>;
type Copy = ReturnType<typeof expeditionCopy>;
type Props = {
  state: ExpeditionState;
  onAction: (action: ExpeditionAction) => void;
  onFollowSignal: () => void;
  lighthouseHome: boolean;
  uiLocale: PrototypeLocale;
  instructionLocale: PrototypeLocale;
  disabled: boolean;
  motionOn: boolean;
};

function Emblem({ world }: { world: World }) {
  const drawing: Record<World, ReactNode> = {
    numeria: (
      <>
        <path d="M4 23q5 4 10 0t10 0t10 0M6 17l6 5h14l4-7-8 2-4-7-6 2-2 5Z" />
        <path d="m18 10-.4 7" />
      </>
    ),
    crystals: (
      <>
        <path d="m5 17 4-9 5 5 4-9 5 7 5-2 2 10-10 10-8-3Z" />
        <path d="m13 14 6 14 3-17M8 16l6 9" />
      </>
    ),
    robots: (
      <>
        <rect x="6" y="11" width="22" height="15" rx="4" />
        <path d="M17 11V6m-2-1h4M10 28v2m13-3v3" />
        <circle cx="12" cy="17" r="1.5" />
        <circle cx="22" cy="17" r="1.5" />
        <path d="M13 21h8" />
      </>
    ),
    geometry: (
      <>
        <path d="m3 25 6-14 8 14Zm13 0 7-14 8 14ZM3 28h28M8 20h18" />
      </>
    ),
  };
  return (
    <svg className="exp-emblem" viewBox="0 0 34 34" aria-hidden="true">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {drawing[world]}
      </g>
    </svg>
  );
}

function Beacons({ state, story }: { state: ExpeditionState; story: Copy }) {
  return (
    <div className="exp-beacons">
      <span className="exp-count">
        {story.count(expeditionView(state).beaconCount)}
      </span>
      <div className="exp-lamps" aria-hidden="true">
        {worlds.map((world) => (
          <i
            key={world}
            data-world-art={world}
            data-lit={hasBeacon(state, world)}
          />
        ))}
      </div>
    </div>
  );
}

function PlanetCard({
  world,
  state,
  ui,
  disabled,
  onClick,
}: {
  world: World;
  state: ExpeditionState;
  ui: Copy;
  disabled: boolean;
  onClick: () => void;
}) {
  const lit = hasBeacon(state, world);
  return (
    <button
      type="button"
      className="exp-planet"
      disabled={disabled}
      data-world-art={world}
      data-expedition-visit={world}
      data-lit={lit}
      onClick={onClick}
    >
      <span className="exp-card-art" aria-hidden="true" />
      <span className="exp-planet-copy">
        <strong>{ui.worlds[world]}</strong>
        <span>{lit ? '✓ ' + ui.lit : ui.work[world]}</span>
      </span>
      <span className="exp-card-icon">
        <Emblem world={world} />
      </span>
    </button>
  );
}

const bearingPoint: Record<Direction, readonly [number, number]> = {
  up: [50, 0],
  right: [100, 50],
  down: [50, 100],
  left: [0, 50],
};
function BridgeRail({ ports }: { ports: readonly Direction[] }) {
  const first = ports[0];
  if (!first) return null;
  const [x, y] = bearingPoint[first];
  const last = ports[1];
  const path = last
    ? `M${x} ${y} Q50 50 ${bearingPoint[last][0]} ${bearingPoint[last][1]}`
    : `M${x} ${y} L50 50`;
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="exp-rail">
      <path d={path} fill="none" stroke="#162b36" strokeWidth="27" />
      <path d={path} fill="none" stroke="#bf955f" strokeWidth="18" />
      <path
        d={path}
        fill="none"
        stroke="#77593f"
        strokeWidth="16"
        strokeDasharray="2 7"
      />
      <path className="exp-track-light" d={path} fill="none" strokeWidth="3" />
    </svg>
  );
}

function GeometryBoard({
  model,
  story,
  ui,
  uiLocale,
  disabled,
  act,
}: {
  model: View['geometry'];
  story: Copy;
  ui: Copy;
  uiLocale: PrototypeLocale;
  disabled: boolean;
  act: (a: ExpeditionAction) => void;
}) {
  return (
    <div className="exp-scene exp-geometry-scene" data-world-art="geometry">
      <div
        className="exp-bridge"
        style={{
          gridTemplateColumns: `repeat(${model.width}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${model.height}, 1fr)`,
          aspectRatio: `${model.width}/${model.height}`,
        }}
      >
        {(['start', 'finish'] as const).map((key) => {
          const { x, y, port } = model[key];
          return (
            <div
              key={key}
              className="exp-endpoint"
              data-expedition-endpoint={key}
              data-x={x}
              data-y={y}
              data-port={port}
              data-connected={key === 'start' || model.ready}
              style={{ gridColumn: x + 1, gridRow: y + 1 }}
            >
              <BridgeRail ports={[port]} />
              {key === 'finish' ? (
                <img src={ferry} alt="" draggable={false} />
              ) : (
                <svg
                  className="exp-lighthouse"
                  viewBox="0 0 50 54"
                  aria-hidden="true"
                >
                  <path d="M8 47h34l-4 5H14z" fill="#99724d" />
                  <path
                    d="m17 44 5-27h8l5 27z"
                    fill="#ffdfa1"
                    stroke="#694329"
                    strokeWidth="2"
                  />
                  <path d="m20 30 12-6 1 7-14 6z" fill="#c96445" />
                  <path
                    d="M19 11h13v9H19z"
                    fill="#fff1a7"
                    stroke="#775239"
                    strokeWidth="2"
                  />
                  <path d="m16 11 9-8 11 8z" fill="#c98052" />
                </svg>
              )}
              <span className="exp-sr">
                {story[key]}, {story.at(x + 1, y + 1, story.dirs[port])}
              </span>
            </div>
          );
        })}
        {model.tiles.map(({ x, y, ports, connected }, index) => (
          <button
            key={index}
            type="button"
            disabled={disabled}
            lang={uiLocale}
            className="exp-bridge-tile"
            data-expedition-rotate={index}
            data-x={x}
            data-y={y}
            data-ports={ports.join(',')}
            data-connected={connected}
            style={{ gridColumn: x + 1, gridRow: y + 1 }}
            onClick={() => act({ type: 'rotate', tile: index })}
            aria-label={ui.turn(
              x + 1,
              y + 1,
              ports.map((port) => ui.dirs[port]).join(', '),
            )}
          >
            <BridgeRail ports={ports} />
            <span className="exp-rotate-mark" aria-hidden="true">
              ↻
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function NumeriaScene({
  model,
  story,
  lit,
  format,
}: {
  model: View['numeria'];
  story: Copy;
  lit: boolean;
  format: (n: number) => string;
}) {
  return (
    <div className="exp-scene exp-waterway" data-world-art="numeria">
      <span className="exp-crossing">
        {story.crossing(Math.min(model.leg + 1, model.legs), model.legs)}
      </span>
      <div className="exp-navigation">
        <img
          className="exp-pilot-ferry"
          key={model.leg}
          src={ferry}
          alt=""
          draggable={false}
          style={{ left: `${lit ? 85 : 12 + (62 * model.leg) / model.legs}%` }}
        />
        <ol
          aria-label={story.route}
          data-expedition-sequence=""
          className="exp-islands"
          data-long={model.sequence.length > 5}
          style={{ '--stations': model.sequence.length } as CSSProperties}
        >
          {model.sequence.map((n, index) => (
            <li data-station={n ?? '?'} data-gap={n === null} key={index}>
              {n === null ? (
                <>
                  <span aria-hidden="true">?</span>
                  <span className="exp-sr">{story.missing}</span>
                </>
              ) : (
                format(n)
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function CrystalScene({
  model,
  story,
  ui,
  uiLocale,
  disabled,
  showTarget,
  act,
  flight,
  serial,
}: {
  model: View['crystals'];
  story: Copy;
  ui: Copy;
  uiLocale: PrototypeLocale;
  disabled: boolean;
  showTarget: boolean;
  act: (a: ExpeditionAction) => void;
  flight: 'left' | 'right' | null;
  serial: number;
}) {
  return (
    <div className="exp-scene exp-cavern" data-world-art="crystals">
      <div className="exp-gantry">
        {(['left', 'right'] as const).map((side) => {
          const count = model[side];
          const goal = side === 'left' ? model.targetLeft : model.targetRight;
          const full = count === model.total;
          return (
            <button
              type="button"
              key={side}
              className="exp-lift"
              data-expedition-lift={side}
              data-expedition-transfer={side}
              data-count={count}
              data-target={showTarget ? goal : undefined}
              disabled={disabled}
              aria-disabled={full || undefined}
              onClick={() => {
                if (!full) act({ type: 'transfer', to: side });
              }}
              style={
                {
                  '--sag': `${Math.round((22 * count) / model.total)}px`,
                } as CSSProperties
              }
            >
              <span className="exp-cable" aria-hidden="true" />
              <span className="exp-crate">
                <span className="exp-load" aria-hidden="true">
                  {Array.from({ length: count }, (_, i) => (
                    <i key={i} />
                  ))}
                </span>
                <strong>
                  {story[side]} <b>{count}</b>
                </strong>
                {showTarget && <span>{story.target(goal)}</span>}
                <span className="exp-lift-action" lang={uiLocale}>
                  {side === 'left' ? '← ' + ui.sendLeft : ui.sendRight + ' →'}
                </span>
              </span>
            </button>
          );
        })}
        {flight && (
          <i
            key={serial}
            className="exp-flying-gem"
            data-to={flight}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}

function FactoryScene({
  model,
  story,
  lit,
}: {
  model: View['robots'];
  story: Copy;
  lit: boolean;
}) {
  return (
    <div
      className="exp-scene exp-factory"
      data-world-art="robots"
      data-stamped={lit}
    >
      <div
        className="exp-machine"
        style={
          { '--columns': model.columns, '--rows': model.rows } as CSSProperties
        }
      >
        <div className="exp-press-head" aria-hidden="true" />
        <div className="exp-stamp" aria-hidden="true">
          {Array.from({ length: model.rows * model.columns }, (_, i) => (
            <i className="exp-bolt" key={i} />
          ))}
        </div>
        <strong className="exp-dial" aria-live="polite" aria-atomic="true">
          {model.rows} × {model.columns} ·{' '}
          {story.total(model.rows * model.columns)}
        </strong>
        <div className="exp-belt" aria-hidden="true" />
      </div>
    </div>
  );
}

export function ExpeditionWorlds(props: Props) {
  return (
    <ExpeditionScene
      key={`${props.state.place}-${props.state.variant}-${props.state.difficulty}`}
      {...props}
    />
  );
}

function ExpeditionScene({
  state,
  onAction,
  onFollowSignal,
  lighthouseHome,
  uiLocale,
  instructionLocale,
  disabled,
  motionOn,
}: Props) {
  const ui = expeditionCopy(uiLocale),
    story = expeditionCopy(instructionLocale);
  const model = expeditionView(state);
  const world: World | null =
    state.place === 'hub' || state.place === 'ending' ? null : state.place;
  const lit = world !== null && hasBeacon(state, world);
  const captain = state.difficulty === 'captain';
  const [hint, setHint] = useState(false);
  const [message, setMessage] = useState<
    'wrongBuoy' | 'nextLeg' | 'crystalRetry' | 'robotRetry' | 'geoRetry' | null
  >(null);
  const [transfer, setTransfer] = useState<{
    to: 'left' | 'right';
    serial: number;
  } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null),
    back = useRef<HTMLButtonElement>(null);
  const id = useId();
  const format = (n: number) =>
    new Intl.NumberFormat(instructionLocale).format(n);
  useLayoutEffect(() => {
    if (!disabled) (lit ? back : heading).current?.focus();
  }, [disabled, lit]);

  function act(action: ExpeditionAction) {
    if (disabled) return;
    const next = actInExpedition(state, action);
    if (next === state) {
      if (action.type === 'buoy') setMessage('wrongBuoy');
      if (action.type === 'activate')
        setMessage(
          world === 'crystals'
            ? 'crystalRetry'
            : world === 'robots'
              ? 'robotRetry'
              : 'geoRetry',
        );
      return;
    }
    if (action.type === 'transfer')
      setTransfer((p) => ({ to: action.to, serial: (p?.serial ?? 0) + 1 }));
    setMessage(action.type === 'buoy' ? 'nextLeg' : null);
    onAction(action);
  }
  const title =
    state.place === 'ending'
      ? story.finale
      : world
        ? story.worlds[world]
        : story.hub;
  const missions = {
    numeria: story.numeria,
    crystals: captain
      ? story.cargoClue(model.crystals.total, model.crystals.leftSurplus)
      : story.crystalGoal(
          model.crystals.targetLeft,
          model.crystals.targetRight,
        ),
    robots: captain
      ? story.pressClue(model.robots.stampTotal, model.robots.columnDifference)
      : story.robotGoal(model.robots.goalRows, model.robots.goalColumns),
    geometry: captain ? story.geoGoal + ' ' + story.linked : story.geoGoal,
  };
  const hints = {
    numeria: captain ? story.alternateHint : story.numHint,
    crystals: captain ? story.cargoHint : story.crystalHint,
    robots: captain ? story.pressHint : story.robotHint,
    geometry: captain ? story.linkedHint : story.geoHint,
  };
  return (
    <section
      className="expedition-worlds"
      lang={instructionLocale}
      data-expedition-place={state.place}
      data-expedition-beacons={state.beacons}
      data-expedition-variant={state.variant}
      data-expedition-difficulty={state.difficulty}
      data-world-lit={lit}
      data-exp-motion={motionOn}
      aria-labelledby={id + '-title'}
      data-cargo-total={world === 'crystals' ? model.crystals.total : undefined}
      data-left-surplus={
        world === 'crystals' ? model.crystals.leftSurplus : undefined
      }
      data-bolt-total={world === 'robots' ? model.robots.stampTotal : undefined}
      data-column-difference={
        world === 'robots' ? model.robots.columnDifference : undefined
      }
    >
      <header className="exp-head">
        <div>
          <h2
            id={id + '-title'}
            ref={heading}
            tabIndex={-1}
            data-expedition-heading
          >
            {title}
          </h2>
          <p>
            {world
              ? lit
                ? story.solved
                : missions[world]
              : state.place === 'ending'
                ? story.finaleText
                : story.hubGoal}
          </p>
        </div>
        {!world && state.place !== 'ending' && (
          <div className="exp-overview">
            <Beacons state={state} story={story} />
            <small>{story.difficulty[state.difficulty]}</small>
          </div>
        )}
      </header>
      {state.place === 'hub' && (
        <>
          <div className="exp-star-map" lang={uiLocale}>
            {worlds.map((w) => (
              <PlanetCard
                key={w}
                world={w}
                state={state}
                ui={ui}
                disabled={disabled}
                onClick={() => act({ type: 'visit', world: w })}
              />
            ))}
          </div>
          {model.canLaunch && (
            <div className="exp-gate-ready">
              <span>{story.gateReady}</span>
              <button
                type="button"
                className="exp-primary"
                lang={uiLocale}
                disabled={disabled}
                data-expedition-finale=""
                onClick={() => act({ type: 'finale' })}
              >
                {ui.launch} <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </>
      )}
      {state.place === 'ending' && (
        <>
          <div className="exp-homecoming" aria-hidden="true">
            <div className="exp-gate-ring" />
            <img src={ferry} alt="" draggable={false} />
            <img src={scout} alt="" draggable={false} />
          </div>
          <div className="exp-ending-actions">
            <Beacons state={state} story={story} />
            <p className="exp-signal-call">
              {lighthouseHome ? story.quay : story.signalCall}
            </p>
            <button
              type="button"
              className={lighthouseHome ? 'exp-back' : 'exp-primary'}
              lang={uiLocale}
              disabled={disabled}
              data-tideglass-launch
              onClick={onFollowSignal}
            >
              {lighthouseHome ? ui.visitMara : tideglassCopy(uiLocale).enter}
            </button>
            <button
              type="button"
              className={lighthouseHome ? 'exp-primary' : 'exp-back'}
              lang={uiLocale}
              disabled={disabled}
              data-expedition-replay=""
              onClick={() => act({ type: 'replay' })}
            >
              {ui.replay} <span aria-hidden="true">→</span>
            </button>
          </div>
        </>
      )}
      {world && (
        <>
          {world === 'numeria' && (
            <NumeriaScene
              model={model.numeria}
              story={story}
              lit={lit}
              format={format}
            />
          )}
          {world === 'crystals' && (
            <CrystalScene
              model={model.crystals}
              story={story}
              ui={ui}
              uiLocale={uiLocale}
              disabled={disabled || lit}
              showTarget={!captain || lit}
              act={act}
              flight={transfer?.to ?? null}
              serial={transfer?.serial ?? 0}
            />
          )}
          {world === 'robots' && (
            <FactoryScene model={model.robots} story={story} lit={lit} />
          )}
          {world === 'geometry' && (
            <GeometryBoard
              model={model.geometry}
              story={story}
              ui={ui}
              uiLocale={uiLocale}
              disabled={disabled || lit}
              act={act}
            />
          )}
          {!lit && (
            <div className="exp-instruments" lang={uiLocale}>
              {world === 'numeria' && (
                <div className="exp-buoys" role="group" aria-label={ui.choose}>
                  {model.numeria.choices.map((n) => (
                    <button
                      type="button"
                      className="exp-buoy"
                      data-expedition-buoy={n}
                      aria-label={ui.buoy(
                        new Intl.NumberFormat(uiLocale).format(n),
                      )}
                      key={n}
                      disabled={disabled}
                      onClick={() => act({ type: 'buoy', value: n })}
                    >
                      {new Intl.NumberFormat(uiLocale).format(n)}
                    </button>
                  ))}
                </div>
              )}
              {world === 'robots' && (
                <div className="exp-levers">
                  {(['rows', 'columns'] as const).map((axis) => (
                    <div
                      key={axis}
                      role="group"
                      aria-label={ui[axis]}
                      data-expedition-axis={axis}
                      data-count={state[axis]}
                      data-target={
                        captain
                          ? undefined
                          : axis === 'rows'
                            ? model.robots.goalRows
                            : model.robots.goalColumns
                      }
                    >
                      <span>
                        {ui[axis]} <strong>{state[axis]}</strong>
                      </span>
                      {([-1, 1] as const).map((delta) => (
                        <button
                          type="button"
                          key={delta}
                          data-delta={delta}
                          disabled={
                            disabled ||
                            (delta === 1
                              ? state[axis] === model.robots.max
                              : state[axis] === 1)
                          }
                          aria-label={
                            ui[axis] +
                            ' · ' +
                            (delta === 1 ? ui.add : ui.remove)
                          }
                          onClick={() => act({ type: 'resize', axis, delta })}
                        >
                          {delta === 1 ? '+' : '−'}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {world !== 'numeria' && (
                <button
                  type="button"
                  className="exp-primary"
                  data-expedition-activate=""
                  disabled={disabled}
                  onClick={() => act({ type: 'activate' })}
                >
                  {world === 'crystals'
                    ? ui.raise
                    : world === 'robots'
                      ? ui.stamp
                      : ui.cross}{' '}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          )}
          <div className="exp-footer">
            <button
              type="button"
              lang={uiLocale}
              ref={back}
              data-expedition-hub=""
              className={lit ? 'exp-primary' : 'exp-back'}
              disabled={disabled}
              onClick={() => act({ type: 'hub' })}
            >
              {lit ? '✓' : '←'} {ui.home}
            </button>
            {!lit && (
              <button
                type="button"
                lang={uiLocale}
                data-expedition-hint=""
                aria-expanded={hint}
                aria-controls={id + '-hint'}
                disabled={disabled}
                onClick={() => setHint((v) => !v)}
              >
                {hint ? ui.closeHint : ui.hint}
              </button>
            )}
          </div>
          <p className="exp-hint" id={id + '-hint'} hidden={!hint || lit}>
            {hints[world]}
          </p>
          <div
            className="exp-feedback"
            data-expedition-feedback=""
            role="status"
            aria-atomic="true"
          >
            {lit ? story.lit : message ? story[message] : ''}
          </div>
        </>
      )}
    </section>
  );
}
