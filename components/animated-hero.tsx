"use client"

import { useEffect, useRef } from "react"

type HexCell = {
  x: number
  y: number
  size: number
  phase: number
  baseAlpha: number
}

type EvapParticle = {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  life: number
  maxLife: number
  wobble: number
}

type Molecule = {
  atoms: { x: number; y: number; r: number }[]
  bonds: [number, number][]
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotSpeed: number
  scale: number
}

const HEX_SIZE = 46

const MOLECULES = [
  {
    atoms: [
      { x: 0, y: 0, r: 1 },
      { x: 1.8, y: 1.4, r: 0.7 },
      { x: 1.8, y: -1.4, r: 0.7 },
    ],
    bonds: [[0, 1], [0, 2]] as [number, number][],
  },
  {
    atoms: [
      { x: 0, y: 0, r: 1.2 },
      { x: 2, y: 0, r: 0.8 },
      { x: -1, y: 1.8, r: 0.8 },
      { x: -1, y: -1.8, r: 0.8 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3]] as [number, number][],
  },
  {
    atoms: [
      { x: 0, y: 0, r: 0.8 },
      { x: 1.8, y: 0.9, r: 0.7 },
      { x: 1.8, y: -0.9, r: 0.7 },
      { x: -1.4, y: 1.4, r: 0.6 },
      { x: -1.4, y: -1.4, r: 0.6 },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] as [number, number][],
  },
]

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0
  return !(hasNeg && hasPos)
}

/**
 * Quiet hex lattice with vapor particles released on hover.
 * It sits behind hero content; pointer tracking stays on window so links and
 * buttons remain clickable.
 */
