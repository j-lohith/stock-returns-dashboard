import React from 'react';
import { BookOpenCheck } from 'lucide-react';
import styles from './formulaReference.module.scss';

const FormulaReference = React.memo(function FormulaReference({ summary }) {
  return (
    <section className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <BookOpenCheck size={18} />
            <h2>Methodology & Lookback Audit</h2>
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <div>
              <strong>Cumulative Return Formula</strong>
              <p data-numeric="true">
                ((Latest Closing Price ÷ Closing Price N Trading Sessions Ago) − 1) × 100
              </p>
            </div>
            <div>
              <strong>Minimum Observations Rule (N + 1)</strong>
              <p>
                30-session needs ≥ 31 rows · 60-session needs ≥ 61 rows · 90-session needs ≥ 91
                rows. Weekends and market holidays are never treated as missing sessions.
              </p>
            </div>
            <div>
              <strong>Current Lookback Dates</strong>
              <p data-numeric="true">
                {(summary?.periodAvailability || [])
                  .map((p) =>
                    p.available
                      ? `${p.period}D: ${p.lookbackDate} → ${p.latestDate}`
                      : `${p.period}D: Unavailable (${summary?.totalObservations || 0}/${
                          p.requiredObservations
                        })`
                  )
                  .join('  |  ') || 'Load a dataset to inspect lookback dates.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

export default FormulaReference;
