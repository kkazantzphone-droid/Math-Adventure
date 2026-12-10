import { useId } from 'react';

// The same ten positions are used for individual stars and whole fields.
// The staggered rows leave space around each field inside the round eyepiece.
const stations = [
  [-80, -86],
  [0, -94],
  [80, -86],
  [-126, 0],
  [-42, 0],
  [42, 0],
  [126, 0],
  [-80, 86],
  [0, 94],
  [80, 86],
] as const;

const tileOutlines = stations
  .map(([x, y]) => {
    const left = Math.round(x / 7) * 7 - 35;
    const top = Math.round(y / 7) * 7 - 35;
    return `M${left} ${top}h70v70h-70Z`;
  })
  .join(' ');

// The first grouped symbol is a miniature of the thousand-star view.
// Each 70-unit tile contains ten rows of ten dots. SVG repeats the pattern
// without allocating thousands of elements when the symbol is reused.
function ThousandStarField() {
  const patternId = useId();
  return (
    <g transform="translate(12 12) scale(.068)">
      <defs>
        <pattern
          id={patternId}
          patternUnits="userSpaceOnUse"
          width="7"
          height="7"
        >
          <circle cx="3.5" cy="3.5" r="2.4" fill="#fff3cd" />
        </pattern>
      </defs>
      <circle r="175" fill="currentColor" opacity=".12" />
      <path
        d={tileOutlines}
        fill="#122842"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d={tileOutlines} fill={`url(#${patternId})`} />
    </g>
  );
}

/** At larger scales, one illustrated symbol stands for the unit in the key. */
function SymbolArtwork({ tier }: { readonly tier: number }) {
  switch (tier) {
    case 0:
      return (
        <path
          fill="currentColor"
          d="M12 0.6 15.4 8.6 23.4 12 15.4 15.4 12 23.4 8.6 15.4 0.6 12 8.6 8.6Z"
        />
      );
    case 1:
      return <ThousandStarField />;
    case 2:
      return (
        <g transform="rotate(-24 12 12)">
          <ellipse
            cx="12"
            cy="12"
            rx="11.5"
            ry="7.5"
            fill="currentColor"
            opacity=".23"
          />
          <path
            d="M1.3 13.5C3 5.7 16 3 20.8 7.7c4.3 4.4-2.3 8.9-8.5 8.4-4.1-.3-6.1-3.1-3.9-5.3 2-1.9 6.3-2.1 8.2-.2M22.4 13c-2.2 6.6-13.2 9.5-18.7 5.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <ellipse cx="12.2" cy="12" rx="3.3" ry="2.1" fill="#fff3cd" />
        </g>
      );
    case 3:
      return (
        <g transform="rotate(30 12 12)" fill="currentColor">
          <ellipse cx="12" cy="12" rx="7.4" ry="9.5" opacity=".35" />
          <ellipse cx="12" cy="12" rx="4" ry="5.6" />
          <ellipse
            cx="12"
            cy="12"
            rx="11"
            ry="3.7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="11.5" r="1.6" fill="#fff3cd" />
        </g>
      );
    case 4:
      return (
        <g transform="rotate(-32 12 12)" fill="currentColor">
          <path
            d="M.8 9.8C2 4.4 11.6 3.2 15 7.6c2.7 4.3-3.9 7.2-7.5 5.4-2.8-1.4-.2-4.8 3.1-4.1M23.2 14.2c-1.2 5.4-10.8 6.6-14.2 2.2-2.7-4.3 3.9-7.2 7.5-5.4 2.8 1.4.2 4.8-3.1 4.1"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="8.5" cy="9.7" r="2" fill="#fff3cd" />
          <circle cx="15.5" cy="14.3" r="2" fill="#fff3cd" />
        </g>
      );
    default:
      return (
        <g fill="currentColor">
          <path
            d="M3 7 13 3 21 9 18 20 7 18ZM3 7l9 5 9-3M12 12l6 8M12 12l1-9M12 12l-5 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="3" cy="7" r="2.5" />
          <circle cx="13" cy="3" r="2.6" />
          <circle cx="21" cy="9" r="2.4" />
          <circle cx="18" cy="20" r="2.3" />
          <circle cx="7" cy="18" r="2.4" />
          <circle cx="12" cy="12" r="3" fill="#fff3cd" />
        </g>
      );
  }
}

export function AtlasMap({
  symbolId,
  tier,
  markCount,
  unitSize,
}: {
  readonly symbolId: string;
  readonly tier: number;
  readonly markCount: number;
  readonly unitSize: bigint;
}) {
  function mark(x: number, y: number, size: number, index: number) {
    return (
      <use
        key={index}
        data-atlas-mark=""
        className="atlas-cluster-star"
        href={'#' + symbolId}
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
      />
    );
  }

  return (
    <svg
      viewBox="-180 -180 360 360"
      data-atlas-map=""
      data-atlas-tier={tier}
      data-mark-count={markCount}
      data-stars-per-mark={unitSize.toString()}
      aria-hidden="true"
    >
      <defs>
        <symbol id={symbolId} viewBox="0 0 24 24">
          <SymbolArtwork tier={tier} />
        </symbol>
      </defs>
      <circle className="atlas-reticle" r="169" />
      {markCount === 1 && mark(0, 0, 72, 0)}
      {markCount === 10 &&
        stations.map(([x, y], i) => mark(x, y, tier === 1 ? 73 : 44, i))}
      {markCount >= 100 &&
        stations.map(([x, y], i) => (
          <g
            key={i}
            className="atlas-cluster"
            data-atlas-field=""
            transform={`translate(${x} ${y})`}
          >
            <rect
              className="atlas-field-edge"
              x="-38"
              y="-38"
              width="76"
              height="76"
              rx={markCount === 100 ? 26 : 9}
            />
            {markCount === 100
              ? stations.map(([innerX, innerY], j) =>
                  mark(innerX * 0.2, innerY * 0.22, 12.5, j),
                )
              : Array.from({ length: 100 }, (_, j) =>
                  mark(
                    ((j % 10) - 4.5) * 6.8,
                    (Math.floor(j / 10) - 4.5) * 6.8,
                    5.9,
                    j,
                  ),
                )}
          </g>
        ))}
    </svg>
  );
}
