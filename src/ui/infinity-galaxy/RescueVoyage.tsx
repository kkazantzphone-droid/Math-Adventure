import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import {
  moveVoyage,
  sectorComplete,
  voyageBoard,
  voyageCollectedCount,
  voyageNeighbour,
} from '../../domain/infinity-galaxy/voyage';
import type {
  Direction,
  VoyageState,
} from '../../domain/infinity-galaxy/voyage';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { rescueVoyageCopy } from '../../presentation/localisation/rescue-voyage-copy';
import { campaignCopy } from '../../presentation/localisation/galaxy-campaign-copy';
import shipArt from './art/scout-ship.webp';
import ferryArt from './art/rescue-ferry.webp';
import './rescue-voyage.css';

const directions = ['up', 'left', 'down', 'right'] as const;
const arrows: Record<Direction, string> = {
  up: '↑',
  left: '←',
  down: '↓',
  right: '→',
};
const keyDirections: Readonly<Record<string, Direction>> = {
  ArrowUp: 'up',
  ArrowLeft: 'left',
  ArrowDown: 'down',
  ArrowRight: 'right',
};
const itemArt = ['beacon', 'cell', 'buoy'] as const;
const exitArt = ['gate', 'ferry', 'harbour'] as const;
type Icon = 'rock' | (typeof itemArt)[number] | (typeof exitArt)[number];

function MapSymbols({ prefix }: { prefix: string }) {
  return (
    <svg className="voyage-defs" width="0" height="0" aria-hidden="true">
      <defs>
        <linearGradient
          id={prefix + '-stone'}
          x2=".8"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#b9acb8" />
          <stop offset=".45" stopColor="#7f7898" />
          <stop offset="1" stopColor="#3e405c" />
        </linearGradient>
        <linearGradient
          id={prefix + '-metal'}
          x2=".7"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#fff3ba" />
          <stop offset=".47" stopColor="#e9a559" />
          <stop offset="1" stopColor="#955139" />
        </linearGradient>
        <symbol id={prefix + '-rock'} viewBox="0 0 64 64">
          <path
            fill={`url(#${prefix}-stone)`}
            stroke="#cfbbc2"
            strokeWidth="1.5"
            d="m6 33 8-16 13-9 16 1 11 12 4 15-11 13-16 6-16-5z"
          />
          <path
            fill="#cdc1be"
            opacity=".68"
            d="m8 32 8-14 12-8 12 1-13 9-5 10z"
          />
          <path
            fill="#4a465f"
            d="m10 36 13 6 6 11-13-5zm18 13 15-7 11-13 2 7-10 12-15 5z"
          />
          <path
            fill="#66607b"
            stroke="#a99aa6"
            strokeWidth="1.3"
            d="m23 24 6-4 6 3-1 6-6 2-6-3zm15 12 6-3 5 1-2 5-6 2-3-2z"
          />
        </symbol>
        <symbol id={prefix + '-beacon'} viewBox="0 0 64 64">
          <path
            d="M17 23q15-15 30 0M22 28q10-10 20 0"
            fill="none"
            stroke="#ffd99b"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
          <path
            d="m23 45 4-13h10l4 13-8 8z"
            fill="#ffc76c"
            stroke="#ffe8b7"
            strokeWidth="2"
          />
          <path
            d="m19 45 9-3 9 1 9 4-8 6-13-2z"
            fill={`url(#${prefix}-metal)`}
            stroke="#fff1bc"
            strokeWidth="1.5"
          />
          <path
            d="M32 30v-6"
            stroke="#fff5c2"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="33" r="4" fill="#fff5b0" />
        </symbol>
        <symbol id={prefix + '-cell'} viewBox="0 0 64 64">
          <g transform="rotate(22 32 32)">
            <path
              d="M24 13v-3h16v3"
              fill="none"
              stroke="#bafbf1"
              strokeWidth="3"
            />
            <path
              d="M21 15h22v34l-4 5H25l-4-5z"
              fill="#275b6c"
              stroke="#a2ffe8"
              strokeWidth="2"
            />
            <path d="M24 19h16v26H24z" fill="#60d9c5" />
            <path d="m34 21-8 13h6l-2 9 9-15h-7z" fill="#183c50" />
            <path
              d="M21 16h22m-21 31h20"
              stroke="#e5e3b5"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </symbol>
        <symbol id={prefix + '-buoy'} viewBox="0 0 64 64">
          <path
            d="M13 44q19 15 38 0m-33-4q14 10 28 0"
            stroke="#8cebff"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="m23 36 5-13h8l6 13-7 8h-7z"
            fill="#ed865d"
            stroke="#ffe2b7"
            strokeWidth="2"
          />
          <path d="M24 33h16l-2-5H26z" fill="#f3e8cb" />
          <path d="M32 23v-9" stroke="#ffdaa3" strokeWidth="3" />
          <circle cx="32" cy="13" r="4" fill="#b9fff8" />
        </symbol>
        <symbol id={prefix + '-gate'} viewBox="0 0 64 64">
          <ellipse
            cx="32"
            cy="32"
            rx="18"
            ry="24"
            fill="#1a5363"
            stroke="#d4ae76"
            strokeWidth="5"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="13"
            ry="19"
            fill="#113346"
            stroke="#a1fff1"
            strokeWidth="2"
          />
          <path
            d="m28 23 10 9-10 9"
            stroke="#b7ffe6"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path d="m15 50 7 3-4 5H9zm29 3 6-4 5 9h-8z" fill="#c69d75" />
        </symbol>
        <symbol id={prefix + '-harbour'} viewBox="0 0 64 64">
          <path
            d="m7 39 15-10 24 1 11 9-12 13-13 5-16-5z"
            fill="#99715f"
            stroke="#e7b384"
            strokeWidth="1.7"
          />
          <path d="m9 39 15-6 26 1-6 7-24 3z" fill="#dfad72" />
          <path
            d="M19 38V21l9-10 10 8v17"
            fill="#aa7752"
            stroke="#ffdb99"
            strokeWidth="2"
          />
          <path
            d="m15 23 13-14 14 12-5 3-9-8-8 9z"
            fill="#6ba6a2"
            stroke="#cee1b4"
            strokeWidth="1.5"
          />
          <path d="M24 34v-7q4-6 8 0v7z" fill="#ffe393" />
          <path
            d="m36 36 18-3m-14-2v9m11-11v8"
            stroke="#efc68f"
            strokeWidth="2.4"
          />
        </symbol>
      </defs>
    </svg>
  );
}

