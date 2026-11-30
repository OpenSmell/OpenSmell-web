"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, ChevronDown, Download } from "lucide-react"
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
  { id: "windows", name: "Windows", spec: ".exe · installer", href: OSMGRAPH_DOWNLOADS.windows },
  { id: "macos", name: "macOS", spec: "Apple silicon · .dmg", href: OSMGRAPH_DOWNLOADS.macos },
  { id: "linux-deb", name: "Linux", spec: "Debian / Ubuntu · .deb", href: OSMGRAPH_DOWNLOADS["linux-deb"] },
  { id: "linux-rpm", name: "Linux", spec: "Fedora / openSUSE · .rpm", href: OSMGRAPH_DOWNLOADS["linux-rpm"] },
  { id: "linux-appimage", name: "Linux", spec: "Any distro · .AppImage", href: OSMGRAPH_DOWNLOADS["linux-appimage"] },
]

const SHORT_NAME: Record<PlatformId, string> = {
  windows: "Windows",
  macos: "macOS",
  "linux-deb": "Linux",
  "linux-rpm": "Linux",
  "linux-appimage": "Linux",
}

function detectPlatform(): PlatformId {
  const ua = navigator.userAgent
  if (/Mac|iPhone|iPad/.test(ua)) return "macos"
  if (/Win/.test(ua)) return "windows"
  return "linux-deb"
}

export default function DownloadOsmograph({ fullWidth = false }: { fullWidth?: boolean }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<PlatformId>("windows")
  const [isMobile, setIsMobile] = useState(false)
  const [ready, setReady] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSelected(detectPlatform())
    setIsMobile(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent))
    setReady(true)
  }, [])

  useEffect(() => {
    if (!open) return
    const onDoc = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const current = OPTIONS.find((option) => option.id === selected) ?? OPTIONS[0]
  const href = ready ? current.href : OSMGRAPH_DOWNLOAD_PAGE
  const ariaLabel = ready
    ? `Download Osmograph ${OSMGRAPH_RELEASE_VERSION} for ${SHORT_NAME[selected]}`
    : `Download Osmograph ${OSMGRAPH_RELEASE_VERSION}`
  const wrapperClass = fullWidth ? "relative w-full" : "relative inline-block"
  const groupClass = fullWidth ? "flex w-full items-stretch" : "flex items-stretch gap-2"

  return (
    <div ref={rootRef} className={wrapperClass}>
      {/* HUD beta strip — single line, never wraps. */}
      <div className="mb-2 flex items-center gap-2 border border-yellow-border bg-yellow-background px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-yellow-foreground whitespace-nowrap overflow-hidden">
        <span className="border border-current px-1 leading-none shrink-0">β</span>
        <span className="shrink-0 truncate">
          v{OSMGRAPH_RELEASE_VERSION} · report issues on GitHub
        </span>
      </div>

      <div className={groupClass}>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Choose an Osmograph desktop build"
            data-umami-event="osmograph_download_click"
            data-umami-event-platform="mobile"
            data-umami-event-version={OSMGRAPH_RELEASE_VERSION}
            className={`hud-btn hud-btn-primary hud-edge min-w-0 shrink-0 ${fullWidth ? "w-full" : ""}`}
          >
            <Download className="h-3 w-3 shrink-0" />
            <span className="shrink-0 truncate">Choose build</span>
          </button>
        ) : (
          <a
            href={href}
            aria-label={ariaLabel}
            data-umami-event="osmograph_download_click"
            data-umami-event-platform={SHORT_NAME[selected]}
            data-umami-event-version={OSMGRAPH_RELEASE_VERSION}
            className={`hud-btn hud-btn-primary min-w-0 shrink-0 ${fullWidth ? "w-full" : ""}`}
          >
            <Download className="h-3 w-3 shrink-0" />
            <span className="shrink-0 truncate">Download</span>
            <span className="mx-1 shrink-0">·</span>
            <span className="shrink-0 truncate">{SHORT_NAME[selected]}</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Choose another operating system"
          className="hud-btn hud-btn-outline flex-shrink-0 border-l-0 px-2 shrink-0"
        >
          <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <ul
          role="menu"
          aria-label="Download for your operating system"
          className="absolute left-0 top-full z-50 mt-1 w-64 border border-foreground bg-background whitespace-nowrap overflow-hidden"
        >
          <li className="border-b border-border px-2 py-1">
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground shrink-0 truncate">
              Osmograph {OSMGRAPH_RELEASE_VERSION} · direct download
            </span>
          </li>
          {OPTIONS.map((option) => (
            <li key={option.id}>
              <a
                href={option.href}
                onClick={() => setOpen(false)}
                role="menuitem"
                data-umami-event="osmograph_download_platform_click"
                data-umami-event-platform={option.name}
                className="group flex items-center gap-2 border-b border-border px-2 py-1 font-mono text-[9px] uppercase tracking-wider transition-colors last:border-b-0 hover:bg-foreground hover:text-background whitespace-nowrap"
              >
                <span className="w-14 flex-shrink-0 shrink-0 truncate">{option.name}</span>
                <span className="flex-1 min-w-0 truncate text-muted-foreground group-hover:text-background/70 shrink-0">
                  {option.spec}
                </span>
                <ArrowRight className="h-3 w-3 flex-shrink-0 shrink-0" />
              </a>
            </li>
          ))}
          <li>
            <a
              href={OSMGRAPH_RELEASE_NOTES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground hover:text-foreground whitespace-nowrap shrink-0 truncate"
            >
              Release notes <ArrowRight className="h-3 w-3 flex-shrink-0" />
            </a>
          </li>
        </ul>
      )}
    </div>
  )
}
