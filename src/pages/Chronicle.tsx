import { COMMISSIONS } from '../content/commissions';
import { getEraById } from '../content/eras';
import {
  getActiveCommissions,
  getCommissionProgress,
  isCommissionComplete,
} from '../game/commissions';
import { getChronicleMilestoneReward } from '../game/chronicle';
import { useGameStore } from '../game/store';
import { CHRONICLE_MILESTONES, CATEGORY_META, formatAmount } from '../game/types';

const KIND_LABEL = {
  event: '时代抉择',
  poi: '遗物解读',
  notable: '名人来访',
  commission: '四院委托',
};

export function Chronicle() {
  const save = useGameStore((state) => state.save);
  const claimCommission = useGameStore((state) => state.claimCommission);
  const claimMilestone = useGameStore((state) => state.claimChronicleMilestone);
  const commissions = getActiveCommissions(save);

  return (
    <div className="page chronicle">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">CHRONICLE · {getEraById(save.eraId).name}</div>
            <h1 className="page__title">文明纪事</h1>
            <p className="page__sub">
              每一次抉择、每一处遗物与每一位来客，都会在这里留下可被后来者读到的句子。
            </p>
          </div>
          <div className="page__head-actions">
            <span className="chip chip--seal">已记录 {save.chronicle.length} 则</span>
          </div>
        </div>

        <section className="chronicle__section">
          <header className="chronicle__section-head">
            <div>
              <span className="eyebrow">DAILY COMMISSIONS</span>
              <h2>今日委托</h2>
            </div>
            <span className="hint-text">每日 04:00 更新 · 四院轮流委托</span>
          </header>
          <div className="commission-grid">
            {commissions.map((commission) => {
              const meta = CATEGORY_META[commission.hall];
              const progress = Math.min(commission.target, getCommissionProgress(save, commission));
              const complete = isCommissionComplete(save, commission);
              const claimed = save.commissions.claimed.includes(commission.id);
              return (
                <article key={commission.id} className="commission-card" style={{ '--hall-color': meta.color } as React.CSSProperties}>
                  <span className="eyebrow">{meta.hall} · {meta.name}</span>
                  <h3>{commission.title}</h3>
                  <p>{commission.desc}</p>
                  <div className="commission-card__progress">
                    <div className="progress">
                      <div className="progress__bar" style={{ width: `${(progress / commission.target) * 100}%` }} />
                    </div>
                    <span className="mono">{progress}/{commission.target}</span>
                  </div>
                  <div className="commission-card__foot">
                    <span className="hint-text">
                      奖励 {commission.tickets} 券
                      {commission.shards ? ` · ${commission.shards} 碎片` : ''}
                      {commission.blueprints ? ` · ${commission.blueprints} 图纸` : ''}
                    </span>
                    <button
                      type="button"
                      className={`btn btn--small ${complete && !claimed ? 'btn--gold' : 'btn--ghost'}`}
                      disabled={!complete || claimed}
                      onClick={() => claimCommission(commission.id)}
                    >
                      {claimed ? '已领取' : complete ? '领取' : '进行中'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="chronicle__section">
          <header className="chronicle__section-head">
            <div>
              <span className="eyebrow">MILESTONES</span>
              <h2>阶段记录</h2>
            </div>
            <span className="hint-text">记录满一定则数后，可领取求知券</span>
          </header>
          <div className="milestone-row">
            {CHRONICLE_MILESTONES.map((threshold) => {
              const claimed = save.chronicleMilestones.includes(threshold);
              const ready = save.chronicle.length >= threshold && !claimed;
              const reward = getChronicleMilestoneReward(threshold);
              return (
                <div key={threshold} className={`milestone${ready ? ' is-ready' : ''}${claimed ? ' is-claimed' : ''}`}>
                  <span className="milestone__threshold">{threshold} 则</span>
                  <strong>{reward} 求知券</strong>
                  <span className="hint-text">{save.chronicle.length}/{threshold} 已记录</span>
                  <button
                    type="button"
                    className={`btn btn--small ${ready ? 'btn--gold' : 'btn--ghost'}`}
                    disabled={!ready}
                    onClick={() => claimMilestone(threshold)}
                  >
                    {claimed ? '已领取' : ready ? '领取' : '未达成'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="chronicle__section">
          <header className="chronicle__section-head">
            <div>
              <span className="eyebrow">WRITTEN HISTORY</span>
              <h2>已写下的历史</h2>
            </div>
            <span className="hint-text">{COMMISSIONS.length} 类委托轮换中</span>
          </header>
          {save.chronicle.length === 0 ? (
            <p className="chronicle__empty">
              还没有任何记录。去完成一次时代抉择，或解读场景里的一件遗物。
            </p>
          ) : (
            <ol className="chronicle-list">
              {[...save.chronicle].reverse().map((entry) => (
                <li key={entry.id} className="chronicle-entry">
                  <div className="chronicle-entry__meta">
                    <span>{KIND_LABEL[entry.kind]}</span>
                    <span className="mono">ERA {entry.era}</span>
                    <span className="mono">{new Date(entry.at).toLocaleDateString('zh-CN')}</span>
                  </div>
                  <h3>{entry.title}</h3>
                  <p>{entry.text}</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <p className="hint-text">
          当前累计调阅 {save.pity.totalPulls} 次 · 共鸣碎片 {formatAmount(save.shards)} · 残卷{' '}
          {Object.values(save.scrolls).reduce((sum, value) => sum + value, 0)}
        </p>
      </div>
    </div>
  );
}
