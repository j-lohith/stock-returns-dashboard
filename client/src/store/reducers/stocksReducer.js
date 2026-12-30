import * as types from '../actions/actionTypes';

const initialState = {
  dataset: null,
  dbConnected: false,
  loading: false,
  mutating: false,
  error: null,
  lastSyncedAt: null,
};

export default function stocksReducer(state = initialState, action) {
  switch (action.type) {
    case types.GET_ACTIVE_DATASET:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case types.UPLOAD_DATASET_FILE:
    case types.LOAD_SAMPLE_DATASET:
    case types.APPEND_TRADING_ROW:
      return {
        ...state,
        mutating: true,
        error: null,
      };

    case types.GET_ACTIVE_DATASET_RESPONSE:
      return {
        ...state,
        loading: false,
        dataset: action.payload.error ? state.dataset : action.payload.dataset,
        dbConnected: action.payload.dbConnected ?? state.dbConnected,
        error: action.payload.error || null,
        lastSyncedAt: action.payload.error ? state.lastSyncedAt : new Date().toISOString(),
      };

    case types.UPLOAD_DATASET_FILE_RESPONSE:
    case types.LOAD_SAMPLE_DATASET_RESPONSE:
    case types.APPEND_TRADING_ROW_RESPONSE:
    case types.UPDATE_RETURN_PERIODS_RESPONSE:
      return {
        ...state,
        mutating: false,
        dataset: action.payload.error ? state.dataset : action.payload.dataset,
        dbConnected: action.payload.dbConnected ?? state.dbConnected,
        error: action.payload.error || null,
        lastSyncedAt: action.payload.error ? state.lastSyncedAt : new Date().toISOString(),
      };

    case types.RESET_DATASET:
      return {
        ...initialState,
      };

    case types.CLEAR_DATASET_ERROR:
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}