function MapIcon({ prefix, type }: { prefix: string; type: Icon }) {
  if (type === 'ferry') {
    return (
      <img
        className="voyage-icon voyage-icon-ferry"
        src={ferryArt}
        alt=""
        draggable={false}
      />
    );
  }
  return (
    <svg
      className={'voyage-icon voyage-icon-' + type}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <use href={'#' + prefix + '-' + type} />
    </svg>
  );
}

type Notice = 'edgeHint' | 'blocked' | 'keepCollecting' | 'pickup' | 'nearby';

export function RescueVoyage({
  state,
  onMove,
  onContinue,
  onReplay,
  onExplore,
  uiLocale,
  instructionLocale,
  disabled,
}: {
  readonly state: VoyageState;
  readonly onMove: (direction: Direction) => void;
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onExplore: () => void;
  readonly uiLocale: PrototypeLocale;
  readonly instructionLocale: PrototypeLocale;
  readonly disabled: boolean;
}) {
  const prefix = useId();
  const boardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState<{ at: string; kind: Notice } | null>(
    null,
  );
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const story = rescueVoyageCopy(instructionLocale);
  const ui = rescueVoyageCopy(uiLocale);
  const sector = story.sectors[state.sector];
  const board = voyageBoard(state);
  const found = voyageCollectedCount(state);
  const ready = found === board.items.length;
  const complete = sectorComplete(state);
  const finalSector = state.sector === 2;
  const neighbours = directions.map((direction) => ({
    direction,
    position: voyageNeighbour(state, direction),
  }));
  const progressKey = (s: VoyageState) =>
    `${s.chart}/${s.sector}/${s.position}/${s.collected}`;
  const currentNotice = notice?.at === progressKey(state) ? notice.kind : null;
  const message = complete
    ? sector.finished
    : currentNotice === 'pickup'
      ? sector.pickup
      : currentNotice
        ? story[currentNotice]
        : ready
          ? sector.ready
          : '';
  const coords = (cell: number) =>
    story.at((cell % board.width) + 1, Math.floor(cell / board.width) + 1);
  const itemFound = (index: number) =>
    index >= 0 && (state.collected & (1 << index)) !== 0;
  const describe = (cell: number | null) => {
    if (cell === null) return story.edge;
    if (board.rocks.includes(cell)) return story.rock;
    if (cell === board.exit) return sector.destination;
    const item = board.items.indexOf(cell);
    return item >= 0 && !itemFound(item) ? sector.item : story.open;
  };

  useLayoutEffect(() => {
    if (!disabled) (complete ? nextRef : boardRef).current?.focus();
  }, [state.chart, state.sector, complete, disabled]);

  function steer(direction: Direction) {
    if (disabled || complete) return;
    const next = moveVoyage(state, direction);
    if (next === state) {
      const target = voyageNeighbour(state, direction);
      setNotice({
        at: progressKey(state),
        kind: target === null ? 'edgeHint' : 'blocked',
      });
      return;
    }
    if (direction === 'left' || direction === 'right') setFacing(direction);
    const kind =
      next.collected !== state.collected
        ? 'pickup'
        : next.position === board.exit && !ready
          ? 'keepCollecting'
          : null;
    setNotice(kind ? { at: progressKey(next), kind } : null);
    onMove(direction);
  }

  function pilot(event: KeyboardEvent<HTMLDivElement>) {
    if (
      disabled ||
      complete ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const direction = keyDirections[event.key];
    if (!direction) return;
    event.preventDefault();
    steer(direction);
  }

  function selectTile(event: MouseEvent<HTMLDivElement>) {
    if (disabled || complete || !(event.target instanceof Element)) return;
    const tile = event.target.closest<HTMLElement>('[data-voyage-cell]');
    if (!tile) return;
    const cell = Number(tile.dataset.voyageCell);
    const neighbour = neighbours.find(({ position }) => position === cell);
    if (neighbour) steer(neighbour.direction);
    else if (cell !== state.position)
      setNotice({ at: progressKey(state), kind: 'nearby' });
  }

  return (
    <section
      className="rescue-voyage"
      lang={instructionLocale}
      aria-labelledby={prefix + '-title'}
      data-voyage-sector={state.sector}
      data-voyage-chart={state.chart}
      data-voyage-position={state.position}
      data-voyage-collected={state.collected}
      data-voyage-complete={complete}
    >
      <MapSymbols prefix={prefix} />
      <div className="voyage-heading">
        <div>
          <h3 id={prefix + '-title'}>{sector.title}</h3>
          <p id={prefix + '-task'}>
            {complete ? story.arrived : ready ? sector.ready : sector.task}
          </p>
        </div>
        <div className="voyage-meter">
          <MapIcon prefix={prefix} type={itemArt[state.sector]} />
          <span>{sector.item}</span>{' '}
          <strong>
            {found} / {board.items.length}
          </strong>
        </div>
      </div>
      <div className="voyage-layout">
        <div
          ref={boardRef}
          className="voyage-map"
          data-voyage-board=""
          data-voyage-width={board.width}
          data-voyage-height={board.height}
          tabIndex={disabled ? -1 : 0}
          role="group"
          aria-label={story.map}
          aria-describedby={`${prefix}-task ${prefix}-steer ${prefix}-pos ${prefix}-neighbours`}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
          onKeyDown={pilot}
          onClick={selectTile}
        >
          <div
            className="voyage-squares"
            aria-hidden="true"
            style={{
              gridTemplateColumns: `repeat(${board.width}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${board.height}, minmax(0, 1fr))`,
              aspectRatio: `${board.width} / ${board.height}`,
            }}
          >
            {Array.from({ length: board.width * board.height }, (_, cell) => {
              const idx = board.items.indexOf(cell);
              const taken = itemFound(idx);
              const kind = board.rocks.includes(cell)
                ? 'rock'
                : cell === board.exit
                  ? 'exit'
                  : idx >= 0 && !taken
                    ? 'item'
                    : 'open';
              const icon =
                kind === 'rock'
                  ? 'rock'
                  : kind === 'exit'
                    ? exitArt[state.sector]
                    : kind === 'item' || taken
                      ? itemArt[state.sector]
                      : null;
              return (
                <span
                  key={cell}
                  className="voyage-square"
                  data-voyage-cell={cell}
                  data-kind={kind}
                  data-voyage-step={
                    complete || disabled
                      ? undefined
                      : neighbours.find(({ position }) => position === cell)
                          ?.direction
                  }
                  data-item-index={idx >= 0 ? idx : undefined}
                  data-collected={idx >= 0 ? taken : undefined}
                  data-current={cell === state.position}
                  data-ready={kind === 'exit' && ready}
                >
                  {icon && <MapIcon prefix={prefix} type={icon} />}
                  {taken && <span className="voyage-check">✓</span>}
                </span>
              );
            })}
            <div
              key={`${state.chart}-${state.sector}`}
              className="voyage-craft"
              data-facing={facing}
              data-towing={finalSector}
              style={{
                width: `${100 / board.width}%`,
                height: `${100 / board.height}%`,
                left: `${(100 * (state.position % board.width)) / board.width}%`,
                top: `${(100 * Math.floor(state.position / board.width)) / board.height}%`,
              }}
            >
              <div className="voyage-formation">
                <img
                  className="voyage-scout"
                  src={shipArt}
                  alt=""
                  draggable={false}
                />
                {finalSector && <MapIcon prefix={prefix} type="ferry" />}
              </div>
            </div>
          </div>
        </div>
        <div className="voyage-helm">
          {finalSector && complete && (
            <div
              className="voyage-homecoming"
              data-voyage-homecoming=""
              aria-hidden="true"
            >
              <img src={ferryArt} alt="" draggable={false} />
              <img src={shipArt} alt="" draggable={false} />
            </div>
          )}
          <div className="voyage-destination">
            <MapIcon prefix={prefix} type={exitArt[state.sector]} />
            <strong>{sector.destination}</strong>
          </div>
          <div
            role="status"
            aria-atomic="true"
            className="voyage-readout"
            data-voyage-feedback=""
          >
            <p id={prefix + '-pos'}>{coords(state.position)}</p>
            {message && <strong>{message}</strong>}
          </div>
          {complete ? (
            <>
              <button
                type="button"
                className="voyage-next"
                lang={uiLocale}
                disabled={disabled}
                ref={nextRef}
                data-voyage-continue={finalSector ? undefined : ''}
                data-expedition-launch={finalSector ? '' : undefined}
                onClick={finalSector ? onExplore : onContinue}
              >
                {finalSector
                  ? campaignCopy(uiLocale).openWorlds
                  : ui.sectors[state.sector].next}{' '}
                <span aria-hidden="true">→</span>
              </button>
              {finalSector && (
                <button
                  type="button"
                  lang={uiLocale}
                  disabled={disabled}
                  data-voyage-replay=""
                  onClick={onReplay}
                >
                  {ui.sectors[state.sector].next}
                </button>
              )}
            </>
          ) : (
            <div
              className="voyage-pad"
              role="group"
              aria-label={ui.controls}
              lang={uiLocale}
            >
              {neighbours.map(({ direction }) => (
                <button
                  key={direction}
                  type="button"
                  data-voyage-move={direction}
                  disabled={disabled}
                  aria-label={ui.directions[direction]}
                  aria-describedby={prefix + '-near-' + direction}
                  onClick={() => steer(direction)}
                >
                  <span aria-hidden="true">{arrows[direction]}</span>
                </button>
              ))}
            </div>
          )}
          <p className="voyage-steer-hint" id={prefix + '-steer'}>
            {complete ? '' : story.steer}
          </p>
          <div className="voyage-sr" id={prefix + '-neighbours'}>
            {neighbours.map(({ direction, position }) => (
              <span key={direction} id={prefix + '-near-' + direction}>
                {story.directions[direction]} · {describe(position)}.{' '}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details className="voyage-guide">
        <summary
          lang={uiLocale}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          onClick={(event) => {
            if (disabled) event.preventDefault();
          }}
        >
          {ui.routeGuide}
        </summary>
        <ul>
          {board.items.map(
            (cell, index) =>
              !itemFound(index) && (
                <li key={cell}>
                  {sector.item} · {coords(cell)}
                </li>
              ),
          )}
          <li>
            {sector.destination} · {coords(board.exit)}
          </li>
        </ul>
      </details>
    </section>
  );
}
