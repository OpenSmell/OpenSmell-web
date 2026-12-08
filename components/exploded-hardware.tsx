"use client"

import { useEffect, useRef, useState } from "react"
import Osm1Render from "@/components/osm1-render"

const PHASES = [
  {
    label: "01 / Closed",
    title: "A sealed instrument.",
    body: "The shell, lid, front panel and four M3 screws make one enclosure. Nothing on the lid needs to move to service the electronics.",
  },
  {
    label: "02 / Lid",
    title: "The lid carries no harness.",
    body: "Four screws release a plain flat plate. The display and button harness stay on the fixed front wall, so opening the box never pulls a cable.",
  },
  {
    label: "03 / Slots",
    title: "Any OSM-1 module, any slot.",
    body: "Eight identical upright sockets face the central channel. A module plugs into the keyed 1×6 header and reaches 21 mm inward.",
  },
  {
    label: "04 / Flow",
    title: "Front in. Rear out.",
    body: "Three Ø6 nostrils feed the channel between the sensor rows. The 40 mm rear fan pulls the sample straight through and out the back.",
  },
]

export default function ExplodedHardware() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion) {
      setProgress(0.72)
      return
    }

    let frame = 0
    const update = () => {
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const next = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0
      setProgress(next)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  const phase = PHASES[Math.min(PHASES.length - 1, Math.floor(progress * PHASES.length))]

  return (
    <section ref={sectionRef} className="relative border-b border-border h-[240vh]">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
        <div className="mx-auto grid h-full max-w-7xl items-center gap-8 px-6 lg:grid-cols-[0.78fr_1.22fr]">
          <div className="order-2 lg:order-1">
            <div className="coord-tag mb-4">Assembly / scroll</div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Open the box
              <br />
              without opening a cable.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Scroll through the assembly. The lid lifts clear, the eight upright modules separate from the
              central channel, and the board and rear fan stay where the airflow put them.
            </p>

            <div className="mt-8 border-t border-border pt-4">
              <div className="flex items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                <span>{phase.label}</span>
                <span>{String(Math.round(progress * 100)).padStart(3, "0")}%</span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">{phase.title}</h3>
              <p className="mt-2 min-h-20 max-w-md text-sm leading-relaxed text-muted-foreground">
                {phase.body}
              </p>
              <div className="mt-4 grid grid-cols-4 gap-1">
                {PHASES.map((item, index) => (
                  <span
                    key={item.label}
                    className={`h-0.5 ${index <= Math.floor(progress * PHASES.length) ? "bg-foreground" : "bg-border"}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <Osm1Render explode={progress} className="h-auto w-full" />
          </div>
        </div>
      </div>
    </section>
  )
}
