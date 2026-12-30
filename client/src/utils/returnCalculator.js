/**
 * Browser-side Financial Return Calculation & Validation Engine
 *
 * Formula:
 *   Cumulative Return (%) = ((Latest Closing Price / Closing Price N Trading Days Ago) - 1) * 100
 */

export const RETURN_PERIODS = [30, 60, 90];

export function validateAndSortObservations(rawObservations, stockNames) {
  if (!Array.isArray(rawObservations) || rawObservations.length === 0) {
    throw new Error('The supplied data contains no dated closing-price rows.');
  }

  if (!Array.isArray(stockNames) || stockNames.length === 0) {
    throw new Error('No stock closing-price columns were found in the supplied file.');
  }

  const seenDates = new Set();
  const normalized = rawObservations.map((row, idx) => {
    const rowLabel = `Row ${idx + 1}`;
    if (!row || !row.date) {
      throw new Error(`${rowLabel}: Missing trading date.`);
    }

    const isoDate = String(row.date).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
      throw new Error(`${rowLabel}: Invalid date "${row.date}". Expected a valid calendar date.`);
    }

    const parsedTime = Date.parse(`${isoDate}T00:00:00Z`);
    if (Number.isNaN(parsedTime)) {
      throw new Error(`${rowLabel}: Unparseable date "${row.date}".`);
    }

    if (seenDates.has(isoDate)) {
      throw new Error(`Duplicate trading date detected: ${isoDate}. Each trading session must appear once.`);
    }
    seenDates.add(isoDate);

    const prices = {};
    for (const stock of stockNames) {
      const rawVal = row.prices?.[stock];
      const numVal = typeof rawVal === 'number' ? rawVal : Number(rawVal);

      if (rawVal === null || rawVal === undefined || rawVal === '' || !Number.isFinite(numVal)) {
        throw new Error(`${rowLabel} (${isoDate}): Missing or invalid closing price for "${stock}".`);
      }
      if (numVal <= 0) {
        throw new Error(
          `${rowLabel} (${isoDate}): Closing price for "${stock}" must be greater than 0 (got ${numVal}).`
        );
      }

      prices[stock] = Number(numVal.toFixed(6));
    }

    return { date: isoDate, prices, _time: parsedTime };
  });

  normalized.sort((a, b) => a._time - b._time);
  return normalized.map(({ date, prices }) => ({ date, prices }));
}

export function normalizePeriods(periods = RETURN_PERIODS) {
  const list = Array.isArray(periods) ? periods : RETURN_PERIODS;
  const cleaned = [...new Set(list.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n > 0))];
  cleaned.sort((a, b) => a - b);
  return cleaned.length > 0 ? cleaned : [...RETURN_PERIODS];
}

export function calculateCumulativeReturns(sortedObservations, stockNames, periods = RETURN_PERIODS) {
  const activePeriods = normalizePeriods(periods);
  const totalSessions = sortedObservations.length;
  const latestRow = sortedObservations[totalSessions - 1];
  const earliestRow = sortedObservations[0];

  const periodAvailability = activePeriods.map((period) => {
    const required = period + 1;
    const available = totalSessions >= required;
    const lookbackRow = available ? sortedObservations[totalSessions - 1 - period] : null;

    return {
      period,
      requiredObservations: required,
      available,
      lookbackDate: lookbackRow ? lookbackRow.date : null,
      latestDate: latestRow.date,
      reason: available
        ? null
        : `Insufficient history: a ${period}-session return requires at least ${required} trading-day observations (dataset has ${totalSessions}).`,
    };
  });

  const stocks = stockNames.map((stockName) => {
    const latestPrice = latestRow.prices[stockName];
    const returns = {};

    for (const meta of periodAvailability) {
      if (!meta.available) {
        returns[meta.period] = {
          available: false,
          value: null,
          formatted: null,
          latestPrice,
          latestDate: latestRow.date,
          basePrice: null,
          baseDate: null,
          reason: meta.reason,
        };
        continue;
      }

      const lookbackRow = sortedObservations[totalSessions - 1 - meta.period];
      const basePrice = lookbackRow.prices[stockName];
      const rawReturn = (latestPrice / basePrice - 1) * 100;
      const rounded = Number(rawReturn.toFixed(2));
      const sign = rounded > 0 ? '+' : '';

      returns[meta.period] = {
        available: true,
        value: rounded,
        rawValue: rawReturn,
        formatted: `${sign}${rounded.toFixed(2)}%`,
        latestPrice,
        latestDate: latestRow.date,
        basePrice,
        baseDate: lookbackRow.date,
        reason: null,
      };
    }

    return {
      stock: stockName,
      latestPrice,
      latestDate: latestRow.date,
      returns,
    };
  });

  return {
    periods: activePeriods,
    summary: {
      totalObservations: totalSessions,
      earliestDate: earliestRow.date,
      latestDate: latestRow.date,
      periodAvailability,
    },
    stocks,
  };
}
