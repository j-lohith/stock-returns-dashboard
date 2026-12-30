import React, { useCallback } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import ActionButton from '../../components/customComponents/actionButton/ActionButton';
import heroTerminalImg from '../../assets/images/hero-terminal.svg';
import styles from './landing.module.scss';

const STATIC_PREVIEW_ROWS = [
  {
    stock: 'Stock A',
    close: '132.80',
    r30: { text: '+16.89%', tone: 'positive' },
    r60: { text: '+34.97%', tone: 'positive' },
    r90: { text: '+49.96%', tone: 'positive' },
  },
  {
    stock: 'Stock B',
    close: '88.15',
    r30: { text: '-6.77%', tone: 'negative' },
    r60: { text: '-10.66%', tone: 'flat' },
    r90: { text: '-11.78%', tone: 'flat' },
  },
  {
    stock: 'Stock C',
    close: '229.40',
    r30: { text: '+3.05%', tone: 'flat' },
    r60: { text: '+14.13%', tone: 'flat' },
    r90: { text: '+24.90%', tone: 'positive' },
  },
  {
    stock: 'Stock D',
    close: '61.20',
    r30: { text: '-0.80%', tone: 'flat' },
    r60: { text: '-17.10%', tone: 'negative' },
    r90: { text: '-22.50%', tone: 'negative' },
  },
];

const Landing = React.memo(function Landing({ onOpenDashboard, onLaunchSample }) {
  const handleOpenDashboard = useCallback(() => {
    onOpenDashboard();
  }, [onOpenDashboard]);

  const handleLaunchSample = useCallback(() => {
    onLaunchSample();
  }, [onLaunchSample]);

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <header className={styles.topRow}>
          <div className={styles.topLeft}>
            <div data-brand="mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="7" fill="#0F4C81" />
                <path
                  d="M6 19.5L11.2 14.3L14.8 17.2L22 9.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="22" cy="9.5" r="2" fill="#34D399" />
              </svg>
            </div>
            <div>
              <strong>EquiPulse</strong>
              <span>Cumulative Returns Terminal</span>
            </div>
          </div>

          <div className={styles.topRight}>
            <span data-pill="engine">
              <CheckCircle2 size={13} />
              100% Browser-Side Engine
            </span>
            <ActionButton
              onClick={handleOpenDashboard}
              icon={<ArrowRight size={15} />}
            >
              Open Live Dashboard
            </ActionButton>
          </div>
        </header>

        <main className={styles.middleRow}>
          <div className={styles.middleCenter}>
            <section data-section="hero">
              <div data-col="copy">
                <span data-eyebrow="true">LEVEL 2 FINANCIAL ANALYTICS</span>
                <h1>Trading-Session Cumulative Returns, Verified in Seconds.</h1>
                <p>
                  Upload daily closing-price sheets in <strong>.xlsx</strong>,{' '}
                  <strong>.xls</strong>, <strong>.csv</strong>, or{' '}
                  <strong>.docx</strong>. EquiPulse automatically sorts sessions oldest → newest,
                  enforces strict 31 / 61 / 91 observation rules, and renders live 30-, 60-, and
                  90-day returns directly in your browser.
                </p>
                <div data-actions="hero">
                  <ActionButton
                    onClick={handleOpenDashboard}
                    icon={<ArrowRight size={15} />}
                  >
                    Upload File & Analyze
                  </ActionButton>
                  <ActionButton
                    variant="secondary"
                    onClick={handleLaunchSample}
                    icon={<Sparkles size={15} />}
                  >
                    Preview 120-Session Sample
                  </ActionButton>
                </div>
              </div>

              <div data-col="visual">
                <img
                  src={heroTerminalImg}
                  alt="EquiPulse multi-stock cumulative return trajectory preview"
                />
              </div>
            </section>

            <section data-section="preview">
              <div data-header="section">
                <div>
                  <h2>Expected Output Snapshot</h2>
                  <p>
                    Illustrative 4-stock return matrix showing signed percentage deltas across
                    30-, 60-, and 90-session horizons.
                  </p>
                </div>
                <span data-badge="static">Static Reference Preview</span>
              </div>

              <div data-table="wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th data-align="right">Latest Close</th>
                      <th data-align="right">30-session return</th>
                      <th data-align="right">60-session return</th>
                      <th data-align="right">90-session return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STATIC_PREVIEW_ROWS.map((row) => (
                      <tr key={row.stock}>
                        <td>
                          <strong>{row.stock}</strong>
                        </td>
                        <td data-align="right" data-numeric="true">
                          {row.close}
                        </td>
                        {[row.r30, row.r60, row.r90].map((cell, idx) => (
                          <td key={idx} data-align="right">
                            <span data-tone={cell.tone} data-numeric="true">
                              {!cell.text.startsWith('-') ? (
                                <TrendingUp size={13} />
                              ) : (
                                <TrendingDown size={13} />
                              )}
                              {cell.text}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section data-section="features">
              <article>
                <div data-icon="box">
                  <FileSpreadsheet size={20} />
                </div>
                <h3>Spreadsheet &amp; Word Ingestion</h3>
                <p>
                  Reads Excel workbooks (<code>.xlsx</code>, <code>.xls</code>),{' '}
                  <code>.csv</code> files, and structured Word tables (<code>.docx</code>)
                  instantly in-browser with zero server round-trips.
                </p>
              </article>

              <article>
                <div data-icon="box">
                  <ShieldCheck size={20} />
                </div>
                <h3>Strict N + 1 Lookback Guard</h3>
                <p>
                  30-session requires ≥ 31 rows, 60-session ≥ 61, and 90-session ≥ 91. Never
                  silently substitutes row 1 when history is insufficient.
                </p>
              </article>

              <article>
                <div data-icon="box">
                  <Layers size={20} />
                </div>
                <h3>Live Session Recalculation</h3>
                <p>
                  Append or edit closing prices directly in the dashboard and watch returns,
                  charts, and local browser persistence update immediately.
                </p>
              </article>

              <article>
                <div data-icon="box">
                  <FileText size={20} />
                </div>
                <h3>Audit-Ready Transparency</h3>
                <p>
                  Every return cell displays the exact base-to-latest closing price pair and
                  lookback date so every number is verifiable at a glance.
                </p>
              </article>
            </section>
          </div>
        </main>

        <footer className={styles.bottomRow}>
          <div className={styles.bottomLeft}>
            <span>EquiPulse · Client-Side Stock Returns Dashboard</span>
          </div>
          <div className={styles.bottomRight}>
            <span>Supports .xlsx · .xls · .csv · .docx</span>
          </div>
        </footer>
      </div>
    </div>
  );
});

export default Landing;
