"""Compiled rules for ERCOT North-Central Large Flexible Load (PUCT SB6 / 4CP Framework)."""


def compute_ercot_4cp_td_bill(
    contract_mw: float,
    realized_mw: float,
    curtail_pct: float,
    td_rate: float = 98_500.0,
) -> float:
    """Models 4CP avoidance when flexible curtailment >= 0.5%."""
    if curtail_pct >= 0.5:
        effective_mw = max(0.35 * realized_mw, 0.25 * contract_mw)
        return effective_mw * td_rate
    return max(realized_mw, 0.80 * contract_mw) * td_rate


def compute_ercot_exit_months(exit_year: int, total_term: int = 10) -> int:
    """Caps delivery exit obligation at 48 months."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    return min(48, (total_term - exit_year) * 12)


def check_bess_pierced(max_consec_hrs: int, bess_hours: int) -> bool:
    """Determines whether continuous peak duration exceeds battery duration."""
    return max_consec_hrs > bess_hours
