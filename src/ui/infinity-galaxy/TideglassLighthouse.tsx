import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  actInTideglass,
  tideglassPlan,
  type TideglassAction,
  type TideglassState,
} from '../../domain/infinity-galaxy/tideglass';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { tideglassCopy } from '../../presentation/localisation/tideglass-copy';
import { TreasureChart } from './TreasureChart';
import scout from './art/scout-ship.webp';
import ferry from './art/rescue-ferry.webp';
import './tideglass-lighthouse.css';

type Props = {
  readonly state: TideglassState;
  readonly uiLocale: PrototypeLocale;
  readonly instructionLocale: PrototypeLocale;
  readonly onChange: (next: TideglassState) => void;
  readonly onReturn: () => void;
};

function LighthouseWaters({
  state,
  chartOpen,
}: {
  readonly state: TideglassState;
  readonly chartOpen: boolean;
}) {
  const plan = tideglassPlan(state.difficulty, state.chart);
  const crossing = state.position / plan.distance;
  const arrival = state.sent / plan.signal.length;
  const guidingBoats = state.stage === 'signal' || state.stage === 'home';
  const lensTilt =
    state.stage === 'lens'
      ? 50 * ((state.weights * plan.unit) / plan.target - 1)
      : 0;
  return (
    <div
      className="tide-waters"
      aria-hidden="true"
      style={
        {
          '--scout-x': `${9 + 51 * crossing}%`,
          '--scout-y': `${76 - 6 * crossing}%`,
          '--ferry-x': `${12 + 30 * arrival}%`,
          '--ferry-y': `${61 + 17 * arrival}%`,
          '--lens-tilt': `${lensTilt}deg`,
        } as CSSProperties
      }
    >
      {state.stage !== 'channel' && (
        <>
          <span className="tide-beam" />
          <span className="tide-lamp" />
        </>
      )}
      <img className="tide-scout" src={scout} alt="" draggable={false} />
      {guidingBoats && (
        <img className="tide-ferry" src={ferry} alt="" draggable={false} />
      )}
      {state.stage === 'home' && chartOpen && (
        <span className="tide-distant-light" />
      )}
    </div>
  );
}

function FoldedChart() {
  return (
    <div className="tide-map" aria-hidden="true">
      <i className="tide-map-compass">✦</i>
      <span className="tide-map-trail" />
      <span className="tide-map-island" />
      <span className="tide-map-origin">⚓</span>
    </div>
  );
}

