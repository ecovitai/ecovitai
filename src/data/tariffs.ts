export type ZoneId = "PJM_DOM" | "PJM_AEP" | "PJM_RTO" | "ERCOT_NCEN"

export type TariffClause = {
  id: string
  label: string
  docketRef: string
  verbatimExcerpt: string
  pythonCode: string
  unitTest: string
  sha256: string
}

export type TariffSchedule = {
  id: string
  name: string
  shortName: string
  zone: ZoneId
  state: string
  market: string
  docket: string
  orderDate: string
  effective: string
  tableTerm: string
  tableFloor: string
  accentBg: string
  thresholdMw: number
  rampYears: number
  postRampYears: number
  totalTermYears: number
  minTdPct: number
  postRampMinTdPct?: number
  interruptibleDiscount?: number
  minGenPct: number
  fourCpAvoidancePct?: number
  slidingFormula?: boolean
  tdRatePerMwYr: number
  genRatePerMwYr: number
  energyRatePerMwh: number
  earliestExitYear: number
  exitFeeCapMonths: number
  exitRuleType: "remaining_full_term" | "window_plus_fee" | "capped_months"
  collateralPerMw: number
  collateralNote: string
  clauses: TariffClause[]
}

export type ZoneProfile = {
  id: ZoneId
  name: string
  curtailSteps: number[]
  hoursPerYr: number[]
  headroomGainPct: number[]
  maxConsecHours: number[]
  bess4hUnservedMwhPerMw: number[]
  bess8hUnservedMwhPerMw: number[]
  dayAheadSurpriseEventsYr: number[]
  winterFlipNote: string
  pureCurtailAvoidedMef: number
  bess4hAefDelta: number
  bess4hMefDelta: number
  carbonNote: string
}

