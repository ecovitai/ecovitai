"use client"

import Image from "next/image"
import React from "react"
import { Button } from "../Button"

export function CallToAction() {
  const [email, setEmail] = React.useState("")
  const [mw, setMw] = React.useState("150")
  const [region, setRegion] = React.useState("PJM (VA / OH / PA / IN)")
  const [submitted, setSubmitted] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  return (
    <section
      id="contact"
      aria-labelledby="cta-title"
      className="mx-auto max-w-6xl scroll-my-24"
    >
      <div className="grid items-center gap-8 sm:grid-cols-6">
        <div className="sm:col-span-3">
          <h2
            id="cta-title"
            className="scroll-my-60 text-3xl font-semibold tracking-tighter text-balance text-gray-900 md:text-4xl"
          >
            Stress-test your draft ESA before signing
          </h2>
          <p className="mt-3 mb-6 text-base text-gray-600 sm:text-lg">
            Request sandbox API credentials or a 48-hour CLAUSE_TRACE
            underwriting audit for your 50&ndash;500 MW campus deal.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="email"
                required
                aria-label="Work Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@campusinfra.com"
                className="rounded-md border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
              />
              <select
                aria-label="Target Grid or ISO"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
              >
                <option value="PJM (VA / OH / PA / IN)">
                  PJM (VA / OH / PA / IN)
                </option>
                <option value="ERCOT (Texas)">ERCOT (Texas)</option>
                <option value="MISO / SPP">MISO / SPP</option>
                <option value="WECC / CAISO">WECC / CAISO</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700">
                <span className="text-xs text-gray-500">Campus MW:</span>
                <input
                  type="number"
                  min={10}
                  max={2000}
                  aria-label="Target Campus Size in MW"
                  value={mw}
                  onChange={(e) => setMw(e.target.value)}
                  className="w-16 bg-transparent font-mono text-sm font-medium text-gray-900 focus:outline-none"
                />
              </div>
              <Button type="submit" className="text-md px-5 py-2.5">
                Request Deal Audit
              </Button>
              <a
                href="mailto:founder@ecovitai.com"
                className="text-sm font-medium text-gray-600 underline underline-offset-4 hover:text-gray-900"
              >
                founder@ecovitai.com
              </a>
            </div>
          </form>

          {submitted && (
            <div
              role="status"
              className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              Audit request logged for{" "}
              <span className="font-semibold">{email}</span> ({mw} MW in{" "}
              {region}). Our underwriting team will respond from{" "}
              <span className="font-mono">founder@ecovitai.com</span> within 24
              hours.
            </div>
          )}
        </div>

        <div className="relative isolate rounded-xl sm:col-span-3 sm:h-full">
          <Image
            aria-hidden
            alt=""
            src="/images/substation-cta.jpg"
            height={1000}
            width={1000}
            className="absolute inset-0 -z-10 rounded-2xl blur-xl"
          />
          <Image
            alt="High-voltage substation and AI campus transmission corridor"
            src="/images/substation-cta.jpg"
            height={1000}
            width={1000}
            className="relative z-10 rounded-2xl border border-gray-200"
          />
        </div>
      </div>
    </section>
  )
}

export default CallToAction
