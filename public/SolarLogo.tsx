import { SolarMark } from "./SolarMark"

export const SolarLogo = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <SolarMark className="size-7 shrink-0" />
    <span className="text-xl font-semibold tracking-tight text-gray-900">
      EcoVitAI
    </span>
  </span>
)
