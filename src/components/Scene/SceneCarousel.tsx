import { useCallback, useEffect, useRef, useState } from 'react';
import { getEraById, getNextEra } from '../../content/eras';
import { getRelic } from '../../content/relics';
import { RELIC_STAGE_MAX } from '../../game/types';
import { useGameStore } from '../../game/store';
import { ChapterBackdrop } from './ChapterBackdrop';

type Props = {
  canAdvance: boolean;
  onAdvance: () => void;
  onSelectProp: (propId: string) => void;
  onInvestigate: (relicId: string) => void;
};

type Chapter = {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  note: string;
  relicId: string;
  propId: string;
  propLabel: string;
};

const CHAPTERS: Record<number, Chapter[]> = {
  1: [
    {
      id: 'hearth',
      kicker: '第一幕 · 火塘边',
      title: '长夜被围成一圈',
      subtitle: '火、语言与第一件工具',
      body:
        '火塘是蒙昧时代最早的房间。人们把猎物、石块与故事一起带回这里，在火光的边界内交换经验。谁记得哪种石头更容易打制，谁就掌握了明天。',
      note: '观察笔记：灰烬层越厚，说明这里被反复使用；可预期的火，比偶然的火更重要。',
      relicId: 'relic_hearth',
      propId: 'fire',
      propLabel: '查看篝火档案',
    },
    {
      id: 'river',
      kicker: '第二幕 · 水与路',
      title: '河流成为可以往返的道路',
      subtitle: '独木舟、渔猎与交换',
      body:
        '河水带来鱼群，也带来陌生人。独木舟把一段危险的河岸变成两个可以互相到达的营地。交换的不只是食物，还有说法、手艺与对远方的想象。',
      note: '观察笔记：船底的砂砾来自上游，说明人类的活动范围早已超出脚步所能丈量。',
      relicId: 'relic_river',
      propId: 'canoe',
      propLabel: '查看独木舟档案',
    },
    {
      id: 'stars',
      kicker: '第三幕 · 时间之上',
      title: '把天空搬到了地上',
      subtitle: '月相、立石与最初的历法',
      body:
        '当人们发现月亮会定期圆缺、太阳会定期南北移动，时间第一次拥有了可以被预期的形状。立石与刻痕把这种预期固定下来，让播种与迁徙不再只靠运气。',
      note: '观察笔记：立石缺口指向月亮最北与最南的方位；天空的变化，被写进了地面的秩序。',
      relicId: 'relic_stars',
      propId: 'moonStones',
      propLabel: '查看立石档案',
    },
  ],
  2: [
    {
      id: 'forge',
      kicker: '第一幕 · 炉火',
      title: '配方第一次比力气更值钱',
      subtitle: '铜、锡与可控的高温',
      body:
        '炉膛里的温度被风箱一点点推高，铜与锡按比例熔合，冷却后比两者都更坚硬。工匠开始记住数字，也开始保守秘密：谁掌握配比，谁就掌握订单与权力。',
      note: '观察笔记：炉壁的烧结色深浅不一，说明火候曾被反复调整，而不是一次偶然的发现。',
      relicId: 'relic_forge',
      propId: 'furnace',
      propLabel: '查看冶铜炉档案',
    },
    {
      id: 'city',
      kicker: '第二幕 · 城门',
      title: '一道门槛，划出了内外',
      subtitle: '城墙、道路与可计量的货物',
      body:
        '城墙挡住劫掠，也挡住逃逸；城门收纳税收，也收纳身份。车轮与道路把远处的粮食运进来，把城里的法令运出去。城市第一次成为可以计算的机器。',
      note: '观察笔记：城门基石刻着容量与重量，进出的是人，被记录的却是货物与额度。',
      relicId: 'relic_city',
      propId: 'gate',
      propLabel: '查看城门档案',
    },
    {
      id: 'temple',
      kicker: '第三幕 · 泥板与神庙',
      title: '文字落地，承诺便不能收回',
      subtitle: '账目、法典与时间的保管者',
      body:
        '神庙同时是仓库、法庭与档案馆。泥板记下交付、违约与历法，把口头的承诺变成可以指认的证据。文明从此不只是一群人，而是一套可以被继承的记录。',
      note: '观察笔记：同一块泥板上，粮食的数量与违约的后果并置——记账与立法原本是同一种技术。',
      relicId: 'relic_temple',
      propId: 'tablet',
      propLabel: '查看泥板档案',
    },
  ],
  3: [
    {
      id: 'iron',
      kicker: '第一幕 · 铁与火',
      title: '更硬的金属，更深的土',
      subtitle: '铁、风箱与深耕',
      body:
        '铁矿石到处都是，但要把铁从石头里请出来，需要更高的温度与更耐心的锻打。风箱被反复推拉，铁块在砧上折叠、加热、再折叠。更硬的犁头翻开更深的土，城市第一次可以靠村庄的剩余粮食长大。',
      note: '观察笔记：炉渣层里夹着未完全还原的矿石，铁不是一次成形的，它被反复加热与折叠。',
      relicId: 'relic_iron',
      propId: 'ironForge',
      propLabel: '查看铁炉档案',
    },
    {
      id: 'letters',
      kicker: '第二幕 · 刻下的声音',
      title: '符号越少，说话的人越多',
      subtitle: '字母、钱币与市场',
      body:
        '字母把一门语言拆成几十个符号，学习书写的门槛第一次降了下来。与此同时，钱币把价值压成一枚可以称量的圆片。文字让人跨越时间说话，钱币让陌生人跨越距离交易。',
      note: '观察笔记：石板边缘留着练习刻写的重复痕迹，写字的人可能只是一个学徒，而不是祭司。',
      relicId: 'relic_letters',
      propId: 'alphabetStone',
      propLabel: '查看字母石刻',
    },
    {
      id: 'agora',
      kicker: '第三幕 · 城邦与学园',
      title: '人开始追问应当如何生活',
      subtitle: '公民、辩论与轴心',
      body:
        '市集与柱廊挤满了说话的人。法律被公开援引，论证被当众检验，不同传统几乎同时开始追问伦理、秩序与超越。铁器让战争更便宜，也让更多人有余力去争论什么才算好的生活。',
      note: '观察笔记：钱币边缘被剪过，标准化的信任总在磨损中被侵蚀；制度也一样，需要不断维护。',
      relicId: 'relic_coin',
      propId: 'coinMarket',
      propLabel: '查看市集档案',
    },
  ],
  4: [
    {
      id: 'paper',
      kicker: '第一幕 · 纸与文书',
      title: '知识有了便宜的载体',
      subtitle: '纸、算学与天文',
      body:
        '树皮、麻头与破布被捣成浆，抄成一张张薄纸。与笨重的简牍和昂贵的帛相比，纸让抄写、存档与教学第一次变得便宜。县衙的公文、寺院的经卷与学童的字帖，开始共享同一种材质。',
      note: '观察笔记：纸面薄而均匀，边缘留着抄纸帘的毛边；原料越普通，知识越容易走进寻常人家。',
      relicId: 'relic_paper',
      propId: 'paperMill',
      propLabel: '查看纸坊档案',
    },
    {
      id: 'silk',
      kicker: '第二幕 · 丝路与季风',
      title: '驼队把世界拉近',
      subtitle: '丝绸、宗教与港口',
      body:
        '关市登记货物，驿站更换马匹，驼队穿过沙漠，季风把船队送往另一片海岸。丝绸、香料、玻璃与马匹被交换，宗教、技术、艺术与疾病也沿着同一条路移动。陌生世界第一次有了持续的接触。',
      note: '观察笔记：过所上记着人名、随行人数与货物；移动需要被写成文字，才能被检查与放行。',
      relicId: 'relic_silk',
      propId: 'caravanGate',
      propLabel: '查看关市档案',
    },
    {
      id: 'empire',
      kicker: '第三幕 · 帝国与天下',
      title: '让文书决定谁该做什么',
      subtitle: '官僚、律令与普世',
      body:
        '统一的度量衡与文字让辽阔疆域可以被同一套文书丈量。官僚、考核与成文律令把命令送到边境，也把地方的诉求带回都城。与此同时，商路与宗教催生出关于“天下”和“普遍人性”的想象。',
      note: '观察笔记：烽燧的炭痕深浅不一，防御、贸易与迁徙在同一条边墙下反复交织。',
      relicId: 'relic_wall',
      propId: 'palace',
      propLabel: '查看宫城档案',
    },
  ],
};