export const TARIFF_SCHEDULES: TariffSchedule[] = [
  {
    id: "DOM_GS5",
    name: "Dominion Energy Virginia — Schedule GS-5",
    shortName: "Dominion VA · GS-5",
    zone: "PJM_DOM",
    state: "VA",
    market: "Vertically Integrated",
    docket: "VA SCC Case No. PUR-2025-00058",
    orderDate: "2025-11-25",
    effective: "2027-01-01 (≥25 MW & ≥75% LF)",
    tableTerm: "14 yrs (4 + 10)",
    tableFloor: "85% T&D · 60% Gen",
    accentBg: "bg-orange-500",
    thresholdMw: 25,
    rampYears: 4,
    postRampYears: 10,
    totalTermYears: 14,
    minTdPct: 0.85,
    minGenPct: 0.60,
    tdRatePerMwYr: 110103,
    genRatePerMwYr: 120147,
    energyRatePerMwh: 46.0,
    earliestExitYear: 1,
    exitFeeCapMonths: 168,
    exitRuleType: "remaining_full_term",
    collateralPerMw: 1500000,
    collateralNote: "~$1.50M/MW non-IG credit deposit + CLOA upgrade security",
    clauses: [
      {
        id: "ratchet",
        label: "Minimum Billing Demand",
        docketRef: "VA SCC PUR-2025-00058 · Schedule GS-5 §II.B",
        verbatimExcerpt:
          "For customers with contracted demand ≥25 MW and ≥75% load factor, monthly billing demand shall not be less than 85% of contracted Transmission & Distribution demand plus 60% of contracted Generation demand over the 14-year minimum term (4-year ramp + 10-year post-ramp).",
        pythonCode: `def compute_gs5_annual_floor(
    contract_mw: float,
    realized_mw: float,
    td_rate: float = 110_103.0,
    gen_rate: float = 120_147.0,
) -> dict[str, float]:
    """Compiled from VA SCC Case No. PUR-2025-00058."""
    billed_td_mw = max(realized_mw, 0.85 * contract_mw)
    billed_gen_mw = max(realized_mw, 0.60 * contract_mw)
    actual_floor = realized_mw * (td_rate + gen_rate)
    contract_floor = billed_td_mw * td_rate + billed_gen_mw * gen_rate
    return {
        "billed_usd": contract_floor,
        "unutilized_wedge_usd": max(0.0, contract_floor - actual_floor),
    }`,
        unitTest:
          "assert compute_gs5_annual_floor(100.0, 65.0)['unutilized_wedge_usd'] == 2_202_060.0",
        sha256: "e8a4f19c...92d1b04a",
      },
      {
        id: "exit",
        label: "14-Year Exit Liability",
        docketRef: "VA SCC PUR-2025-00058 · Term & Termination §IV",
        verbatimExcerpt:
          "Early unilateral termination prior to expiration of the 14-year initial term obligates the customer to pay the unexpired remainder of minimum monthly demand charges (85% T&D + 60% Generation), subject to mitigation only if replacement GS-5 load absorbs the substation capacity.",
        pythonCode: `def compute_gs5_exit_npv(
    contract_mw: float,
    exit_year: int,
    total_term: int = 14,
    wacc: float = 0.07,
) -> float:
    """Discounted termination wedge under Schedule GS-5."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0.0
    annual_min = contract_mw * (0.85 * 110_103.0 + 0.60 * 120_147.0)
    return sum(
        annual_min / ((1.0 + wacc) ** yr)
        for yr in range(exit_year + 1, total_term + 1)
    )`,
        unitTest: "assert round(compute_gs5_exit_npv(100.0, 6) / 1e6, 2) == 65.92",
        sha256: "b71c309e...4f8a221c",
      },
      {
        id: "collateral",
        label: "Credit Security Posting",
        docketRef: "VA SCC PUR-2025-00058 · Creditworthiness §VI",
        verbatimExcerpt:
          "Entities lacking qualifying investment-grade credit ratings must post liquid collateral (~$1.5M per contracted MW) alongside Construction & Long-Lead Equipment Agreement (CLOA) security for dedicated transmission upgrades prior to energization.",
        pythonCode: `def compute_gs5_collateral(
    contract_mw: float,
    is_investment_grade: bool = False,
) -> float:
    """Upfront LOC / cash collateral requirement under GS-5."""
    if is_investment_grade:
        return 0.0
    return contract_mw * 1_500_000.0`,
        unitTest: "assert compute_gs5_collateral(100.0, False) == 150_000_000.0",
        sha256: "91d20a44...3c77e190",
      },
    ],
  },
  {
    id: "AEP_OH_DCT",
    name: "AEP Ohio — Schedule DCT (Data Center Tariff)",
    shortName: "AEP Ohio · DCT",
    zone: "PJM_AEP",
    state: "OH",
    market: "Restructured Delivery",
    docket: "PUCO Case No. 24-0508-EL-ATA",
    orderDate: "2025-07-09",
    effective: "Effective 2025-07 (>25 MW)",
    tableTerm: "12 yrs (4 + 8)",
    tableFloor: "82.5–85% T&D (sliding)",
    accentBg: "bg-amber-500",
    thresholdMw: 25,
    rampYears: 4,
    postRampYears: 8,
    totalTermYears: 12,
    minTdPct: 0.85,
    minGenPct: 0.0,
    slidingFormula: true,
    tdRatePerMwYr: 154204,
    genRatePerMwYr: 120147,
    energyRatePerMwh: 48.5,
    earliestExitYear: 9,
    exitFeeCapMonths: 36,
    exitRuleType: "window_plus_fee",
    collateralPerMw: 600000,
    collateralNote: "Liquid collateral covering 50%–100% of exit obligation",
    clauses: [
      {
        id: "ratchet",
        label: "Sliding Demand Floor",
        docketRef: "PUCO Case No. 24-0508-EL-ATA · Schedule DCT §3",
        verbatimExcerpt:
          "Post-ramp minimum billing demand follows a piecewise floor: for 25–75 MW, 15 MW + 0.85*(C − 25); for >75 MW, min(0.85*C, 57.5 MW + 1.0*(C − 75)), which sets an effective 82.5% floor at 100 MW and 85% above 175 MW.",
        pythonCode: `def compute_aep_dct_min_mw(contract_mw: float, in_ramp: bool = False) -> float:
    """Piecewise sliding minimum demand floor from PUCO 24-0508-EL-ATA."""
    if in_ramp:
        return 0.85 * contract_mw
    if contract_mw <= 25.0:
        return 0.85 * contract_mw
    if contract_mw <= 75.0:
        return 15.0 + 0.85 * (contract_mw - 25.0)
    return min(0.85 * contract_mw, 57.5 + 1.0 * (contract_mw - 75.0))`,
        unitTest: "assert compute_aep_dct_min_mw(100.0, False) == 82.5",
        sha256: "4f9b77c2...19e3a812",
      },
      {
        id: "exit",
        label: "Yr-9 Window + 36-Mo Fee",
        docketRef: "PUCO Case No. 24-0508-EL-ATA · Termination §6",
        verbatimExcerpt:
          "Unilateral exit without penalty is barred prior to completion of 5 post-ramp years (Year 9). Early exit requires paying minimum T&D charges through the Year-9 exit window plus a 36-month exit fee, capped at the remaining 12-year contract.",
        pythonCode: `def compute_aep_dct_exit_months(exit_year: int, total_term: int = 12) -> int:
    """Computes remaining minimum-charge months owed upon early exit."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    remaining_months = (total_term - exit_year) * 12
    months_to_window = max(0, (9 - exit_year) * 12)
    return min(remaining_months, months_to_window + 36)`,
        unitTest: "assert compute_aep_dct_exit_months(6) == 72",
        sha256: "c104d2b8...88a1e721",
      },
      {
        id: "assign",
        label: "25% Capacity Assignment",
        docketRef: "PUCO Case No. 24-0508-EL-ATA · Assignment §8",
        verbatimExcerpt:
          "Customers may assign up to 25% of contracted capacity to another qualifying Schedule DCT load at the same delivery node, reducing stranded exposure if an AI tenant scales back.",
        pythonCode: `def compute_net_stranded_after_assignment(
    gross_exit_usd: float,
    assignable_share: float = 0.25,
    mitigation_fill: float = 1.0,
) -> float:
    """Applies the 25% secondary assignment cap."""
    offset = gross_exit_usd * assignable_share * mitigation_fill
    return max(0.0, gross_exit_usd - offset)`,
        unitTest: "assert compute_net_stranded_after_assignment(100.0, 0.25, 1.0) == 75.0",
        sha256: "7a31ef50...64b0c91e",
      },
    ],
  },
  {
    id: "IM_IP_LARGE",
    name: "Indiana Michigan Power — Tariff I.P. Large Load",
    shortName: "I&M (AEP) · Tariff I.P.",
    zone: "PJM_AEP",
    state: "IN",
    market: "Vertically Integrated FRR",
    docket: "IURC Cause No. 46097",
    orderDate: "2025-02-19",
    effective: "Effective 2025-03 (≥70 MW)",
    tableTerm: "17 yrs (5 + 12)",
    tableFloor: "80% T&D · 80% Gen",
    accentBg: "bg-indigo-500",
    thresholdMw: 70,
    rampYears: 5,
    postRampYears: 12,
    totalTermYears: 17,
    minTdPct: 0.80,
    minGenPct: 0.80,
    tdRatePerMwYr: 154204,
    genRatePerMwYr: 120147,
    energyRatePerMwh: 45.0,
    earliestExitYear: 1,
    exitFeeCapMonths: 60,
    exitRuleType: "capped_months",
    collateralPerMw: 1100000,
    collateralNote: "Multi-year minimum billing collateral scaled to 5-yr cap",
    clauses: [
      {
        id: "ratchet",
        label: "80% Bundled Ratchet",
        docketRef: "IURC Cause No. 46097 · Tariff I.P. §4",
        verbatimExcerpt:
          "For loads ≥70 MW over a 5-year ramp and 12-year post-ramp term (17 years total), minimum monthly billing demand is fixed at 80% of contract capacity for both T&D and FRR Generation.",
        pythonCode: `def compute_im_ip_annual_floor(
    contract_mw: float,
    realized_mw: float,
    td_rate: float = 154_204.0,
    gen_rate: float = 120_147.0,
) -> float:
    """Bundled 80% T&D + Gen demand floor from IURC Cause No. 46097."""
    billed_mw = max(realized_mw, 0.80 * contract_mw)
    return billed_mw * (td_rate + gen_rate)`,
        unitTest: "assert compute_im_ip_annual_floor(100.0, 50.0) == 21_948_080.0",
        sha256: "31be90c4...52f9a103",
      },
      {
        id: "exit",
        label: "60-Month Exit Cap",
        docketRef: "IURC Cause No. 46097 · Contract Termination §7",
        verbatimExcerpt:
          "Contract Termination Fee equals nominal remaining minimum billing charges capped at 60 months (5 years), net of verified utility mitigation or off-system sales credits.",
        pythonCode: `def compute_im_exit_months(exit_year: int, total_term: int = 17) -> int:
    """Caps exit liability at 60 months of remaining minimum billing."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    return min(60, (total_term - exit_year) * 12)`,
        unitTest: "assert compute_im_exit_months(5) == 60",
        sha256: "8d21f409...2a10c844",
      },
      {
        id: "reduction",
        label: "20% Reduction Limit",
        docketRef: "IURC Cause No. 46097 · Capacity Reduction §5",
        verbatimExcerpt:
          "Up to 20% contract capacity reduction is permitted with advance notice; reductions exceeding 20% require formal IURC review and mitigation proceedings.",
        pythonCode: `def check_reduction_requires_iurc(requested_cut_pct: float) -> bool:
    """Flags whether capacity reduction triggers formal IURC approval."""
    return requested_cut_pct > 0.20`,
        unitTest: "assert check_reduction_requires_iurc(0.25) is True",
        sha256: "1f44b89c...71de03b2",
      },
    ],
  },
  {
    id: "PPL_PA_LP6",
    name: "PPL Electric Utilities — Rate Schedule LP-6",
    shortName: "PPL PA · LP-6",
    zone: "PJM_RTO",
    state: "PA",
    market: "Restructured Delivery",
    docket: "PA PUC Docket No. R-2025-3057164",
    orderDate: "2026-06-15",
    effective: "Effective 2026-07-01 (≥50 MW)",
    tableTerm: "10 yrs (5 + 5)",
    tableFloor: "80%→50% (60%→30% flex)",
    accentBg: "bg-emerald-500",
    thresholdMw: 50,
    rampYears: 5,
    postRampYears: 5,
    totalTermYears: 10,
    minTdPct: 0.80,
    postRampMinTdPct: 0.50,
    interruptibleDiscount: 0.20,
    minGenPct: 0.0,
    tdRatePerMwYr: 136973,
    genRatePerMwYr: 120147,
    energyRatePerMwh: 47.0,
    earliestExitYear: 1,
    exitFeeCapMonths: 120,
    exitRuleType: "remaining_full_term",
    collateralPerMw: 850000,
    collateralNote: "LOC / parent guarantee equal to Rate Base Security Obligation",
    clauses: [
      {
        id: "ratchet",
        label: "Interruptible 60%/30% Floor",
        docketRef: "PA PUC R-2025-3057164 · Rate Schedule LP-6 §B",
        verbatimExcerpt:
          "Years 1–5 minimum demand is 80% of scheduled load (dropping to 60% if interruptible); Years 6–10 minimum demand steps down to 50% of scheduled load (dropping to 30% if interruptible), rewarding flexible AI campuses.",
        pythonCode: `def compute_ppl_lp6_min_pct(year: int, is_interruptible: bool) -> float:
    """Two-stage demand floor with 20pp interruptible relief."""
    base = 0.80 if year <= 5 else 0.50
    discount = 0.20 if is_interruptible else 0.0
    return max(0.0, base - discount)`,
        unitTest: "assert compute_ppl_lp6_min_pct(6, True) == 0.30",
        sha256: "a940d11c...8e33f019",
      },
      {
        id: "exit",
        label: "Rate Base Security Rule",
        docketRef: "PA PUC R-2025-3057164 · Security & Exit §E",
        verbatimExcerpt:
          "Termination fee equals the greater of remaining minimum-load-guarantee charges over the 10-year ESA OR the unamortized Rate Base Security Obligation for dedicated network transmission upgrades.",
        pythonCode: `def compute_ppl_lp6_exit_liability(
    remaining_min_bill_npv: float,
    unamortized_rate_base_usd: float,
) -> float:
    """Greater-of rule protecting transmission rate base."""
    return max(remaining_min_bill_npv, unamortized_rate_base_usd)`,
        unitTest: "assert compute_ppl_lp6_exit_liability(28.5e6, 35.0e6) == 35.0e6",
        sha256: "6c89e401...9b22d734",
      },
      {
        id: "stepdown",
        label: "Post-Year-5 Step-Down",
        docketRef: "PA PUC R-2025-3057164 · Load Guarantee §C",
        verbatimExcerpt:
          "Unlike 14-year flat ratchets, LP-6 drops the T&D guarantee by 30 percentage points after Year 5, materially lowering second-half stranded bill risk if GPU refresh cycles shift locations.",
        pythonCode: `def lp6_stepdown_savings_mw(contract_mw: float) -> float:
    """MW floor reduction after Year 5 under Schedule LP-6."""
    return 0.30 * contract_mw`,
        unitTest: "assert lp6_stepdown_savings_mw(150.0) == 45.0",
        sha256: "d091c77a...55a8b410",
      },
    ],
  },
  {
    id: "FE_OH_DCT",
    name: "FirstEnergy Ohio — Proposed Data Center Tariff",
    shortName: "FirstEnergy OH · DCT",
    zone: "PJM_RTO",
    state: "OH",
    market: "Restructured Delivery",
    docket: "PUCO Case No. 26-0697-EL-ATA",
    orderDate: "2026-04-10",
    effective: "Filed 2026 (Pending, ≥25 MW)",
    tableTerm: "14 yrs (4 + 10)",
    tableFloor: "85% T&D",
    accentBg: "bg-slate-500",
    thresholdMw: 25,
    rampYears: 4,
    postRampYears: 10,
    totalTermYears: 14,
    minTdPct: 0.85,
    minGenPct: 0.0,
    tdRatePerMwYr: 135000,
    genRatePerMwYr: 120147,
    energyRatePerMwh: 47.0,
    earliestExitYear: 11,
    exitFeeCapMonths: 36,
    exitRuleType: "window_plus_fee",
    collateralPerMw: 900000,
    collateralNote: "Upfront security covering dedicated T&D + multi-yr minimum",
    clauses: [
      {
        id: "ratchet",
        label: "14-Year 85% T&D Floor",
        docketRef: "PUCO Case No. 26-0697-EL-ATA · Proposed DCT §2",
        verbatimExcerpt:
          "Monthly billing demand is max(actual kW, 85% of contracted capacity) across a 4-year ramp and 10-year initial post-ramp term (14 years total) for Ohio Edison, CEI, and Toledo Edison campuses ≥25 MW.",
        pythonCode: `def compute_fe_dct_billed_mw(contract_mw: float, actual_mw: float) -> float:
    """Proposed 85% T&D floor in PUCO Case No. 26-0697-EL-ATA."""
    return max(actual_mw, 0.85 * contract_mw)`,
        unitTest: "assert compute_fe_dct_billed_mw(100.0, 60.0) == 85.0",
        sha256: "2e77a19d...4c81b05e",
      },
      {
        id: "exit",
        label: "Year-11 Exit Window",
        docketRef: "PUCO Case No. 26-0697-EL-ATA · Exit Provision §5",
        verbatimExcerpt:
          "Termination is permitted after Year 7 post-ramp (Year 11 total) upon paying 36 months of minimum charges; earlier exit owes minimum charges through Year 11 plus the 36-month fee, capped at the 14-year term.",
        pythonCode: `def compute_fe_exit_months(exit_year: int, total_term: int = 14) -> int:
    """Minimum T&D charge months owed under proposed FirstEnergy DCT."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    remaining = (total_term - exit_year) * 12
    to_window = max(0, (11 - exit_year) * 12)
    return min(remaining, to_window + 36)`,
        unitTest: "assert compute_fe_exit_months(7) == 84",
        sha256: "5b18c20a...77d9e341",
      },
      {
        id: "collateral",
        label: "Dedicated T&D Security",
        docketRef: "PUCO Case No. 26-0697-EL-ATA · Collateral §7",
        verbatimExcerpt:
          "Requires upfront collateral covering dedicated transmission & distribution upgrades alongside multi-year minimum bill security.",
        pythonCode: `def compute_fe_security(contract_mw: float, rate_per_mw: float = 900_000.0) -> float:
    """Estimated upfront T&D security posting."""
    return contract_mw * rate_per_mw`,
        unitTest: "assert compute_fe_security(50.0) == 45_000_000.0",
        sha256: "99f03c1b...1d44a802",
      },
    ],
  },
  {
    id: "ERCOT_NCEN_LFL",
    name: "ERCOT North-Central (Oncor) — Large Flexible Load",
    shortName: "ERCOT NCEN · LFL",
    zone: "ERCOT_NCEN",
    state: "TX",
    market: "Energy-Only + 4CP",
    docket: "PUCT SB6 / LFL Framework",
    orderDate: "2026-03-18",
    effective: "Active 2026 (≥75 MW)",
    tableTerm: "10 yrs (2 + 8)",
    tableFloor: "80% T&D (4CP exempt ≥0.5%)",
    accentBg: "bg-sky-500",
    thresholdMw: 75,
    rampYears: 2,
    postRampYears: 8,
    totalTermYears: 10,
    minTdPct: 0.80,
    minGenPct: 0.0,
    fourCpAvoidancePct: 0.65,
    tdRatePerMwYr: 98500,
    genRatePerMwYr: 95000,
    energyRatePerMwh: 42.0,
    earliestExitYear: 1,
    exitFeeCapMonths: 48,
    exitRuleType: "capped_months",
    collateralPerMw: 500000,
    collateralNote: "CIAC substation & transmission upgrade security deposit",
    clauses: [
      {
        id: "ratchet",
        label: "4CP Peak Avoidance",
        docketRef: "PUCT SB6 / ERCOT Nodal Protocol §6.5 · 4CP Billing",
        verbatimExcerpt:
          "ERCOT transmission costs allocate via Four Coincident Peak (4CP) summer intervals (Jun–Sep). Campuses committing ≥0.5% annual load flexibility can shed load during 4CP peaks, cutting transmission charges by up to 65%.",
        pythonCode: `def compute_ercot_4cp_td_bill(
    contract_mw: float,
    realized_mw: float,
    curtail_pct: float,
    td_rate: float = 98_500.0,
) -> float:
    """Models 4CP avoidance when flexible curtailment >= 0.5%."""
    if curtail_pct >= 0.5:
        effective_mw = max(0.35 * realized_mw, 0.25 * contract_mw)
        return effective_mw * td_rate
    return max(realized_mw, 0.80 * contract_mw) * td_rate`,
        unitTest: "assert compute_ercot_4cp_td_bill(200.0, 150.0, 1.0) == 5_171_250.0",
        sha256: "f402a89e...81c7d305",
      },
      {
        id: "exit",
        label: "CIAC & 48-Mo Cap",
        docketRef: "PUCT SB6 · Large Load Security Rule §3",
        verbatimExcerpt:
          "Energy-only market eliminates regulated generation lock-in; early exit exposure centers on unamortized CIAC substation buildout and up to 48 months of T&D reservation fees.",
        pythonCode: `def compute_ercot_exit_months(exit_year: int, total_term: int = 10) -> int:
    """Caps delivery exit obligation at 48 months."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    return min(48, (total_term - exit_year) * 12)`,
        unitTest: "assert compute_ercot_exit_months(4) == 48",
        sha256: "12c8e091...4a3f9910",
      },
      {
        id: "curtail",
        label: "Winter Snap Persistence",
        docketRef: "ERCOT North-Central Observed EIA-930 Profile",
        verbatimExcerpt:
          "While summer 4CP peaks are short (4–7h), ERCOT North-Central exhibits 9–17h winter cold snaps (Feb 2025) and wide August plateaus that pierce 4h batteries at ≥1% curtailment budgets.",
        pythonCode: `def check_bess_pierced(max_consec_hrs: int, bess_hours: int) -> bool:
    """Determines whether continuous peak duration exceeds battery duration."""
    return max_consec_hrs > bess_hours`,
        unitTest: "assert check_bess_pierced(9, 4) is True",
        sha256: "77b4c210...03e5f812",
      },
    ],
  },
]

