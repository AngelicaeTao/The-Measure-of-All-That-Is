import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { CHAPTERS, type Chapter } from '../../content/chapters';
import { getEraById, getNextEra } from '../../content/eras';
import { getRelic } from '../../content/relics';
import { getLitNodes } from '../../game/techTree';
import { useGameStore } from '../../game/store';
import { RELIC_STAGE_MAX, type Era } from '../../game/types';
import { ChapterBackdrop } from '../Scene/ChapterBackdrop';

type Props = {
  canAdvance: boolean;
  onAdvance: () => void;
  onSelectProp: (propId: string) => void;
  onInvestigate: (relicId: string) => void;
};

type View = { x: number; y: number; scale: number };

const MAP_W = 2000;
const MAP_H = 1200;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2.4;
const SPOTS = [
  { x: 470, y: 560 },
  { x: 1000, y: 400 },
  { x: 1530, y: 610 },
];
const GATE_SPOT = { x: 1720, y: 320 };

const MAP_TEXT: Record<
  number,
  { title: string; caption: string; sea: string; regions: [string, string, string] }
> = {
  1: {
    title: '蒙昧时代图经',
    caption: '火塘 · 河岸 · 立石之间的迁徙路线',
    sea: '未名海',
    regions: ['火塘谷地', '长河下游', '立石高地'],
  },
  2: {
    title: '青铜时代图经',
    caption: '炉火 · 城门 · 泥板之间的交换路线',
    sea: '青铜海',
    regions: ['炉火城邦', '王城大道', '泥板神殿'],
  },
  3: {
    title: '铁器时代图经',
    caption: '铁炉 · 字母 · 学园之间的通路',
    sea: '内海',
    regions: ['铁炉群山', '字母港', '学园城邦'],
  },
  4: {
    title: '帝国时代图经',
    caption: '纸坊 · 丝路 · 帝都之间的驿道',
    sea: '天竺海',
    regions: ['纸坊水乡', '丝路关隘', '帝都平原'],
  },
};

const MOUNTAINS: Array<[number, number, number]> = [
  [250, 470, 26], [308, 438, 34], [372, 462, 22], [432, 414, 30],
  [496, 448, 24], [558, 410, 32], [620, 442, 20], [690, 408, 28],
  [760, 436, 24], [1180, 320, 30], [1246, 292, 22], [1308, 318, 34],
  [1370, 284, 26], [1432, 306, 20], [1596, 436, 28], [1658, 404, 34],
  [1718, 438, 24], [810, 300, 22], [872, 326, 30], [934, 296, 24],
];

const TREES: Array<[number, number, number]> = [
  [330, 760, 1], [362, 786, 0.8], [396, 752, 0.9], [560, 858, 1.1],
  [600, 886, 0.85], [640, 850, 1], [1190, 880, 1], [1236, 906, 0.8],
  [1284, 872, 1.05], [1326, 900, 0.9], [1640, 748, 1], [1684, 774, 0.85],
  [1728, 738, 0.95], [860, 960, 0.9], [900, 984, 0.8], [944, 952, 1],
  [1460, 892, 0.9], [1500, 918, 0.75], [1540, 888, 0.85],
];

