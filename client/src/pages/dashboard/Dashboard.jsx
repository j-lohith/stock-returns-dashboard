import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Activity,
  ArrowLeft,
  Database,
  Download,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  appendTradingRow,
  clearDatasetError,
  getActiveDataset,
  loadSampleDataset,
  resetDataset,
  updateReturnPeriods,
  uploadDatasetFile,
} from '../../store/actions';
// Browser-side template download
import { downloadTemplateXlsx } from '../../utils/fileParserService';
import { formatTimestamp } from '../../utils/formatters';
import ActionButton from '../../components/customComponents/actionButton/ActionButton';
import FileDropzone from '../../components/customComponents/fileDropzone/FileDropzone';
import MetricCard from '../../components/customComponents/metricCard/MetricCard';
import StatusBanner from '../../components/customComponents/statusBanner/StatusBanner';
import ReturnsTable from '../../components/uiComponents/returnsTable/ReturnsTable';
import PriceTrendChart from '../../components/uiComponents/priceTrendChart/PriceTrendChart';
import SourceDataTable from '../../components/uiComponents/sourceDataTable/SourceDataTable';
import LiveSessionEditor from '../../components/uiComponents/liveSessionEditor/LiveSessionEditor';
import FormulaReference from '../../components/uiComponents/formulaReference/FormulaReference';
import styles from './dashboard.module.scss';

