# EquiPulse — Stock Returns Dashboard

A production-ready React + Redux-Saga application that computes **30-, 60-, and 90-trading-session cumulative returns** (or custom lookback day intervals) directly in the browser from uploaded `.xlsx`, `.xls`, `.csv`, or `.docx` closing-price files.

## Key Features
- **Financial Formula:** `((Latest Closing Price ÷ Closing Price N Trading Sessions Ago) − 1) × 100`
- **Strict `N + 1` Observation Guard:** 30-session requires ≥ 31 rows, 60-session ≥ 61, 90-session ≥ 91.
- **Period Threshold Color Coding:**
  - **30D:** `> +5%` Green · `< -5%` Red · `-5% to +5%` Black
  - **60D:** `> +15%` Green · `< -15%` Red · `-15% to +15%` Black
  - **90D:** `> +20%` Green · `< -20%` Red · `-20% to +20%` Black
- **Session-Only State:** Uploaded datasets clear automatically on page refresh or navigating back to Overview.

## Local Development
```bash
cd client
npm install
npm run dev
```
