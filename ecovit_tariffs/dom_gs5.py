"""Compiled tariff rules for Dominion Energy Virginia Schedule GS-5 (VA SCC PUR-2025-00058)."""


def compute_gs5_annual_floor(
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
    }


def compute_gs5_exit_npv(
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
    )


def compute_gs5_collateral(
    contract_mw: float,
    is_investment_grade: bool = False,
) -> float:
    """Upfront LOC / cash collateral requirement under GS-5."""
    if is_investment_grade:
        return 0.0
    return contract_mw * 1_500_000.0
