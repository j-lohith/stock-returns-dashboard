import * as XLSX from 'xlsx';
import mammoth from 'mammoth/mammoth.browser.js';
import { buildSampleDataset } from './sampleDataService.js';

const SUPPORTED_EXTENSIONS = new Set(['.xlsx', '.xls', '.csv', '.docx', '.doc']);

function getExtension(filename = '') {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
}

function normalizeDateValue(raw) {
  if (raw === null || raw === undefined || raw === '') return null;

  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const year = raw.getFullYear();
    const month = String(raw.getMonth() + 1).padStart(2, '0');
    const day = String(raw.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const parsed = XLSX.SSF.parse_date_code(raw);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
  }

  const text = String(raw).trim();
  if (!text) return null;

  const isoMatch = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // DD-MMM-YY or DD-MMM-YYYY (e.g., 22-Sep-26 or 22-Sep-2026)
  const monthMap = {
    jan: '01',
    feb: '02',
    mar: '03',
    apr: '04',
    may: '05',
    jun: '06',
    jul: '07',
    aug: '08',
    sep: '09',
    oct: '10',
    nov: '11',
    dec: '12',
  };
  const dMonYMatch = text.match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[-\s/](\d{2}|\d{4})$/);
  if (dMonYMatch) {
    const day = dMonYMatch[1].padStart(2, '0');
    const month = monthMap[dMonYMatch[2].toLowerCase()];
    const rawYear = dMonYMatch[3];
    const year = rawYear.length === 2 ? `20${rawYear}` : rawYear;
    if (month) {
      return `${year}-${month}-${day}`;
    }
  }

  const dmyMatch = text.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    const year = dmyMatch[3];
    const month = second > 12 ? first : second;
    const day = second > 12 ? second : first;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  const timestamp = Date.parse(text);
  if (!Number.isNaN(timestamp)) {
    const dt = new Date(timestamp);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
      dt.getUTCDate()
    ).padStart(2, '0')}`;
  }

  return text;
}

function normalizePriceValue(raw) {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'number') return raw;
  const cleaned = String(raw).trim().replace(/[$₹£€,\s]/g, '');
  if (!cleaned) return '';
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : cleaned;
}

function cleanStockHeader(header) {
  const trimmed = String(header || '').trim();
  const stripped = trimmed.replace(/\s+(close|closing\s*price|price)$/i, '').trim();
  return stripped || trimmed;
}

function parseTableMatrix(matrix) {
  const nonEmptyRows = matrix.filter(
    (row) => Array.isArray(row) && row.some((cell) => String(cell ?? '').trim() !== '')
  );

  if (nonEmptyRows.length < 2) {
    throw new Error('The uploaded file must contain a header row and at least one data row.');
  }

  const headerRow = nonEmptyRows[0].map((h) => String(h ?? '').trim());
  const dateColIndex = headerRow.findIndex((h) => /date|session|day/i.test(h));
  if (dateColIndex < 0) {
    const firstRowDate = normalizeDateValue(nonEmptyRows[1]?.[0]);
    if (!firstRowDate || !/^\d{4}-\d{2}-\d{2}$/.test(firstRowDate)) {
      throw new Error(
        'Irrelevant or invalid document: No "Date" column was detected. Please upload a closing-price file with a Date column and numeric stock price columns.'
      );
    }
  }
  const resolvedDateCol = dateColIndex >= 0 ? dateColIndex : 0;

  const stockColumns = [];
  headerRow.forEach((h, idx) => {
    if (idx !== resolvedDateCol && h !== '') {
      stockColumns.push({ index: idx, name: cleanStockHeader(h) });
    }
  });

  if (stockColumns.length === 0) {
    throw new Error(
      'Irrelevant or invalid document: No stock closing-price columns were detected next to the Date column.'
    );
  }

  const stockNames = stockColumns.map((c) => c.name);
  const observations = nonEmptyRows.slice(1).map((row) => {
    const date = normalizeDateValue(row[resolvedDateCol]);
    const prices = {};
    for (const col of stockColumns) {
      prices[col.name] = normalizePriceValue(row[col.index]);
    }
    return { date, prices };
  });

  return { stockNames, observations };
}

function extractHtmlTableMatrix(html) {
  const tableMatch = html.match(/<table[\s\S]*?<\/table>/i);
  if (!tableMatch) return null;

  const rows = [];
  const trMatches = tableMatch[0].match(/<tr[\s\S]*?<\/tr>/gi) || [];
  for (const tr of trMatches) {
    const cells = [];
    const cellMatches = tr.match(/<(?:td|th)[^>]*>([\s\S]*?)<\/(?:td|th)>/gi) || [];
    for (const cell of cellMatches) {
      const text = cell
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/\s+/g, ' ')
        .trim();
      cells.push(text);
    }
    if (cells.length > 0) rows.push(cells);
  }
  return rows.length >= 2 ? rows : null;
}

function parsePlainTextLines(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('Could not find a structured closing-price table in the Word document.');
  }

  const header = lines[0];
  let splitter;
  if (header.includes('\t')) splitter = /\t+/;
  else if (header.includes('|')) splitter = /\s*\|\s*/;
  else if (header.includes(',')) splitter = /\s*,\s*/;
  else splitter = /\s{2,}/;

  const matrix = lines.map((line) =>
    line
      .split(splitter)
      .map((cell) => cell.trim())
      .filter(
        (cell, idx, arr) =>
          !(header.includes('|') && (idx === 0 || idx === arr.length - 1) && cell === '')
      )
  );

  return parseTableMatrix(matrix);
}

export async function parseBrowserStockFile(file) {
  const ext = getExtension(file?.name);
  if (!SUPPORTED_EXTENSIONS.has(ext)) {
    throw new Error(
      `Unsupported file format "${ext || 'unknown'}". Please upload .xlsx, .xls, .csv, .docx, or .doc.`
    );
  }

  if (!file || file.size === 0) {
    throw new Error('The uploaded file is empty (0 bytes).');
  }

  const arrayBuffer = await file.arrayBuffer();

  if (ext === '.xlsx' || ext === '.xls' || ext === '.csv') {
    let workbook;
    try {
      workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
    } catch {
      throw new Error('Unable to read the spreadsheet file. It may be corrupted or password-protected.');
    }

    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('The spreadsheet contains no worksheets.');
    }

    const sheet = workbook.Sheets[firstSheetName];
    const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: '' });
    return { ...parseTableMatrix(matrix), sourceType: ext.slice(1) };
  }

  if (ext === '.docx') {
    try {
      const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
      const htmlMatrix = extractHtmlTableMatrix(htmlResult.value || '');
      if (htmlMatrix) {
        return { ...parseTableMatrix(htmlMatrix), sourceType: 'docx' };
      }

      const textResult = await mammoth.extractRawText({ arrayBuffer });
      return { ...parsePlainTextLines(textResult.value || ''), sourceType: 'docx' };
    } catch (err) {
      throw new Error(
        err.message || 'Unable to parse the .docx file. Ensure it contains a valid price table.'
      );
    }
  }

  // Plain-text .doc fallback in browser
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const text = decoder.decode(arrayBuffer);
  if (text.trim() && !text.includes('\u0000')) {
    return { ...parsePlainTextLines(text), sourceType: 'doc' };
  }

  throw new Error(
    'Legacy binary .doc files require Word conversion in browser-only mode. Please save as .docx, .xlsx, or .csv.'
  );
}

export function downloadTemplateXlsx() {
  const sample = buildSampleDataset(120);
  const header = ['Date', ...sample.stockNames.map((s) => `${s} Close`)];
  const rows = sample.observations.map((obs) => [
    obs.date,
    ...sample.stockNames.map((s) => obs.prices[s]),
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet([header, ...rows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ClosingPrices');
  XLSX.writeFile(workbook, 'stock-prices-template.xlsx');
}
