import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_CARDS, CARD_MAP } from '../../content/cards';
import { getEraById, getNextEra } from '../../content/eras';
import { getVisibleSceneProps } from '../../content/sceneProps';
import { getCivilizationScore, getHallProduction, getHallSlots } from '../../game/economy';
import { getLitNodes, getNodeById } from '../../game/techTree';
import { useGameStore } from '../../game/store';
import { CATEGORIES, CATEGORY_META, formatAmount } from '../../game/types';
import { useProduction } from '../../hooks/useProduction';
import { SCENE_ART } from './props';
import { ChapterBackdrop } from './ChapterBackdrop';

type Props = {
  canAdvance: boolean;
  onAdvance: () => void;
  onSelectProp: (propId: string) => void;
};

type Chapter = {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  desc: string;
  notes: string[];
  props: string[];
  tone: 'camp' | 'river' | 'cave' | 'sky';
};

const CHAPTERS: Chapter[] = [
  {
    id: 'camp',
    kicker: 'CHAPTER 01 · 营地',
    title: '火塘边',
    subtitle: 'THE HEARTH',
    desc: '七个人围着一堆火。长者把最后一块干肉放回皮囊，等所有人先开口。',
    notes: ['火光照到的最远处，是守夜人站的位置', '石堆上留着反复敲击的凹痕', '兽皮在风里发出干燥的响声'],
    props: ['fire', 'stoneTools', 'hides', 'tallyBone', 'potsHerbs', 'bowTrap'],
    tone: 'camp',
  },
  {
    id: 'river',
    kicker: 'CHAPTER 02 · 河谷',
    title: '水与路',
    subtitle: 'THE RIVER',
    desc: '河水把营地分成两半。下游来的独木舟停在浅滩，船头朝着看不见的地方。',
    notes: ['浅滩上的脚印比营地里的更杂', '对岸有烟，但看不见人', '木舟内侧有修补过的痕迹'],
    props: ['canoe', 'crowdGoods', 'moonStones'],
    tone: 'river',
  },
  {
    id: 'cave',
    kicker: 'CHAPTER 03 · 洞穴',
    title: '深处的图像',
    subtitle: 'THE DEEP',
    desc: '火光只能照到三步远。再往里，岩壁上赭红的兽形被一遍遍描过。',
    notes: ['壁画离洞口很远，光几乎照不到', '墓丘上的石块被摆成一个不完整的圆', '骨笛的孔缘被手指磨得发亮'],
    props: ['cavePainting', 'burialMound', 'totemMask', 'altarDance', 'boneFlute'],
    tone: 'cave',
  },
  {
    id: 'sky',
    kicker: 'CHAPTER 04 · 星野',
    title: '时间之上',
    subtitle: 'THE HORIZON',
    desc: '立石把月亮的影子切成几段。有人第一次意识到，明天不是今天的重复。',
    notes: ['月相刻在石头上，像一份被反复核对的账', '夜里的营地比白天更容易被记住', '下一时代的第一块铜矿石，已经在河床里'],
    props: [],
    tone: 'sky',
  },
];

const LAYER_ORDER = { far: 0, mid: 1, near: 2, fore: 3 };

