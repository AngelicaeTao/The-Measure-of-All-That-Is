import type { CSSProperties } from 'react';
import { getActiveCommissions, getCommissionProgress } from '../game/commissions';
import { getChronicleMilestoneReward } from '../game/chronicle';
import { useGameStore } from '../game/store';
import {
  CATEGORY_META,
  CHRONICLE_MILESTONES,
  type ChronicleKind,
} from '../game/types';

const KIND_LABEL: Record<ChronicleKind, string> = {
  event: '时代抉择',
  poi: '遗物解读',
  notable: '名人来访',
  commission: '文明委托',
};

export function Chronicle() {
  const save = useGameStore((state) => state.save);
  const claimCommission = useGameStore((state) => state.claimCommission);
  const claimChronicleMilestone = useGameStore(
    (state) => state.claimChronicleMilestone,
  );

  const commissions = getActiveCommissions(save);
  const entries = [...save.chronicle].sort((a, b) => b.at - a.at);
  const nextMilestone = CHRONICLE_MILESTONES.find(
    (threshold) => !save.chronicleMilestones.includes(threshold),
  );

  return (
    <div className="page">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">CHRONICLE · 四院与纪事</div>
            <h1 className="page__title">文明纪事</h1>
            <p className="page__sub">
              四院每天送来委托，你在世界里做出的选择会被写进同一本纪事。
            </p>
          </div>
          <span className="chip chip--seal">
            纪事 {save.chronicle.length} 条
          </span>
        </div>

        <section className="panel commission-board">
          <div className="section-head">
            <div>
              <h2 className="section-head__title">今日委托</h2>
              <span className="section-head__sub">
                每日 04:00 刷新 · 今日 {save.commissions.claimed.length} / {commissions.length}
              </span>
            </div>
            <span className="chip chip--gold">
              残卷 {save.scrolls.science + save.scrolls.engineering + save.scrolls.humanities + save.scrolls.philosophy}
            </span>
          </div>

          <div className="commission-grid">
            {commissions.map((commission) => {
              const meta = CATEGORY_META[commission.hall];
              const progress = getCommissionProgress(save, commission);
              const complete = progress >= commission.target;
              const claimed = save.commissions.claimed.includes(commission.id);
              const percent = Math.min(
                100,
                (progress / commission.target) * 100,
              );

              return (
                <article
                  className={`commission${claimed ? ' is-claimed' : ''}`}
                  key={commission.id}
                  style={{ '--hall-color': meta.color } as CSSProperties}
                >
                  <div className="commission__head">
                    <span className="commission__hall">{meta.hall}</span>
                    <span className="commission__count mono">
                      {claimed
                        ? '已领取'
                        : `${Math.min(progress, commission.target)} / ${commission.target}`}
                    </span>
                  </div>
                  <h3 className="commission__title">{commission.title}</h3>
                  <p className="commission__desc">{commission.desc}</p>
                  <div className="progress">
                    <div
                      className="progress__bar"
                      style={{ width: `${claimed ? 100 : percent}%` }}
                    />
                  </div>
                  <div className="commission__foot">
                    <span className="commission__reward">
                      +{commission.tickets} 券
                      {commission.shards ? ` · ${commission.shards} 碎片` : ''}
                      {commission.blueprints
                        ? ` · ${commission.blueprints} 营造图`
                        : ''}
                    </span>
                    <button
                      type="button"
                      className={`btn btn--small ${
                        complete ? 'btn--gold' : 'btn--ghost'
                      }`}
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

        <section className="panel chronicle-board">
          <div className="section-head">
            <div>
              <h2 className="section-head__title">纪事总览</h2>
              <span className="section-head__sub">
                {nextMilestone
                  ? `再记录 ${Math.max(0, nextMilestone - save.chronicle.length)} 条可领取下一档奖励`
                  : '本时代纪事里程碑已全部领取'}
              </span>
            </div>
            <div className="chronicle-milestones">
              {CHRONICLE_MILESTONES.map((threshold) => {
                const claimed = save.chronicleMilestones.includes(threshold);
                const ready = save.chronicle.length >= threshold;
                return (
                  <button
                    key={threshold}
                    type="button"
                    className={`chronicle-milestone${claimed ? ' is-claimed' : ''}`}
                    disabled={claimed || !ready}
                    onClick={() => claimChronicleMilestone(threshold)}
                  >
                    <span>{threshold} 条</span>
                    <strong>
                      {claimed
                        ? '已领'
                        : `+${getChronicleMilestoneReward(threshold)} 券`}
                    </strong>
                  </button>
                );
              })}
            </div>
          </div>

          {entries.length === 0 ? (
            <p className="hint-text">
              纪事还是空的。去首页做一次时代抉择，或调查场景里的遗物。
            </p>
          ) : (
            <div className="chronicle-list">
              {entries.map((entry) => (
                <article className="chronicle-entry" key={entry.id}>
                  <span className="chronicle-entry__kind">
                    {KIND_LABEL[entry.kind]}
                  </span>
                  <div className="chronicle-entry__copy">
                    <h3>{entry.title}</h3>
                    <p>{entry.text}</p>
                  </div>
                  <span className="chronicle-entry__era mono">
                    ERA {entry.era}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
