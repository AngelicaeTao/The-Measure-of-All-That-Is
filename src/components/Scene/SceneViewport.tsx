import { getEraById, getNextEra } from '../../content/eras';
import { ALL_CARDS } from '../../content/cards';
import { getVisibleSceneProps } from '../../content/sceneProps';
import { getCivilizationScore } from '../../game/economy';
import { getLitNodes, getNodeById } from '../../game/techTree';
import { useGameStore } from '../../game/store';
import { useProduction } from '../../hooks/useProduction';
import { formatAmount } from '../../game/types';
import { SCENE_ART } from './props';
import { SceneLayers } from './SceneLayers';

type Props = {
  onSelectProp: (propId: string) => void;
};

const LAYER_ORDER = { far: 0, mid: 1, near: 2, fore: 3 };

export function SceneViewport({ onSelectProp }: Props) {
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
  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);

  return (
    <section className="scene" aria-label="文明视窗">
      <div className="scene__viewport">
        <svg
          className="scene__svg"
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={`${era.name}文明场景，文明度 ${percent}%`}
        >
          <SceneLayers era={era} />

          {visibleProps.map((prop) => {
            const cardId = prop.sourceCards.find((id) => adoptedIds.has(id));
            const Art = SCENE_ART[prop.artId];
            if (!cardId || !Art) return null;
            const upgradeNode = prop.upgradeByNode
              ? getNodeById(prop.upgradeByNode)
              : undefined;
            const upgraded = upgradeNode
              ? getLitNodes(save, upgradeNode.era).includes(upgradeNode.id)
              : false;
            const interpreted = save.poi.interpreted.includes(prop.id);

            return (
              <g
                key={prop.id}
                className={`scene__prop ink-in${upgraded ? ' is-lit' : ''}`}
                transform={`translate(${prop.x} ${prop.y}) scale(${prop.scale})`}
                onClick={() => onSelectProp(prop.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectProp(prop.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${prop.name}，点击调查遗物`}
              >
                <title>{prop.name}</title>
                <Art lit={upgraded} />
                {!interpreted ? (
                  <g className="scene__poi-mark" aria-hidden="true">
                    <circle cx="0" cy="-112" r="13" />
                    <text x="0" y="-107" textAnchor="middle">
                      ?
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>

        <div className="scene__hint">点击场景中的物件调查遗物</div>

        {adoptedIds.size === 0 ? (
          <div className="scene__empty">
            尚无已采用的技术。去抽卡，或到「文明」页采用一张档案。
          </div>
        ) : null}

        <div className="civ-meter">
          <div className="civ-meter__top">
            <span className="civ-meter__title">
              {era.name} · 文明度
            </span>
            <span className="civ-meter__value">{percent}%</span>
          </div>
          <div className="progress">
            <div className="progress__bar" style={{ width: `${percent}%` }} />
          </div>
          <div className="civ-meter__sub">
            已采用 {score.adoptedCount} / {ALL_CARDS.length} ·{' '}
            {era.nodeTarget > 0
              ? `已点亮 ${Math.min(score.litNodes, era.nodeTarget)} / ${era.nodeTarget}`
              : '青铜阶段已开启'}
            {' · '}
            {nextEra ? `下一时代：${nextEra.name}` : '当前阶段已完成'}
            {' · '}+{formatAmount(production.total.k)} 知识/秒
          </div>
        </div>
      </div>
    </section>
  );
}