export function SceneCarousel({ canAdvance, onAdvance, onSelectProp }: Props) {
  const save = useGameStore((state) => state.save);
  const production = useProduction();
  const railRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const score = getCivilizationScore(save);
  const percent = Math.round(score.percent);
  const adoptedIds = useMemo(
    () => new Set(Object.entries(save.cards).filter(([, owned]) => owned.adopted).map(([id]) => id)),
    [save.cards],
  );
  const visibleProps = useMemo(
    () =>
      getVisibleSceneProps(adoptedIds).sort((a, b) => LAYER_ORDER[a.layer] - LAYER_ORDER[b.layer]),
    [adoptedIds],
  );
  const visibleIds = new Set(visibleProps.map((prop) => prop.id));

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onScroll = () => {
      const width = rail.clientWidth;
      if (width <= 0) return;
      const next = Math.round(rail.scrollLeft / width);
      setIndex((current) => (current === next ? current : Math.max(0, Math.min(CHAPTERS.length - 1, next))));
    };
    rail.addEventListener('scroll', onScroll, { passive: true });
    return () => rail.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (target: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const bounded = Math.max(0, Math.min(CHAPTERS.length - 1, target));
    rail.scrollTo({ left: rail.clientWidth * bounded, behavior: 'smooth' });
  };

  return (
    <section className="scene-carousel" aria-label="文明视窗">
      <div
        className="scene-carousel__rail"
        ref={railRef}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') goTo(index + 1);
          if (event.key === 'ArrowLeft') goTo(index - 1);
        }}
      >
        {CHAPTERS.map((chapter, chapterIndex) => (
          <article className="scene-panel" key={chapter.id} aria-label={chapter.title}>
            <div className="scene-panel__art">
              <svg
                className="scene__svg"
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label={`${era.name} · ${chapter.title}`}
              >
                <ChapterBackdrop tone={chapter.tone} eraId={era.id} />

                {chapterIndex < 3
                  ? visibleProps.map((prop) => {
                      if (!chapter.props.includes(prop.id)) return null;
                      const cardId = prop.sourceCards.find((id) => adoptedIds.has(id));
                      const Art = SCENE_ART[prop.artId];
                      if (!cardId || !Art) return null;
                      const upgradeNode = prop.upgradeByNode ? getNodeById(prop.upgradeByNode) : undefined;
                      const upgraded = upgradeNode
                        ? getLitNodes(save, upgradeNode.era).includes(upgradeNode.id)
                        : false;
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
                          aria-label={`${prop.name}，点击查看遗物`}
                        >
                          <title>{prop.name}</title>
                          <Art lit={upgraded} />
                          <circle className="scene__prop-pulse" cx="0" cy="0" r="64" />
                        </g>
                      );
                    })
                  : null}
              </svg>
            </div>

            {chapter.tone === 'sky' ? (
              <div className="scene-sky">
                <div className="scene-sky__stats">
                  <div>
                    <span>文明度</span>
                    <strong>{percent}%</strong>
                  </div>
                  <div>
                    <span>馆藏</span>
                    <strong>{Object.keys(save.cards).length}/{ALL_CARDS.length}</strong>
                  </div>
                  <div>
                    <span>已点亮</span>
                    <strong>{getLitNodes(save).length}</strong>
                  </div>
                  <div>
                    <span>总产出</span>
                    <strong>+{formatAmount(production.total.k)}/s</strong>
                  </div>
                </div>
                <div className="scene-sky__halls">
                  {CATEGORIES.map((category) => {
                    const meta = CATEGORY_META[category];
                    const hall = save.halls[category];
                    const used = Object.entries(save.cards).filter(
                      ([id, owned]) => owned.adopted && CARD_MAP.get(id)?.category === category,
                    ).length;
                    return (
                      <div key={category} className="scene-sky__hall" style={{ '--hall-color': meta.color } as React.CSSProperties}>
                        <span>{meta.name}</span>
                        <strong>Lv.{hall.level}</strong>
                        <small>应用位 {used}/{getHallSlots(save, category)} · +{formatAmount(getHallProduction(save, category).k)}/s</small>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="scene-panel__copy">
              <span className="scene-panel__kicker">{chapter.kicker}</span>
              <h2>{chapter.title}</h2>
              <span className="scene-panel__sub">{chapter.subtitle}</span>
              <p>{chapter.desc}</p>
              <ul className="scene-panel__notes">
                {chapter.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
              <span className="scene-panel__meta">
                {chapterIndex < 3
                  ? `场景遗物 ${chapter.props.length} 处可调查 · 全场景已解读 ${save.poi.interpreted.length}/8`
                  : `下一时代：${nextEra ? nextEra.name : '已完成'} · 已点亮 ${Math.min(score.litNodes, era.nodeTarget)}/${era.nodeTarget}`}
              </span>
            </div>

            {chapterIndex < 3 ? (
              <div className="scene-panel__objects">
                {chapter.props.map((propId) => {
                  const investigated = save.poi.investigated.includes(propId);
                  const interpreted = save.poi.interpreted.includes(propId);
                  return (
                    <button
                      key={propId}
                      type="button"
                      className="scene-chip is-visible"
                      onClick={() => onSelectProp(propId)}
                    >
                      <span className="scene-chip__dot" />
                      {OBJECT_NAMES[propId] ?? '未发现的遗物'}
                      {interpreted ? ' · 已解读' : investigated ? ' · 已调查' : ' · 可调查'}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </article>
        ))}
      </div>

      <div className="scene-carousel__index">
        {CHAPTERS.map((chapter, chapterIndex) => (
          <button
            key={chapter.id}
            type="button"
            className={`scene-index${index === chapterIndex ? ' is-active' : ''}`}
            onClick={() => goTo(chapterIndex)}
            aria-label={chapter.title}
          >
            <span className="scene-index__num">0{chapterIndex + 1}</span>
            <span className="scene-index__label">{chapter.title}</span>
          </button>
        ))}
      </div>

      <div className="scene-carousel__nav">
        <button type="button" className="scene-arrow" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="上一幕">
          ‹
        </button>
        <span className="scene-carousel__count">
          {String(index + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')}
        </span>
        <button type="button" className="scene-arrow" onClick={() => goTo(index + 1)} disabled={index === CHAPTERS.length - 1} aria-label="下一幕">
          ›
        </button>
      </div>

      <div className="scene-civ">
        <div className="scene-civ__head">
          <span>{era.name} · 文明度</span>
          <strong>{percent}%</strong>
        </div>
        <div className="progress">
          <div className="progress__bar" style={{ width: `${percent}%` }} />
        </div>
        <span className="scene-civ__hint">左右滑动探索四幕场景 · {score.adoptedCount}/{ALL_CARDS.length} 张已采用</span>
      </div>

      {canAdvance && nextEra ? (
        <button type="button" className="home-era-cta" onClick={onAdvance}>
          <span className="home-era-cta__halo" aria-hidden="true" />
          <span className="home-era-cta__kicker">时代目标已达成</span>
          <strong>迈入{nextEra.name}</strong>
          <span className="home-era-cta__sub">点击开启新时代 · 需要一次确认</span>
        </button>
      ) : null}
    </section>
  );
}

const OBJECT_NAMES: Record<string, string> = {
  fire: '篝火',
  stoneTools: '石斧与石堆',
  hides: '兽皮衣',
  tallyBone: '刻痕骨',
  potsHerbs: '陶罐与草药',
  bowTrap: '弓与陷阱',
  canoe: '独木舟',
  crowdGoods: '人群与货物',
  moonStones: '月相与立石',
  cavePainting: '洞穴壁画',
  burialMound: '墓丘',
  totemMask: '图腾柱与面具',
  altarDance: '祭坛与舞圈',
  boneFlute: '骨笛',
};

function PanelBackdrop({ chapter, eraId }: { chapter: Chapter; eraId: number }) {
  if (chapter.tone === 'cave') {
    return <rect width="1600" height="900" fill="#120D09" opacity="0.65" />;
  }
  if (chapter.tone === 'sky') {
    return <rect width="1600" height="900" fill="#0D1420" opacity="0.55" />;
  }
  if (chapter.tone === 'river') {
    return <rect width="1600" height="900" fill="#1B2A2B" opacity="0.22" />;
  }
  return <rect width="1600" height="900" fill={eraId > 1 ? '#2A1C12' : '#1D1710'} opacity="0.06" />;
}

function PanelOverlay({ tone }: { tone: Chapter['tone'] }) {
  if (tone === 'river') {
    return (
      <g opacity="0.55">
        <path d="M-40 760 C 260 690, 480 800, 760 720 S 1240 660, 1680 740 L1680 940 L-40 940 Z" fill="#20383B" />
        <path d="M-40 790 C 280 720, 520 820, 820 748 S 1260 700, 1680 770" fill="none" stroke="#7E9A96" strokeWidth="2" opacity="0.35" />
        <path d="M-20 700 C 220 640, 400 720, 620 680" fill="none" stroke="#55706C" strokeWidth="1.5" opacity="0.3" />
      </g>
    );
  }
  if (tone === 'cave') {
    return (
      <g opacity="0.5">
        <path d="M0 0 H1600 V120 C 1380 190, 1180 60, 980 150 C 760 240, 520 90, 300 170 C 180 210, 80 180, 0 200 Z" fill="#0E0A07" />
        <path d="M150 0 L190 180 L230 0 Z" fill="#0E0A07" opacity="0.7" />
        <path d="M1280 0 L1320 150 L1360 0 Z" fill="#0E0A07" opacity="0.5" />
        <ellipse cx="1180" cy="520" rx="220" ry="180" fill="#C08A48" opacity="0.06" />
      </g>
    );
  }
  if (tone === 'sky') {
    return (
      <g opacity="0.8">
        {Array.from({ length: 60 }, (_, index) => {
          const x = (index * 137) % 1600;
          const y = (index * 89) % 520;
          return <circle key={index} cx={x} cy={y} r={index % 5 === 0 ? 1.8 : 1} fill="#EBD9AE" opacity={0.25 + (index % 4) * 0.12} />;
        })}
        <circle cx="1280" cy="220" r="84" fill="#EBD9AE" opacity="0.12" />
        <circle cx="1280" cy="220" r="52" fill="#F2E4C2" opacity="0.55" />
        <path d="M0 660 C 300 610, 520 690, 800 640 S 1320 620, 1600 670 L1600 900 L0 900 Z" fill="#14100C" />
      </g>
    );
  }
  return null;
}
