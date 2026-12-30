import React, { useCallback, useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import ActionButton from '../../customComponents/actionButton/ActionButton';
import styles from './liveSessionEditor.module.scss';

const LiveSessionEditor = React.memo(function LiveSessionEditor({
  stockNames = [],
  latestDate,
  latestPrices = {},
  onSubmitRow,
  disabled = false,
}) {
  const [date, setDate] = useState('');
  const [prices, setPrices] = useState({});

  useEffect(() => {
    if (latestDate) {
      const next = new Date(`${latestDate}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      if (next.getUTCDay() === 6) next.setUTCDate(next.getUTCDate() + 2);
      if (next.getUTCDay() === 0) next.setUTCDate(next.getUTCDate() + 1);
      setDate(next.toISOString().slice(0, 10));
    }
    setPrices(latestPrices || {});
  }, [latestDate, latestPrices]);

  const handlePriceChange = useCallback((stock, value) => {
    setPrices((prev) => ({
      ...prev,
      [stock]: value,
    }));
  }, []);

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      if (!date) return;
      onSubmitRow({ date, prices });
    },
    [date, prices, onSubmitRow]
  );

  return (
    <section className={styles.container}>
      <form className={styles.wrapper} onSubmit={handleSubmit}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <h2>Live Trading-Session Update</h2>
            <p>
              Add or update a session date and closing prices to verify live recalculation across
              MongoDB and the dashboard.
            </p>
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <label>
              <span>Trading Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
            {stockNames.map((stock) => (
              <label key={stock}>
                <span>{stock} Close</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={prices[stock] ?? ''}
                  onChange={(e) => handlePriceChange(stock, e.target.value)}
                  data-numeric="true"
                  required
                />
              </label>
            ))}
          </div>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.bottomRight}>
            <ActionButton
              type="submit"
              disabled={disabled}
              icon={<PlusCircle size={15} />}
            >
              {disabled ? 'Updating...' : 'Apply & Recalculate Live'}
            </ActionButton>
          </div>
        </div>
      </form>
    </section>
  );
});

export default LiveSessionEditor;
