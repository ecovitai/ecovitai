"""Compiled tariff rules for Indiana Michigan Power Tariff I.P. (IURC Cause No. 46097)."""


def compute_im_ip_annual_floor(
    contract_mw: float,
    realized_mw: float,
    td_rate: float = 154_204.0,
    gen_rate: float = 120_147.0,
) -> float:
    """Bundled 80% T&D + Gen demand floor from IURC Cause No. 46097."""
    billed_mw = max(realized_mw, 0.80 * contract_mw)
    return billed_mw * (td_rate + gen_rate)


def compute_im_exit_months(exit_year: int, total_term: int = 17) -> int:
    """Caps exit liability at 60 months of remaining minimum billing."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    return min(60, (total_term - exit_year) * 12)


def check_reduction_requires_iurc(requested_cut_pct: float) -> bool:
    """Flags whether capacity reduction triggers formal IURC approval."""
    return requested_cut_pct > 0.20