export const ZONE_PROFILES: Record<ZoneId, ZoneProfile> = {
  PJM_DOM: {
    id: "PJM_DOM",
    name: "PJM Dominion (Northern Virginia)",
    curtailSteps: [0.1, 0.25, 0.5, 1.0, 2.0],
    hoursPerYr: [9, 22, 44, 88, 176],
    headroomGainPct: [7.23, 9.49, 12.16, 15.4, 20.13],
    maxConsecHours: [6, 8, 9, 18, 21],
    bess4hUnservedMwhPerMw: [1.0, 4.02, 13.1, 33.41, 77.17],
    bess8hUnservedMwhPerMw: [0.0, 0.63, 3.72, 16.49, 48.83],
    dayAheadSurpriseEventsYr: [0.4, 1.1, 2.3, 4.8, 8.5],
    winterFlipNote:
      "Jan 22–23, 2025 winter freeze produced an 18h continuous peak streak.",
    pureCurtailAvoidedMef: 434.4,
    bess4hAefDelta: -44.0,
    bess4hMefDelta: 22.1,
    carbonNote:
      "Night-charged 4h BESS posts -44.0 accounting AEF yet +22.1 physical MEF kgCO2e/MWh.",
  },
  PJM_AEP: {
    id: "PJM_AEP",
    name: "PJM AEP (Ohio / Indiana)",
    curtailSteps: [0.1, 0.25, 0.5, 1.0, 2.0],
    hoursPerYr: [9, 22, 44, 88, 176],
    headroomGainPct: [3.03, 5.08, 7.11, 9.53, 13.02],
    maxConsecHours: [7, 9, 9, 11, 34],
    bess4hUnservedMwhPerMw: [1.34, 5.89, 12.74, 32.1, 78.64],
    bess8hUnservedMwhPerMw: [0.0, 1.17, 3.34, 17.04, 48.86],
    dayAheadSurpriseEventsYr: [0.5, 1.3, 2.6, 5.2, 9.1],
    winterFlipNote:
      "Jan 21–22, 2025 cold wave drove 11h–34h multi-day peak blocks.",
    pureCurtailAvoidedMef: 434.4,
    bess4hAefDelta: -44.0,
    bess4hMefDelta: 22.1,
    carbonNote:
      "Direct compute shedding abates 434.4 kgCO2e/MWh; 4h BESS adds +22.1 physical MEF.",
  },
  PJM_RTO: {
    id: "PJM_RTO",
    name: "PJM RTO (PA / OH Broad Footprint)",
    curtailSteps: [0.1, 0.25, 0.5, 1.0, 2.0],
    hoursPerYr: [9, 22, 44, 88, 176],
    headroomGainPct: [5.7, 9.16, 11.59, 14.87, 20.22],
    maxConsecHours: [8, 10, 10, 12, 14],
    bess4hUnservedMwhPerMw: [2.33, 7.33, 11.69, 29.14, 74.84],
    bess8hUnservedMwhPerMw: [0.73, 3.09, 4.88, 11.92, 41.79],
    dayAheadSurpriseEventsYr: [0.4, 1.0, 2.1, 4.4, 7.9],
    winterFlipNote:
      "Jun 2025 heat dome ran 10–14h; winter cold waves extend multi-day deficits.",
    pureCurtailAvoidedMef: 419.3,
    bess4hAefDelta: -44.0,
    bess4hMefDelta: 22.1,
    carbonNote:
      "Direct flex abates 419.3 kgCO2e/MWh; 4h BESS adds +22.1 physical MEF.",
  },
  ERCOT_NCEN: {
    id: "ERCOT_NCEN",
    name: "ERCOT North-Central (Oncor)",
    curtailSteps: [0.1, 0.25, 0.5, 1.0, 2.0],
    hoursPerYr: [9, 22, 44, 88, 176],
    headroomGainPct: [2.09, 3.44, 5.18, 8.15, 12.47],
    maxConsecHours: [4, 5, 7, 9, 17],
    bess4hUnservedMwhPerMw: [0.0, 0.67, 4.0, 16.69, 53.16],
    bess8hUnservedMwhPerMw: [0.0, 0.0, 0.33, 1.03, 17.71],
    dayAheadSurpriseEventsYr: [0.6, 1.5, 3.1, 6.0, 10.4],
    winterFlipNote:
      "Feb 19, 2025 cold snap ran 9–17h; flat summer load limits headroom yield.",
    pureCurtailAvoidedMef: 458.2,
    bess4hAefDelta: -3.6,
    bess4hMefDelta: 119.3,
    carbonNote:
      "Off-peak thermal dispatch adds +119.3 kgCO2e/MWh MEF for 4h BESS vs. -458.2 for SW flex.",
  },
}

