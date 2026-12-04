"use client"

import { siteConfig } from "@/app/siteConfig"
import useScroll from "@/lib/useScroll"
import { cx } from "@/lib/utils"
import { RiCloseFill, RiMenuFill } from "@remixicon/react"
import Link from "next/link"
import React from "react"
import { SolarLogo } from "../../../public/SolarLogo"
import { Button } from "../Button"

export function NavBar() {
  const [open, setOpen] = React.useState(false)
  const scrolled = useScroll(15)

  return (
    <header
      className={cx(
        "fixed inset-x-4 top-4 z-50 mx-auto flex max-w-6xl justify-center rounded-lg border border-transparent px-3 py-3 transition duration-300",
        scrolled || open
          ? "border-gray-200/70 bg-white/95 shadow-2xl shadow-black/5 backdrop-blur-md"
          : "bg-white/0",
      )}
    >
      <div className="w-full md:my-auto">
        <div className="relative flex items-center justify-between">
          <Link href={siteConfig.baseLinks.home} aria-label="EcoVitAI Home">
            <SolarLogo />
          </Link>
          <nav className="hidden sm:block md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:transform">
            <div className="flex items-center gap-8 font-medium whitespace-nowrap">
              <Link className="px-2 py-1 text-gray-900" href="#solutions">
                Platform
              </Link>
              <Link className="px-2 py-1 text-gray-900" href="#grid-coverage">
                Grid Telemetry
              </Link>
              <Link className="px-2 py-1 text-gray-900" href="#underwriting">
                Underwriting
              </Link>
              <Link className="px-2 py-1 text-gray-900" href="#clauses">
                Tariff-to-Code
              </Link>
            </div>
          </nav>
          <Button
            asChild
            variant="secondary"
            className="hidden h-10 font-semibold sm:inline-flex"
          >
            <Link href="#contact">Book Deal Audit</Link>
          </Button>
          <Button
            onClick={() => setOpen(!open)}
            variant="secondary"
            className="p-1.5 sm:hidden"
            aria-label={open ? "Close Navigation Menu" : "Open Navigation Menu"}
          >
            {!open ? (
              <RiMenuFill
                className="size-6 shrink-0 text-gray-900"
                aria-hidden
              />
            ) : (
              <RiCloseFill
                className="size-6 shrink-0 text-gray-900"
                aria-hidden
              />
            )}
          </Button>
        </div>
        <nav
          className={cx(
            "mt-6 flex flex-col gap-6 text-lg ease-in-out will-change-transform sm:hidden",
            open ? "" : "hidden",
          )}
        >
          <ul className="space-y-4 font-medium">
            <li onClick={() => setOpen(false)}>
              <Link href="#solutions">Platform</Link>
            </li>
            <li onClick={() => setOpen(false)}>
              <Link href="#grid-coverage">Grid Telemetry</Link>
            </li>
            <li onClick={() => setOpen(false)}>
              <Link href="#underwriting">Underwriting</Link>
            </li>
            <li onClick={() => setOpen(false)}>
              <Link href="#clauses">Tariff-to-Code</Link>
            </li>
          </ul>
          <Button asChild variant="secondary" className="text-lg">
            <Link href="#contact" onClick={() => setOpen(false)}>
              Book Deal Audit
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
