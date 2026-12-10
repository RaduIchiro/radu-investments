# Radu Ichiro — Long-term investment portfolio

🇫🇷 [Lire en français](README.fr.md)

**Live site: https://radu-investments.vercel.app**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png">
  <img alt="Home page of the portfolio site" src="docs/preview-light.png">
</picture>

## What it is

A public showcase of my long-term investment portfolio at Interactive Brokers: **performance against the MSCI World**, allocation, every position with the thesis behind it, and the method I follow (5 to 10-year horizon, monthly contributions, diversified ETF core plus a smaller sleeve of growth companies).

> **No amounts are published**: only percentages and base-100 curves. This is not investment advice.

## Highlights

- Time-weighted return against the MSCI World (monthly contributions are not counted as gains)
- Base-100 performance chart (1 month, 3 months, since inception), allocation bars, positions with their theses
- Data rebuilt each month from raw IBKR exports by a script, then checked by automated tests before going live
- Bilingual (EN / FR), night and day themes, hand-made SVG charts with no chart library
- Accessible: text summary and data table for screen readers, reduced-motion support

## Built with

![React](https://img.shields.io/badge/React_18-0b1510?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-0b1510?style=flat-square&logo=typescript&logoColor=3178C6) ![Vite](https://img.shields.io/badge/Vite_6-0b1510?style=flat-square&logo=vite&logoColor=646CFF) ![SVG](https://img.shields.io/badge/Hand--made_SVG_charts-0b1510?style=flat-square&logo=svg&logoColor=FFB13B) ![Interactive Brokers](https://img.shields.io/badge/Data-Interactive_Brokers-0b1510?style=flat-square) ![Vercel](https://img.shields.io/badge/Vercel-0b1510?style=flat-square&logo=vercel&logoColor=white) ![Claude Code](https://img.shields.io/badge/Built_with_Claude_Code-0b1510?style=flat-square&logo=claude&logoColor=D97757)

## Run it locally

Requires Node.js 22.12 or newer.

```bash
npm ci        # install the exact dependency versions
npm run dev   # local server on http://localhost:5173
npm run build # checks the data, runs the tests, then builds
```

The monthly data update is described in [UPDATE.md](UPDATE.md). Every push to `main` is deployed automatically by Vercel.

The full technical documentation (data, structure, deployment, security) is in the [French README](README.fr.md).
