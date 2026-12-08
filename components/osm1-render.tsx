const SW = 114
const S = 2.7
const CX = 480
const CY = 340
const COS30 = Math.sqrt(3) / 2
const SIN30 = 0.5

type P3 = [number, number, number]

function pt([x, y, z]: P3): [number, number] {
  const yy = SW - y
  return [
    CX + (x - yy) * COS30 * S,
    CY + (x + yy) * SIN30 * S - z * S,
  ]
}

function poly(points: P3[]) {
  return points.map((point) => pt(point).join(",")).join(" ")
}

function frontRing(cx: number, cz: number, r: number, n = 28, y = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n
    return pt([cx + r * Math.cos(a), y, cz + r * Math.sin(a)])
  }).map((point) => point.join(",")).join(" ")
}

function xRing(x: number, cy: number, cz: number, r: number, n = 24) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n
    return pt([x, cy + r * Math.cos(a), cz + r * Math.sin(a)])
  }).map((point) => point.join(",")).join(" ")
}

function rearRing(cx: number, y: number, cz: number, r: number, n = 36) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n
    return pt([cx + r * Math.cos(a), y, cz + r * Math.sin(a)])
  }).map((point) => point.join(",")).join(" ")
}

function topRing(cx: number, cy: number, z: number, r: number, n = 24) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n
    return pt([cx + r * Math.cos(a), cy + r * Math.sin(a), z])
  }).map((point) => point.join(",")).join(" ")
}

function line(a: P3, b: P3) {
  const p1 = pt(a)
  const p2 = pt(b)
  return { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] }
}

const CARD_Y = [24, 48, 72, 96]
const SCREWS = [6.5, 115.5]

