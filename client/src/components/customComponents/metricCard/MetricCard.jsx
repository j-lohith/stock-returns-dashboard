import React from 'react';
import styles from './metricCard.module.scss';

const MetricCard = React.memo(function MetricCard({ label, value, subtitle, badge, tone = 'neutral' }) {
  return (
    <article className={styles.container} data-tone={tone}>
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <span>{label}</span>
          </div>
          {badge ? <div className={styles.topRight}>{badge}</div> : null}
        </div>
        <div className={styles.middleRow}>
          <div className={styles.middleLeft}>
            <strong data-numeric="true">{value}</strong>
          </div>
        </div>
        {subtitle ? (
          <div className={styles.bottomRow}>
            <div className={styles.bottomLeft}>
              <span>{subtitle}</span>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
});

export default MetricCard;
