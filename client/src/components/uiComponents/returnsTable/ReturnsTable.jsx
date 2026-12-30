import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { formatPrice } from '../../../utils/formatters';
import styles from './returnsTable.module.scss';

const DEFAULT_PERIODS = [30, 60, 90];

const PERIOD_THRESHOLDS = {
  30: 5,
  60: 15,
  90: 20,
};

function getReturnColorState(period, value) {
  const threshold = PERIOD_THRESHOLDS[period] ?? 0;
  if (value > threshold) return 'positive';
  if (value < -threshold) return 'negative';
  return 'flat';
}

const ReturnsTable = React.memo(function ReturnsTable({
  stocks = [],
  summary,
  datasetName,
  sourceType,
  onUpdatePeriods,
}) {
  const activePeriods = useMemo(() => {
    const list = summary?.periodAvailability?.map((p) => p.period);
    return list && list.length > 0 ? list : DEFAULT_PERIODS;
  }, [summary]);

  const [daysInput, setDaysInput] = useState(activePeriods.join(', '));

  useEffect(() => {
    setDaysInput(activePeriods.join(', '));
  }, [activePeriods]);

  const handleApplyDays = useCallback(
    (event) => {
      event.preventDefault();
      if (!onUpdatePeriods) return;
      const parsed = daysInput
        .split(/[,\s]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
      if (parsed.length > 0) {
        onUpdatePeriods(parsed);
      }
    },
    [daysInput, onUpdatePeriods]
  );

  const handleResetDefault = useCallback(() => {
    if (!onUpdatePeriods) return;
    setDaysInput(DEFAULT_PERIODS.join(', '));
    onUpdatePeriods(DEFAULT_PERIODS);
  }, [onUpdatePeriods]);

  return (
    <section className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <h2>Cumulative Returns Matrix</h2>
            <p>
              Source: <strong>{datasetName}</strong> ({String(sourceType || '').toUpperCase()}) ·{' '}
              {summary?.earliestDate} to {summary?.latestDate}
            </p>
          </div>
          <div className={styles.topRight}>
            {onUpdatePeriods ? (
              <form onSubmit={handleApplyDays} data-form="days">
                <label>
                  <span>Days:</span>
                  <input
                    type="text"
                    value={daysInput}
                    onChange={(e) => setDaysInput(e.target.value)}
                    placeholder="30, 60, 90"
                    aria-label="Lookback trading days"
                    data-numeric="true"
                  />
                </label>
                <button type="submit">Apply</button>
                {activePeriods.join(',') !== DEFAULT_PERIODS.join(',') ? (
                  <button type="button" onClick={handleResetDefault} data-variant="reset">
                    30/60/90
                  </button>
                ) : null}
              </form>
            ) : null}
            <span data-numeric="true">{summary?.totalObservations ?? 0} trading sessions</span>
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <table>
              <thead>
                <tr>
                  <th>Stock</th>
                  <th>Latest Close ({summary?.latestDate || '—'})</th>
                  {activePeriods.map((period) => (
                    <th key={period}>
                      <div>{period}-Session Return</div>
                      {PERIOD_THRESHOLDS[period] !== undefined ? (
                        <small>±{PERIOD_THRESHOLDS[period]}% neutral band</small>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stocks.map((row) => (
                  <tr key={row.stock}>
                    <td>
                      <strong>{row.stock}</strong>
                    </td>
                    <td data-numeric="true">{formatPrice(row.latestPrice)}</td>
                    {activePeriods.map((period) => {
                      const cell = row.returns?.[period];
                      if (!cell || !cell.available) {
                        return (
                          <td key={period} data-state="unavailable" title={cell?.reason || ''}>
                            <span>
                              <AlertTriangle size={13} />
                              Insufficient ({summary?.totalObservations ?? 0}/{period + 1} rows)
                            </span>
                          </td>
                        );
                      }

                      const state = getReturnColorState(period, cell.value);
                      const Icon =
                        cell.value > 0
                          ? ArrowUpRight
                          : cell.value < 0
                            ? ArrowDownRight
                            : Minus;

                      return (
                        <td
                          key={period}
                          data-state={state}
                          title={`Base (${cell.baseDate}): ${formatPrice(cell.basePrice)} → Latest (${cell.latestDate}): ${formatPrice(cell.latestPrice)}`}
                        >
                          <div data-numeric="true">
                            <Icon size={14} />
                            {cell.formatted}
                          </div>
                          <small data-numeric="true">
                            from {formatPrice(cell.basePrice)} ({cell.baseDate})
                          </small>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.bottomLeft}>
            <span>
              Formula: ((Latest Close ÷ Close N Trading Sessions Earlier) − 1) × 100
            </span>
          </div>
          <div className={styles.bottomRight}>
            <span>Sorted oldest → newest by trading date</span>
          </div>
        </div>
      </div>
    </section>
  );
});

export default ReturnsTable;
