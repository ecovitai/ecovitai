import Image from "next/image"
import { SolarMark } from "../../../public/SolarMark"

export default function Testimonial() {
  return (
    <section className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-xl shadow-2xl shadow-[#366A79]/70">
      <div className="absolute inset-0 object-cover">
        <Image
          alt="Atmospheric horizon background"
          src="/images/clouds.png"
          fill
          className="object-cover"
        />
      </div>
      <div className="relative z-20 p-8 sm:p-14 lg:p-24">
        <div>
          <blockquote className="relative max-w-3xl text-xl leading-relaxed tracking-tight text-gray-900 md:text-2xl lg:text-3xl">
            <p className="before:absolute before:top-0 before:right-full before:content-['“'] after:text-gray-900/70 after:content-['”']">
              <strong className="font-semibold">
                Starting January 1, 2027, Dominion Virginia Schedule GS-5 locks
                &ge;25 MW campuses into 14-year minimum demand ratchets and
                $1.5M/MW credit postings.
              </strong>{" "}
              <span className="text-gray-900/70">
                Power contract underwriting now governs AI infrastructure IRR
                before a single GPU cluster is energized.
              </span>
            </p>
          </blockquote>
        </div>
        <div className="mt-14 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-white/80 p-2 ring-1 ring-black/10 backdrop-blur-xs">
            <SolarMark className="size-7" />
          </div>
          <div>
            <div className="text-base font-medium text-gray-900">
              EcoVitAI 2027 Regulatory Underwriting Brief
            </div>
            <div className="text-sm text-[#C33621]/90">
              VA SCC Case No. PUR-2025-00058 &amp; PJM / ERCOT Large-Load Filings
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
