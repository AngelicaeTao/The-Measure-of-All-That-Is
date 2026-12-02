import { useEffect, useState } from 'react';
import { CARD_MAP } from '../content/cards';
import { getEraRelics } from '../content/relics';
import {
  RELIC_STAGE_MAX,
  SCROLL_MERGE_COST,
  formatAmount,
  type ChronicleKind,
} from '../game/types';
import { useGameStore } from '../game/store';

const KIND_META: Record<ChronicleKind, { label: string; glyph: string }> = {
  era: { label: '时代', glyph: '纪' },
  relic: { label: '遗物', glyph: '物' },
  notable: { label: '来访', glyph: '客' },
  commission: { label: '委托', glyph: '委' },
  choice: { label: '抉择', glyph: '择' },
  tech: { label: '科技', glyph: '技' },
  cards: { label: '档案', glyph: '档' },
  supply: { label: '补给', glyph: '给' },
};

function formatDate(at: number): string {
  const date = new Date(at);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function Chronicle() {
  const save = useGameStore((state) => state.save);
  const mergeScrolls = useGameStore((state) => state.mergeScrolls);
  const [notice, setNotice] = useState('');
  const [justMerged, setJustMerged] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const entries = [...save.chronicle].reverse();
  const relics = getEraRelics(save.eraId);
  const mergedCard = justMerged ? CARD_MAP.get(justMerged) : undefined;

  const handleMerge = () => {
    const cardId = mergeScrolls();
    if (!cardId) {
      setNotice(
        save.scrolls < SCROLL_MERGE_COST
          ? `残卷不足，合档需要 ${SCROLL_MERGE_COST} 份残卷。重复档案会自动留下残卷。`
          : '当前可合的档案都已收录，暂无可合档的残卷。',
      );
      return;
    }
    setJustMerged(cardId);
    setNotice(`残卷合档成功：${CARD_MAP.get(cardId)?.name ?? '未知档案'}`);
  };

  return (
    <div className="page">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">CHRONICLE · 文明纪事</div>
            <h1 className="page__title">文明纪事</h1>
            <p className="page__sub">
              每一次时代更迭、遗物调查与托付，都会在这里留下一行字。
            </p>
          </div>
          <div className="page__head-actions">
            <span className="chip chip--seal">残卷 {save.scrolls}</span>
            <span className="chip chip--gold">纪事 {save.chronicle.length}</span>
          </div>
        </div>

        <section className="chronicle-tools">
          <div className="chronicle-tools__copy">
            <strong>残卷合档</strong>
            <span>
              重复档案会留下残卷。集齐 {SCROLL_MERGE_COST} 份，可拼合出一份未收录的档案。
            </span>
          </div>
          <button
            type="button"
            className="btn btn--gold btn--small"
            onClick={handleMerge}
            disabled={save.scrolls < SCROLL_MERGE_COST}
          >
            合档 · {SCROLL_MERGE_COST} 残卷
          </button>
        </section>

        {notice ? <p className="success-text">{notice}</p> : null}
        {mergedCard ? (
          <p className="hint-text">
            新收录：{mergedCard.name}（{mergedCard.year} · {mergedCard.region}）
          </p>
        ) : null}

        <section className="relic-summary">
          <div className="relic-summary__head">
            <span className="eyebrow">FIELD NOTES · 遗物调查</span>
            <span className="mono">
              已调查 {relics.filter((relic) => (save.relicProgress[relic.id] ?? 0) > 0).length} / {relics.length}
            </span>
          </div>
          <div className="relic-summary__grid">
            {relics.map((relic) => {
              const stage = save.relicProgress[relic.id] ?? 0;
              return (
                <div className="relic-summary__item" key={relic.id}>
                  <div className="relic-summary__title">{relic.name}</div>
                  <div className="relic-summary__pips" aria-hidden="true">
                    {Array.from({ length: RELIC_STAGE_MAX }).map((_, index) => (
                      <i key={index} className={index < stage ? 'is-filled' : ''} />
                    ))}
                  </div>
                  <p className="relic-summary__text">
                    {stage > 0
                      ? relic.stages[stage - 1].title
                      : '尚未调查 · 在首页场景中点击「遗物调查」'}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="chronicle-list">
          {entries.length === 0 ? (
            <p className="hint-text">
              纪事还是空的。去首页滑动场景、调查遗物，或点亮一个科技节点。
            </p>
          ) : (
            entries.map((entry) => {
              const meta = KIND_META[entry.kind] ?? KIND_META.era;
              return (
                <article className="chronicle-entry" key={entry.id}>
                  <span className="chronicle-entry__glyph">{meta.glyph}</span>
                  <div className="chronicle-entry__body">
                    <div className="chronicle-entry__top">
                      <span className="chronicle-entry__kind">{meta.label}</span>
                      <span className="chronicle-entry__time mono">
                        {formatDate(entry.at)}
                      </span>
                    </div>
                    <h3 className="chronicle-entry__title">{entry.title}</h3>
                    <p className="chronicle-entry__text">{entry.text}</p>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <p className="hint-text">
          当前碎片 {formatAmount(save.shards)} · 可到「文明」页使用碎片精研卡牌。
        </p>
      </div>
    </div>
  );
}
