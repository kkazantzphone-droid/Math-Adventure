import { useId, useRef, useState } from 'react';
import type { Difficulty } from '../../domain/infinity-galaxy/expedition';
import {
  isTreasureCell,
  nextTreasureRound,
  treasureChart,
} from '../../domain/infinity-galaxy/treasure-chart';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import { treasureChartCopy } from '../../presentation/localisation/treasure-chart-copy';
import './treasure-chart.css';

const treasures = ['🏮', '📜', '🧭'] as const;

export function TreasureChart({
  difficulty,
  variant,
  uiLocale,
  instructionLocale,
}: {
  readonly difficulty: Difficulty;
  readonly variant: number;
  readonly uiLocale: PrototypeLocale;
  readonly instructionLocale: PrototypeLocale;
}) {
  const [round, setRound] = useState(0);
  const [searched, setSearched] = useState<{
    row: number;
    column: number;
  } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const plan = treasureChart(difficulty, variant, round);
  const found =
    searched !== null && isTreasureCell(plan, searched.row, searched.column);
  const story = treasureChartCopy(instructionLocale);
  const ui = treasureChartCopy(uiLocale);
  return (
    <section
      className="treasure-chart"
      lang={instructionLocale}
      aria-labelledby={id}
    >
      <h4 id={id} ref={heading} tabIndex={-1} aria-describedby={id + '-clue'}>
        {story.title}
      </h4>
      <p id={id + '-clue'}>{story.clue(plan.goal.row, plan.goal.column)}</p>
      <p className="treasure-bearings">{story.bearings}</p>
      <table className="treasure-waters" aria-labelledby={id}>
        <thead>
          <tr>
            <td />
            {Array.from({ length: plan.columns }, (_, index) => (
              <th scope="col" key={index}>
                {index + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: plan.rows }, (_, y) => (
            <tr key={y}>
              <th scope="row">{y + 1}</th>
              {Array.from({ length: plan.columns }, (_, x) => {
                const row = y + 1;
                const column = x + 1;
                const selected =
                  row === searched?.row && column === searched.column;
                return (
                  <td key={x}>
                    <button
                      type="button"
                      lang={uiLocale}
                      aria-label={ui.search(row, column)}
                      aria-disabled={found || undefined}
                      tabIndex={found && !selected ? -1 : undefined}
                      data-treasure-cell={`${row},${column}`}
                      data-searched={selected}
                      data-found={selected && found}
                      onClick={() => {
                        if (!found) setSearched({ row, column });
                      }}
                    >
                      <span aria-hidden="true">
                        {selected ? (found ? treasures[round] : '◎') : '∿'}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="treasure-message" role="status" aria-atomic="true">
        {found
          ? story.finds[round]
          : searched && story.retry(searched.row, searched.column)}
      </p>
      {found && (
        <button
          type="button"
          className="treasure-replay"
          lang={uiLocale}
          data-treasure-replay=""
          onClick={() => {
            setSearched(null);
            setRound(nextTreasureRound(round));
            requestAnimationFrame(() => heading.current?.focus());
          }}
        >
          {ui.again}
        </button>
      )}
    </section>
  );
}
