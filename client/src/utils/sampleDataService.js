function generateTradingDates(count, endDateStr = '2026-12-30') {
  const dates = [];
  const cursor = new Date(`${endDateStr}T00:00:00Z`);

  while (dates.length < count) {
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) {
      const y = cursor.getUTCFullYear();
      const m = String(cursor.getUTCMonth() + 1).padStart(2, '0');
      const d = String(cursor.getUTCDate()).padStart(2, '0');
      dates.push(`${y}-${m}-${d}`);
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return dates.reverse();
}

export function buildSampleDataset(sessionCount = 120) {
  const dates = generateTradingDates(sessionCount);
  const stockNames = ['Stock A', 'Stock B', 'Stock C', 'Stock D'];

  const observations = dates.map((date, idx) => {
    const t = idx / Math.max(1, sessionCount - 1);
    const wave = Math.sin(idx * 0.22);

    return {
      date,
      prices: {
        'Stock A': Number((118.4 + t * 14.8 + wave * 2.1).toFixed(2)),
        'Stock B': Number((84.2 + t * 4.5 + Math.cos(idx * 0.18) * 3.4).toFixed(2)),
        'Stock C': Number((210.5 + t * 19.2 + Math.sin(idx * 0.14) * 3.8).toFixed(2)),
        'Stock D': Number((63.8 - t * 2.4 + Math.cos(idx * 0.25) * 1.9).toFixed(2)),
      },
    };
  });

  return {
    name: sessionCount === 90 ? 'Sample 90-Session Edge Case' : 'Sample 120-Session Market Data',
    sourceType: 'sample',
    stockNames,
    observations,
  };
}
