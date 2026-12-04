import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CHAPTER_POINTS,
  GATE_POINT,
  MAP_WORLD,
  getChapters,
  type Chapter,
} from '../../content/chapters';
import { getEraById, getNextEra } from '../../content/eras';
import { getRelic } from '../../content/relics';
import { RELIC_STAGE_MAX } from '../../game/types';
import { useGameStore } from '../../game/store';
import { ChapterBackdrop } from '../Scene/ChapterBackdrop';
import { MapCanvas } from './MapCanvas';

type Props = {
  canAdvance: boolean;
  onAdvance: () => void;
  onSelectProp: (propId: string) => void;
  onInvestigate: (relicId: string) => void;
};

type View = { x: number; y: number; scale: number };
type Size = { w: number; h: number };

const MAX_SCALE = 2;
const MIN_SCALE = 0.14;
const MARKER_PADDING = 240;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function clampView(view: View, size: Size, minScale: number): View {
  const scale = clamp(view.scale, minScale, MAX_SCALE);
  const worldW = MAP_WORLD.width * scale;
  const worldH = MAP_WORLD.height * scale;
  const x =
    worldW <= size.w
      ? (size.w - worldW) / 2
      : clamp(view.x, size.w - worldW, 0);
  const y =
    worldH <= size.h
      ? (size.h - worldH) / 2
      : clamp(view.y, size.h - worldH, 0);
  return { x, y, scale };
}

