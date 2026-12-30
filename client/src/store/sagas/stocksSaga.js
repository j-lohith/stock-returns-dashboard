import { call, put, select, takeLatest } from 'redux-saga/effects';
import * as types from '../actions/actionTypes';
import { parseBrowserStockFile } from '../../utils/fileParserService';
import {
  calculateCumulativeReturns,
  normalizePeriods,
  validateAndSortObservations,
} from '../../utils/returnCalculator';
import { buildSampleDataset } from '../../utils/sampleDataService';

const STORAGE_KEY = 'equipulse_active_dataset_v1';

function buildClientDataset({ name, sourceType, stockNames, observations, periods }) {
  const sortedObservations = validateAndSortObservations(observations, stockNames);
  const computed = calculateCumulativeReturns(sortedObservations, stockNames, periods);

  return {
    id: `local-${Date.now()}`,
    name,
    sourceType,
    stockNames,
    uploadedAt: new Date().toISOString(),
    observations: sortedObservations,
    ...computed,
  };
}

function clearLegacyStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function extractErrorMessage(err, fallback) {
  return err?.message || fallback;
}

function* fetchActiveDatasetWorker(action) {
  const { callback } = action.payload || {};
  try {
    yield call(clearLegacyStorage);
    const current = yield select((state) => state.stocks.dataset);
    yield put({
      type: types.GET_ACTIVE_DATASET_RESPONSE,
      payload: {
        dataset: current || null,
      },
    });
    callback?.success?.(current || null);
  } catch (err) {
    const message = extractErrorMessage(err, 'Failed to load dataset.');
    yield put({
      type: types.GET_ACTIVE_DATASET_RESPONSE,
      payload: { error: message },
    });
    callback?.failure?.(message);
  }
}

function* uploadDatasetFileWorker(action) {
  const { file, callback } = action.payload || {};
  try {
    const current = yield select((state) => state.stocks.dataset);
    const parsed = yield call(parseBrowserStockFile, file);
    const dataset = buildClientDataset({
      name: file.name,
      sourceType: parsed.sourceType,
      stockNames: parsed.stockNames,
      observations: parsed.observations,
      periods: current?.periods,
    });

    yield put({
      type: types.UPLOAD_DATASET_FILE_RESPONSE,
      payload: { dataset },
    });
    callback?.success?.(dataset);
  } catch (err) {
    const message = extractErrorMessage(err, 'Failed to upload and parse file.');
    yield put({
      type: types.UPLOAD_DATASET_FILE_RESPONSE,
      payload: { error: message },
    });
    callback?.failure?.(message);
  }
}

function* loadSampleDatasetWorker(action) {
  const { sessions = 120, callback } = action.payload || {};
  try {
    const current = yield select((state) => state.stocks.dataset);
    const sample = buildSampleDataset(sessions);
    const dataset = buildClientDataset({ ...sample, periods: current?.periods });

    yield put({
      type: types.LOAD_SAMPLE_DATASET_RESPONSE,
      payload: { dataset },
    });
    callback?.success?.(dataset);
  } catch (err) {
    const message = extractErrorMessage(err, 'Failed to load sample dataset.');
    yield put({
      type: types.LOAD_SAMPLE_DATASET_RESPONSE,
      payload: { error: message },
    });
    callback?.failure?.(message);
  }
}

function* appendTradingRowWorker(action) {
  const { date, prices, callback } = action.payload || {};
  try {
    const current = yield select((state) => state.stocks.dataset);
    if (!current) {
      throw new Error('No active dataset found. Upload a file or load sample data first.');
    }

    const existingRows = (current.observations || []).filter(
      (row) => row.date !== String(date).trim()
    );
    existingRows.push({
      date: String(date).trim(),
      prices,
    });

    const dataset = buildClientDataset({
      name: current.name,
      sourceType: current.sourceType,
      stockNames: current.stockNames,
      observations: existingRows,
      periods: current.periods,
    });

    yield put({
      type: types.APPEND_TRADING_ROW_RESPONSE,
      payload: { dataset },
    });
    callback?.success?.(dataset);
  } catch (err) {
    const message = extractErrorMessage(err, 'Failed to update trading-session row.');
    yield put({
      type: types.APPEND_TRADING_ROW_RESPONSE,
      payload: { error: message },
    });
    callback?.failure?.(message);
  }
}

function* updateReturnPeriodsWorker(action) {
  const { periods, callback } = action.payload || {};
  try {
    const current = yield select((state) => state.stocks.dataset);
    const normalized = normalizePeriods(periods);
    if (!current) {
      throw new Error('No active dataset loaded to recalculate.');
    }

    const dataset = buildClientDataset({
      name: current.name,
      sourceType: current.sourceType,
      stockNames: current.stockNames,
      observations: current.observations,
      periods: normalized,
    });

    yield put({
      type: types.UPDATE_RETURN_PERIODS_RESPONSE,
      payload: { dataset },
    });
    callback?.success?.(dataset);
  } catch (err) {
    const message = extractErrorMessage(err, 'Invalid trading-day periods.');
    yield put({
      type: types.UPDATE_RETURN_PERIODS_RESPONSE,
      payload: { error: message },
    });
    callback?.failure?.(message);
  }
}

export function* watchStocksSagas() {
  yield takeLatest(types.GET_ACTIVE_DATASET, fetchActiveDatasetWorker);
  yield takeLatest(types.UPLOAD_DATASET_FILE, uploadDatasetFileWorker);
  yield takeLatest(types.LOAD_SAMPLE_DATASET, loadSampleDatasetWorker);
  yield takeLatest(types.APPEND_TRADING_ROW, appendTradingRowWorker);
  yield takeLatest(types.UPDATE_RETURN_PERIODS, updateReturnPeriodsWorker);
}
