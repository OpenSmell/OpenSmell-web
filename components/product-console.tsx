"use client"

import { useState } from "react"
import {
  Activity,
  Menu,
  Play,
  Power,
  RotateCcw,
  ShieldCheck,
  Wind,
} from "lucide-react"

type Mode = "idle" | "measure" | "menu" | "boot"

// Nostril centres in the 720x626 still, derived from the canonical CAD crop.
const NOSTRILS = [
  { x: 149, y: 410 },
  { x: 192, y: 434 },
  { x: 235, y: 459 },
]

const READOUTS: Record<Mode, string> = {
  idle: "READY · baseline empty · 8 slots detected",
  measure: "SAMPLING · 10 Hz raw · trace buffered locally",
  menu: "OSM-1 slots 0–7 · ADS1115 ×2 · TCA9548A · SHT31",
  boot: "FIRMWARE 1.1 · signed OTA · rollback armed",
}

const BUTTONS = [
  { id: "measure", label: "Measure", Icon: Play },
  { id: "menu", label: "Menu", Icon: Menu },
  { id: "boot", label: "Boot", Icon: Power },
  { id: "reset", label: "Reset", Icon: RotateCcw },
] as const

export default function ProductConsole() {
  const [mode, setMode] = useState<Mode>("idle")
  const [hovering, setHovering] = useState(false)
  const sampling = mode === "measure" || hovering

  return (
    <div className="hud-panel hud-corners relative border border-border bg-background p-4 sm:p-5">
      <div className="hud-corners-inner absolute inset-0 pointer-events-none" />

      <div className="flex items-center justify-between border-b border-border pb-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="hex-icon" />
          OSM-1 // console
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 bg-live animate-pulse" />
          Local UI
        </span>
      </div>

      <div
        className="relative mt-4 overflow-hidden border border-border bg-secondary/25"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <img
          src="/smell-monitor/assembly-still.png"
          alt="OpenSmell OSM-1 enclosure with front-wall display and buttons"
          className="block h-auto w-full"
        />

        <svg
          viewBox="0 0 720 626"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full pointer-events-none transition-opacity duration-300 ${
            sampling ? "opacity-100" : "opacity-0"
          }`}
        >
          {NOSTRILS.map((nostril, index) => (
            <g key={nostril.x}>
              <circle cx={nostril.x} cy={nostril.y} r="4" className="vapor-origin" />
              <circle
                cx={nostril.x + 5}
                cy={nostril.y - 14}
                r="3"
                className={`vapor-dot vapor-delay-${index + 1}`}
              />
              <circle
                cx={nostril.x - 4}
                cy={nostril.y - 28}
                r="2.5"
                className={`vapor-dot vapor-delay-${index + 2}`}
              />
              <circle
                cx={nostril.x + 2}
                cy={nostril.y - 42}
                r="2"
                className={`vapor-dot vapor-delay-${index + 3}`}
              />
            </g>
          ))}
        </svg>

        <span className="absolute left-3 top-3 border border-border bg-background/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-foreground">
          {sampling ? "Sampling" : "Ready"}
        </span>
        <span className="absolute bottom-3 right-3 border border-border bg-background/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          3 × Ø6 inlet
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BUTTONS.map(({ id, label, Icon }) => {
          const active = mode === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              data-active={active}
              onClick={() => setMode(id === "reset" ? "idle" : id)}
              className="console-btn"
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          )
        })}
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <span className="hex-icon" />
          Console readout
        </div>
        <p className="mt-2 min-h-5 font-mono text-xs text-foreground">{READOUTS[mode]}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Wind className="h-3 w-3" /> Inlet
          </span>
          <span className="inline-flex items-center gap-1">
            <Activity className="h-3 w-3" /> 8 slots
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" /> Signed OTA
          </span>
        </div>
      </div>
    </div>
  )
}