export function SceneCarousel({
  canAdvance,
  onAdvance,
  onSelectProp,
  onInvestigate,
}: Props) {
  const save = useGameStore((state) => state.save);
  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const chapters = CHAPTERS[era.id] ?? CHAPTERS[1];
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goTo = useCallback((next: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(chapters.length - 1, next));
    track.scrollTo({ left: clamped * track.clientWidth, behavior: 'smooth' });
    setIndex(clamped);
  }, [chapters.length]);

  useEffect(() => {
    setIndex(0);
    const track = trackRef.current;
    if (track) track.scrollTo({ left: 0, behavior: 'auto' });
  }, [era.id]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const width = track.clientWidth || 1;
      const next = Math.round(track.scrollLeft / width);
      setIndex(Math.max(0, Math.min(chapters.length - 1, next)));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [chapters.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(index + 1);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(index - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTo, index]);

  return (
    <section className="scene-carousel" aria-label={`${era.name}文明视窗`}>
      <div className="scene-carousel__track" ref={trackRef}>
        {chapters.map((chapter, chapterIndex) => {
          const relic = getRelic(chapter.relicId);
          const stage = save.relicProgress[chapter.relicId] ?? 0;
          return (
            <article
              className="chapter"
              key={chapter.id}
              aria-label={chapter.title}
            >
              <div className="chapter__art">
                <ChapterBackdrop eraId={era.id} chapter={chapter.id} />
              </div>
              <div className="chapter__shade" aria-hidden="true" />

              <div className="chapter__content">
                <span className="chapter__kicker">{chapter.kicker}</span>
                <h1 className="chapter__title">{chapter.title}</h1>
                <p className="chapter__subtitle">{chapter.subtitle}</p>
                <p className="chapter__body">{chapter.body}</p>
                <p className="chapter__note">{chapter.note}</p>

                <div className="chapter__actions">
                  <button
                    type="button"
                    className="chapter__chip"
                    onClick={() => onSelectProp(chapter.propId)}
                  >
                    <span className="chapter__chip-dot" aria-hidden="true" />
                    {chapter.propLabel}
                  </button>

                  {relic ? (
                    <button
                      type="button"
                      className={`chapter__relic${stage >= RELIC_STAGE_MAX ? ' is-done' : ''}`}
                      onClick={() => onInvestigate(chapter.relicId)}
                      disabled={stage >= RELIC_STAGE_MAX}
                    >
                      <span className="chapter__relic-name">
                        遗物调查 · {relic.name}
                      </span>
                      <span className="chapter__relic-pips" aria-hidden="true">
                        {Array.from({ length: RELIC_STAGE_MAX }).map((_, i) => (
                          <i key={i} className={i < stage ? 'is-filled' : ''} />
                        ))}
                      </span>
                      <span className="chapter__relic-state">
                        {stage >= RELIC_STAGE_MAX
                          ? '已记录'
                          : `第 ${stage + 1} / ${RELIC_STAGE_MAX} 阶段`}
                      </span>
                    </button>
                  ) : null}
                </div>

                {chapterIndex === chapters.length - 1 && canAdvance ? (
                  <button
                    type="button"
                    className="chapter__advance"
                    onClick={onAdvance}
                  >
                    <span>时代目标已达成</span>
                    <strong>迈入{nextEra?.name ?? '下一时代'}</strong>
                    <span aria-hidden="true">→</span>
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className="scene-carousel__index" aria-label="章节索引">
        {chapters.map((chapter, chapterIndex) => (
          <button
            key={chapter.id}
            type="button"
            className={`scene-carousel__dot${chapterIndex === index ? ' is-active' : ''}`}
            onClick={() => goTo(chapterIndex)}
            aria-label={`第 ${chapterIndex + 1} 幕：${chapter.title}`}
            aria-current={chapterIndex === index ? 'true' : undefined}
          >
            <span />
          </button>
        ))}
        <span className="scene-carousel__count mono">
          0{index + 1} / 0{chapters.length}
        </span>
      </div>

      <div className="scene-carousel__nav">
        <button
          type="button"
          className="scene-carousel__arrow"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="上一幕"
        >
          ‹
        </button>
        <button
          type="button"
          className="scene-carousel__arrow"
          onClick={() => goTo(index + 1)}
          disabled={index === chapters.length - 1}
          aria-label="下一幕"
        >
          ›
        </button>
      </div>

      <div className="scene-carousel__hint mono">
        左右滑动 · 共 {chapters.length} 幕
      </div>
    </section>
  );
}
