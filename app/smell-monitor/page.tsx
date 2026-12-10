"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Globe,
  Maximize2,
  Send,
  X,
} from "lucide-react"
import { trackEvent } from "@/lib/analytics"
import { submitSmellMonitorRequest } from "@/lib/smell-monitor-form"

const HERO = "/smell-monitor/osm1-hero.webp"
const EXPLODED = "/smell-monitor/osm1-exploded.webp"
const FRONT = "/smell-monitor/osm1-front.webp"
const ASSEMBLY = "/smell-monitor/assembly-mono.gif"

const INK = "#0a0a0b"
const CREAM = "#f2eee4"
const SIGNAL = "#9ef0a8"

function Eyebrow({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
      <span className="text-foreground/40">{index}</span>
      <span className="h-px w-6 bg-border" />
      <span>{children}</span>
    </div>
  )
}

function DarkEyebrow({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
      <span className="text-white/25">{index}</span>
      <span className="h-px w-6 bg-white/20" />
      <span>{children}</span>
    </div>
  )
}

export default function SmellMonitorPage() {
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [formStarted, setFormStarted] = useState(false)
  const [unitCount, setUnitCount] = useState("")
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null)
  const contactRef = useRef<HTMLDivElement>(null)

  const scrollToContact = () => {
    contactRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (!zoom) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoom(null)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [zoom])

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError(null)
    const form = e.currentTarget
    const data = new FormData(form)

    try {
      await submitSmellMonitorRequest(
        {
          name: data.get("name"),
          company: data.get("company"),
          email: data.get("email"),
          process: data.get("process"),
          units: unitCount,
        },
        "smell_monitor_page"
      )
      setFormSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't submit your request. Please try again or email praise@opensmell.xyz."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip">
      {zoom && (
        <div
          className="fixed inset-0 z-[60] flex cursor-zoom-out items-center justify-center bg-black/95 p-4 sm:p-8"
          onClick={() => setZoom(null)}
          role="dialog"
          aria-modal="true"
          aria-label={zoom.alt}
        >
          <button
            type="button"
            onClick={() => setZoom(null)}
            aria-label="Close full-size view"
            className="absolute right-4 top-4 z-10 border border-white/20 bg-white/5 p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoom.src}
            alt={zoom.alt}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88vh] w-auto max-w-full cursor-default object-contain"
          />
        </div>
      )}

      <main>
        {/* ============ HERO ============ */}
        <section
          className="relative overflow-hidden text-[#f2eee4]"
          style={{ backgroundColor: INK }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.055]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #f2eee4 1px, transparent 1px), linear-gradient(to bottom, #f2eee4 1px, transparent 1px)",
              backgroundSize: "80px 80px",
              maskImage:
                "radial-gradient(ellipse 75% 65% at 55% 45%, black 20%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 55% 45%, black 20%, transparent 78%)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-24 lg:pt-28">
            <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-4 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40 sm:text-[10px]">
              <span>
                <span className="sm:hidden">OSM-1 / olfaction</span>
                <span className="hidden sm:inline">OSM-1 / environmental olfaction</span>
              </span>
              <span className="hidden md:block">Open hardware · pilot build</span>
              <span className="flex items-center gap-2 text-white/55">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: SIGNAL, boxShadow: `0 0 10px ${SIGNAL}` }}
                />
                <span className="sm:hidden">dev</span>
                <span className="hidden sm:inline">in development</span>
              </span>
            </div>

            <div className="grid grid-cols-1 items-center gap-8 pt-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-6 lg:pt-14">
              <div className="relative z-10 lg:pb-16">
                <DarkEyebrow index="001">The instrument</DarkEyebrow>
                <h1 className="mt-5 text-[clamp(3.6rem,8.2vw,7rem)] font-semibold leading-[0.86] tracking-[-0.055em]">
                  Smell
                  <br />
                  Monitor
                  <span style={{ color: SIGNAL }}>.</span>
                </h1>
                <p className="mt-7 max-w-md text-[15px] leading-relaxed text-white/65 sm:text-base">
                  A continuously running chemical anomaly detector for your process.
                  Eight hot-swappable sensor slots, active airflow, and a local
                  display — in a box you can open, repair, and reprogram.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={scrollToContact}
                    data-umami-event="waitlist_open"
                    data-umami-event-placement="smell_monitor_page"
                    className="group inline-flex h-11 items-center justify-center gap-3 px-6 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#0a0a0b] transition-colors hover:bg-white"
                    style={{ backgroundColor: CREAM }}
                  >
                    Join the waitlist
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                  <a
                    href="#inside"
                    className="inline-flex h-11 items-center justify-center gap-3 border border-white/25 px-6 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-white/60 hover:text-white"
                  >
                    Look inside
                    <ArrowDown className="h-4 w-4" />
                  </a>
                </div>

                <p className="mt-7 font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-white/35 sm:text-[10px]">
                  Open firmware · Open protocol ·{" "}
                  <a
                    href="https://github.com/OpenSmell/smell-monitor"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/55 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
                  >
                    Open hardware
                  </a>
                </p>
              </div>

              <figure className="relative -mx-6 lg:mx-0">
                <Image
                  src={HERO}
                  alt="OSM-1 smell monitor, closed, showing its OLED status display, four front buttons and three intake nostrils"
                  width={2000}
                  height={1500}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-auto w-full"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0a0a0b] to-transparent"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0a0a0b]/80 to-transparent lg:w-10"
                />
                <figcaption className="absolute bottom-2 right-4 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                  Fig. 01 — OSM-1, closed
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="relative border-t border-white/10">
            <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/10 border-x border-white/10 px-0 md:grid-cols-4">
              {[
                ["122 × 114 × 60 mm", "PETG enclosure"],
                ["8", "identical sensor slots"],
                ["USB-C · BLE · Wi-Fi", "host connection"],
                ["0.57 L", "actively purged cavity"],
              ].map(([value, label]) => (
                <div key={label} className="px-5 py-5 sm:px-6">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                    {label}
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium tracking-tight text-white/90 sm:text-base">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ============ WHAT IT DETECTS ============ */}
        <section className="relative border-b border-border py-20 sm:py-24">
          <span className="section-marginalia">The signal</span>
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div className="self-start lg:sticky lg:top-24">
                <Eyebrow index="002">What it detects</Eyebrow>
                <h2 className="mt-4 max-w-sm text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  It notices when the air changes.
                </h2>
                <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                  Not a laboratory instrument. A persistent watch over one process,
                  tuned to its own clean-air baseline — and honest about the
                  difference.
                </p>
                <div className="mt-8 border-l-2 border-foreground/70 pl-4">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Every application starts with clean air and its own baseline.
                    The instrument learns normal before it flags change.
                  </p>
                </div>

                <div className="mt-10 border-t border-border pt-5">
                  <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                    The loop
                  </div>
                  <div className="mt-4 space-y-3">
                    {[
                      ["01", "Sample", "The fan pulls process air across the array."],
                      ["02", "Compare", "Each channel is read against its learned baseline."],
                      ["03", "Flag", "A sustained change becomes an anomaly event."],
                    ].map(([step, label, text]) => (
                      <div key={step} className="grid grid-cols-[1.5rem_4.5rem_1fr] gap-2">
                        <span className="font-mono text-[9px] text-muted-foreground/50">{step}</span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-foreground/70">
                          {label}
                        </span>
                        <span className="text-[11px] leading-relaxed text-muted-foreground">{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-y border-border">
                {[
                  {
                    title: "Fermentation going wrong",
                    desc: "A stalled or infected batch shifts its off-gassing pattern. Flagged against the healthy baseline, hours before manual testing.",
                  },
                  {
                    title: "Food starting to spoil",
                    desc: "Spoilage VOCs appear in sealed storage and cold chains before anything looks wrong — before a temperature logger notices.",
                  },
                  {
                    title: "VOC levels in a room",
                    desc: "Solvent and process VOC patterns in industrial spaces. Continuous awareness instead of handheld spot-checks.",
                  },
                  {
                    title: "Exhaled-breath VOCs",
                    desc: "Profiles for breath research. 97.1% COPD classification on a published dataset.",
                  },
                  {
                    title: "Custom environments",
                    desc: "Choose the sensors and build a profile for your own process. The interface is open.",
                  },
                ].map((item, index) => (
                  <div
                    key={item.title}
                    className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-border py-6 last:border-b-0 sm:grid-cols-[3rem_1fr] sm:gap-6 sm:py-7"
                  >
                    <span className="pt-1 font-mono text-[10px] tracking-wider text-muted-foreground/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ THE CORRECTION ============ */}
        <section className="relative border-b border-border bg-hex py-20 sm:py-24">
          <span className="section-marginalia">Why this</span>
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
              <div>
                <Eyebrow index="003">The part we built</Eyebrow>
                <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  Cheap gas sensors drift.
                  <br />
                  <span className="text-muted-foreground">This corrects for it.</span>
                </h2>
                <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
                  The sensing elements are commodity parts. The product is
                  everything after the reading: drift correction, temperature and
                  humidity compensation, and anomaly detection that holds up
                  across sessions.
                </p>

                <div className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {[
                    "Automatic drift correction — a flag is a real change, not aging or humidity",
                    "A baseline learned from your clean air — every process defines its own normal",
                    "Adjustable anomaly sensitivity, on the device or from the host",
                    "Continuous operation — no sampling schedule, no forgotten spot-check",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                      <span className="mt-1.5 h-1 w-1 flex-shrink-0 bg-foreground" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="relative overflow-hidden p-7 text-[#f2eee4] sm:p-9"
                style={{ backgroundColor: INK }}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, #f2eee4 1px, transparent 1px), linear-gradient(to bottom, #f2eee4 1px, transparent 1px)",
                    backgroundSize: "32px 32px",
                  }}
                />
                <div className="relative">
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                    <span>Validation / public dataset</span>
                    <span>838K samples</span>
                  </div>

                  <div className="mt-7 flex items-end gap-3">
                    <div className="text-[clamp(3.5rem,8vw,5.5rem)] font-semibold leading-none tracking-[-0.06em]">
                      93.3
                      <span className="text-[0.38em] align-top">%</span>
                    </div>
                    <div className="pb-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-white/40">
                      classification
                      <br />
                      accuracy
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div>
                      <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.16em]">
                        <span className="text-white/65">With correction</span>
                        <span className="text-white/90">93.3%</span>
                      </div>
                      <div className="mt-2 h-2 bg-white/10">
                        <div className="h-full" style={{ width: "93.3%", backgroundColor: SIGNAL }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.16em]">
                        <span className="text-white/40">Without correction</span>
                        <span className="text-white/50">71.4%</span>
                      </div>
                      <div className="mt-2 h-2 bg-white/10">
                        <div className="h-full bg-white/30" style={{ width: "71.4%" }} />
                      </div>
                    </div>
                  </div>

                  <p className="mt-7 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/45">
                    Same 838,000 samples. Same sensors. Only the software changed.
                    Public dataset: 59 food types across 10 MOX sensors.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ DEPLOYMENTS ============ */}
        <section className="border-b border-border py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
              <div>
                <Eyebrow index="004">Deployments</Eyebrow>
                <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  One box, four kinds of normal.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Breweries, factories, research labs, developer desks — and the
                kitchen counter.
              </p>
            </div>

            <div className="grid grid-cols-1 border-y border-border md:grid-cols-4 md:divide-x md:divide-border">
              {[
                {
                  title: "A brewmaster",
                  desc: "Watches a fermentation go abnormal overnight and is woken before the batch is ruined.",
                },
                {
                  title: "A distributor",
                  desc: "Flags spoilage in sealed storage before a shipment ships bad.",
                },
                {
                  title: "A researcher",
                  desc: "Records breath and odour profiles with a reproducible, documented pipeline.",
                },
                {
                  title: "A plant manager",
                  desc: "Gets continuous VOC awareness instead of weekly handheld spot-checks.",
                },
              ].map((item, index) => (
                <div
                  key={item.title}
                  className="border-b border-border py-6 last:border-b-0 md:border-b-0 md:px-6 md:py-8 md:first:pl-0 md:last:pr-0"
                >
                  <div className="font-mono text-[10px] tracking-wider text-muted-foreground/60">
                    0{index + 1}
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ INSIDE ============ */}
        <section
          id="inside"
          className="relative scroll-mt-16 overflow-hidden py-20 text-[#f2eee4] sm:py-24"
          style={{ backgroundColor: INK }}
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.8fr]">
              <div>
                <DarkEyebrow index="005">Inside OSM-1</DarkEyebrow>
                <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  Eight slots.
                  <br />
                  One open contract.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-white/55 lg:justify-self-end">
                Every slot is identical: a keyed 5 V gas-cell socket and a 3.3 V
                Qwiic port, side by side. Put any OSM-1 module in any slot; the
                host decides what it means.
              </p>
            </div>

            <figure className="mt-10">
              <button
                type="button"
                onClick={() =>
                  setZoom({
                    src: EXPLODED,
                    alt: "Exploded view of OSM-1 showing eight sensor carriers with real vendor sensor breakouts, the main PCB, fan and enclosure",
                  })
                }
                className="group relative block w-full cursor-zoom-in border border-white/10 bg-[#0d0d0f] text-left"
                aria-label="Open the exploded OSM-1 view at full size"
              >
                <Image
                  src={EXPLODED}
                  alt="Exploded view of OSM-1 showing eight sensor carriers with real vendor sensor breakouts, the main PCB, fan and enclosure"
                  width={2200}
                  height={1650}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="h-auto w-full"
                />
                <span className="absolute right-3 top-3 inline-flex items-center gap-2 border border-white/20 bg-black/50 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/70 backdrop-blur transition-colors group-hover:border-white/40 group-hover:text-white">
                  <Maximize2 className="h-3 w-3" />
                  Full size
                </span>
              </button>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                <span>Fig. 02 — carriers, board and fan</span>
                <span>Example OSM-1 modules shown / not to scale</span>
              </figcaption>
            </figure>

            <div className="mt-12 grid gap-x-10 gap-y-8 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "8 identical slots",
                  desc: "Keyed 1×6 analog socket plus Qwiic on every position. No adapter rows, no fixed sensor map.",
                },
                {
                  title: "Active airflow",
                  desc: "A 40 mm fan pulls sample through a 0.57 L cavity. A 20 s purge clears more than 99% of the previous sample.",
                },
                {
                  title: "Four principles",
                  desc: "MOX, electrochemical, NDIR and T/RH on the same base. Mix chemistry to fit the process.",
                },
                {
                  title: "Open electronics",
                  desc: "ESP32-WROOM, two 16-bit ADS1115s, an 8-channel I²C mux, USB-C, Wi-Fi and BLE.",
                },
              ].map((item, index) => (
                <div key={item.title}>
                  <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                    0{index + 1}
                  </div>
                  <h3 className="mt-3 text-sm font-semibold tracking-tight text-white/90">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/45">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 grid items-center gap-10 border-t border-white/10 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <figure className="relative">
                <Image
                  src={FRONT}
                  alt="OSM-1 front panel close-up with OLED status display, four control buttons and three intake nostrils"
                  width={1800}
                  height={940}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-auto w-full border border-white/10"
                />
                <figcaption className="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                  Fig. 03 — display, four buttons, three Ø6 mm nostrils
                </figcaption>
              </figure>

              <div>
                <DarkEyebrow index="006">Local first</DarkEyebrow>
                <h3 className="mt-4 max-w-md text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">
                  No phone. No cloud. No app required.
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
                  The front panel carries a sealed 0.96″ OLED, four buttons, and a
                  status LED. Baseline, measurement, and fault states are visible
                  from across the room — even when nothing is connected.
                </p>
                <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/10 pt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
                  <span>MEASURE / OK</span>
                  <span>MENU / BACK</span>
                  <span>BOOT</span>
                  <span>RESET / EN</span>
                </div>
                <p className="mt-5 text-xs leading-relaxed text-white/35">
                  The display and buttons sit outside the sample path, behind their
                  own gasket.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============ PARAMETRIC BUILD ============ */}
        <section className="relative border-b border-border py-20 sm:py-24">
          <span className="section-marginalia">Parametric build</span>
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
              <figure className="border border-border bg-white p-4 sm:p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ASSEMBLY}
                  alt="Parametric OpenSmell assembly animation showing the shell, carriers, board and airflow"
                  className="h-auto w-full"
                  loading="lazy"
                />
                <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  <span>Assembly + airflow / generated from CAD</span>
                  <span>assembly-mono.gif</span>
                </figcaption>
              </figure>

              <div>
                <Eyebrow index="007">Designed as one system</Eyebrow>
                <h2 className="mt-4 max-w-lg text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  Drawn, checked, and built as one assembly.
                </h2>
                <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
                  The enclosure, carriers, airflow path, and front panel come from
                  the same parametric model. Dimensions are machine-checked. The
                  animation is the assembly — not an artist&apos;s impression of one.
                </p>

                <dl className="mt-8 divide-y divide-border border-y border-border">
                  {[
                    ["Enclosure", "122 × 114 × 60 mm PETG tray and plain lid"],
                    ["Service", "4 × M3 screws; no wiring through the lid"],
                    ["Intake", "3 × Ø6 mm nostrils into a central channel"],
                    ["Exhaust", "40 mm axial fan, washable PTFE mesh filter"],
                    ["Board", "114 × 105 mm, 1.6 mm, two layers"],
                  ].map(([term, value]) => (
                    <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 py-3">
                      <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                        {term}
                      </dt>
                      <dd className="text-sm leading-relaxed text-muted-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>

                <a
                  href="https://github.com/OpenSmell/smell-monitor"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hud-btn hud-btn-outline mt-7"
                >
                  <GitBranch className="h-4 w-4" />
                  Hardware repository
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ============ DEVELOPER PLATFORM ============ */}
        <section className="relative overflow-hidden py-20 text-[#f2eee4] sm:py-24" style={{ backgroundColor: INK }}>
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <DarkEyebrow index="008">Developer platform</DarkEyebrow>
                <h2 className="mt-4 max-w-md text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  Read it. Stream it. Teach it your normal.
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-white/55">
                  The raw record is the contract: every AO, ADC and DO value, plus
                  temperature and humidity, with slot and wall attached. Profiles
                  add interpretation later — the device never hides the raw signal.
                </p>

                <ul className="mt-7 space-y-3">
                  {[
                    "Connect over USB serial, Wi-Fi AP, or Bluetooth LE",
                    "Track sensor health before drift misleads you",
                    "Record sessions and label events",
                    "Extract 187-dimensional features for custom ML pipelines",
                    "Read everything through an open SDK and protocol",
                    "Contribute sensor drivers, profiles, and code",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-white/55">
                      <span className="mt-1.5 h-1 w-1 flex-shrink-0" style={{ backgroundColor: SIGNAL }} />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="https://github.com/OpenSmell/opensmell"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-3 border border-white/25 px-5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-white/60 hover:text-white"
                  >
                    <GitBranch className="h-4 w-4" />
                    View the SDK
                  </a>
                  <a
                    href="https://mox.opensmell.xyz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-3 border border-white/25 px-5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-white/60 hover:text-white"
                  >
                    <Globe className="h-4 w-4" />
                    Try Osmograph
                  </a>
                </div>
              </div>

              <div className="border border-white/10 bg-[#0d0d0f]">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  <span>Quick start / Python</span>
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: SIGNAL }} />
                    connected
                  </span>
                </div>

                <div className="grid gap-6 p-5 sm:grid-cols-[0.9fr_1.1fr] sm:p-6">
                  <ol className="space-y-4">
                    {[
                      "Download Osmograph for your OS",
                      "Pair or plug in your Smell Monitor",
                      "Take a clean-air baseline",
                      "Record live traces",
                      "Train a detector with one click",
                    ].map((step, index) => (
                      <li key={step} className="flex items-start gap-3">
                        <span className="font-mono text-[9px] text-white/30">
                          0{index + 1}
                        </span>
                        <span className="text-xs leading-relaxed text-white/55">{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="border-l border-white/10 pl-0 sm:pl-6">
                    <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                      pip install opensmell
                    </div>
                    <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-relaxed text-white/55">
                      <span className="text-white/80">from</span> opensmell{" "}
                      <span className="text-white/80">import</span> monitor{"\n\n"}
                      device = monitor.
                      <span className="text-white/80">connect</span>(
                      <span style={{ color: SIGNAL }}>&quot;BLE&quot;</span>){"\n"}
                      device.
                      <span className="text-white/80">stream</span>(
                      <span className="text-white/80">callback</span>=on_anomaly)
                    </pre>
                    <p className="mt-5 border-t border-white/10 pt-3 text-[10px] leading-relaxed text-white/30">
                      Same protocol over USB, Wi-Fi, or BLE. Raw values are never
                      replaced by derived ones.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ LIMITS ============ */}
        <section className="relative border-b border-border py-20 sm:py-24">
          <span className="section-marginalia">Limits</span>
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-10 max-w-2xl">
              <Eyebrow index="009">Honest boundaries</Eyebrow>
              <h2 className="mt-4 text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                What it is — and what it isn&apos;t.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                It is a change detector, not a spectrometer. Knowing the difference
                is what makes the data usable.
              </p>
            </div>

            <div className="grid gap-px bg-border md:grid-cols-2">
              <div className="bg-background p-7 sm:p-8">
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  What it is
                </div>
                <div className="mt-5 space-y-4">
                  {[
                    "A continuously running chemical anomaly detector",
                    "A modular sensor platform with hot-swappable sensors",
                    "Open source — firmware, SDK, and protocol are public",
                    "Validated on real data: 838K samples across public datasets",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                      <span className="mt-1.5 h-1 w-1 flex-shrink-0 bg-foreground" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-background p-7 sm:p-8">
                <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  What it cannot do
                </div>
                <div className="mt-5 space-y-4">
                  {[
                    "Identify individual molecules",
                    "Give absolute ppm without laboratory calibration",
                    "Run clinical diagnosis — it is not a medical device",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                      <span className="mt-1.5 h-1 w-1 flex-shrink-0 bg-muted-foreground/50" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ FAQ ============ */}
        <section className="relative border-b border-border py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-16">
              <div>
                <Eyebrow index="010">Questions</Eyebrow>
                <h2 className="mt-4 text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  The practical answers.
                </h2>
                <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Something else?{" "}
                  <a
                    href="mailto:praise@opensmell.xyz"
                    className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-muted-foreground"
                  >
                    praise@opensmell.xyz
                  </a>
                </p>
              </div>

              <div className="border-t border-border">
                {[
                  {
                    q: "What ships in the pilot build?",
                    a: "The pilot build is configured with MQ-135, MQ-136, MICS-6814, ZE03-C2H4, and SCD40 modules, plus the on-board SHT31 temperature and humidity reference. The remaining slots are free for your chemistry.",
                  },
                  {
                    q: "How often do sensors need replacing?",
                    a: "Consumables, typically 3–6 months depending on the environment. Swap one in seconds — no shipping the unit back.",
                  },
                  {
                    q: "Does it require an internet connection?",
                    a: "No. It runs standalone with local alerts; Bluetooth or Wi-Fi streaming to Osmograph is optional.",
                  },
                  {
                    q: "Can I use my own custom sensors?",
                    a: "Yes. Every slot carries an open 5 V analog socket and a 3.3 V Qwiic port. Build custom arrays and write your own profiles.",
                  },
                  {
                    q: "Why does it need a baseline first?",
                    a: "It learns normal from clean air and keeps that baseline updated. Every process defines its own normal — a flag means the air moved away from yours.",
                  },
                ].map((item, index) => (
                  <details key={item.q} className="group border-b border-border">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                      <span className="flex items-start gap-4">
                        <span className="pt-0.5 font-mono text-[9px] text-muted-foreground/50">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-semibold tracking-tight sm:text-base">
                          {item.q}
                        </span>
                      </span>
                      <span className="mt-0.5 font-mono text-lg leading-none text-muted-foreground transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="max-w-2xl pb-6 pl-8 text-sm leading-relaxed text-muted-foreground">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ WAITLIST ============ */}
        <section
          id="waitlist"
          ref={contactRef}
          className="relative scroll-mt-16 overflow-hidden py-20 text-[#f2eee4] sm:py-24"
          style={{ backgroundColor: INK }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #f2eee4 1px, transparent 1px), linear-gradient(to bottom, #f2eee4 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(ellipse 70% 80% at 30% 30%, black, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse 70% 80% at 30% 30%, black, transparent 75%)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-6">
            <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
              <div>
                <DarkEyebrow index="011">Pilot program</DarkEyebrow>
                <h2 className="mt-4 max-w-md text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl">
                  Put an instrument next to your process.
                </h2>
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
                  Pilot units are in build. Tell us what you need to watch and
                  we&apos;ll contact you when a unit is ready.
                </p>

                <div className="mt-8 space-y-3 border-t border-white/10 pt-5">
                  {[
                    "We reply when a pilot unit is available",
                    "No newsletter, no automated drip",
                    "Your process notes stay with the engineering team",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 text-xs leading-relaxed text-white/45">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" style={{ color: SIGNAL }} />
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                    What happens next
                  </div>
                  <div className="mt-4 space-y-3">
                    {[
                      ["01", "You describe the process and the change you need to catch."],
                      ["02", "We match a sensor mix and baseline procedure to it."],
                      ["03", "A pilot unit ships with the starter set installed."],
                    ].map(([step, text]) => (
                      <div key={step} className="flex items-start gap-3 text-[11px] leading-relaxed text-white/45">
                        <span className="w-4 flex-shrink-0 font-mono text-white/25">{step}</span>
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                {formSubmitted ? (
                  <div className="border border-white/15 bg-white/[0.03] p-10 text-center sm:p-12">
                    <CheckCircle2 className="mx-auto mb-4 h-12 w-12" style={{ color: SIGNAL }} />
                    <h3 className="text-lg font-semibold">You&apos;re on the list</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/50">
                      Thanks — we&apos;ll email you when pilot units are ready to ship.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleFormSubmit}
                    onFocusCapture={() => {
                      if (!formStarted) {
                        setFormStarted(true)
                        trackEvent("waitlist_form_start", { placement: "smell_monitor_page" })
                      }
                    }}
                    className="border border-white/15 bg-white/[0.03] p-6 sm:p-8"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sm-name" className="mb-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                          Name
                        </label>
                        <input
                          id="sm-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          className="w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-white transition-colors placeholder:text-white/25 focus:border-[#9ef0a8] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="sm-company" className="mb-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                          Company <span className="normal-case tracking-normal text-white/25">(optional)</span>
                        </label>
                        <input
                          id="sm-company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          className="w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-white transition-colors placeholder:text-white/25 focus:border-[#9ef0a8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <label htmlFor="sm-email" className="mb-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                        Email address
                      </label>
                      <input
                        id="sm-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        className="w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-white transition-colors placeholder:text-white/25 focus:border-[#9ef0a8] focus:outline-none"
                      />
                    </div>

                    <div className="mt-5">
                      <label htmlFor="sm-process" className="mb-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                        What process are you trying to monitor?
                      </label>
                      <input
                        id="sm-process"
                        name="process"
                        type="text"
                        required
                        placeholder="e.g. fermentation, VOC monitoring, cold-chain, breath research"
                        className="w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-white transition-colors placeholder:text-white/25 focus:border-[#9ef0a8] focus:outline-none"
                      />
                    </div>

                    <div className="mt-5">
                      <label htmlFor="sm-units" className="mb-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                        How many units are you considering?
                      </label>
                      <input
                        id="sm-units"
                        name="units"
                        type="number"
                        min="1"
                        required
                        value={unitCount}
                        onChange={(e) => setUnitCount(e.target.value)}
                        placeholder="e.g. 1, 5, 10"
                        className="w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-white transition-colors placeholder:text-white/25 focus:border-[#9ef0a8] focus:outline-none"
                      />
                      <div className="mt-3 flex flex-wrap gap-2">
                        {["1", "5", "10", "25"].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setUnitCount(n)}
                            className={`border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                              unitCount === n
                                ? "border-[#9ef0a8] text-[#9ef0a8]"
                                : "border-white/15 text-white/40 hover:border-white/40 hover:text-white/80"
                            }`}
                          >
                            {n} unit{n !== "1" ? "s" : ""}
                          </button>
                        ))}
                      </div>
                    </div>

                    {submitError && (
                      <p role="alert" className="mt-5 text-sm leading-relaxed text-red-300">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      data-umami-event="waitlist_submit_click"
                      data-umami-event-placement="smell_monitor_page"
                      disabled={submitting}
                      className="mt-6 inline-flex h-11 w-full items-center justify-center gap-3 px-6 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#0a0a0b] transition-colors hover:bg-white disabled:opacity-50 sm:w-auto"
                      style={{ backgroundColor: CREAM }}
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? "Submitting..." : "Join the waitlist"}
                    </button>
                    <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                      Open hardware · pilot units · 2026
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
