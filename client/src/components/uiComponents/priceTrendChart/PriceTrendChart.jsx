import React, { useCallback, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import styles from './priceTrendChart.module.scss';

const LINE_COLORS = ['#0f4c81', '#047857', '#b45309', '#be123c', '#6d28d9'];

const PriceTrendChart = React.memo(function PriceTrendChart({
  observations = [],
  stockNames = [],
}) {
  const [windowSize, setWindowSize] = useState('ALL');
  const [mode, setMode] = useState('normalized'); // 'normalized' | 'raw'

  const handleWindowChange = useCallback((nextWindow) => {
    setWindowSize(nextWindow);
  }, []);

  const handleModeChange = useCallback((nextMode) => {
    setMode(nextMode);
  }, []);

  const chartData = useMemo(() => {
    if (!observations.length) return [];

    let slice = observations;
    if (windowSize === '30' && observations.length > 31) {
      slice = observations.slice(-31);
    } else if (windowSize === '60' && observations.length > 61) {
      slice = observations.slice(-61);
    } else if (windowSize === '90' && observations.length > 91) {
      slice = observations.slice(-91);
    }

    const baseRow = slice[0];
    return slice.map((obs) => {
      const point = { date: obs.date };
      stockNames.forEach((name) => {
        const price = obs.prices?.[name];
        const basePrice = baseRow?.prices?.[name];
        if (mode === 'normalized' && basePrice > 0) {
          point[name] = Number(((price / basePrice) * 100).toFixed(2));
        } else {
          point[name] = price;
        }
      });
      return point;
    });
  }, [observations, stockNames, windowSize, mode]);

  return (
    <section className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <h2>Closing Price Trajectory</h2>
            <p>
              {mode === 'normalized'
                ? 'Indexed to 100 at the start of the selected trading-session window'
                : 'Actual daily closing prices across trading sessions'}
            </p>
          </div>
          <div className={styles.topRight}>
            <div data-group="segmented">
              <button
                type="button"
                data-active={mode === 'normalized'}
                onClick={() => handleModeChange('normalized')}
              >
                Indexed (100)
              </button>
              <button
                type="button"
                data-active={mode === 'raw'}
                onClick={() => handleModeChange('raw')}
              >
                Raw Price
              </button>
            </div>
            <div data-group="segmented">
              {['30', '60', '90', 'ALL'].map((win) => (
                <button
                  key={win}
                  type="button"
                  data-active={windowSize === win}
                  onClick={() => handleWindowChange(win)}
                >
                  {win === 'ALL' ? 'All' : `${win}D`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <ResponsiveContainer width="100%" height={310}>
              <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  domain={['auto', 'auto']}
                  width={56}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                {stockNames.map((name, idx) => (
                  <Line
                    key={name}
                    type="monotone"
                    dataKey={name}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
});

export default PriceTrendChart;
