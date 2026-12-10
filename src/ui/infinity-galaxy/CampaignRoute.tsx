import type { MissionState } from '../../domain/infinity-galaxy/mission';
import {
  sectorComplete,
  type VoyageState,
} from '../../domain/infinity-galaxy/voyage';
import { campaignCopy } from '../../presentation/localisation/galaxy-campaign-copy';
import type { PrototypeLocale } from '../../presentation/localisation/locales';
import './campaign-route.css';

export function CampaignRoute({
  mission,
  voyage,
  uiLocale,
  instructionLocale,
  onJump,
  disabled,
}: {
  readonly mission: MissionState;
  readonly voyage: VoyageState | null;
  readonly uiLocale: PrototypeLocale;
  readonly instructionLocale: PrototypeLocale;
  readonly onJump: () => void;
  readonly disabled: boolean;
}) {
  const story = campaignCopy(instructionLocale);
  const complete = voyage !== null && sectorComplete(voyage);
  const home = complete && voyage.sector === 2;
  const current = voyage ? voyage.sector + 1 : 0;
  const objective = voyage
    ? home
      ? story.finished
      : complete
        ? story.ready[voyage.sector]
        : story.sectors[voyage.sector]
    : mission.lit
      ? story.launchHint
      : story.harbour[mission.cargo];
  return (
    <div className="campaign-route" lang={instructionLocale}>
      <div className="campaign-brief">
        <span className="campaign-ferry" aria-hidden="true" />
        <h2 data-campaign-goal>{home ? story.home : story.goal}</h2>
        <p data-campaign-next>{objective}</p>
      </div>
      <ol data-campaign-route aria-label={story.route}>
        {story.stops.map((stop, index) => {
          const reached =
            index < current ||
            (index === current && (complete || (mission.lit && !voyage)));
          return (
            <li
              key={index}
              data-reached={reached}
              aria-current={index === current && !home ? 'step' : undefined}
            >
              <span className="campaign-waypoint" aria-hidden="true">
                {reached ? '✓' : ['☾', '✦', 'ϟ', '⚓'][index]}
              </span>
              <span>{stop}</span>
            </li>
          );
        })}
      </ol>
      {!voyage && !mission.lit && mission.cargo === 'empty' && (
        <button
          data-voyage-jump
          className="campaign-jump"
          type="button"
          disabled={disabled}
          lang={uiLocale}
          onClick={onJump}
        >
          {campaignCopy(uiLocale).jump} <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );
}
