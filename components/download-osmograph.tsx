"use client"

import { useState, useRef, useEffect } from "react"
import {
  OSMGRAPH_DOWNLOADS,
  OSMGRAPH_DOWNLOAD_PAGE,
  OSMGRAPH_RELEASE_NOTES_URL,
  OSMGRAPH_RELEASE_VERSION,
  type OsmographPlatform,
} from "@/lib/osmograph-downloads"

type PlatformId = OsmographPlatform

interface PlatformOption {
  id: PlatformId
  name: string
  spec: string
  href: string
}

const OPTIONS: PlatformOption[] = [
  { id: "windows", name: "Windows", spec: "64-bit · .exe", href: OSMGRAPH_DOWNLOADS.windows },
  { id: "macos", name: "macOS", spec: "Apple silicon · .dmg", href: OSMGRAPH_DOWNLOADS.macos },
  { id: "linux-deb", name: "Linux", spec: "Ubuntu · Debian · .deb", href: OSMGRAPH_DOWNLOADS["linux-deb"] },
  { id: "linux-rpm", name: "Linux", spec: "Fedora · openSUSE · .rpm", href: OSMGRAPH_DOWNLOADS["linux-rpm"] },
  { id: "linux-appimage", name: "Linux", spec: "Any distro · .AppImage", href: OSMGRAPH_DOWNLOADS["linux-appimage"] },
]

function detectPlatform(): PlatformId {
  const ua = navigator.userAgent
  if (/Mac|iPhone|iPad/.test(ua)) return "macos"
  if (/Win/.test(ua)) return "windows"
  return "linux-deb"
}

const SHORT_NAME: Record<PlatformId, string> = {
  windows: "Windows",
  macos: "macOS",
  "linux-deb": "Linux",
  "linux-rpm": "Linux",
  "linux-appimage": "Linux",
}

export default function DownloadOsmograph({ fullWidth = false }: { fullWidth?: boolean }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<PlatformId>("windows")
  const [isMobile, setIsMobile] = useState(false)
  const [ready, setReady] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setSelected(detectPlatform())
      setIsMobile(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent))
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const current = OPTIONS.find((o) => o.id === selected) ?? OPTIONS[0]
  const downloadHref = ready ? current.href : OSMGRAPH_DOWNLOAD_PAGE

  const buttonClass = `osmograph-btn osmograph-btn-primary ${fullWidth ? "flex-1 sm:flex-none" : ""}`
  const ariaLabel = ready ? `Download Osmograph ${OSMGRAPH_RELEASE_VERSION} for ${SHORT_NAME[selected]}` : `Download Osmograph ${OSMGRAPH_RELEASE_VERSION}`

  return (
    <div ref={rootRef} className={`relative inline-flex ${fullWidth ? "w-full sm:w-auto" : ""}`}>
      {/* Beta banner */}
      <div className="flex items-center gap-2 px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-yellow-foreground bg-yellow-background border border-yellow-border/30 rounded-sm mb-2">
        <span>BETA</span>
        <span>Osmograph desktop is in beta — expect rough edges, report issues on GitHub</span>
      </div>
      {isMobile ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Choose an Osmograph desktop build"
          data-umami-event="osmograph_download_click"
          data-umami-event-platform="mobile"
          data-umami-event-version={OSMGRAPH_RELEASE_VERSION}
          className={buttonClass}
        >
          Download Osmograph
        </button>
      ) : (
        <a
          href={downloadHref}
          aria-label={ariaLabel}
          data-umami-event="osmograph_download_click"
          data-umami-event-platform={SHORT_NAME[selected]}
          data-umami-event-version={OSMGRAPH_RELEASE_VERSION}
          className={buttonClass}
        >
          Download{ready ? ` for ${SHORT_NAME[selected]}` : ""}
        </a>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="osmograph-btn osmograph-btn-primary flex-shrink-0 border-l border-background/20 px-3"
      >
        ▾
      </button>

      {open && (
        <ul role="menu" aria-label="Download for your operating system" className="absolute top-full left-0 z-50 mt-1 w-60 border border-border bg-background">
          <li className="border-b border-border px-2 py-1">
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Osmograph {OSMGRAPH_RELEASE_VERSION} · direct download
            </span>
          </li>
          {OPTIONS.map((o) => (
            <li key={o.id}>
              <a
                href={o.href}
                onClick={() => setOpen(false)}
                data-umami-event="osmograph_download_platform_click"
                data-umami-event-platform={o.name}
                className="flex items-center gap-2 border-b border-border px-2 py-1 text-foreground transition-colors last:border-b-0 hover:bg-muted hover:text-foreground"
              >
                <span className="w-4 text-foreground flex-shrink-0">{o.name}</span>
                <span className="flex flex-col gap-0 min-w-0">
                  <span className="text-[9px] font-mono uppercase tracking-wider leading-none">{o.name}</span>
                  <span className="text-[9px] font-mono text-muted-foreground">{o.spec}</span>
                </span>
              </a>
            </li>
          ))}
          <li>
            <a href={OSMGRAPH_RELEASE_NOTES_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-2 py-1 text-[9px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground">
              Release notes
            </a>
          </li>
        </ul>
      )}
    </div>
  )
}