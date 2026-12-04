import {
  RiBatteryChargeLine,
  RiFileCodeLine,
  RiFileTextLine,
  RiLineChartLine,
} from "@remixicon/react"
import { Divider } from "../Divider"
import CampusUnderwritingWorkbench from "./AnalyticsIllustration"
import { StickerCard } from "./StickerCard"

export function SolarAnalytics() {
  return (
    <section
      id="underwriting"
      aria-labelledby="underwriting-heading"
      className="relative mx-auto w-full max-w-6xl scroll-my-24"
    >
      <div>
        <h2
          id="underwriting-heading"
          className="relative text-lg font-semibold tracking-tight text-orange-500"
        >
          Campus Underwriting Sandbox
          <div className="absolute top-1 -left-[8px] h-5 w-[3px] rounded-r-sm bg-orange-500" />
        </h2>
        <p className="mt-2 max-w-2xl text-3xl font-semibold tracking-tighter text-balance text-gray-900 md:text-4xl">
          Quantify 14-year tariff lock-in, storage piercing, and marginal
          emissions
        </p>
      </div>

      <CampusUnderwritingWorkbench />

      <Divider className="mt-10" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <StickerCard
          Icon={RiFileCodeLine}
          title="50-State Docket Parser"
          description="Compiles multi-hundred-page PUC rate orders into deterministic cashflow state machines."
        />
        <StickerCard
          Icon={RiLineChartLine}
          title="Day-Ahead Surprise Model"
          description="Backtests curtailment schedules against utility EIA-930 day-ahead demand forecast errors."
        />
        <StickerCard
          Icon={RiBatteryChargeLine}
          title="Winter BESS Piercing Check"
          description="Flags 9–18h continuous winter cold snaps where 4h and 8h LFP batteries deplete mid-event."
        />
        <StickerCard
          Icon={RiFileTextLine}
          title="Draft ESA PDF Audit"
          description="Extracts bespoke ratchet, exit cap, and CIAC clauses from draft agreements with SHA traces."
        />
      </div>
    </section>
  )
}
