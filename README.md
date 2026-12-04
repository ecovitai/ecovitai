# EcoVitAI

**The Tariff-to-Code & Grid-Flex Underwriting Engine for AI Infrastructure.**

Live platform: [https://ecovitai.com](https://ecovitai.com)

EcoVitAI compiles unstructured US state utility commission (PUC) large-load rate orders and Energy Service Agreements (ESAs) into deterministic Python cashflow state machines with line-level citation provenance, paired with public US EIA-930 hourly load and day-ahead forecast stress testing for 50–500 MW AI campus deals.

---

## Repository Layout

- `src/` — Next.js 15 + React 19 + Tailwind CSS v4 web application & interactive Single-Campus Underwriting Workbench (`npm run build` exports static assets to `out/`).
- `ecovit_tariffs/` — Compiled deterministic Python tariff modules mirroring each docket specification exposed in the `#clauses` UI inspector:
  - `dom_gs5.py` — Dominion Energy Virginia **Schedule GS-5** (`VA SCC PUR-2025-00058`, effective Jan 1, 2027)
  - `aep_oh_dct.py` — AEP Ohio **Schedule DCT** (`PUCO Case No. 24-0508-EL-ATA`)
  - `im_ip_large.py` — Indiana Michigan Power **Tariff I.P.** (`IURC Cause No. 46097`)
  - `ppl_pa_lp6.py` — PPL Electric Utilities **Rate Schedule LP-6** (`PA PUC R-2025-3057164`)
  - `fe_oh_dct.py` — FirstEnergy Ohio **Proposed DCT** (`PUCO Case No. 26-0697-EL-ATA`)
  - `ercot_ncen_lfl.py` — ERCOT North-Central **Large Flexible Load / 4CP** (`PUCT SB6`)
- `tests/` — `pytest` regression suite verifying every compiled statutory floor, early-exit ratchet, collateral posting rule, and battery-piercing boundary.

---

## Local Development & Verification

### 1. Run Python Tariff Verification Suite

```bash
python3 -m pytest tests
```

### 2. Build Static Web Bundle

```bash
npm install
npm run build
```

Static output is exported to `out/`.

---

## Public Data Provenance

All interactive schedules and regional load stress-test parameters rely strictly on public US state regulatory dockets and public US EIA-930 hourly balancing-authority telemetry (`PJM_DOM`, `PJM_AEP`, `PJM_RTO`, `ERCOT_NCEN`). No proprietary datasets are included.

## License

MIT — built on the [Tremor Solar](https://github.com/tremorlabs/template-solar) UI kit.