export function EraMap({ canAdvance, onAdvance, onSelectProp, onInvestigate }: Props) {
  const save = useGameStore((state) => state.save);
  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const chapters = CHAPTERS[era.id] ?? CHAPTERS[1];
  const litNodes = getLitNodes(save, era.id).length;

  const [selected, setSelected] = useState(0);
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 0.58 });
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [animating, setAnimating] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef(view);
  const selectedRef = useRef(selected);
  const animationTimer = useRef<number | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const pinchRef = useRef<{
    distance: number;
    scale: number;
    worldX: number;
    worldY: number;
  } | null>(null);

  viewRef.current = view;
  selectedRef.current = selected;

  const commitView = useCallback((next: View, animate = false) => {
    if (animationTimer.current) window.clearTimeout(animationTimer.current);
    setView(next);
    setAnimating(animate);
    if (animate) {
      animationTimer.current = window.setTimeout(() => setAnimating(false), 520);
    }
  }, []);

  const fitTo = useCallback(
    (index: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const narrow = rect.width < 760;
      const padX = narrow ? 18 : Math.max(36, Math.min(88, rect.width * 0.06));
      const top = 86;
      const bottom = 112;
      const raw = Math.min(
        (rect.width - padX * 2) / MAP_W,
        (rect.height - top - bottom) / MAP_H,
      );
      const scale = Math.max(0.5, Math.min(1.05, raw));
      const spot = SPOTS[index] ?? SPOTS[0];
      let x: number;
      let y: number;
      if (narrow) {
        x = rect.width / 2 - spot.x * scale;
        y = rect.height * 0.3 - spot.y * scale;
      } else {
        x = (rect.width - MAP_W * scale) / 2;
        y = top + (rect.height - top - bottom - MAP_H * scale) / 2;
      }
      commitView({ x, y, scale }, false);
      setReady(true);
    },
    [commitView],
  );

  useEffect(() => {
    setSelected(0);
    const frame = window.requestAnimationFrame(() => fitTo(0));
    return () => window.cancelAnimationFrame(frame);
  }, [era.id, fitTo]);

  useEffect(() => {
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fitTo(selectedRef.current), 180);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [fitTo]);

  useEffect(
    () => () => {
      if (animationTimer.current) window.clearTimeout(animationTimer.current);
    },
    [],
  );

  const zoomAt = useCallback(
    (pointX: number, pointY: number, factor: number, animate = false) => {
      const current = viewRef.current;
      const nextScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, current.scale * factor));
      if (Math.abs(nextScale - current.scale) < 0.0001) return;
      const worldX = (pointX - current.x) / current.scale;
      const worldY = (pointY - current.y) / current.scale;
      commitView(
        {
          x: pointX - worldX * nextScale,
          y: pointY - worldY * nextScale,
          scale: nextScale,
        },
        animate,
      );
    },
    [commitView],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = viewport.getBoundingClientRect();
      zoomAt(
        event.clientX - rect.left,
        event.clientY - rect.top,
        Math.exp(-event.deltaY * 0.0014),
      );
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const zoomBy = (factor: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    zoomAt(rect.width / 2, rect.height / 2, factor, true);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, a, [data-map-no-pan]')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.setPointerCapture(event.pointerId);
    const rect = viewport.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointersRef.current.set(event.pointerId, point);

    if (pointersRef.current.size === 1) {
      dragRef.current = {
        id: event.pointerId,
        startX: point.x,
        startY: point.y,
        originX: viewRef.current.x,
        originY: viewRef.current.y,
      };
      pinchRef.current = null;
      setDragging(true);
      return;
    }

    if (pointersRef.current.size === 2) {
      dragRef.current = null;
      const points = Array.from(pointersRef.current.values());
      const midX = (points[0].x + points[1].x) / 2;
      const midY = (points[0].y + points[1].y) / 2;
      const distance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y,
      );
      const current = viewRef.current;
      pinchRef.current = {
        distance: Math.max(1, distance),
        scale: current.scale,
        worldX: (midX - current.x) / current.scale,
        worldY: (midY - current.y) / current.scale,
      };
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport || !pointersRef.current.has(event.pointerId)) return;
    const rect = viewport.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointersRef.current.set(event.pointerId, point);

    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const points = Array.from(pointersRef.current.values());
      const midX = (points[0].x + points[1].x) / 2;
      const midY = (points[0].y + points[1].y) / 2;
      const distance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y,
      );
      const pinch = pinchRef.current;
      const scale = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, pinch.scale * (distance / pinch.distance)),
      );
      commitView({
        x: midX - pinch.worldX * scale,
        y: midY - pinch.worldY * scale,
        scale,
      });
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    commitView({
      x: drag.originX + (point.x - drag.startX),
      y: drag.originY + (point.y - drag.startY),
      scale: viewRef.current.scale,
    });
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    pointersRef.current.delete(event.pointerId);
    if (viewport?.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }

    if (pointersRef.current.size === 1) {
      const [id, point] = Array.from(pointersRef.current.entries())[0];
      dragRef.current = {
        id,
        startX: point.x,
        startY: point.y,
        originX: viewRef.current.x,
        originY: viewRef.current.y,
      };
      pinchRef.current = null;
      setDragging(true);
      return;
    }

    if (pointersRef.current.size === 0) {
      dragRef.current = null;
      pinchRef.current = null;
      setDragging(false);
    }
  };

  const handleDoubleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, a, [data-map-no-pan]')) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    zoomAt(event.clientX - rect.left, event.clientY - rect.top, 1.45, true);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = 72;
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(1.22);
      return;
    }
    if (event.key === '-') {
      event.preventDefault();
      zoomBy(1 / 1.22);
      return;
    }
    if (event.key === '0') {
      event.preventDefault();
      fitTo(selectedRef.current);
      return;
    }
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const current = viewRef.current;
    commitView({ ...current, x: current.x + offset[0], y: current.y + offset[1] }, true);
  };

  const chapter = chapters[Math.min(selected, chapters.length - 1)];
  const relic = getRelic(chapter.relicId);
  const stage = relic ? save.relicProgress[relic.id] ?? 0 : 0;
  const isLast = selected === chapters.length - 1;
  const pinScale = 1 / Math.sqrt(view.scale);
  const themeStyle = {
    '--map-sky': era.palette.skyTop,
    '--map-ground': era.palette.ground,
    '--map-accent': era.palette.accent,
    '--map-glow': era.palette.skyBottom,
  } as CSSProperties;

  return (
    <div
      className={`era-map${dragging ? ' is-dragging' : ''}${ready ? ' is-ready' : ''}`}
      style={themeStyle}
    >
      <div
        ref={viewportRef}
        className="era-map__viewport"
        role="application"
        aria-label={`${era.name}地图：拖动平移，滚轮或双指缩放`}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
      >
        <div
          className={`era-map__world${animating ? ' is-animating' : ''}`}
          style={{
            width: MAP_W,
            height: MAP_H,
            transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
          }}
        >
          <MapTerrain era={era} />
          {chapters.map((item, index) => (
            <MapPin
              key={item.id}
              chapter={item}
              eraId={era.id}
              index={index}
              spot={SPOTS[index] ?? SPOTS[0]}
              scale={pinScale}
              active={index === selected}
              stage={save.relicProgress[item.relicId] ?? 0}
              onSelect={() => setSelected(index)}
            />
          ))}
          <EraGate
            canAdvance={canAdvance}
            nextEraName={nextEra?.name}
            lit={litNodes}
            target={era.nodeTarget}
            scale={pinScale}
            onAdvance={onAdvance}
          />
        </div>
      </div>

      <div className="era-map__controls" data-map-no-pan>
        <button
          type="button"
          className="era-map__control"
          onClick={() => zoomBy(1.25)}
          aria-label="放大地图"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
        <span className="era-map__zoom mono">{Math.round(view.scale * 100)}%</span>
        <button
          type="button"
          className="era-map__control"
          onClick={() => zoomBy(1 / 1.25)}
          aria-label="缩小地图"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
          </svg>
        </button>
        <button
          type="button"
          className="era-map__control era-map__control--fit"
          onClick={() => fitTo(selected)}
          aria-label="回到全图"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
        </button>
      </div>

      <div className="era-map__hint mono">
        拖动探索 · 滚轮 / 双指缩放 · 双击放大 · ± 键缩放
      </div>

      <aside className="era-map__ledger" key={chapter.id}>
        <div className="era-map__ledger-meta">
          <span className="mono">LOCATION 0{selected + 1}</span>
          <span className="mono">
            {stage >= RELIC_STAGE_MAX ? '遗物已记录' : `遗物 ${stage} / ${RELIC_STAGE_MAX}`}
          </span>
        </div>
        <span className="era-map__ledger-kicker">{chapter.kicker}</span>
        <h2 className="era-map__ledger-title">{chapter.title}</h2>
        <p className="era-map__ledger-sub">{chapter.subtitle}</p>
        <p className="era-map__ledger-body">{chapter.body}</p>
        <p className="era-map__ledger-note">{chapter.note}</p>

        <div className="era-map__ledger-actions">
          <button
            type="button"
            className="era-map__action"
            onClick={() => onSelectProp(chapter.propId)}
          >
            <span className="era-map__action-dot" aria-hidden="true" />
            {chapter.propLabel}
          </button>
          {relic ? (
            <button
              type="button"
              className={`era-map__action era-map__action--relic${
                stage >= RELIC_STAGE_MAX ? ' is-done' : ''
              }`}
              onClick={() => onInvestigate(chapter.relicId)}
              disabled={stage >= RELIC_STAGE_MAX}
            >
              <span>遗物调查 · {relic.name}</span>
              <span className="era-map__pips" aria-hidden="true">
                {Array.from({ length: RELIC_STAGE_MAX }).map((_, index) => (
                  <i key={index} className={index < stage ? 'is-filled' : ''} />
                ))}
              </span>
              <span className="era-map__action-state">
                {stage >= RELIC_STAGE_MAX
                  ? '已记录'
                  : `第 ${stage + 1} / ${RELIC_STAGE_MAX} 阶段`}
              </span>
            </button>
          ) : null}
        </div>

        {isLast && canAdvance && nextEra ? (
          <button type="button" className="era-map__advance" onClick={onAdvance}>
            <span>时代目标已达成</span>
            <strong>迈入{nextEra.name}</strong>
            <span aria-hidden="true">→</span>
          </button>
        ) : null}
      </aside>
    </div>
  );
}