export function TideglassLighthouse({
  state,
  uiLocale,
  instructionLocale,
  onChange,
  onReturn,
}: Props) {
  const story = tideglassCopy(instructionLocale);
  const ui = tideglassCopy(uiLocale);
  const plan = tideglassPlan(state.difficulty, state.chart);
  const titleId = useId();
  const chartId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStage = useRef(state.stage);
  const [notice, setNotice] = useState<
    'lensMismatch' | 'signalMismatch' | null
  >(null);
  const [tinOpen, setTinOpen] = useState(false);

  useLayoutEffect(() => {
    if (lastStage.current !== state.stage) {
      lastStage.current = state.stage;
      heading.current?.focus();
    }
  }, [state.stage]);

  function act(action: TideglassAction) {
    const next = actInTideglass(state, action);
    if (action.type === 'focus' && next === state) setNotice('lensMismatch');
    else if (action.type === 'pulse' && next.sent <= state.sent)
      setNotice('signalMismatch');
    else setNotice(null);
    if (next !== state) onChange(next);
  }

  const stuck =
    state.stage === 'channel' &&
    plan.steps.every((step) => state.position + step > plan.distance);
  const goal = {
    channel: story.channelGoal(plan.distance),
    lens: story.lensGoal(plan.unit, plan.target),
    signal: story.signalGoal,
    home: '',
  }[state.stage];
  const progress = {
    channel: story.channelProgress(state.position, plan.distance),
    lens: `${story.lensProgress(state.weights, plan.unit)} = ${state.weights * plan.unit} kg`,
    signal: story.signalProgress(state.sent, plan.signal.length),
    home: '',
  }[state.stage];

  function control(
    id: string,
    label: string,
    action: TideglassAction,
    unavailable = false,
  ) {
    return (
      <button
        key={id}
        type="button"
        data-tideglass-action={id}
        aria-disabled={unavailable || undefined}
        onClick={() => {
          if (!unavailable) act(action);
        }}
      >
        {(id === 'short' || id === 'long') && (
          <span aria-hidden="true">{id === 'short' ? '● ' : '━ '}</span>
        )}
        {label}
      </button>
    );
  }

  return (
    <section
      className="tide-chapter"
      data-tideglass-stage={state.stage}
      lang={instructionLocale}
      aria-labelledby={titleId}
    >
      <LighthouseWaters state={state} chartOpen={tinOpen} />
      <div className="tide-deck">
        <header className="tide-log">
          <span className="tide-chapter-name">{story.title}</span>
          <h2 id={titleId} ref={heading} data-tideglass-heading tabIndex={-1}>
            {story.stageTitle[state.stage]}
          </h2>
          <blockquote>
            <p>{story.story[state.stage]}</p>
            <cite>{story.keeper}</cite>
          </blockquote>
        </header>
        {state.stage !== 'home' ? (
          <div className="tide-console">
            <p className="tide-goal">{goal}</p>
            {state.stage === 'channel' && (
              <div className="tide-ruler" aria-hidden="true">
                <div className="tide-track">
                  {Array.from({ length: plan.distance + 1 }, (_, mile) => (
                    <i key={mile} data-reached={mile <= state.position} />
                  ))}
                  <b
                    className="tide-index"
                    style={{
                      left: `${(100 * state.position) / plan.distance}%`,
                    }}
                  />
                </div>
                <div className="tide-ends">
                  <span>{story.harbour} · 0</span>
                  <span>
                    {story.destination} · {plan.distance} {story.distanceUnit}
                  </span>
                </div>
              </div>
            )}
            {state.stage === 'lens' && (
              <div className="tide-ballast">
                <div className="tide-weights" aria-hidden="true">
                  {Array.from({ length: plan.maxWeights }, (_, slot) => (
                    <i key={slot} data-loaded={slot < state.weights}>
                      {slot < state.weights ? plan.unit : ''}
                    </i>
                  ))}
                </div>
                <span>
                  {story.target} · <strong>{plan.target} kg</strong>
                </span>
              </div>
            )}
            {state.stage === 'signal' && (
              <div className="tide-signal">
                <span>{story.signalPattern}</span>
                <ol aria-label={story.signalPattern}>
                  {plan.signal.map((pulse, index) => (
                    <li
                      key={index}
                      data-pulse={pulse}
                      data-sent={index < state.sent}
                      aria-current={index === state.sent ? 'step' : undefined}
                    >
                      <span className="tide-hidden">{story[pulse]}</span>
                      <i aria-hidden="true" />
                      {index < state.sent && <b aria-hidden="true">✓</b>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <p className="tide-status" role="status" data-tideglass-status>
              <strong>{progress}</strong>
              {(notice || stuck) && (
                <span>
                  {stuck ? story.channelStuck : notice && story[notice]}
                </span>
              )}
            </p>
            <div className="tide-actions" lang={uiLocale}>
              {state.stage === 'channel' && (
                <>
                  {plan.steps.map((distance) =>
                    control(
                      `sail-${distance}`,
                      ui.sail(distance),
                      { type: 'sail', distance },
                      state.position + distance > plan.distance,
                    ),
                  )}
                  {control(
                    'reset-channel',
                    ui.resetChannel,
                    { type: 'reset-channel' },
                    state.position === 0,
                  )}
                </>
              )}
              {state.stage === 'lens' && (
                <>
                  {control(
                    'add-weight',
                    ui.addWeight,
                    { type: 'add-weight' },
                    state.weights === plan.maxWeights,
                  )}
                  {control(
                    'remove-weight',
                    ui.removeWeight,
                    { type: 'remove-weight' },
                    state.weights === 0,
                  )}
                  {control('focus', ui.focus, { type: 'focus' })}
                </>
              )}
              {state.stage === 'signal' && (
                <>
                  {control('short', ui.short, {
                    type: 'pulse',
                    pulse: 'short',
                  })}
                  {control('long', ui.long, {
                    type: 'pulse',
                    pulse: 'long',
                  })}
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="tide-keepsake">
            <button
              type="button"
              className="tide-tin"
              lang={uiLocale}
              data-tideglass-action="open-tin"
              aria-expanded={tinOpen}
              aria-controls={chartId}
              onClick={() => setTinOpen(!tinOpen)}
            >
              <span className="tide-tin-emblem" aria-hidden="true">
                ✦
              </span>
              {tinOpen ? ui.closeTin : ui.openTin}
            </button>
            <div id={chartId} hidden={!tinOpen} className="tide-discovery">
              <FoldedChart />
              <h3>{story.chart}</h3>
              <p>{story.discovery}</p>
              <TreasureChart
                difficulty={state.difficulty}
                variant={state.chart}
                uiLocale={uiLocale}
                instructionLocale={instructionLocale}
              />
            </div>
            <div className="tide-actions" lang={uiLocale}>
              <button
                type="button"
                data-tideglass-action="return"
                onClick={onReturn}
              >
                {ui.returnToGate}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