export function CivilizationMap({
  canAdvance,
  onAdvance,
  onSelectProp,
  onInvestigate,
}: Props) {
  const save = useGameStore((state) => state.save);
  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const chapters = getChapters(era.id);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ w: 0, h: 0 });
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: MIN_SCALE });
  const [selected, setSelected] = useState(0);
  const [smooth, setSmooth] = useState(true);
  const [collapsed, setCollapsed] = useState(
    () => window.matchMedia('(max-width: 720px)').matches,
  );

  const viewRef = useRef(view);
  const sizeRef = useRef(size);
  const smoothTimer = useRef<number | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ id: number; ox: number; oy: number; vx: number; vy: number } | null>(null);
  const pinch = useRef<{
    dist: number;
    scale: number;
    cx: number;
    cy: number;
    vx: number;
    vy: number;
  } | null>(null);
  const suppressClick = useRef(false);
  const framed = useRef(false);

  const applyView = useCallback((next: View) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const frameChapters = useCallback(() => {
    const current = sizeRef.current;
    if (current.w <= 0 || current.h <= 0) return;
    const xs = CHAPTER_POINTS.map((point) => point.x);
    const ys = CHAPTER_POINTS.map((point) => point.y);
    const spanX = Math.max(...xs) - Math.min(...xs) + MARKER_PADDING * 2;
    const spanY = Math.max(...ys) - Math.min(...ys) + MARKER_PADDING * 2;
    const fit = Math.min(current.w / spanX, current.h / spanY);
    const base = Math.min(current.w / MAP_WORLD.width, current.h / MAP_WORLD.height);
    const scale = clamp(fit, base, MAX_SCALE);
    const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const narrow = current.w <= 720;
    const panelWidth = narrow ? 0 : Math.min(420, current.w * 0.36);
    const anchorX = narrow ? current.w / 2 : panelWidth + (current.w - panelWidth) / 2;
    const anchorY = narrow ? current.h * 0.26 : current.h * 0.46;
    const next = clampView(
      {
        scale,
        x: anchorX - centerX * scale,
        y: anchorY - centerY * scale,
      },
      current,
      base,
    );
    setSmooth(false);
    applyView(next);
  }, [applyView]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const next = { w: rect.width, h: rect.height };
      sizeRef.current = next;
      setSize(next);
      if (!framed.current) {
        framed.current = true;
        frameChapters();
      } else {
        const base = Math.min(next.w / MAP_WORLD.width, next.h / MAP_WORLD.height);
        applyView(clampView(viewRef.current, next, base));
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [applyView, frameChapters]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSmooth(false), 520);
    return () => window.clearTimeout(timer);
  }, []);

  const markSmooth = useCallback(() => {
    setSmooth(true);
    if (smoothTimer.current) window.clearTimeout(smoothTimer.current);
    smoothTimer.current = window.setTimeout(() => setSmooth(false), 620);
  }, []);

  useEffect(
    () => () => {
      if (smoothTimer.current) window.clearTimeout(smoothTimer.current);
    },
    [],
  );

  /* 滚轮缩放：以指针为锚点。 */
  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const prev = viewRef.current;
      const base = Math.min(
        sizeRef.current.w / MAP_WORLD.width,
        sizeRef.current.h / MAP_WORLD.height,
      );
      const target = clamp(
        prev.scale * Math.exp(-event.deltaY * 0.0015),
        base,
        MAX_SCALE,
      );
      const ratio = target / prev.scale;
      const next = clampView(
        {
          scale: target,
          x: px - (px - prev.x) * ratio,
          y: py - (py - prev.y) * ratio,
        },
        sizeRef.current,
        base,
      );
      setSmooth(false);
      applyView(next);
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [applyView]);

  const zoomBy = useCallback(
    (factor: number) => {
      const current = sizeRef.current;
      const prev = viewRef.current;
      const cx = current.w / 2;
      const cy = current.h / 2;
      const base = Math.min(current.w / MAP_WORLD.width, current.h / MAP_WORLD.height);
      const target = clamp(prev.scale * factor, base, MAX_SCALE);
      const ratio = target / prev.scale;
      markSmooth();
      applyView(
        clampView(
          {
            scale: target,
            x: cx - (cx - prev.x) * ratio,
            y: cy - (cy - prev.y) * ratio,
          },
          current,
          base,
        ),
      );
    },
    [applyView, markSmooth],
  );

  const focusChapter = useCallback(
    (index: number) => {
      const current = sizeRef.current;
      if (current.w <= 0) return;
      const point = CHAPTER_POINTS[index] ?? CHAPTER_POINTS[0];
      const base = Math.min(current.w / MAP_WORLD.width, current.h / MAP_WORLD.height);
      const scale = clamp(Math.max(viewRef.current.scale, base * 1.9), base, MAX_SCALE);
      const anchorX = current.w > 900 ? current.w * 0.62 : current.w / 2;
      const anchorY = current.w > 720 ? current.h * 0.46 : current.h * 0.22;
      markSmooth();
      applyView(
        clampView(
          {
            scale,
            x: anchorX - point.x * scale,
            y: anchorY - point.y * scale,
          },
          current,
          base,
        ),
      );
    },
    [applyView, markSmooth],
  );

  const localPoint = (event: PointerEvent | React.PointerEvent) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const endGesture = useCallback(() => {
    drag.current = null;
    pinch.current = null;
    pointers.current.clear();
    setSmooth(false);
    window.removeEventListener('pointermove', handleMoveRef.current);
    window.removeEventListener('pointerup', handleUpRef.current);
    window.removeEventListener('pointercancel', handleUpRef.current);
  }, []);

  const handleMoveRef = useRef<(event: PointerEvent) => void>(() => {});
  const handleUpRef = useRef<(event: PointerEvent) => void>(() => {});

  handleMoveRef.current = (event: PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    const point = localPoint(event);
    pointers.current.set(event.pointerId, point);
    const current = sizeRef.current;
    const base = Math.min(current.w / MAP_WORLD.width, current.h / MAP_WORLD.height);

    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = Array.from(pointers.current.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const target = pinch.current.scale * (dist / pinch.current.dist);
      const ratio = target / pinch.current.scale;
      applyView(
        clampView(
          {
            scale: target,
            x: mid.x - (pinch.current.cx - pinch.current.vx) * ratio,
            y: mid.y - (pinch.current.cy - pinch.current.vy) * ratio,
          },
          current,
          base,
        ),
      );
      return;
    }

    if (!drag.current) return;
    const dx = point.x - drag.current.ox;
    const dy = point.y - drag.current.oy;
    if (Math.abs(dx) + Math.abs(dy) > 6) suppressClick.current = true;
    applyView(
      clampView(
        { scale: viewRef.current.scale, x: drag.current.vx + dx, y: drag.current.vy + dy },
        current,
        base,
      ),
    );
  };

  handleUpRef.current = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size === 1) {
      const [remaining] = Array.from(pointers.current.entries());
      drag.current = {
        id: remaining[0],
        ox: remaining[1].x,
        oy: remaining[1].y,
        vx: viewRef.current.x,
        vy: viewRef.current.y,
      };
      pinch.current = null;
    } else if (pointers.current.size === 0) {
      endGesture();
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = localPoint(event);
    pointers.current.set(event.pointerId, point);
    suppressClick.current = false;
    setSmooth(false);

    if (pointers.current.size === 1) {
      drag.current = {
        id: event.pointerId,
        ox: point.x,
        oy: point.y,
        vx: viewRef.current.x,
        vy: viewRef.current.y,
      };
      pinch.current = null;
    } else if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinch.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        scale: viewRef.current.scale,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
        vx: viewRef.current.x,
        vy: viewRef.current.y,
      };
      drag.current = null;
    }

    window.addEventListener('pointermove', handleMoveRef.current);
    window.addEventListener('pointerup', handleUpRef.current);
    window.addEventListener('pointercancel', handleUpRef.current);
  };

  const handleSelect = (index: number) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    setSelected(index);
    setCollapsed(false);
    focusChapter(index);
  };

  const chapter: Chapter = chapters[selected] ?? chapters[0];
  const relic = getRelic(chapter.relicId);
  const stage = save.relicProgress[chapter.relicId] ?? 0;
  const isLast = selected === chapters.length - 1;
  const scale = view.scale;

  const markerStyle = (x: number, y: number) => ({
    left: `${view.x + x * scale}px`,
    top: `${view.y + y * scale}px`,
  });

  return (
    <section className="civ-map" aria-label={`${era.name}文明地图`}>
      <div
        className="civ-map__viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        role="application"
        aria-label="可拖动与缩放的文明地图"
      >
        <div
          className={`civ-map__world${smooth ? ' is-smooth' : ''}`}
          style={{
            transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${scale})`,
            width: MAP_WORLD.width,
            height: MAP_WORLD.height,
          }}
        >
          <MapCanvas eraId={era.id} showGate={Boolean(nextEra)} />
        </div>

        <div className={`civ-map__markers${smooth ? ' is-smooth' : ''}`}>
          {chapters.map((item, index) => {
            const itemRelic = getRelic(item.relicId);
            const itemStage = save.relicProgress[item.relicId] ?? 0;
            const point = CHAPTER_POINTS[index] ?? CHAPTER_POINTS[0];
            return (
              <button
                key={item.id}
                type="button"
                className={`map-node${index === selected ? ' is-active' : ''}${
                  index === chapters.length - 1 ? ' is-flip' : ''
                }`}
                style={markerStyle(point.x, point.y)}
                onClick={() => handleSelect(index)}
                aria-pressed={index === selected}
                aria-label={`${item.kicker}：${item.title}`}
              >
                <span className="map-node__pin">
                  <span className="map-node__seal mono">0{index + 1}</span>
                  <span className="map-node__ring" aria-hidden="true" />
                </span>
                <span className="map-node__label">
                  <span className="map-node__kicker">{item.kicker.split(' · ')[1] ?? item.kicker}</span>
                  <strong>{item.title}</strong>
                  <span className="map-node__relic">
                    {itemRelic ? itemRelic.name : '遗物'} · {itemStage}/{RELIC_STAGE_MAX}
                  </span>
                </span>
              </button>
            );
          })}

          {nextEra ? (
            <button
              type="button"
              className={`map-gate${canAdvance ? ' is-open' : ''}`}
              style={markerStyle(GATE_POINT.x, GATE_POINT.y)}
              onClick={() => {
                if (suppressClick.current) {
                  suppressClick.current = false;
                  return;
                }
                if (canAdvance) onAdvance();
              }}
              disabled={!canAdvance}
              aria-label={
                canAdvance ? `迈入${nextEra.name}` : `时代之门：点亮节点后开启`
              }
            >
              <span className="map-gate__arch" aria-hidden="true">
                <svg viewBox="0 0 60 74" fill="none" stroke="currentColor">
                  <path d="M8 72V34C8 22 18 12 30 12C42 12 52 22 52 34V72" />
                  <path d="M20 72V36C20 30 24 25 30 25C36 25 40 30 40 36V72" />
                </svg>
              </span>
              <span className="map-gate__label">
                <span className="mono">ERA {String(nextEra.id).padStart(2, '0')}</span>
                <strong>{nextEra.name}</strong>
                <em>{canAdvance ? '可以通行' : '尚未开启'}</em>
              </span>
            </button>
          ) : null}
        </div>

        <div className="civ-map__vignette" aria-hidden="true" />

        <div
          className="civ-map__controls"
          data-map-ui="true"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <button type="button" className="civ-map__btn" onClick={() => zoomBy(1.35)} aria-label="放大">
            +
          </button>
          <button type="button" className="civ-map__btn" onClick={() => zoomBy(1 / 1.35)} aria-label="缩小">
            −
          </button>
          <button
            type="button"
            className="civ-map__btn civ-map__btn--reset"
            onClick={() => {
              markSmooth();
              frameChapters();
            }}
            aria-label="重置地图视图"
          >
            ◎
          </button>
        </div>

        <div className="civ-map__hint mono" aria-hidden="true">
          拖动漫游 · 滚轮 / 双指缩放
        </div>
      </div>

      <aside
        className={`civ-window${collapsed ? ' is-collapsed' : ''}`}
        aria-label="文明视窗"
      >
        {collapsed ? (
          <button
            type="button"
            className="civ-window__reveal"
            onClick={() => setCollapsed(false)}
          >
            <span className="mono">CIVIL WINDOW</span>
            <strong>{chapter.title}</strong>
            <span aria-hidden="true">展开 ▾</span>
          </button>
        ) : (
          <>
            <div className="civ-window__art">
              <ChapterBackdrop eraId={era.id} chapter={chapter.id} />
              <div className="civ-window__art-shade" aria-hidden="true" />
              <button
                type="button"
                className="civ-window__collapse"
                onClick={() => setCollapsed(true)}
                aria-label="收起文明视窗"
              >
                收起
              </button>
              <div className="civ-window__stamp">
                <span className="mono">
                  CHAPTER {String(selected + 1).padStart(2, '0')}
                </span>
                <strong>{chapter.kicker}</strong>
              </div>
            </div>

            <div className="civ-window__scroll">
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

              {isLast && canAdvance ? (
                <button type="button" className="chapter__advance" onClick={onAdvance}>
                  <span>时代目标已达成</span>
                  <strong>迈入{nextEra?.name ?? '下一时代'}</strong>
                  <span aria-hidden="true">→</span>
                </button>
              ) : null}
            </div>
          </>
        )}
      </aside>
    </section>
  );
}
