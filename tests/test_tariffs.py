"""Regression assertions matching the interactive Tariff-to-Code inspector specs."""

from ecovit_tariffs import (
    check_bess_pierced,
    check_reduction_requires_iurc,
    compute_aep_dct_exit_months,
    compute_aep_dct_min_mw,
    compute_ercot_4cp_td_bill,
    compute_ercot_exit_months,
    compute_fe_dct_billed_mw,
    compute_fe_exit_months,
    compute_fe_security,
    compute_gs5_annual_floor,
    compute_gs5_collateral,
    compute_gs5_exit_npv,
    compute_im_exit_months,
    compute_im_ip_annual_floor,
    compute_net_stranded_after_assignment,
    compute_ppl_lp6_exit_liability,
    compute_ppl_lp6_min_pct,
    lp6_stepdown_savings_mw,
)


def test_dominion_va_gs5():
    assert (
        compute_gs5_annual_floor(100.0, 65.0)["unutilized_wedge_usd"]
        == 2_202_060.0
    )
    assert round(compute_gs5_exit_npv(100.0, 6) / 1e6, 2) == 65.92
    assert compute_gs5_exit_npv(100.0, 0) == 0.0
    assert compute_gs5_collateral(100.0, False) == 150_000_000.0
    assert compute_gs5_collateral(100.0, True) == 0.0


def test_aep_ohio_dct():
    assert compute_aep_dct_min_mw(100.0, False) == 82.5
    assert compute_aep_dct_exit_months(6) == 72
    assert compute_net_stranded_after_assignment(100.0, 0.25, 1.0) == 75.0


def test_im_tariff_ip():
    assert compute_im_ip_annual_floor(100.0, 50.0) == 21_948_080.0
    assert compute_im_exit_months(5) == 60
    assert check_reduction_requires_iurc(0.25) is True
    assert check_reduction_requires_iurc(0.15) is False


def test_ppl_pa_lp6():
    assert compute_ppl_lp6_min_pct(6, True) == 0.30
    assert compute_ppl_lp6_min_pct(3, False) == 0.80
    assert compute_ppl_lp6_exit_liability(28.5e6, 35.0e6) == 35.0e6
    assert lp6_stepdown_savings_mw(150.0) == 45.0


def test_firstenergy_oh_dct():
    assert compute_fe_dct_billed_mw(100.0, 60.0) == 85.0
    assert compute_fe_exit_months(7) == 84
    assert compute_fe_security(50.0) == 45_000_000.0


def test_ercot_ncen_lfl():
    assert compute_ercot_4cp_td_bill(200.0, 150.0, 1.0) == 5_171_250.0
    assert compute_ercot_exit_months(4) == 48
    assert check_bess_pierced(9, 4) is True
    assert check_bess_pierced(4, 4) is False
