import { all, fork } from 'redux-saga/effects';
import { watchStocksSagas } from './stocksSaga';

export function* rootSaga() {
  yield all([fork(watchStocksSagas)]);
}
