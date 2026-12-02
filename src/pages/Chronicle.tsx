import type { CSSProperties } from 'react';
import { CHRONICLE_MILESTONES, CATEGORY_META, formatAmount } from '../game/types';
import {
  getActiveCommissions,
  getCommissionProgress,
  isCommissionComplete,
} from '../game/commissions';
import { getChronicleMilestoneReward } from '../game/chronicle';
import { useGameStore } from '../game/store';

export function Chronicle() {
  const save = useGameStore((state) => state.save);
  const claimCommission = useGameStore((state) => state.claimCommission);
  const claimChronicleMilestone = useGameStore(
    (state) => state.claimChronicleMilestone,
  );
  const commissions = getActiveCommissions(save);
  const entries = [...save.chronicle].sort((a, b) => b.at - a.at);
  const traits = save.notables.traits;

  return (
    <div className="page">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">CHRONICLE · 文明纪事</div>
            <h1 className="page__title">文明纪事</h1>
            <p className="page__sub">
              四院委托、时代抉择、遗物解读与名人来访，都会在这里留下条目。
            </p>
          </div>
          <div className="page__head-actions">
            <span className="chip chip--gold">条目 {entries.length}</span>
            <span className="chip">碎片 {formatAmount(save.shards)}</span>
          </div>
        </div>

        <section className="chronicle-section">
          <header className="chronicle-section__head">
            <div>
              <span className="eyebrow">DAILY · 四院委托</span>
              <h2>今日委托</h2>
            </div>
            <span className="mono">每日 04:00 刷新</span>
          </header>

          <div className="commission-grid">
            {commissions.map((commission) => {
              const meta = CATEGORY_META[commission.hall];
              const progress = getCommissionProgress(save, commission);
              const complete = isCommissionComplete(save, commission);
              const claimed = save.commissions.claimed.includes(commission.id);
              const percent = Math.min(
                100,
                (progress / Math.max(1, commission.target)) * 100,
              );

              return (
                <article
                  key={commission.id}
                  className={`commission-card${claimed ? ' is-claimed' : ''}`}
                  style={{ '--hall-color': meta.color } as CSSProperties}
                >
                  <div className="commission-card__head">
                    <span className="eyebrow">{meta.hall}</span>
                    <span className="mono">
                      {Math.min(progress, commission.target)}/{commission.target}
                    </span>
                  </div>
                  <h3>{commission.title}</h3>
                  <p>{commission.desc}</p>
                  <div className="commission-card__bar">
                    <i style={{ width: `${percent}%` }} />
                  </div>
                  <div className="commission-card__foot">
                    <span>
                      奖励 {commission.tickets} 券
                      {commission.shards ? ` · ${commission.shards} 碎片` : ''}
                      {commission.blueprints ? ` · ${commission.blueprints} 营造图` : ''}
                    </span>
                    {claimed ? (
                      <span className="mono">已领取</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn--gold btn--small"
                        disabled={!complete}
                        onClick={() => claimCommission(commission.id)}
                      >
                        领取
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="chronicle-section">
          <header className="chronicle-section__head">
            <div>
              <span className="eyebrow">MILESTONE · 纪事奖励</span>
              <h2>阶段记录</h2>
            </div>
            <span className="mono">
              已领取 {save.chronicleMilestones.length}/{CHRONICLE_MILESTONES.length}
            </span>
          </header>

          <div className="milestone-row">
            {CHRONICLE_MILESTONES.map((threshold) => {
              const claimed = save.chronicleMilestones.includes(threshold);
              const ready = entries.length >= threshold;
              return (
                <button
                  key={threshold}
                  type="button"
                  className={`milestone${claimed ? ' is-claimed' : ''}`}
                  disabled={claimed || !ready}
                  onClick={() => claimChronicleMilestone(threshold)}
                >
                  <span className="mono">{threshold} 条</span>
                  <strong>{claimed ? '已领取' : `+${getChronicleMilestoneReward(threshold)} 券`}</strong>
                  <span>{ready ? '可以领取' : `还差 ${threshold - entries.length} 条`}</span>
                </button>
              );
            })}
          </div>
        </section>

        {traits.length > 0 ? (
          <section className="chronicle-section">
            <header className="chronicle-section__head">
              <div>
                <span className="eyebrow">TRAITS · 文明特质</span>
                <h2>名人留下的东西</h2>
              </div>
            </header>
            <div className="trait-row">
              {traits.map((trait) => (
                <span className="chip chip--gold" key={trait}>
                  {trait === 'trait_flame_offline'
                    ? '守夜人 · 离线收益 +5%'
                    : trait === 'trait_flame_knowledge'
                      ? '驭火者 · 知识产出 +4%'
                      : trait === 'trait_flame_ticket'
                        ? '传火者 · 抉择额外 +1 券'
                        : trait === 'trait_wall_humanities'
                          ? '画壁者 · 人文馆产出 +5%'
                          : trait === 'trait_flute_synergy'
                            ? '鸣骨者 · 协同 ×1.6'
                            : trait}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <section className="chronicle-section">
          <header className="chronicle-section__head">
            <div>
              <span className="eyebrow">ARCHIVE · 编年</span>
              <h2>已写下的历史</h2>
            </div>
          </header>

          {entries.length === 0 ? (
            <p className="hint-text">
              还没有条目。完成一次时代抉择、调查一处遗物，或接待一位名人。
            </p>
          ) : (
            <ol className="chronicle-list">
              {entries.map((entry) => (
                <li key={entry.id} className={`chronicle-entry is-${entry.kind}`}>
                  <span className="chronicle-entry__kind">
                    {entry.kind === 'event'
                      ? '抉择'
                      : entry.kind === 'poi'
                        ? '遗物'
                        : entry.kind === 'notable'
                          ? '名人'
                          : '委托'}
                  </span>
                  <div>
                    <strong>{entry.title}</strong>
                    <p>{entry.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
