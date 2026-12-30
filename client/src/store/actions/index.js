import * as types from './actionTypes';

export const getActiveDataset = (payload = {}) => ({
  type: types.GET_ACTIVE_DATASET,
  payload,
});

export const uploadDatasetFile = (payload) => ({
  type: types.UPLOAD_DATASET_FILE,
  payload,
});

export const loadSampleDataset = (payload = {}) => ({
  type: types.LOAD_SAMPLE_DATASET,
  payload,
});

export const appendTradingRow = (payload) => ({
  type: types.APPEND_TRADING_ROW,
  payload,
});

export const updateReturnPeriods = (payload) => ({
  type: types.UPDATE_RETURN_PERIODS,
  payload,
});

export const resetDataset = () => ({
  type: types.RESET_DATASET,
});

export const clearDatasetError = () => ({
  type: types.CLEAR_DATASET_ERROR,
});