type PinProps = {
  chapter: Chapter;
  eraId: number;
  index: number;
  spot: { x: number; y: number };
  scale: number;
  active: boolean;
  stage: number;
  onSelect: () => void;
};

function MapPin({ chapter, eraId, index, spot, scale, active, stage, onSelect }: PinProps) {
  const relic = getRelic(chapter.relicId);
  return (
    <div
      className={`era-map__pin${active ? ' is-active' : ''}`}
      style={{
        left: spot.x,
        top: spot.y,
        transform: `translate(-50%, -50%) scale(${scale})`,
      }}
    >
      <button
        type="button"
        className="era-map__place"
        onClick={onSelect}
        aria-pressed={active}
        aria-label={`第 ${index + 1} 幕：${chapter.title}`}
      >
        <span className="era-map__medallion">
          <ChapterBackdrop eraId={eraId} chapter={chapter.id} />
          <span className="era-map__medallion-ring" aria-hidden="true" />
          <span className="era-map__pin-index mono">0{index + 1}</span>
        </span>
        <span className="era-map__place-copy">
          <span className="era-map__place-kicker">{chapter.kicker}</span>
          <strong>{chapter.title}</strong>
          <span className="era-map__place-relic mono">
            {relic
              ? stage >= RELIC_STAGE_MAX
                ? '遗物已记录'
                : `遗物 ${stage} / ${RELIC_STAGE_MAX}`
              : '地点档案'}
          </span>
        </span>
      </button>
    </div>
  );
}

