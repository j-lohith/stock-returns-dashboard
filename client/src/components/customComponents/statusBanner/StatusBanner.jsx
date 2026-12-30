import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
import styles from './statusBanner.module.scss';

const StatusBanner = React.memo(function StatusBanner({
  tone = 'info',
  title,
  message,
  onDismiss,
}) {
  const Icon =
    tone === 'error' ? AlertCircle : tone === 'warning' ? AlertTriangle : CheckCircle2;

  return (
    <div className={styles.container} data-tone={tone} role="alert">
      <div className={styles.wrapper}>
        <div className={styles.middleRow}>
          <div className={styles.middleLeft}>
            <Icon size={18} />
            <div>
              {title ? <strong>{title}</strong> : null}
              <p>{message}</p>
            </div>
          </div>
          {onDismiss ? (
            <div className={styles.middleRight}>
              <button type="button" onClick={onDismiss} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
});

export default StatusBanner;
