import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';
import { MAX_TEN_EXPONENT, powerOfTen } from '../../domain/math/powers-of-ten';
import { galaxyCopy } from '../../presentation/localisation/infinity-galaxy-copy';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { AtlasMap } from './AtlasMap';
import './star-atlas.css';

// Each supported locale groups decimal digits in threes, using a dot or comma.
// A soft break keeps the printed numeral intact for copying and reading aloud.
function wrapStarCounts(text: string) {
  return text.split(/(?<=\d[.,])(?=\d{3}\b)/u).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

export function StarAtlas({
  uiLocale,
  instructionLocale,
  motionOn,
  disabled = false,
}: {
  readonly uiLocale: PrototypeLocale;
  readonly instructionLocale: PrototypeLocale;
  readonly motionOn: boolean;
  readonly disabled?: boolean;
}) {
  const [exponent, setExponent] = useState(0);
  const skyRef = useRef<HTMLDivElement>(null);
  const activeZoom = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    if (!motionOn || disabled) activeZoom.current?.cancel();
  }, [motionOn, disabled]);
  const titleId = useId();
  const symbolId = titleId + '-symbol';
  const ui = galaxyCopy(uiLocale).atlasText;
  const copy = galaxyCopy(instructionLocale).atlasText;
  const stars = powerOfTen(exponent);
  // Keep the first thousand stars individually visible. Each further factor
  // of a thousand introduces a new symbol that fits in the same eyepiece.
  const tier = Math.max(0, Math.floor((exponent - 1) / 3));
  const unit = powerOfTen(tier * 3);
  if (!stars.ok || !unit.ok) return null;
  const markCount = Number(stars.value / unit.value);
  const format = new Intl.NumberFormat(instructionLocale);
  const total = format.format(stars.value);
  const unitSize = format.format(unit.value);
  const atStart = exponent === 0;
  const atEnd = exponent === MAX_TEN_EXPONENT;

  function zoom(direction: 'out' | 'in') {
    if (disabled || (direction === 'out' ? atEnd : atStart)) return;
    setExponent(exponent + (direction === 'out' ? 1 : -1));

    const sky = skyRef.current;
    if (!sky || !motionOn) return;
    const startScale = getComputedStyle(sky).getPropertyValue(
      `--atlas-zoom-${direction}`,
    );
    if (!startScale) return;
    activeZoom.current?.cancel();
    activeZoom.current = sky.animate(
      [{ transform: `scale(${startScale})` }, { transform: 'scale(1)' }],
      { duration: 420, easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)' },
    );
  }

  return (
    <section
      className="star-atlas"
      lang={instructionLocale}
      aria-labelledby={titleId}
    >
      <h3 id={titleId}>{copy.title}</h3>
      <p>{copy.intro}</p>
      <div className="star-atlas-controls" lang={uiLocale}>
        <button
          type="button"
          data-atlas-action="out"
          disabled={disabled}
          aria-disabled={disabled || atEnd}
          onClick={() => zoom('out')}
        >
          {ui.out}
        </button>
        <button
          type="button"
          data-atlas-action="in"
          disabled={disabled}
          aria-disabled={disabled || atStart}
          onClick={() => zoom('in')}
        >
          {ui.in}
        </button>
      </div>
      <div className="star-atlas-lens" aria-hidden="true">
        <div ref={skyRef} className="star-atlas-sky">
          <AtlasMap
            symbolId={symbolId}
            tier={tier}
            markCount={markCount}
            unitSize={unit.value}
          />
        </div>
      </div>
      {tier > 0 && (
        <p className="atlas-map-key">
          <svg
            className="atlas-symbol-key"
            data-atlas-tier={tier}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <use href={'#' + symbolId} width="24" height="24" />
          </svg>
          <span>{wrapStarCounts(copy.unitKey(unitSize))}</span>
        </p>
      )}
      <div className="star-atlas-reading" role="status" aria-atomic="true">
        <span>{copy.count}</span>
        <strong data-atlas-value>{wrapStarCounts(total)}</strong>
        <span
          className="atlas-power"
          role="img"
          aria-label={copy.power(exponent)}
        >
          <span aria-hidden="true">
            10<sup>{exponent}</sup>
          </span>
        </span>
        <p>
          {tier > 0
            ? wrapStarCounts(copy.mapGroups(format.format(markCount), unitSize))
            : [copy.one, copy.ten, copy.hundred, copy.thousand][exponent]}
        </p>
        {atEnd && <p>{copy.widest}</p>}
      </div>
    </section>
  );
}
