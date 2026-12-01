import { useGameStore } from '../../game/store';
import {
  RESOURCE_META,
  formatAmount,
  formatDuration,
  type ResourceKey,
} from '../../game/types';
import { Modal } from '../common/Modal';

const KEYS: ResourceKey[] = ['k', 'm', 'i'];

export function OfflineModal() {
  const report = useGameStore((state) => state.offlineReport);
  const dismiss = useGameStore((state) => state.dismissOffline);

  if (!report) return null;

  return (
    <Modal
      open
      onClose={dismiss}
      title="编修日志"
      footer={
        <button type="button" className="btn btn--seal" onClick={dismiss}>
          收入馆藏
        </button>
      }
    >
      <p className="offline__text">
        你离开了 <strong>{formatDuration(report.seconds)}</strong>
        ，档案馆以 50% 的效率继续运转。
      </p>
      {report.capped ? (
        <p className="offline__note">离线结算上限为 8 小时，超出的部分未计入。</p>
      ) : null}

      <div className="offline__grid">
        {KEYS.map((key) => (
          <div key={key} className="stat">
            <div className="stat__label">{RESOURCE_META[key].name}</div>
            <div className="stat__value">
              +{formatAmount(report.resources[key])}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