export type FlexPreset = "firm" | "flex_05_4h" | "flex_10_4h" | "flex_10_sw"

export const FLEX_PRESETS_LIST: { id: FlexPreset; label: string }[] = [
  { id: "firm", label: "Firm Queue (0h Curtail)" },
  { id: "flex_05_4h", label: "0.5% Flex + 4h LFP" },
  { id: "flex_10_4h", label: "1.0% Flex + 4h LFP" },
  { id: "flex_10_sw", label: "1.0% Pure SW Flex" },
]

export type SimulationResult = {
  tariff: TariffSchedule
  zone: ZoneProfile
  collateralUsd: number
  ratchetNpvUsd: number
  exitNpvUsd: number
  totalStrandedNpvUsd: number
  maxConsecHours: number
  unservedMwhPerMw: number
  bessPierced: boolean
  isFlex: boolean
  hasBess: boolean
  headroomGainPct: number
  dayAheadSurprises: number
  co2Label: string
  co2IsBad: boolean
}

function computeAepSlidingFloorMw(contractMw: number, inRamp: boolean): number {
  if (inRamp || contractMw <= 25) return 0.85 * contractMw
  if (contractMw <= 75) return 15 + 0.85 * (contractMw - 25)
  return Math.min(0.85 * contractMw, 57.5 + 1.0 * (contractMw - 75))
}

