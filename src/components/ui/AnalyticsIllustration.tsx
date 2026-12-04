"use client"

import {
  FLEX_PRESETS_LIST,
  TARIFF_SCHEDULES,
  simulateCampusTariff,
  type FlexPreset,
} from "@/data/tariffs"
import { RiCheckLine, RiFileCodeLine, RiTerminalBoxLine } from "@remixicon/react"
import React from "react"
import { LineChartIllustration } from "../../../public/images/LineChartIllustration"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRoot,
  TableRow,
} from "../Table"

function fmtM(usd: number): string {
  return `$${(usd / 1e6).toFixed(1)}M`
}

export default function CampusUnderwritingWorkbench() {
  const [mw, setMw] = React.useState<number>(100)
  const [loadFactor, setLoadFactor] = React.useState<number>(0.65)
  const [exitYear, setExitYear] = React.useState<number>(6)
  const [flexPreset, setFlexPreset] = React.useState<FlexPreset>("flex_10_4h")
  const [selectedTariffId, setSelectedTariffId] = React.useState<string>("DOM_GS5")
  const [clauseIndex, setClauseIndex] = React.useState<number>(0)

  const rows = React.useMemo(
    () =>
      TARIFF_SCHEDULES.map((tariff) =>
        simulateCampusTariff(tariff, mw, loadFactor, exitYear, flexPreset),
      ),
    [mw, loadFactor, exitYear, flexPreset],
  )

  const selectedSim =
    rows.find((r) => r.tariff.id === selectedTariffId) ?? rows[0]
  const activeTariff = selectedSim.tariff
  const safeClauseIdx =
    clauseIndex < activeTariff.clauses.length ? clauseIndex : 0
  const activeClause = activeTariff.clauses[safeClauseIdx]

  return (
    <div className="mt-8 space-y-8">
      {/* Main Tremor Card: Headline + Interactive Controls + 6-Row Schedule Table */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b border-gray-200 pb-6 lg:flex-row lg:items-end">
          <div>
            <h3 className="text-sm font-medium text-gray-500">
              Selected Campus Exposure &middot; {activeTariff.shortName}
            </h3>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 tabular-nums">
              {fmtM(selectedSim.totalStrandedNpvUsd)} stranded NPV
            </p>
            <p className="mt-1 text-sm font-medium">
              <span
                className={
                  selectedSim.bessPierced
                    ? "text-red-700"
                    : "text-emerald-700"
                }
              >
                {selectedSim.isFlex
                  ? `${selectedSim.maxConsecHours}h max peak streak (${selectedSim.bessPierced ? "4h LFP PIERCED" : "HELD"})`
                  : "Firm interconnection queue (0h curtailment)"}
              </span>{" "}
              <span className="font-normal text-gray-500">
                &middot; {fmtM(selectedSim.collateralUsd)} credit posting
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-emerald-500" />
              Headroom Yield
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-amber-500" />
              Minimum-Bill Wedge
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-yellow-400" />
              Day-Ahead Residual
            </span>
          </div>
        </div>

        {/* Tremor Isometric Visual Trend Strip */}
        <div className="my-6 overflow-hidden rounded-lg border border-gray-100 bg-gray-50/70 px-4 pt-4 pb-2">
          <LineChartIllustration className="h-36 w-full object-contain sm:h-44" />
        </div>

        {/* Interactive Parameter Controls */}
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-gray-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-1.5 text-xs font-medium text-gray-600">
              Campus Capacity
            </div>
            <div className="grid grid-cols-4 gap-1 rounded-md border border-gray-200 bg-white p-1">
              {[50, 100, 200, 300].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMw(val)}
                  className={
                    mw === val
                      ? "rounded-sm bg-orange-500 px-1.5 py-1 text-xs font-semibold text-white tabular-nums"
                      : "rounded-sm px-1.5 py-1 text-xs font-medium text-gray-700 tabular-nums hover:bg-gray-100"
                  }
                >
                  {val}MW
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-gray-600">
              Post-Ramp Load Factor
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-md border border-gray-200 bg-white p-1">
              {[
                { label: "45% Low", val: 0.45 },
                { label: "65% Base", val: 0.65 },
                { label: "85% High", val: 0.85 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setLoadFactor(opt.val)}
                  className={
                    loadFactor === opt.val
                      ? "rounded-sm bg-orange-500 px-1.5 py-1 text-xs font-semibold text-white tabular-nums"
                      : "rounded-sm px-1.5 py-1 text-xs font-medium text-gray-700 tabular-nums hover:bg-gray-100"
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-gray-600">
              Contract Horizon (7% WACC)
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-md border border-gray-200 bg-white p-1">
              {[
                { label: "Hold Full Term", val: 0 },
                { label: "Early Exit @ Yr 6", val: 6 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setExitYear(opt.val)}
                  className={
                    exitYear === opt.val
                      ? "rounded-sm bg-orange-500 px-2 py-1 text-xs font-semibold text-white"
                      : "rounded-sm px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-gray-600">
              Interconnection &amp; Flex Mode
            </div>
            <select
              aria-label="Interconnection and Flex Mode"
              value={flexPreset}
              onChange={(e) => setFlexPreset(e.target.value as FlexPreset)}
              className="w-full rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-900 focus:border-orange-500 focus:outline-none"
            >
              {FLEX_PRESETS_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 6-Row Tremor Underwriting Table */}
        <TableRoot className="mt-6 overflow-x-auto">
          <Table>
            <TableHead>
              <TableRow className="[&_td:first-child]:pl-3 [&_th:first-child]:pl-3 [&_td:last-child]:pr-3 [&_th:last-child]:pr-3">
                <TableHeaderCell className="px-2.5 py-2.5 text-xs">
                  Utility &amp; Schedule
                </TableHeaderCell>
                <TableHeaderCell className="px-2.5 py-2.5 text-xs">
                  Docket &amp; Effective
                </TableHeaderCell>
                <TableHeaderCell className="px-2.5 py-2.5 text-xs">
                  Term &amp; Floor
                </TableHeaderCell>
                <TableHeaderCell className="px-2.5 py-2.5 text-right text-xs">
                  Credit Security
                </TableHeaderCell>
                <TableHeaderCell className="px-2.5 py-2.5 text-right text-xs">
                  Stranded NPV (7%)
                </TableHeaderCell>
                <TableHeaderCell className="px-2.5 py-2.5 text-right text-xs">
                  Peak Streak vs. BESS
                </TableHeaderCell>
                <TableHeaderCell className="px-2.5 py-2.5 text-right text-xs">
                  Marginal CO₂ (MEF)
                </TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((sim) => {
                const isSelected = sim.tariff.id === activeTariff.id
                const co2Parts = sim.co2Label.split(" (")
                return (
                  <TableRow
                    key={sim.tariff.id}
                    onClick={() => {
                      setSelectedTariffId(sim.tariff.id)
                      setClauseIndex(0)
                    }}
                    className={
                      (isSelected
                        ? "cursor-pointer bg-orange-50/60"
                        : "cursor-pointer hover:bg-gray-50") +
                      " [&_td:first-child]:pl-3 [&_th:first-child]:pl-3 [&_td:last-child]:pr-3 [&_th:last-child]:pr-3"
                    }
                  >
                    <TableCell className="px-2.5 py-2.5 text-xs font-medium text-gray-900">
                      <div className="flex items-center space-x-2.5">
                        <span
                          className={`${sim.tariff.accentBg} h-5 w-1 shrink-0 rounded`}
                          aria-hidden="true"
                        />
                        <div>
                          <div>{sim.tariff.shortName}</div>
                          <div className="text-[11px] font-normal text-gray-500">
                            {sim.tariff.market}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-2.5 py-2.5 text-xs">
                      <div className="font-mono text-xs text-gray-900">
                        {sim.tariff.docket}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        {sim.tariff.effective}
                      </div>
                    </TableCell>
                    <TableCell className="px-2.5 py-2.5 text-xs">
                      <div className="text-xs font-medium text-gray-900 tabular-nums">
                        {sim.tariff.tableTerm}
                      </div>
                      <div className="text-[11px] text-gray-500 tabular-nums">
                        {sim.tariff.tableFloor}
                      </div>
                    </TableCell>
                    <TableCell className="px-2.5 py-2.5 text-right font-mono text-xs text-gray-900 tabular-nums">
                      {fmtM(sim.collateralUsd)}
                    </TableCell>
                    <TableCell className="px-2.5 py-2.5 text-right font-mono text-xs tabular-nums">
                      <span
                        className={
                          sim.totalStrandedNpvUsd > 25e6
                            ? "font-semibold text-red-700"
                            : sim.totalStrandedNpvUsd > 5e6
                              ? "font-semibold text-amber-700"
                              : "font-semibold text-emerald-700"
                        }
                      >
                        {fmtM(sim.totalStrandedNpvUsd)}
                      </span>
                    </TableCell>
                    <TableCell className="px-2.5 py-2.5 text-right text-xs tabular-nums">
                      {!sim.isFlex ? (
                        <span className="text-xs font-medium text-gray-500">
                          Firm (0h)
                        </span>
                      ) : sim.bessPierced ? (
                        <div className="inline-flex flex-col items-end">
                          <span className="rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">
                            {sim.maxConsecHours}h PIERCED
                          </span>
                          <span className="mt-0.5 text-[11px] text-gray-500">
                            {sim.unservedMwhPerMw.toFixed(1)} MWh/MW
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex flex-col items-end">
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            {sim.maxConsecHours}h SW Flex
                          </span>
                          <span className="mt-0.5 text-[11px] text-gray-500">
                            +{sim.headroomGainPct.toFixed(1)}% headroom
                          </span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="px-2.5 py-2.5 text-right font-mono text-xs tabular-nums">
                      <div
                        className={
                          sim.co2IsBad
                            ? "font-medium text-red-700"
                            : sim.isFlex
                              ? "font-medium text-emerald-700"
                              : "text-gray-500"
                        }
                      >
                        {co2Parts[0]}
                      </div>
                      {co2Parts[1] && (
                        <div className="mt-0.5 text-[11px] text-gray-500">
                          ({co2Parts[1]}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableRoot>
        <p className="mt-3 text-xs text-gray-500">
          Click any schedule row above to inspect its compiled PUC tariff
          clauses and Python verification assertions below.
        </p>
      </div>

      {/* Inline Compiled Tariff-to-Code (CLAUSE_TRACE) Inspector Card */}
      <div
        id="clauses"
        className="scroll-my-24 rounded-xl border border-gray-200 bg-white shadow-xs"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 px-6 py-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2.5">
            <RiFileCodeLine className="size-5 shrink-0 text-orange-500" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Tariff-to-Code Spec &middot; {activeTariff.name}
              </h3>
              <p className="text-xs text-gray-500">
                {activeTariff.docket} &middot; Order {activeTariff.orderDate}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 lg:shrink-0">
            {activeTariff.clauses.map((clause, idx) => (
              <button
                key={clause.id}
                type="button"
                onClick={() => setClauseIndex(idx)}
                className={
                  (idx === safeClauseIdx
                    ? "bg-orange-500 font-semibold text-white"
                    : "bg-gray-100 font-medium text-gray-700 hover:bg-gray-200") +
                  " rounded-md px-3 py-1.5 text-xs whitespace-nowrap"
                }
              >
                {clause.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-gray-200 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col justify-between p-6">
            <div>
              <div className="font-mono text-xs font-semibold text-orange-600">
                {activeClause.docketRef}
              </div>
              <blockquote className="mt-3 border-l-2 border-orange-500 pl-4 text-sm leading-relaxed text-gray-700">
                &ldquo;{activeClause.verbatimExcerpt}&rdquo;
              </blockquote>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-3 font-mono text-xs text-gray-500">
              <span>CLAUSE_TRACE RECEIPT</span>
              <span>SHA-256: {activeClause.sha256}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-gray-950 text-gray-100 lg:rounded-br-xl">
            <div className="flex items-center justify-between border-b border-gray-800 px-5 py-2.5 font-mono text-xs text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <RiTerminalBoxLine className="size-4 text-orange-400" />
                ecovit_tariffs/{activeTariff.id.toLowerCase()}.py
              </span>
              <span>Python 3.12</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-gray-200">
              <code>{activeClause.pythonCode}</code>
            </pre>
            <div className="flex items-center gap-2 border-t border-gray-800 bg-gray-900/70 px-5 py-2.5 font-mono text-xs text-emerald-400 lg:rounded-br-xl">
              <RiCheckLine className="size-4 shrink-0" />
              <span>pytest [PASS] {activeClause.unitTest}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
