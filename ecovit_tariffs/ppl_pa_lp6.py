"""Compiled tariff rules for PPL Electric Utilities Rate Schedule LP-6 (PA PUC R-2025-3057164)."""


def compute_ppl_lp6_min_pct(year: int, is_interruptible: bool) -> float:
    """Two-stage demand floor with 20pp interruptible relief."""
    base = 0.80 if year <= 5 else 0.50
    discount = 0.20 if is_interruptible else 0.0
    return max(0.0, base - discount)


def compute_ppl_lp6_exit_liability(
    remaining_min_bill_npv: float,
    unamortized_rate_base_usd: float,
) -> float:
    """Greater-of rule protecting transmission rate base."""
    return max(remaining_min_bill_npv, unamortized_rate_base_usd)


def lp6_stepdown_savings_mw(contract_mw: float) -> float:
    """MW floor reduction after Year 5 under Schedule LP-6."""
    return 0.30 * contract_mw
