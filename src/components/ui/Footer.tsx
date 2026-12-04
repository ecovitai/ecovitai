import { RiGithubFill, RiMailLine, RiTwitterXFill } from "@remixicon/react"
import Link from "next/link"
import { SolarLogo } from "../../../public/SolarLogo"

const CURRENT_YEAR = new Date().getFullYear()

const Footer = () => {
  const sections = {
    platform: {
      title: "Platform",
      items: [
        { label: "Tariff-to-Code Engine", href: "#solutions" },
        { label: "Grid Telemetry", href: "#grid-coverage" },
        { label: "Underwriting Sandbox", href: "#underwriting" },
        { label: "Docket Specification", href: "#clauses" },
      ],
    },
    tariffs: {
      title: "Covered Dockets",
      items: [
        { label: "Dominion VA · GS-5", href: "#underwriting" },
        { label: "AEP Ohio · DCT", href: "#underwriting" },
        { label: "PPL PA · LP-6", href: "#underwriting" },
        { label: "ERCOT · LFL / SB6", href: "#underwriting" },
      ],
    },
    provenance: {
      title: "Data Sources",
      items: [
        { label: "US EIA-930 Hourly Load", href: "#grid-coverage" },
        { label: "Day-Ahead Demand Forecast", href: "#grid-coverage" },
        { label: "State PUC Rate Orders", href: "#clauses" },
        { label: "CLAUSE_TRACE Verification", href: "#clauses" },
      ],
    },
    company: {
      title: "Contact",
      items: [
        { label: "Book Deal Audit", href: "#contact" },
        { label: "founder@ecovitai.com", href: "mailto:founder@ecovitai.com" },
        { label: "GitHub · ecovitai", href: "https://github.com/ecovitai" },
      ],
    },
  }

  return (
    <div className="px-4 xl:px-0">
      <footer
        id="footer"
        className="relative mx-auto flex max-w-6xl flex-wrap pt-4 pb-12"
      >
        {/* Vertical Lines */}
        <div className="pointer-events-none inset-0">
          <div
            className="absolute inset-y-0 -my-20 w-px"
            style={{
              maskImage: "linear-gradient(transparent, white 5rem)",
            }}
          >
            <svg className="h-full w-full" preserveAspectRatio="none">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="100%"
                className="stroke-gray-300"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            </svg>
          </div>
          <div
            className="absolute inset-y-0 right-0 -my-20 w-px"
            style={{
              maskImage: "linear-gradient(transparent, white 5rem)",
            }}
          >
            <svg className="h-full w-full" preserveAspectRatio="none">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="100%"
                className="stroke-gray-300"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            </svg>
          </div>
        </div>
        <svg className="mb-10 h-20 w-full border-y border-dashed border-gray-300 stroke-gray-300">
          <defs>
            <pattern
              id="diagonal-footer-pattern"
              patternUnits="userSpaceOnUse"
              width="64"
              height="64"
            >
              {Array.from({ length: 17 }, (_, i) => {
                const offset = i * 8
                return (
                  <path
                    key={i}
                    d={`M${-106 + offset} 110L${22 + offset} -18`}
                    stroke=""
                    strokeWidth="1"
                  />
                )
              })}
            </pattern>
          </defs>
          <rect
            stroke="none"
            width="100%"
            height="100%"
            fill="url(#diagonal-footer-pattern)"
          />
        </svg>

        <div className="mr-auto flex w-full justify-between lg:w-fit lg:flex-col">
          <Link
            href="/"
            className="ml-2 flex items-center font-medium text-gray-700 select-none sm:text-sm"
          >
            <SolarLogo />
            <span className="sr-only">EcoVitAI Home</span>
          </Link>

          <div>
            <div className="mt-4 flex items-center">
              <Link
                href="mailto:founder@ecovitai.com"
                aria-label="Email EcoVitAI"
                className="rounded-sm p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-900"
              >
                <RiMailLine className="size-5" />
              </Link>
              <Link
                href="https://github.com/ecovitai"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EcoVitAI GitHub"
                className="rounded-sm p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-900"
              >
                <RiGithubFill className="size-5" />
              </Link>
              <Link
                href="https://ecovitai.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EcoVitAI X"
                className="rounded-sm p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-900"
              >
                <RiTwitterXFill className="size-5" />
              </Link>
            </div>
            <div className="mt-2 ml-2 hidden text-sm text-gray-700 lg:block">
              &copy; {CURRENT_YEAR} EcoVitAI &middot; ecovitai.com
            </div>
            <div className="mt-1 ml-2 hidden max-w-56 text-xs text-gray-500 lg:block">
              Built strictly on public US EIA-930 telemetry and state PUC
              regulatory dockets.
            </div>
          </div>
        </div>

        {Object.entries(sections).map(([key, section]) => (
          <div key={key} className="mt-10 min-w-40 pl-2 lg:mt-0 lg:pl-0">
            <h3 className="mb-4 font-medium text-gray-900 sm:text-sm">
              {section.title}
            </h3>
            <ul className="space-y-3">
              {section.items.map((item) => (
                <li key={item.label} className="text-sm">
                  <Link
                    href={item.href}
                    className="text-gray-600 transition-colors duration-200 hover:text-gray-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </footer>
    </div>
  )
}

export default Footer