type GateProps = {
  canAdvance: boolean;
  nextEraName?: string;
  lit: number;
  target: number;
  scale: number;
  onAdvance: () => void;
};

function EraGate({ canAdvance, nextEraName, lit, target, scale, onAdvance }: GateProps) {
  const progress = target > 0 ? Math.min(100, (lit / target) * 100) : 0;
  return (
    <div
      className={`era-map__gate${canAdvance ? ' is-ready' : ''}`}
      style={{
        left: GATE_SPOT.x,
        top: GATE_SPOT.y,
        transform: `translate(-50%, -50%) scale(${scale})`,
      }}
    >
      <button
        type="button"
        className="era-map__gate-button"
        onClick={onAdvance}
        disabled={!canAdvance}
        aria-label={
          canAdvance && nextEraName
            ? `迈入${nextEraName}`
            : `时代之门，已点亮 ${lit} / ${target} 个节点`
        }
      >
        <span className="era-map__gate-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48">
            <path d="M9 41V20L24 7l15 13v21M17 41V28h14v13M24 7v13M17 20h14" />
          </svg>
        </span>
        <span className="era-map__gate-copy">
          <span>{canAdvance ? '时代之门已开启' : '时代之门'}</span>
          <strong>
            {canAdvance && nextEraName
              ? `迈入${nextEraName}`
              : `${Math.min(lit, target)} / ${target} 节点`}
          </strong>
        </span>
        <span className="era-map__gate-bar" aria-hidden="true">
          <i style={{ width: `${progress}%` }} />
        </span>
      </button>
    </div>
  );
}

