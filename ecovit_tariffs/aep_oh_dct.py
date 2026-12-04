"""Compiled tariff rules for AEP Ohio Schedule DCT (PUCO Case No. 24-0508-EL-ATA)."""


def compute_aep_dct_min_mw(contract_mw: float, in_ramp: bool = False) -> float:
    """Piecewise sliding minimum demand floor from PUCO 24-0508-EL-ATA."""
    if in_ramp:
        return 0.85 * contract_mw
    if contract_mw <= 25.0:
        return 0.85 * contract_mw
    if contract_mw <= 75.0:
        return 15.0 + 0.85 * (contract_mw - 25.0)
    return min(0.85 * contract_mw, 57.5 + 1.0 * (contract_mw - 75.0))


def compute_aep_dct_exit_months(exit_year: int, total_term: int = 12) -> int:
    """Computes remaining minimum-charge months owed upon early exit."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    remaining_months = (total_term - exit_year) * 12
    months_to_window = max(0, (9 - exit_year) * 12)
    return min(remaining_months, months_to_window + 36)


def compute_net_stranded_after_assignment(
    gross_exit_usd: float,
    assignable_share: float = 0.25,
    mitigation_fill: float = 1.0,
) -> float:
    """Applies the 25% secondary assignment cap."""
    offset = gross_exit_usd * assignable_share * mitigation_fill
    return max(0.0, gross_exit_usd - offset)