function computeAnnualFloor(
  tariff: TariffSchedule,
  mw: number,
  year: number,
  isFlex: boolean,
  curtailPct: number,
) {
  const inRamp = year <= tariff.rampYears
  const rampShare = inRamp ? year / tariff.rampYears : 1.0
  const scheduledMw = mw * rampShare

  if (tariff.id === "AEP_OH_DCT") {
    return {
      tdFloorMw: computeAepSlidingFloorMw(scheduledMw, inRamp),
      genFloorMw: 0,
      fourCpFactor: 1.0,
    }
  }
  if (tariff.id === "PPL_PA_LP6") {
    const basePct =
      year <= 5 ? tariff.minTdPct : (tariff.postRampMinTdPct ?? tariff.minTdPct)
    const discount = isFlex ? (tariff.interruptibleDiscount ?? 0) : 0
    const effectivePct = Math.max(0, basePct - discount)
    return {
      tdFloorMw: effectivePct * scheduledMw,
      genFloorMw: 0,
      fourCpFactor: 1.0,
    }
  }
  if (tariff.id === "ERCOT_NCEN_LFL") {
    const avoidance = tariff.fourCpAvoidancePct ?? 0.65
    const avoided = isFlex && curtailPct >= 0.5 ? 1.0 - avoidance : 1.0
    const tdFloor =
      isFlex && curtailPct >= 0.5 ? 0.25 * scheduledMw : tariff.minTdPct * scheduledMw
    return { tdFloorMw: tdFloor, genFloorMw: 0, fourCpFactor: avoided }
  }
  return {
    tdFloorMw: tariff.minTdPct * scheduledMw,
    genFloorMw: tariff.minGenPct * scheduledMw,
    fourCpFactor: 1.0,
  }
}