function MapTerrain({ era }: { era: Era }) {
  const uid = useId().replace(/:/g, '');
  const accent = era.palette.accent;
  const ground = era.palette.ground;
  const skyTop = era.palette.skyTop;
  const skyBottom = era.palette.skyBottom;
  const text = MAP_TEXT[era.id] ?? MAP_TEXT[1];

  const landPath =
    'M 140 600 C 240 330 480 200 720 240 C 930 120 1250 150 1440 280 C 1660 220 1880 330 1840 560 C 1920 780 1740 1000 1490 1030 C 1270 1140 1000 1090 840 1020 C 620 1100 380 1010 300 850 C 120 780 80 660 140 600 Z';
  const coastPath =
    'M 190 610 C 270 380 490 260 720 300 C 930 190 1220 210 1400 330 C 1620 280 1810 370 1780 570 C 1850 760 1700 950 1470 980 C 1260 1080 1010 1030 860 970 C 650 1040 420 960 340 820 C 200 760 150 680 190 610';

  return (
    <svg
      className="era-map__terrain"
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`sea-${uid}`} cx="50%" cy="44%" r="76%">
          <stop offset="0%" stopColor={skyBottom} stopOpacity="0.92" />
          <stop offset="52%" stopColor={skyTop} stopOpacity="0.98" />
          <stop offset="100%" stopColor="#070706" />
        </radialGradient>
        <radialGradient id={`land-${uid}`} cx="52%" cy="46%" r="62%">
          <stop offset="0%" stopColor={ground} stopOpacity="1" />
          <stop offset="72%" stopColor={ground} stopOpacity="0.92" />
          <stop offset="100%" stopColor="#11100d" stopOpacity="0.98" />
        </radialGradient>
        <linearGradient id={`river-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.32" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.08" />
        </linearGradient>
        <pattern id={`grid-${uid}`} width="100" height="100" patternUnits="userSpaceOnUse">
          <path
            d="M 100 0 L 0 0 0 100"
            fill="none"
            stroke={accent}
            strokeOpacity="0.075"
            strokeWidth="1"
          />
        </pattern>
        <pattern id={`dots-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill={accent} fillOpacity="0.08" />
        </pattern>
      </defs>

      <rect width={MAP_W} height={MAP_H} fill={`url(#sea-${uid})`} />
      <rect width={MAP_W} height={MAP_H} fill={`url(#dots-${uid})`} opacity="0.55" />
      <rect width={MAP_W} height={MAP_H} fill={`url(#grid-${uid})`} />

      <g fill="none" stroke={accent} strokeOpacity="0.07">
        <path d="M 0 260 C 300 220 560 300 760 260 C 980 214 1220 280 1420 240 C 1640 198 1840 250 2000 220" />
        <path d="M 0 320 C 280 280 520 350 740 312 C 980 272 1180 340 1400 300 C 1640 256 1820 320 2000 286" />
        <path d="M 0 900 C 260 940 480 880 720 922 C 980 968 1210 900 1440 942 C 1660 980 1840 930 2000 958" />
        <path d="M 0 980 C 300 1020 520 970 760 1002 C 1010 1038 1240 980 1470 1012 C 1680 1040 1870 1000 2000 1020" />
      </g>

      <path d={landPath} fill={`url(#land-${uid})`} stroke={accent} strokeOpacity="0.22" strokeWidth="1.5" />
      <path d={coastPath} fill="none" stroke={accent} strokeOpacity="0.34" strokeWidth="1.2" />
      <path d={coastPath} fill="none" stroke={accent} strokeOpacity="0.1" strokeWidth="12" />

      <g fill={accent} fillOpacity="0.045">
        <path d="M 1080 250 C 1240 230 1410 260 1540 340 C 1450 390 1270 380 1120 330 Z" />
        <path d="M 430 780 C 580 740 760 800 860 900 C 720 980 540 940 430 860 Z" />
      </g>

      <g fill="none" strokeLinecap="round">
        <path
          d="M 890 240 C 850 360 900 430 980 500 C 1060 570 1040 660 980 740 C 930 810 960 900 1020 980"
          stroke={`url(#river-${uid})`}
          strokeWidth="13"
        />
        <path
          d="M 890 240 C 850 360 900 430 980 500 C 1060 570 1040 660 980 740 C 930 810 960 900 1020 980"
          stroke={accent}
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <path
          d="M 1330 350 C 1380 450 1340 530 1260 600 C 1190 660 1180 760 1230 850"
          stroke={`url(#river-${uid})`}
          strokeWidth="8"
        />
      </g>

      <g stroke={accent} fill="none" strokeLinejoin="round">
        {MOUNTAINS.map(([x, y, size], index) => (
          <g key={`mtn-${index}`} strokeOpacity={0.22 + (index % 3) * 0.06}>
            <path d={`M ${x - size} ${y} L ${x} ${y - size * 1.5} L ${x + size} ${y}`} />
            <path d={`M ${x - size * 0.45} ${y} L ${x} ${y - size * 0.9} L ${x + size * 0.45} ${y}`} />
          </g>
        ))}
      </g>

      <g stroke={accent} strokeOpacity="0.22" fill={accent} fillOpacity="0.05">
        {TREES.map(([x, y, size], index) => (
          <g key={`tree-${index}`}>
            <path d={`M ${x} ${y} l ${7 * size} ${-18 * size} l ${7 * size} ${18 * size} z`} />
            <path d={`M ${x + 2} ${y + 7} l ${6 * size} ${-15 * size} l ${6 * size} ${15 * size} z`} />
          </g>
        ))}
      </g>

      <g fill="none" strokeLinecap="round">
        <path
          d="M 470 560 C 690 500 830 400 1000 400 C 1180 400 1340 520 1530 610 C 1620 650 1690 470 1720 320"
          stroke={accent}
          strokeOpacity="0.16"
          strokeWidth="9"
        />
        <path
          d="M 470 560 C 690 500 830 400 1000 400 C 1180 400 1340 520 1530 610 C 1620 650 1690 470 1720 320"
          stroke={accent}
          strokeOpacity="0.62"
          strokeWidth="2.5"
          strokeDasharray="2 12"
        />
        <path
          d="M 470 560 C 690 500 830 400 1000 400 C 1180 400 1340 520 1530 610 C 1620 650 1690 470 1720 320"
          stroke={accent}
          strokeOpacity="0.14"
          strokeWidth="18"
        />
      </g>

      <g fill={accent}>
        {SPOTS.map((spot, index) => (
          <circle
            key={`waypoint-${index}`}
            cx={spot.x}
            cy={spot.y}
            r={index === 0 ? 5 : 3.5}
            fillOpacity="0.55"
          />
        ))}
      </g>

      <g className="era-map__labels">
        <text x="1000" y="142" textAnchor="middle" className="era-map__map-title">
          {text.title}
        </text>
        <text x="1000" y="180" textAnchor="middle" className="era-map__map-caption">
          {text.caption}
        </text>
        <text x="208" y="988" textAnchor="middle" className="era-map__sea" transform="rotate(-7 208 988)">
          {text.sea}
        </text>
        <text x="470" y="438" textAnchor="middle" className="era-map__region">
          {text.regions[0]}
        </text>
        <text x="1000" y="292" textAnchor="middle" className="era-map__region">
          {text.regions[1]}
        </text>
        <text x="1530" y="492" textAnchor="middle" className="era-map__region">
          {text.regions[2]}
        </text>
      </g>

      <g transform="translate(1818 1018)" className="era-map__compass" opacity="0.6">
        <circle r="58" fill="none" stroke={accent} strokeOpacity="0.28" />
        <circle r="45" fill="none" stroke={accent} strokeOpacity="0.18" strokeDasharray="2 6" />
        <path d="M 0 -48 L 9 0 L 0 48 L -9 0 Z" fill={accent} fillOpacity="0.55" />
        <path d="M -48 0 L 0 -9 L 48 0 L 0 9 Z" fill={accent} fillOpacity="0.18" />
        <circle r="3.5" fill={accent} />
        <text y="-70" textAnchor="middle" className="era-map__compass-mark">
          N
        </text>
      </g>

      <g transform="translate(126 1084)" className="era-map__scale" opacity="0.55">
        <path d="M 0 0 H 180" stroke={accent} strokeOpacity="0.5" />
        <path d="M 0 -5 V 5 M 60 -4 V 4 M 120 -4 V 4 M 180 -5 V 5" stroke={accent} strokeOpacity="0.5" />
        <text x="0" y="22" className="era-map__scale-mark">0</text>
        <text x="180" y="22" textAnchor="end" className="era-map__scale-mark">二百里</text>
      </g>

      <g fill="none" stroke={accent} strokeOpacity="0.2">
        <rect x="20" y="20" width={MAP_W - 40} height={MAP_H - 40} />
        <rect x="32" y="32" width={MAP_W - 64} height={MAP_H - 64} strokeOpacity="0.1" />
        <path d="M 20 74 V 20 H 74 M 1926 20 H 1980 V 74 M 1980 1126 V 1180 H 1926 M 74 1180 H 20 V 1126" />
      </g>
    </svg>
  );
}
