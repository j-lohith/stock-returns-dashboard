import React, { useCallback, useMemo, useState } from 'react';
import { ArrowUpDown, Table2 } from 'lucide-react';
import { formatPrice } from '../../../utils/formatters';
import styles from './sourceDataTable.module.scss';

const SourceDataTable = React.memo(function SourceDataTable({
  observations = [],
  stockNames = [],
}) {
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' (newest first) | 'asc' (oldest first)
  const [showAll, setShowAll] = useState(false);

  const toggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  }, []);

  const toggleShowAll = useCallback(() => {
    setShowAll((prev) => !prev);
  }, []);

  const orderedRows = useMemo(() => {
    const indexed = observations.map((row, chronoIdx) => ({
      ...row,
      sessionNumber: chronoIdx + 1,
      prevPrices: chronoIdx > 0 ? observations[chronoIdx - 1].prices : null,
    }));
    const list = sortOrder === 'desc' ? [...indexed].reverse() : indexed;
    return showAll ? list : list.slice(0, 15);
  }, [observations, sortOrder, showAll]);

  return (
    <section className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div className={styles.topLeft}>
            <h2>
              <Table2 size={17} />
              Uploaded Closing-Price Table
            </h2>
            <p>
              Showing {orderedRows.length} of {observations.length} validated trading sessions (
              {sortOrder === 'desc' ? 'newest → oldest' : 'oldest → newest'})
            </p>
          </div>
          <div className={styles.topRight}>
            <button type="button" onClick={toggleSortOrder}>
              <ArrowUpDown size={13} />
              {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
            </button>
            {observations.length > 15 ? (
              <button type="button" onClick={toggleShowAll}>
                {showAll ? 'Show Top 15' : `Show All (${observations.length})`}
              </button>
            ) : null}
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Trading Date</th>
                  {stockNames.map((stock) => (
                    <th key={stock} data-align="right">
                      {stock}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orderedRows.map((row) => (
                  <tr key={row.date}>
                    <td data-numeric="true" data-muted="true">
                      {row.sessionNumber}
                    </td>
                    <td data-numeric="true">
                      <strong>{row.date}</strong>
                    </td>
                    {stockNames.map((stock) => {
                      const curr = row.prices?.[stock];
                      const prev = row.prevPrices?.[stock];
                      const trend =
                        prev === undefined || prev === null || curr === prev
                          ? 'flat'
                          : curr > prev
                            ? 'up'
                            : 'down';

                      return (
                        <td key={stock} data-align="right" data-numeric="true" data-trend={trend}>
                          <span>{formatPrice(curr)}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
});

export default SourceDataTable;