export default function Dashboard({ onBackToLanding }) {
  const dispatch = useDispatch();
  const { dataset, loading, mutating, error, lastSyncedAt } = useSelector(
    (state) => state.stocks
  );
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    dispatch(getActiveDataset());
  }, [dispatch]);

  const handleRefresh = useCallback(() => {
    setNotice(null);
    dispatch(resetDataset());
  }, [dispatch]);

  const handleFileSelected = useCallback(
    (file) => {
      setNotice(null);
      dispatch(
        uploadDatasetFile({
          file,
          callback: {
            success: (saved) => {
              setNotice({
                tone: 'success',
                title: 'File Imported & Calculated',
                message: `Loaded "${saved.name}" (${saved.summary.totalObservations} trading sessions).`,
              });
            },
          },
        })
      );
    },
    [dispatch]
  );

  const handleLoadSample = useCallback(
    (sessions) => {
      setNotice(null);
      dispatch(
        loadSampleDataset({
          sessions,
          callback: {
            success: (saved) => {
              setNotice({
                tone: sessions === 90 ? 'warning' : 'success',
                title:
                  sessions === 90
                    ? '90-Session Edge Case Loaded'
                    : '120-Session Sample Loaded',
                message:
                  sessions === 90
                    ? 'Loaded 90 trading sessions: 30- and 60-session returns are active; 90-session return is blocked because it requires 91 observations.'
                    : `Loaded "${saved.name}" with ${saved.summary.totalObservations} trading sessions.`,
              });
            },
          },
        })
      );
    },
    [dispatch]
  );

  const handleAppendRow = useCallback(
    ({ date, prices }) => {
      setNotice(null);
      dispatch(
        appendTradingRow({
          date,
          prices,
          callback: {
            success: (saved) => {
              setNotice({
                tone: 'success',
                title: 'Live Calculation Updated',
                message: `Saved session ${date}. Dashboard now reflects ${saved.summary.totalObservations} trading sessions.`,
              });
            },
          },
        })
      );
    },
    [dispatch]
  );

  const handleUpdatePeriods = useCallback(
    (periods) => {
      setNotice(null);
      dispatch(
        updateReturnPeriods({
          periods,
          callback: {
            success: (saved) => {
              setNotice({
                tone: 'success',
                title: 'Lookback Days Updated',
                message: `Recalculated cumulative returns for ${saved.periods.join(', ')}-session periods.`,
              });
            },
          },
        })
      );
    },
    [dispatch]
  );

  const handleDismissError = useCallback(() => {
    dispatch(clearDatasetError());
  }, [dispatch]);

  const handleDismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const handleDownloadTemplate = useCallback(() => {
    downloadTemplateXlsx();
  }, []);

  const latestPricesMap = useMemo(() => {
    if (!dataset?.observations?.length) return {};
    return dataset.observations[dataset.observations.length - 1].prices || {};
  }, [dataset]);

  const topPerformer = useMemo(() => {
    if (!dataset?.stocks?.length) return null;
    const targetPeriod = dataset.stocks[0]?.returns?.[90]?.available ? 90 : 30;
    let best = null;
    for (const item of dataset.stocks) {
      const ret = item.returns?.[targetPeriod];
      if (ret?.available && (!best || ret.value > best.value)) {
        best = { stock: item.stock, period: targetPeriod, ...ret };
      }
    }
    return best;
  }, [dataset]);

  const busy = loading || mutating;

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <header className={styles.topRow}>
          <div className={styles.topLeft}>
            <div data-brand="mark" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="7" fill="#0F4C81" />
                <path
                  d="M6 19L11.5 13.5L15.5 16.5L22 9"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="22" cy="9" r="2.2" fill="#34D399" />
              </svg>
            </div>
            <div>
              <h1>EquiPulse Returns Terminal</h1>
              <p>30-, 60-, and 90-Trading-Session Cumulative Stock Returns</p>
            </div>
          </div>

          <div className={styles.topRight}>
            {onBackToLanding ? (
              <ActionButton
                variant="ghost"
                onClick={onBackToLanding}
                icon={<ArrowLeft size={14} />}
              >
                Overview
              </ActionButton>
            ) : null}
            <span data-status="online">
              <Database size={13} />
              Browser Engine · Session Only
            </span>
            <ActionButton
              variant="secondary"
              onClick={handleDownloadTemplate}
              icon={<Download size={14} />}
            >
              Sample .xlsx
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={handleRefresh}
              disabled={busy}
              icon={<RefreshCw size={14} />}
            >
              Refresh Live
            </ActionButton>
          </div>
        </header>

        <main className={styles.middleRow}>
          <div className={styles.middleCenter}>
            {error ? (
              <StatusBanner
                tone="error"
                title="Data Validation or File Error"
                message={error}
                onDismiss={handleDismissError}
              />
            ) : null}

            {notice ? (
              <StatusBanner
                tone={notice.tone}
                title={notice.title}
                message={notice.message}
                onDismiss={handleDismissNotice}
              />
            ) : null}

            <section data-section="upload-panel">
              <FileDropzone onFileSelected={handleFileSelected} disabled={busy} />
              <div data-slot="sample-actions">
                <span>Quick test datasets:</span>
                <ActionButton
                  variant="ghost"
                  disabled={busy}
                  onClick={() => handleLoadSample(120)}
                  icon={<Sparkles size={14} />}
                >
                  Load 120-Session Sample (All Periods)
                </ActionButton>
                <ActionButton
                  variant="ghost"
                  disabled={busy}
                  onClick={() => handleLoadSample(90)}
                  icon={<Activity size={14} />}
                >
                  Test 90-Row Edge Case (Insufficient 90D)
                </ActionButton>
              </div>
            </section>

            {dataset ? (
              <>
                <section data-grid="kpis">
                  <MetricCard
                    label="Source File"
                    value={dataset.sourceType.toUpperCase()}
                    subtitle={dataset.name}
                    tone="accent"
                  />
                  <MetricCard
                    label="Trading Sessions"
                    value={dataset.summary.totalObservations}
                    subtitle={`${dataset.summary.earliestDate} → ${dataset.summary.latestDate}`}
                    tone="neutral"
                  />
                  <MetricCard
                    label="Tracked Equities"
                    value={dataset.stockNames.length}
                    subtitle={dataset.stockNames.join(' · ')}
                    tone="neutral"
                  />
                  <MetricCard
                    label={
                      topPerformer
                        ? `Top ${topPerformer.period}-Session`
                        : 'Top Performer'
                    }
                    value={topPerformer ? topPerformer.formatted : '—'}
                    subtitle={
                      topPerformer
                        ? `${topPerformer.stock} (${topPerformer.baseDate} → ${topPerformer.latestDate})`
                        : 'Awaiting sufficient sessions'
                    }
                    tone={topPerformer?.value >= 0 ? 'positive' : 'warning'}
                  />
                </section>

                <ReturnsTable
                  stocks={dataset.stocks}
                  summary={dataset.summary}
                  datasetName={dataset.name}
                  sourceType={dataset.sourceType}
                  onUpdatePeriods={handleUpdatePeriods}
                />

                <PriceTrendChart
                  observations={dataset.observations}
                  stockNames={dataset.stockNames}
                />

                <SourceDataTable
                  observations={dataset.observations}
                  stockNames={dataset.stockNames}
                />

                <LiveSessionEditor
                  stockNames={dataset.stockNames}
                  latestDate={dataset.summary.latestDate}
                  latestPrices={latestPricesMap}
                  onSubmitRow={handleAppendRow}
                  disabled={busy}
                />

                <FormulaReference summary={dataset.summary} />
              </>
            ) : (
              <section data-section="empty-state">
                <h2>No Market Dataset Loaded Yet</h2>
                <p>
                  Upload an Excel (<code>.xlsx</code>, <code>.xls</code>), CSV (<code>.csv</code>),
                  or Word (<code>.docx</code>, <code>.doc</code>) file containing{' '}
                  <strong>Date</strong> and <strong>Stock A–D Closing Prices</strong>, or load a
                  sample dataset above to inspect live cumulative returns.
                </p>
              </section>
            )}
          </div>
        </main>

        <footer className={styles.bottomRow}>
          <div className={styles.bottomLeft}>
            <span>EquiPulse MERN Stock Returns Dashboard · Strict N+1 Trading-Session Engine</span>
          </div>
          <div className={styles.bottomRight}>
            <span data-numeric="true">
              Last Synced: {formatTimestamp(lastSyncedAt)}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
