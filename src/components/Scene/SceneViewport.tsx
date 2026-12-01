import { CURRENT_ERA, NEXT_ERA_NAME } from '../../content/eras';
import { ALL_CARDS } from '../../content/cards';
import { getVisibleSceneProps } from '../../content/sceneProps';
import { getCivilizationScore } from '../../game/economy';
import { useGameStore } from '../../game/store';
import { useProduction } from '../../hooks/useProduction';
import { formatAmount } from '../../game/types';
import { SCENE_ART } from './props';
import { SceneLayers } from './SceneLayers';

type Props = {
  onSelectCard: (cardId: string) => void;
};

const LAYER_ORDER = { far: 0, mid: 1, near: 2, fore: 3 };

export function SceneViewport({ onSelectCard }: Props) {
  const save = useGameStore((state) => state.save);
  const production = useProduction();
  const adoptedIds = new Set(
    Object.entries(save.cards)
      .filter(([, owned]) => owned.adopted)
      .map(([id]) => id),
  );
  const visibleProps = getVisibleSceneProps(adoptedIds).sort(
    (a, b) => LAYER_ORDER[a.layer] - LAYER_ORDER[b.layer],
  );
  const score = getCivilizationScore(save);
  const percent = Math.round(score.percent);

  return (
    <section className="scene" aria-label="文明视窗">
      <div className="scene__viewport">
        <svg
          className="scene__svg"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={`${CURRENT_ERA.name}文明场景，文明度 ${percent}%`}
        >
          <SceneLayers era={CURRENT_ERA} />

          {visibleProps.map((prop) => {
            const cardId = prop.sourceCards.find((id) => adoptedIds.has(id));
            const Art = SCENE_ART[prop.artId];
            if (!cardId || !Art) return null;
            const upgraded = prop.upgradeByNode
              ? save.litNodes.includes(prop.upgradeByNode)
              : false;

            return (
              <g
                key={prop.id}
                className={`scene__prop ink-in${upgraded ? ' is-lit' : ''}`}
                transform={`translate(${prop.x} ${prop.y}) scale(${prop.scale})`}
                onClick={() => onSelectCard(cardId)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectCard(cardId);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${prop.name}，点击查看档案`}
              >
                <title>{prop.name}</title>
                <Art lit={upgraded} />
              </g>
            );
          })}
        </svg>

        <div className="scene__hint">点击场景中的物件查看档案</div>

        {adoptedIds.size === 0 ? (
          <div className="scene__empty">
            尚无已采用的技术。去抽卡，或到「文明」页采用一张档案。
          </div>
        ) : null}

        <div className="civ-meter">
          <div className="civ-meter__top">
            <span className="civ-meter__title">
              {CURRENT_ERA.name} · 文明度
            </span>
            <span className="civ-meter__value">{percent}%</span>
          </div>
          <div className="progress">
            <div className="progress__bar" style={{ width: `${percent}%` }} />
          </div>
          <div className="civ-meter__sub">
            已采用 {score.adoptedCount} / {ALL_CARDS.length} · 已点亮{' '}
            {Math.min(score.litNodes, CURRENT_ERA.nodeTarget)} / {CURRENT_ERA.nodeTarget} · 下一时代：{NEXT_ERA_NAME}
            {' · '}+{formatAmount(production.total.k)} 知识/秒
          </div>
        </div>
      </div>
    </section>
  );
}
