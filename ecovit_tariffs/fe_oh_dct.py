"""Compiled tariff rules for FirstEnergy Ohio Proposed DCT (PUCO Case No. 26-0697-EL-ATA)."""


def compute_fe_dct_billed_mw(contract_mw: float, actual_mw: float) -> float:
    """Proposed 85% T&D floor in PUCO Case No. 26-0697-EL-ATA."""
    return max(actual_mw, 0.85 * contract_mw)


def compute_fe_exit_months(exit_year: int, total_term: int = 14) -> int:
    """Minimum T&D charge months owed under proposed FirstEnergy DCT."""
    if exit_year <= 0 or exit_year >= total_term:
        return 0
    remaining = (total_term - exit_year) * 12
    to_window = max(0, (11 - exit_year) * 12)
    return min(remaining, to_window + 36)


def compute_fe_security(contract_mw: float, rate_per_mw: float = 900_000.0) -> float:
    """Estimated upfront T&D security posting."""
    return contract_mw * rate_per_mw