export default function AnimatedHero({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0
    let visible = true
    let width = 0
    let height = 0
    let mouse = { x: -1000, y: -1000 }
    let hexes: HexCell[] = []
    let particles: EvapParticle[] = []
    let molecules: Molecule[] = []

    const buildHexGrid = (w: number, h: number) => {
      hexes = []
      const hSpacing = HEX_SIZE * Math.sqrt(3) + 5
      const vSpacing = HEX_SIZE * 1.5 + 5
      const cols = Math.ceil(w / hSpacing) + 2
      const rows = Math.ceil(h / vSpacing) + 2

      // Lower-right triangle: structure without a busy full-page grid.
      const ax = w * 0.28
      const ay = h + 20
      const bx = w + 20
      const by = h + 20
      const cx = w + 20
      const cy = h * 0.12

      for (let row = 0; row < rows; row++) {
        const offset = (row % 2) * (hSpacing / 2)
        for (let col = 0; col < cols; col++) {
          const x = col * hSpacing + offset
          const y = row * vSpacing
          if (pointInTriangle(x, y, ax, ay, bx, by, cx, cy)) {
            hexes.push({
              x,
              y,
              size: HEX_SIZE,
              phase: Math.random() * Math.PI * 2,
              baseAlpha: 0.38 + Math.random() * 0.22,
            })
          }
        }
      }
    }

    const spawnParticle = (hexX: number, hexY: number) => {
      particles.push({
        x: hexX + (Math.random() - 0.5) * HEX_SIZE,
        y: hexY + (Math.random() - 0.5) * HEX_SIZE,
        vx: -(0.25 + Math.random() * 0.5),
        vy: -(0.45 + Math.random() * 0.9),
        radius: 1.5 + Math.random() * 3,
        alpha: 0.45 + Math.random() * 0.35,
        life: 0,
        maxLife: 90 + Math.random() * 140,
        wobble: Math.random() * Math.PI * 2,
      })
    }

    const initMolecules = (w: number, h: number) => {
      molecules = MOLECULES.slice(0, 4).map((def, index) => ({
        atoms: def.atoms.map((atom) => ({ ...atom })),
        bonds: def.bonds,
        x: w * (0.18 + index * 0.19),
        y: h * (0.12 + Math.random() * 0.4),
        vx: (Math.random() - 0.5) * 0.05 - 0.02,
        vy: -(0.025 + Math.random() * 0.04),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.003,
        scale: 2.4 + Math.random() * 1.8,
      }))
    }

    const drawHex = (cx: number, cy: number, size: number) => {
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6
        const px = cx + size * Math.cos(angle)
        const py = cy + size * Math.sin(angle)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
    }

    const drawMolecule = (molecule: Molecule, ink: string) => {
      const cos = Math.cos(molecule.rotation)
      const sin = Math.sin(molecule.rotation)
      ctx.strokeStyle = `rgba(${ink},0.09)`
      ctx.lineWidth = 1.2
      for (const [i, j] of molecule.bonds) {
        const a = molecule.atoms[i]
        const b = molecule.atoms[j]
        const x1 = molecule.x + (a.x * cos - a.y * sin) * molecule.scale
        const y1 = molecule.y + (a.x * sin + a.y * cos) * molecule.scale
        const x2 = molecule.x + (b.x * cos - b.y * sin) * molecule.scale
        const y2 = molecule.y + (b.x * sin + b.y * cos) * molecule.scale
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
      ctx.fillStyle = `rgba(${ink},0.12)`
      for (const atom of molecule.atoms) {
        const x = molecule.x + (atom.x * cos - atom.y * sin) * molecule.scale
        const y = molecule.y + (atom.x * sin + atom.y * cos) * molecule.scale
        ctx.beginPath()
        ctx.arc(x, y, atom.r * molecule.scale * 0.62, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      buildHexGrid(width, height)
      initMolecules(width, height)
      if (reduceMotion) draw(0)
    }

    const draw = (time: number) => {
      const dark = document.documentElement.classList.contains("dark")
      const ink = dark ? "255,255,255" : "26,26,23"
      ctx.clearRect(0, 0, width, height)

      for (const hex of hexes) {
        const pulse = Math.sin(time * 0.0004 + hex.phase) * 0.18 + 0.82
        const dx = mouse.x - hex.x
        const dy = mouse.y - hex.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const glow = Math.max(0, 1 - dist / 150)
        const alpha = Math.min(hex.baseAlpha * pulse + glow * 0.85, 0.92)

        drawHex(hex.x, hex.y, hex.size)
        ctx.strokeStyle = `rgba(${ink},${alpha})`
        ctx.lineWidth = 0.8 + glow * 0.5
        ctx.stroke()

        drawHex(hex.x, hex.y, hex.size * 0.86)
        ctx.fillStyle = `rgba(${ink},${alpha * 0.045 + glow * 0.07})`
        ctx.fill()

        if (glow > 0.05) {
          drawHex(hex.x, hex.y, hex.size * 1.18)
          ctx.fillStyle = `rgba(${ink},${glow * 0.07})`
          ctx.fill()
          if (!reduceMotion && glow > 0.32 && Math.random() < glow * 0.12) {
            spawnParticle(hex.x, hex.y)
          }
        }
      }

      if (!reduceMotion && particles.length < 55 && Math.random() < 0.02 && hexes.length) {
        const source = hexes[Math.floor(Math.random() * hexes.length)]
        if (source) spawnParticle(source.x, source.y)
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        particle.x += particle.vx + Math.sin(time * 0.001 + particle.wobble + particle.life * 0.03) * 0.25
        particle.y += particle.vy
        particle.vx *= 0.997
        particle.life++
        const progress = particle.life / particle.maxLife
        const alpha = particle.alpha * (1 - progress * progress)
        if (progress >= 1 || particle.y < -30 || particle.x < -30) {
          particles.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.radius * (1 - progress * 0.3), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${ink},${alpha * 0.42})`
        ctx.fill()
      }

      for (const molecule of molecules) {
        if (!reduceMotion) {
          molecule.x += molecule.vx
          molecule.y += molecule.vy
          molecule.rotation += molecule.rotSpeed
          if (molecule.x < -140) molecule.x = width + 140
          if (molecule.x > width + 140) molecule.x = -140
          if (molecule.y < -140) molecule.y = height + 140
          if (molecule.y > height + 140) molecule.y = -140
        }
        drawMolecule(molecule, ink)
      }
    }

    const animate = (time: number) => {
      if (visible) draw(time)
      frame = requestAnimationFrame(animate)
    }

    const onPointerMove = (event: MouseEvent | TouchEvent) => {
      const point = "touches" in event ? event.touches[0] : event
      if (!point) return
      const rect = canvas.getBoundingClientRect()
      mouse = { x: point.clientX - rect.left, y: point.clientY - rect.top }
    }
    const onPointerLeave = () => {
      mouse = { x: -1000, y: -1000 }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
      },
      { threshold: 0 },
    )
    observer.observe(canvas)

    resize()
    if (!reduceMotion) frame = requestAnimationFrame(animate)

    const resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(resize)
      : null
    resizeObserver?.observe(canvas)
    window.addEventListener("resize", resize)
    window.addEventListener("mousemove", onPointerMove)
    window.addEventListener("touchmove", onPointerMove, { passive: true })
    window.addEventListener("mouseleave", onPointerLeave)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener("resize", resize)
      window.removeEventListener("mousemove", onPointerMove)
      window.removeEventListener("touchmove", onPointerMove)
      window.removeEventListener("mouseleave", onPointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  )
}