export default function Osm1Render({
  explode = 0,
  showLabels = true,
  className = "",
}: {
  explode?: number
  showLabels?: boolean
  className?: string
}) {
  const e = Math.max(0, Math.min(1, explode))
  const lidLift = e * 132
  const cardLift = e * 22
  const boardLift = e * 10
  const fanShift = e * 28
  const labelOpacity = 0.18 + e * 0.82

  return (
    <svg
      viewBox="0 0 960 760"
      role="img"
      aria-label="Parametric OSM-1 enclosure with front-panel controls, eight upright sensor slots, routed board and rear fan"
      className={className}
    >
      <defs>
        <linearGradient id="osm-lid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7f2e8" />
          <stop offset="0.45" stopColor="#e9e1d2" />
          <stop offset="1" stopColor="#cfc4b1" />
        </linearGradient>
        <linearGradient id="osm-front" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#efe9dc" />
          <stop offset="0.55" stopColor="#ddd3c1" />
          <stop offset="1" stopColor="#c5b9a4" />
        </linearGradient>
        <linearGradient id="osm-side" x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0" stopColor="#cfc4b1" />
          <stop offset="1" stopColor="#a99d88" />
        </linearGradient>
        <linearGradient id="osm-back" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#bcb09b" />
          <stop offset="1" stopColor="#8f8471" />
        </linearGradient>
        <linearGradient id="osm-panel" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#30312c" />
          <stop offset="1" stopColor="#10110f" />
        </linearGradient>
        <linearGradient id="osm-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#172622" />
          <stop offset="0.5" stopColor="#0b1412" />
          <stop offset="1" stopColor="#050807" />
        </linearGradient>
        <linearGradient id="osm-pcb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#276249" />
          <stop offset="1" stopColor="#103a2a" />
        </linearGradient>
        <linearGradient id="osm-card" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a8a62" />
          <stop offset="1" stopColor="#18523a" />
        </linearGradient>
        <linearGradient id="osm-can" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9c4b8" />
          <stop offset="0.42" stopColor="#78857a" />
          <stop offset="1" stopColor="#3d4941" />
        </linearGradient>
        <linearGradient id="osm-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1ede4" />
          <stop offset="0.5" stopColor="#b5ac9c" />
          <stop offset="1" stopColor="#736b5f" />
        </linearGradient>
        <radialGradient id="osm-shadow">
          <stop offset="0" stopColor="#1a1a17" stopOpacity="0.32" />
          <stop offset="0.6" stopColor="#1a1a17" stopOpacity="0.12" />
          <stop offset="1" stopColor="#1a1a17" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="osm-led">
          <stop offset="0" stopColor="#8df7b1" stopOpacity="1" />
          <stop offset="0.35" stopColor="#35d77c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#35d77c" stopOpacity="0" />
        </radialGradient>
        <pattern id="osm-traces" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 7 H12 V19 H24" fill="none" stroke="#c08b45" strokeWidth="0.7" opacity="0.55" />
          <path d="M18 0 V10 H5 V24" fill="none" stroke="#c08b45" strokeWidth="0.45" opacity="0.35" />
        </pattern>
        <filter id="osm-drop" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#1a1a17" floodOpacity="0.18" />
        </filter>
      </defs>

      <ellipse cx="490" cy="660" rx="300" ry="42" fill="url(#osm-shadow)" />

      <g filter="url(#osm-drop)">
        {/* left/back shell face */}
        <polygon
          points={poly([[0, 114, 0], [0, 0, 0], [0, 0, 60], [0, 114, 60]])}
          fill="url(#osm-back)"
          stroke="#8b806d"
          strokeWidth="0.8"
        />
        {/* right shell face */}
        <polygon
          points={poly([[122, 0, 0], [122, 114, 0], [122, 114, 60], [122, 0, 60]])}
          fill="url(#osm-side)"
          stroke="#8b806d"
          strokeWidth="0.8"
        />
        {/* front shell face */}
        <polygon
          points={poly([[0, 0, 0], [122, 0, 0], [122, 0, 60], [0, 0, 60]])}
          fill="url(#osm-front)"
          stroke="#8b806d"
          strokeWidth="0.8"
        />

        {/* cavity floor */}
        <polygon
          points={poly([[3, 3, 7], [119, 3, 7], [119, 111, 7], [3, 111, 7]])}
          fill="#0b1611"
          stroke="#1e2d25"
          strokeWidth="0.7"
        />
        {/* inner wall shadows */}
        <polygon points={poly([[3, 3, 7], [119, 3, 7], [119, 3, 59], [3, 3, 59]])} fill="#18261f" opacity="0.55" />
        <polygon points={poly([[119, 3, 7], [119, 111, 7], [119, 111, 59], [119, 3, 59]])} fill="#0d1913" opacity="0.7" />
        <polygon points={poly([[3, 111, 7], [119, 111, 7], [119, 111, 59], [3, 111, 59]])} fill="#08120d" opacity="0.8" />

        {/* shell top rim */}
        <polygon points={poly([[0, 0, 60], [122, 0, 60], [122, 3, 60], [0, 3, 60]])} fill="url(#osm-lid)" stroke="#8b806d" strokeWidth="0.6" />
        <polygon points={poly([[119, 3, 60], [122, 3, 60], [122, 114, 60], [119, 114, 60]])} fill="#d7ccb8" stroke="#8b806d" strokeWidth="0.6" />
        <polygon points={poly([[0, 3, 60], [119, 3, 60], [119, 114, 60], [0, 114, 60]])} fill="#0a120e" opacity="0.25" />

        {/* main board */}
        <g style={{ transform: `translate(0px, ${-boardLift}px)` }}>
          <polygon
            points={poly([[4, 4.5, 8.6], [118, 4.5, 8.6], [118, 109.5, 8.6], [4, 109.5, 8.6]])}
            fill="url(#osm-pcb)"
            stroke="#0b2a1d"
            strokeWidth="1"
          />
          <polygon
            points={poly([[4, 4.5, 8.6], [118, 4.5, 8.6], [118, 109.5, 8.6], [4, 109.5, 8.6]])}
            fill="url(#osm-traces)"
            opacity="0.75"
          />
          {[[28, 24], [52, 24], [76, 24], [100, 24], [34, 82], [58, 82], [82, 82], [100, 78]].map(([x, y], i) => (
            <polygon
              key={i}
              points={poly([[x, y, 9.1], [x + 7, y, 9.1], [x + 7, y + 5, 9.1], [x, y + 5, 9.1]])}
              fill={i % 3 === 0 ? "#d6b77b" : "#1a2c24"}
              stroke="#0a1711"
              strokeWidth="0.4"
            />
          ))}
          {[[24, 54], [98, 54]].map(([x, y], i) => (
            <g key={i}>
              <polygon
                points={poly([[x, y, 9.2], [x + 12, y, 9.2], [x + 12, y + 3, 9.2], [x, y + 3, 9.2]])}
                fill="#d9c18f"
                stroke="#7c6845"
                strokeWidth="0.4"
              />
              <polygon
                points={poly([[x, y + 3, 9.2], [x + 12, y + 3, 9.2], [x + 12, y + 10, 9.2], [x, y + 10, 9.2]])}
                fill="#2b2e28"
              />
            </g>
          ))}
        </g>

        {/* eight upright OSM-1 cards */}
        <g style={{ transform: `translate(0px, ${-cardLift}px)` }}>
          {CARD_Y.map((y, i) => (
            <g key={`left-${y}`}>
              <polygon points={poly([[14.5, y - 9, 12.5], [17.5, y - 9, 12.5], [17.5, y - 9, 44.5], [14.5, y - 9, 44.5]])} fill="#0d2b1d" stroke="#082116" strokeWidth="0.5" />
              <polygon points={poly([[17.5, y - 9, 12.5], [17.5, y + 9, 12.5], [17.5, y + 9, 44.5], [17.5, y - 9, 44.5]])} fill="url(#osm-card)" stroke="#0b3020" strokeWidth="0.7" />
              <polygon points={poly([[14.5, y - 9, 44.5], [17.5, y - 9, 44.5], [17.5, y + 9, 44.5], [14.5, y + 9, 44.5]])} fill="#5aa77b" stroke="#0b3020" strokeWidth="0.5" />
              <polygon points={xRing(17.6, y, 33, 6.2)} fill="url(#osm-can)" stroke="#2f3b34" strokeWidth="0.8" />
              <polygon points={xRing(17.75, y, 33, 4.4)} fill="#1d2822" opacity="0.9" />
              <polygon points={poly([[17.5, y - 2.5, 20], [17.5, y + 2.5, 20], [17.5, y + 2.5, 25], [17.5, y - 2.5, 25]])} fill="#d8bf82" opacity="0.8" />
              {i % 2 === 0 && (
                <polygon points={poly([[17.5, y - 7, 39], [17.5, y + 7, 39], [17.5, y + 7, 41], [17.5, y - 7, 41]])} fill="#f1e8cf" opacity="0.7" />
              )}
            </g>
          ))}
          {CARD_Y.map((y) => (
            <g key={`right-${y}`}>
              <polygon points={poly([[104.5, y - 9, 12.5], [107.5, y - 9, 12.5], [107.5, y - 9, 44.5], [104.5, y - 9, 44.5]])} fill="#0d2b1d" stroke="#082116" strokeWidth="0.5" />
              <polygon points={poly([[104.5, y - 9, 12.5], [104.5, y + 9, 12.5], [104.5, y + 9, 44.5], [104.5, y - 9, 44.5]])} fill="url(#osm-card)" stroke="#0b3020" strokeWidth="0.7" />
              <polygon points={poly([[104.5, y - 9, 44.5], [107.5, y - 9, 44.5], [107.5, y + 9, 44.5], [104.5, y + 9, 44.5]])} fill="#5aa77b" stroke="#0b3020" strokeWidth="0.5" />
              <polygon points={xRing(104.4, y, 33, 6.2)} fill="url(#osm-can)" stroke="#2f3b34" strokeWidth="0.8" />
              <polygon points={xRing(104.25, y, 33, 4.4)} fill="#1d2822" opacity="0.9" />
              <polygon points={poly([[104.5, y - 2.5, 20], [104.5, y + 2.5, 20], [104.5, y + 2.5, 25], [104.5, y - 2.5, 25]])} fill="#d8bf82" opacity="0.8" />
            </g>
          ))}
        </g>

        {/* rear fan */}
        <g style={{ transform: `translate(0px, ${fanShift}px)` }}>
          <polygon points={rearRing(61, 113.9, 33, 19.2)} fill="#101613" stroke="#c4bbaa" strokeWidth="1.2" />
          <polygon points={rearRing(61, 113.8, 33, 15.8)} fill="#0a0e0c" />
          {Array.from({ length: 7 }, (_, i) => {
            const a = (2 * Math.PI * i) / 7
            return (
              <path
                key={i}
                d={`M ${pt([61, 113.7, 33])[0]} ${pt([61, 113.7, 33])[1]} L ${pt([61 + 15 * Math.cos(a), 113.7, 33 + 15 * Math.sin(a)])[0]} ${pt([61 + 15 * Math.cos(a), 113.7, 33 + 15 * Math.sin(a)])[1]}`}
                fill="none"
                stroke="#6d756d"
                strokeWidth="2.4"
                opacity="0.65"
              />
            )
          })}
          <polygon points={rearRing(61, 113.65, 33, 4.2)} fill="#bfb5a3" />
        </g>

        {/* front panel and controls */}
        <polygon points={poly([[46, 0, 36.5], [76, 0, 36.5], [76, 0, 53.5], [46, 0, 53.5]])} fill="url(#osm-panel)" stroke="#050605" strokeWidth="1.1" />
        <polygon points={poly([[47.5, 0, 38.5], [74.5, 0, 38.5], [74.5, 0, 51.5], [47.5, 0, 51.5]])} fill="url(#osm-glass)" stroke="#374049" strokeWidth="0.8" />
        <path
          d={`M ${pt([49, 0, 49.5])[0]} ${pt([49, 0, 49.5])[1]} L ${pt([55, 0, 46])[0]} ${pt([55, 0, 46])[1]} L ${pt([60, 0, 47.5])[0]} ${pt([60, 0, 47.5])[1]} L ${pt([66, 0, 42.5])[0]} ${pt([66, 0, 42.5])[1]} L ${pt([73, 0, 43.5])[0]} ${pt([73, 0, 43.5])[1]}`}
          fill="none"
          stroke="#62e4aa"
          strokeWidth="1.2"
          className="osm-oled-trace"
        />
        <path
          d={`M ${pt([49, 0, 40.5])[0]} ${pt([49, 0, 40.5])[1]} L ${pt([56, 0, 41])[0]} ${pt([56, 0, 41])[1]} L ${pt([62, 0, 39.5])[0]} ${pt([62, 0, 39.5])[1]}`}
          fill="none"
          stroke="#d4f8e6"
          strokeWidth="0.7"
          opacity="0.7"
          className="osm-oled-trace osm-oled-delay"
        />

        {[
          [88, 49, "MEASURE"],
          [100, 49, "MENU"],
          [88, 39, "BOOT"],
          [100, 39, "RESET"],
        ].map(([x, z, label]) => (
          <g key={label as string}>
            <polygon points={frontRing(x as number, z as number, 3.4)} fill="#282a26" stroke="#8d8576" strokeWidth="0.7" />
            <polygon points={frontRing(x as number, z as number, 2.6)} fill="url(#osm-metal)" stroke="#373932" strokeWidth="0.5" />
            <polygon points={frontRing(x as number, z as number, 1.15)} fill="#151713" />
          </g>
        ))}

        {[47, 61, 75].map((x) => (
          <g key={`nostril-${x}`}>
            <polygon points={frontRing(x, 33, 3)} fill="#0b0d0b" stroke="#8f8677" strokeWidth="0.6" />
            <polygon points={frontRing(x, 33, 1.8)} fill="#050605" />
          </g>
        ))}

        <polygon points={frontRing(18, 10, 6)} fill="#161814" stroke="#8d8576" strokeWidth="0.7" />
        <polygon points={frontRing(18, 10, 4.2)} fill="#090b09" />

        <g className="osm-led">
          <polygon points={frontRing(80, 54.2, 3.6)} fill="url(#osm-led)" opacity="0.45" />
          <polygon points={frontRing(80, 54.2, 1.15)} fill="#73f0a2" stroke="#e1ffea" strokeWidth="0.5" />
        </g>

        {/* lid */}
        <g style={{ transform: `translate(0px, ${-lidLift}px)`, transformBox: "view-box" }}>
          <polygon points={poly([[0, 0, 66], [122, 0, 66], [122, 114, 66], [0, 114, 66]])} fill="url(#osm-lid)" stroke="#8b806d" strokeWidth="1" />
          <polygon points={poly([[0, 0, 60], [122, 0, 60], [122, 0, 66], [0, 0, 66]])} fill="#cfc4b1" stroke="#8b806d" strokeWidth="0.7" />
          <polygon points={poly([[122, 0, 60], [122, 114, 60], [122, 114, 66], [122, 0, 66]])} fill="#b9ad98" stroke="#8b806d" strokeWidth="0.7" />
          <polygon points={poly([[0, 0, 66], [122, 0, 66], [122, 114, 66], [0, 114, 66]])} fill="none" stroke="#f7f2e8" strokeWidth="0.7" opacity="0.55" />
          {SCREWS.map((x) => SCREWS.map((y) => (
            <g key={`${x}-${y}`}>
              <polygon points={topRing(x, y, 66.2, 3.2)} fill="#b2a791" stroke="#6d6458" strokeWidth="0.6" />
              <polygon points={topRing(x, y, 66.3, 1.55)} fill="#3f3c35" />
            </g>
          )))}
        </g>
      </g>

      {showLabels && (
        <g opacity={labelOpacity} fontFamily="var(--font-geist-mono), monospace" fontSize="10" letterSpacing="1.8" fill="#1a1a17">
          <g stroke="#1a1a17" strokeWidth="0.8" opacity="0.4">
            <line x1="480" y1="118" x2="480" y2="182" />
            <line x1="196" y1="342" x2="348" y2="360" />
            <line x1="144" y1="608" x2="350" y2="462" />
            <line x1="812" y1="274" x2="626" y2="332" />
          </g>
          <text x="480" y="106" textAnchor="middle">01 / PLAIN LID</text>
          <text x="170" y="330" textAnchor="end">02 / OSM-1 SLOTS ×8</text>
          <text x="120" y="628" textAnchor="start">03 / FRONT UI</text>
          <text x="826" y="264" textAnchor="start">04 / REAR FAN</text>
        </g>
      )}
    </svg>
  )
}