export function simulateCampusTariff(
  tariff: TariffSchedule,
  mw: number,
  loadFactor: number,
  exitYear: number,
  flexPreset: FlexPreset,
): SimulationResult {
  const zone = ZONE_PROFILES[tariff.zone]
  const wacc = 0.07
  const term = tariff.totalTermYears
  const effectiveExitYear = exitYear > 0 && exitYear < term ? exitYear : 0
  const isFlex = flexPreset !== "firm"
  const curtailPct = flexPreset === "flex_05_4h" ? 0.5 : 1.0
  const hasBess = flexPreset === "flex_05_4h" || flexPreset === "flex_10_4h"

  let ratchetNpvUsd = 0
  let exitNpvUsd = 0

  for (let yr = 1; yr <= term; yr++) {
    const inRamp = yr <= tariff.rampYears
    const rampShare = inRamp ? yr / tariff.rampYears : 1.0
    const scheduledMw = mw * rampShare
    const active = effectiveExitYear === 0 || yr <= effectiveExitYear
    if (!active) continue

    const floors = computeAnnualFloor(tariff, mw, yr, isFlex, curtailPct)
    const realizedMw = scheduledMw * loadFactor
    const actualTdCost = realizedMw * tariff.tdRatePerMwYr * floors.fourCpFactor
    const actualGenCost = realizedMw * tariff.genRatePerMwYr
    const billedTdMw = Math.max(realizedMw * floors.fourCpFactor, floors.tdFloorMw)
    const billedGenMw = Math.max(realizedMw, floors.genFloorMw)
    const billedDemand =
      billedTdMw * tariff.tdRatePerMwYr + billedGenMw * tariff.genRatePerMwYr
    const wedge = Math.max(0, billedDemand - (actualTdCost + actualGenCost))
    ratchetNpvUsd += wedge / Math.pow(1 + wacc, yr)
  }

  if (effectiveExitYear > 0) {
    const remainingYears = term - effectiveExitYear
    let owedMonths = 0
    if (tariff.exitRuleType === "remaining_full_term") {
      owedMonths = remainingYears * 12
    } else if (tariff.exitRuleType === "window_plus_fee") {
      const toWin = Math.max(0, (tariff.earliestExitYear - effectiveExitYear) * 12)
      owedMonths = Math.min(remainingYears * 12, toWin + tariff.exitFeeCapMonths)
    } else {
      owedMonths = Math.min(remainingYears * 12, tariff.exitFeeCapMonths)
    }

    const fullYearsOwed = owedMonths / 12
    const postFloors = computeAnnualFloor(tariff, mw, term, isFlex, curtailPct)
    const annualPostMin =
      postFloors.tdFloorMw * tariff.tdRatePerMwYr +
      postFloors.genFloorMw * tariff.genRatePerMwYr

    for (let k = 1; k <= Math.ceil(fullYearsOwed); k++) {
      const frac = k <= fullYearsOwed ? 1 : fullYearsOwed - Math.floor(fullYearsOwed)
      exitNpvUsd += (annualPostMin * frac) / Math.pow(1 + wacc, effectiveExitYear + k)
    }
  }

  const stepIdx = zone.curtailSteps.indexOf(curtailPct)
  const idx = stepIdx >= 0 ? stepIdx : 3
  const maxConsecHours = isFlex ? zone.maxConsecHours[idx] : 0
  const unservedMwhPerMw = !isFlex
    ? 0
    : hasBess
      ? zone.bess4hUnservedMwhPerMw[idx]
      : zone.maxConsecHours[idx]
  const bessPierced = isFlex && hasBess && maxConsecHours > 4 && unservedMwhPerMw > 0.05

  let co2Label = "Baseline Grid"
  let co2IsBad = false
  if (isFlex && hasBess) {
    co2Label = `+${zone.bess4hMefDelta.toFixed(1)} kg MEF (AEF ${zone.bess4hAefDelta.toFixed(1)})`
    co2IsBad = true
  } else if (isFlex && !hasBess) {
    co2Label = `-${zone.pureCurtailAvoidedMef.toFixed(1)} kg/MWh MEF`
    co2IsBad = false
  }

  return {
    tariff,
    zone,
    collateralUsd: mw * tariff.collateralPerMw,
    ratchetNpvUsd,
    exitNpvUsd,
    totalStrandedNpvUsd: ratchetNpvUsd + exitNpvUsd,
    maxConsecHours,
    unservedMwhPerMw,
    bessPierced,
    isFlex,
    hasBess,
    headroomGainPct: isFlex ? zone.headroomGainPct[idx] : 0,
    dayAheadSurprises: isFlex ? zone.dayAheadSurpriseEventsYr[idx] : 0,
    co2Label,
    co2IsBad,
  }
}
