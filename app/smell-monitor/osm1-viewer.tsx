"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { trackEvent } from "@/lib/analytics"

type ViewMode = "closed" | "cutaway" | "exploded"

type ViewVariant = "hero" | "inside"

interface Osm1ViewerProps {
  variant?: ViewVariant
  poster?: string
  posterAlt?: string
  className?: string
}

type HotspotSide = "left" | "right"

interface HotspotMeta {
  id: string
  label: string
  detail: string
  modes: ViewMode[]
  side: HotspotSide
}

interface HotspotAnchor {
  object?: string
  position?: [number, number, number]
  offset?: [number, number, number]
  normal?: [number, number, number] | null
}

interface ResolvedHotspot extends HotspotMeta {
  anchor: THREE.Vector3 | (() => THREE.Vector3)
  normal: THREE.Vector3 | null
}

const MODE_LABELS: Record<ViewMode, string> = {
  closed: "Assembled",
  cutaway: "Cutaway",
  exploded: "Exploded",
}

const HOTSPOTS: (HotspotMeta & HotspotAnchor)[] = [
  {
    id: "front-display",
    label: "0.96″ OLED",
    detail:
      "Sealed status display. Baseline, live value and fault state stay readable across the room; the UI harness never enters the sample path.",
    modes: ["closed"],
    side: "right",
    position: [0.061, 0.044, 0.002],
    normal: [0, 0, 1],
  },
  {
    id: "front-controls",
    label: "Four controls",
    detail:
      "MEASURE, MENU, BOOT and RESET. Sealed 3.4 mm caps in the front wall, outside the gasketed display pod.",
    modes: ["closed"],
    side: "right",
    position: [0.094, 0.0435, 0.002],
    normal: [0, 0, 1],
  },
  {
    id: "front-intake",
    label: "3 × intake",
    detail:
      "Three Ø6 mm nostrils feed the central sample channel. Recessed tubes and dark mesh keep dust and fingers out.",
    modes: ["closed"],
    side: "right",
    position: [0.061, 0.033, 0.002],
    normal: [0, 0, 1],
  },
  {
    id: "front-usb",
    label: "USB-C",
    detail:
      "Panel-mount USB-C bulkhead at (18, 10): power, serial and firmware. The connector sits inside the flange.",
    modes: ["closed"],
    side: "right",
    position: [0.018, 0.01, 0.002],
    normal: [0, 0, 1],
  },
  {
    id: "mq135",
    label: "MQ-135 / VOC",
    detail:
      "Analog MOX can on a 20 × 32 mm carrier. VOCs and process off-gases; keyed 1×6 socket, straight lift for service.",
    modes: ["cutaway", "exploded"],
    side: "right",
    object: "module_MQ135",
    offset: [0.017, 0.002, 0],
    normal: [1, 0, 0],
  },
  {
    id: "mq136",
    label: "MQ-136 / H₂S",
    detail:
      "MOX can tuned for hydrogen sulfide. Same carrier, same socket as every other module; swap without tools.",
    modes: ["cutaway", "exploded"],
    side: "right",
    object: "module_MQ136",
    offset: [0.017, 0.002, 0],
    normal: [1, 0, 0],
  },
  {
    id: "mics",
    label: "MiCS-6814 / NO₂",
    detail:
      "Three-element MEMS die for NO₂, CO and VOCs, with an ADC on the back of the carrier.",
    modes: ["cutaway", "exploded"],
    side: "right",
    object: "module_MiCS",
    offset: [0.017, 0.002, 0],
    normal: [1, 0, 0],
  },
  {
    id: "ze03",
    label: "ZE03 / C₂H₄",
    detail:
      "Electrochemical ethylene cell, Ø23.5 × 24.5 mm, seated on a 5-pin carrier. The can faces the sample channel.",
    modes: ["cutaway", "exploded"],
    side: "right",
    object: "module_ZE03",
    offset: [0.017, 0.002, 0],
    normal: [1, 0, 0],
  },
  {
    id: "scd40",
    label: "SCD40 / CO₂",
    detail:
      "True NDIR CO₂ on the right wall, station 24. Qwiic to J18; the sensor faces inward and lifts straight out of its bracket.",
    modes: ["cutaway", "exploded"],
    side: "left",
    object: "module_SCD40",
    offset: [0.006, 0.002, 0],
    normal: null,
  },
  {
    id: "fan",
    label: "40 mm fan",
    detail:
      "Axial fan pulls sample through the 0.57 L cavity. A 20 s purge clears more than 99% of the previous sample.",
    modes: ["cutaway", "exploded"],
    side: "right",
    object: "fan_rotor",
    offset: [0, 0.01, 0.006],
    normal: null,
  },
  {
    id: "board",
    label: "Main board",
    detail:
      "ESP32-WROOM, two 16-bit ADS1115s and an 8-channel I²C mux, with USB-C, Wi-Fi and BLE. 114 × 105 mm, two layers.",
    modes: ["cutaway", "exploded"],
    side: "right",
    position: [0.078, 0.013, -0.045],
    normal: null,
  },
]

// GLTFLoader strips reserved characters (dots, colons, slashes) from node names,
// so resolve the sanitized form as well as the raw authoring name.
const sanitizeName = (name: string) =>
  name.replace(/\s/g, "_").replace(/[\[\]\.:\/]/g, "")

const FRONT_PART_NAMES = [
  "oled_screen",
  "screen_gasket_t",
  "screen_gasket_b",
  "screen_gasket_l",
  "screen_gasket_r",
  "oled_pcb",
  "oled_tail",
  "btn_label_MEASURE",
  "btn_label_MENU",
  "btn_label_BOOT",
  "btn_label_RESET",
  "usb_slot",
  "usb_bar_t",
  "usb_bar_b",
  "usb_bar_l",
  "usb_bar_r",
  "air_label",
  "front_brand",
  "front_word",
  "front_rule",
  "front_model",
  "usb_label",
  "display_bezel",
  "display_gasket",
  "display_window",
  "oled_module",
  "btn_cap_MEASURE",
  "btn_seal_MEASURE",
  "btn_cap_MENU",
  "btn_seal_MENU",
  "btn_cap_BOOT",
  "btn_seal_BOOT",
  "btn_cap_RESET",
  "btn_seal_RESET",
  "grommet",
  "grommet_groove",
  "usb_flange",
  "usb_edge",
  "usb_face",
  "usb_body",
  "Cylinder",
  "nostril_ring_47.0",
  "nostril_tube_o_47.0",
  "nostril_mesh_47.0",
  "nostril_back_47.0",
  "nostril_ring_61.0",
  "nostril_tube_o_61.0",
  "nostril_mesh_61.0",
  "nostril_back_61.0",
  "nostril_ring_75.0",
  "nostril_tube_o_75.0",
  "nostril_mesh_75.0",
  "nostril_back_75.0",
]

const MODULE_NAMES = [
  "module_MQ135",
  "module_MQ136",
  "module_MiCS",
  "module_ZE03",
  "module_SCD40",
]

const LID_NAMES = ["lid", "lid_gasket", "lid_screw_0", "lid_screw_1", "lid_screw_2", "lid_screw_3"]

const FAN_NAMES = ["fan_frame", "fan_rotor", "fan_guard", "fan_screw_0", "fan_screw_1", "fan_screw_2", "fan_screw_3"]

const CAMERA_FRAMES: Record<ViewMode, { position: [number, number, number]; target: [number, number, number] }> = {
  closed: {
    position: [0.152, 0.13, 0.192],
    target: [0.061, 0.032, -0.055],
  },
  cutaway: {
    position: [0.142, 0.178, 0.18],
    target: [0.061, 0.037, -0.052],
  },
  exploded: {
    position: [0.1, 0.32, 0.44],
    target: [0.061, 0.085, -0.05],
  },
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export default function Osm1Viewer({
  variant = "hero",
  poster,
  posterAlt = "opensmell OSM-1 smell monitor",
  className = "",
}: Osm1ViewerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const hotspotEls = useRef<Map<string, HTMLButtonElement>>(new Map())
  const [mode, setMode] = useState<ViewMode>(variant === "inside" ? "cutaway" : "closed")
  const [explodePct, setExplodePct] = useState(0)
  const [fanOn, setFanOn] = useState(true)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [reduced, setReduced] = useState(false)

  const modeRef = useRef<ViewMode>(mode)
  const explodeTargetRef = useRef(0)
  const fanOnRef = useRef(true)
  const resetViewRef = useRef<(() => void) | null>(null)
  const applyModeRef = useRef<((next: ViewMode) => void) | null>(null)
  const frameCameraRef = useRef<((next: ViewMode, immediate?: boolean) => void) | null>(null)
  const explodeTrackedRef = useRef(false)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => {
      setReduced(media.matches)
      if (media.matches) {
        setFanOn(false)
      }
    }
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    modeRef.current = mode
    applyModeRef.current?.(mode)
    frameCameraRef.current?.(mode)
    setActiveId(null)
  }, [mode])

  useEffect(() => {
    explodeTargetRef.current = explodePct / 100
  }, [explodePct])

  useEffect(() => {
    fanOnRef.current = fanOn
  }, [fanOn])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const probe = document.createElement("canvas")
    const gl = probe.getContext("webgl2") ?? probe.getContext("webgl")
    if (!gl) {
      setFailed(true)
      return
    }

    let disposed = false
    let raf = 0
    let last = performance.now()
    let inView = true
    let orbitTracked = false

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 2)
    camera.position.set(...CAMERA_FRAMES.closed.position)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.92
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.domElement.className = "h-full w-full touch-none"
    renderer.domElement.setAttribute("aria-hidden", "true")
    renderer.domElement.style.cursor = "grab"
    host.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...CAMERA_FRAMES.closed.target)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.minDistance = 0.17
    controls.maxDistance = 0.85
    controls.minPolarAngle = 0.12
    controls.maxPolarAngle = Math.PI * 0.495
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    controls.autoRotate = variant === "hero" && !prefersReducedMotion
    controls.autoRotateSpeed = 0.55
    controls.update()

    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const envTarget = pmrem.fromScene(room, 0.04)
    scene.environment = envTarget.texture
    scene.environmentIntensity = 0.45

    const key = new THREE.DirectionalLight(0xfff2df, 1.75)
    key.position.set(0.26, 0.36, 0.22)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.near = 0.04
    key.shadow.camera.far = 1.1
    key.shadow.camera.left = -0.15
    key.shadow.camera.right = 0.15
    key.shadow.camera.top = 0.18
    key.shadow.camera.bottom = -0.12
    key.shadow.bias = -0.00025
    key.shadow.normalBias = 0.0011
    key.shadow.radius = 4
    key.target.position.set(0.061, 0.03, -0.055)
    scene.add(key)
    scene.add(key.target)

    const fill = new THREE.DirectionalLight(0xdfe9ff, 0.55)
    fill.position.set(-0.24, 0.18, 0.16)
    scene.add(fill)

    const rim = new THREE.DirectionalLight(0xfff7e9, 0.9)
    rim.position.set(-0.08, 0.14, -0.32)
    scene.add(rim)

    const hemi = new THREE.HemisphereLight(0xfff8ec, 0xb9aa91, 0.45)
    scene.add(hemi)

    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.8),
      new THREE.ShadowMaterial({ color: 0x241c12, opacity: 0.17 })
    )
    shadowCatcher.rotation.x = -Math.PI / 2
    shadowCatcher.position.set(0.061, -0.0005, -0.05)
    shadowCatcher.receiveShadow = true
    scene.add(shadowCatcher)

    const modelRoot = new THREE.Group()
    scene.add(modelRoot)

    const objects = new Map<string, THREE.Object3D>()
    const resolveObject = (name: string) =>
      objects.get(name) ?? objects.get(sanitizeName(name)) ?? null
    const frontParts: THREE.Object3D[] = []
    const lidParts: THREE.Object3D[] = []
    const fanParts: THREE.Object3D[] = []
    const moduleParts: THREE.Object3D[] = []
    let fanRotor: THREE.Object3D | null = null
    let shell: THREE.Object3D | null = null
    let cutaway: THREE.Object3D | null = null
    let filter: THREE.Object3D | null = null
    let resolvedHotspots: ResolvedHotspot[] = []
    let basePositions = new Map<THREE.Object3D, THREE.Vector3>()
    let explodeCurrent = 0
    let cameraTween:
      | {
          fromPosition: THREE.Vector3
          toPosition: THREE.Vector3
          fromTarget: THREE.Vector3
          toTarget: THREE.Vector3
          t: number
          duration: number
        }
      | null = null

    const size = new THREE.Vector2(1, 1)
    const tmpWorld = new THREE.Vector3()
    const tmpProject = new THREE.Vector3()

    const applySize = () => {
      const rect = host.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      size.set(width, height)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    applySize()

    const resizeObserver = new ResizeObserver(applySize)
    resizeObserver.observe(host)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
      },
      { rootMargin: "120px 0px" }
    )
    intersectionObserver.observe(host)

    const applyMode = (next: ViewMode) => {
      const inside = next !== "closed"
      if (shell) shell.visible = !inside
      if (cutaway) cutaway.visible = inside
      frontParts.forEach((part) => {
        part.visible = !inside
      })
      const lidVisible = next !== "cutaway"
      lidParts.forEach((part) => {
        part.visible = lidVisible
      })
      if (filter) filter.visible = next !== "cutaway"
    }

    const applyExplode = (value: number) => {
      explodeCurrent = value
      moduleParts.forEach((part) => {
        const base = basePositions.get(part)
        if (base) part.position.y = base.y + 0.045 * value
      })
      lidParts.forEach((part) => {
        const base = basePositions.get(part)
        if (base) part.position.y = base.y + 0.085 * value
      })
      if (filter) {
        const base = basePositions.get(filter)
        if (base) {
          // Lift and pull the filter rearward so it does not mask the module stack.
          filter.position.set(base.x, base.y + 0.075 * value, base.z - 0.07 * value)
        }
      }
      fanParts.forEach((part) => {
        const base = basePositions.get(part)
        if (base) part.position.z = base.z - 0.055 * value
      })
    }

    const frameCamera = (next: ViewMode, immediate = false) => {
      const frame = CAMERA_FRAMES[next]
      const toTarget = new THREE.Vector3(...frame.target)
      const rawPosition = new THREE.Vector3(...frame.position)
      // Narrow viewports need a little more distance so the product still fits.
      const fit = camera.aspect < 1.15 ? 1.2 : camera.aspect < 1.4 ? 1.07 : 1
      const toPosition = toTarget
        .clone()
        .add(rawPosition.clone().sub(toTarget).multiplyScalar(fit))
      if (immediate || prefersReducedMotion) {
        camera.position.copy(toPosition)
        controls.target.copy(toTarget)
        controls.update()
        cameraTween = null
        return
      }
      cameraTween = {
        fromPosition: camera.position.clone(),
        toPosition,
        fromTarget: controls.target.clone(),
        toTarget,
        t: 0,
        duration: 0.72,
      }
    }

    resetViewRef.current = () => frameCamera(modeRef.current, false)
    applyModeRef.current = applyMode
    frameCameraRef.current = frameCamera

    const onControlStart = () => {
      cameraTween = null
      controls.autoRotate = false
      renderer.domElement.style.cursor = "grabbing"
      if (!orbitTracked) {
        orbitTracked = true
        trackEvent("osm1_viewer_orbit", { placement: "smell_monitor_page", variant })
      }
    }
    const onControlEnd = () => {
      renderer.domElement.style.cursor = "grab"
    }
    controls.addEventListener("start", onControlStart)
    controls.addEventListener("end", onControlEnd)

    const loader = new GLTFLoader()
    const draco = new DRACOLoader()
    draco.setDecoderPath("/smell-monitor/draco/")
    loader.setDRACOLoader(draco)

    loader.load(
      "/smell-monitor/osm1.glb",
      (gltf) => {
        if (disposed) return
        const root = gltf.scene
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true
            child.receiveShadow = true
            const mesh = child as THREE.Mesh
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            materials.forEach((material) => {
              if (!material) return
              if ("envMapIntensity" in material) {
                ;(material as THREE.MeshStandardMaterial).envMapIntensity = 0.5
              }
              if (material.name === "OLED screen") {
                material.toneMapped = false
              }
              if (material.name === "button cap") {
                ;(material as THREE.MeshStandardMaterial).roughness = 0.55
              }
            })
          }
          if (child.name) objects.set(child.name, child)
        })

        modelRoot.add(root)

        shell = resolveObject("shell")
        cutaway = resolveObject("shell_cutaway")
        filter = resolveObject("filter")
        fanRotor = resolveObject("fan_rotor")

        FRONT_PART_NAMES.forEach((name) => {
          const object = resolveObject(name)
          if (object) frontParts.push(object)
        })
        LID_NAMES.forEach((name) => {
          const object = resolveObject(name)
          if (object) lidParts.push(object)
        })
        FAN_NAMES.forEach((name) => {
          const object = resolveObject(name)
          if (object) fanParts.push(object)
        })
        MODULE_NAMES.forEach((name) => {
          const object = resolveObject(name)
          if (object) moduleParts.push(object)
        })

        const movingParts = [...moduleParts, ...lidParts, ...fanParts]
        if (filter) movingParts.push(filter)
        basePositions = new Map(movingParts.map((part) => [part, part.position.clone()]))

        if (cutaway) cutaway.visible = false

        resolvedHotspots = HOTSPOTS.map((hotspot) => {
          const anchor: THREE.Vector3 | (() => THREE.Vector3) = hotspot.object
            ? () => {
                const object = resolveObject(hotspot.object as string)
                const offset = hotspot.offset ?? [0, 0, 0]
                if (!object) return new THREE.Vector3()
                object.getWorldPosition(tmpWorld)
                return tmpWorld.clone().add(new THREE.Vector3(...offset))
              }
            : new THREE.Vector3(...(hotspot.position ?? [0, 0, 0]))
          return {
            id: hotspot.id,
            label: hotspot.label,
            detail: hotspot.detail,
            modes: hotspot.modes,
            side: hotspot.side,
            anchor,
            normal: hotspot.normal ? new THREE.Vector3(...hotspot.normal) : null,
          }
        })

        applyMode(modeRef.current)
        applyExplode(explodeTargetRef.current)
        frameCamera(modeRef.current, true)
        setReady(true)
      },
      undefined,
      (error) => {
        if (disposed) return
        console.error("OSM-1 model failed to load", error)
        setFailed(true)
      }
    )

    const updateHotspots = () => {
      const width = size.x
      const height = size.y
      const currentMode = modeRef.current
      HOTSPOTS.forEach((meta) => {
        const el = hotspotEls.current.get(meta.id)
        if (!el) return
        const resolved = resolvedHotspots.find((hotspot) => hotspot.id === meta.id)
        if (!resolved || !meta.modes.includes(currentMode)) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          return
        }
        const world =
          typeof resolved.anchor === "function" ? resolved.anchor() : resolved.anchor.clone()
        if (resolved.normal) {
          const toCamera = camera.position.clone().sub(world).normalize()
          if (toCamera.dot(resolved.normal) < 0.12) {
            el.style.opacity = "0"
            el.style.pointerEvents = "none"
            return
          }
        }
        tmpProject.copy(world).project(camera)
        if (tmpProject.z < -1 || tmpProject.z > 1) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          return
        }
        const x = (tmpProject.x * 0.5 + 0.5) * width
        const y = (-tmpProject.y * 0.5 + 0.5) * height
        if (x < 8 || x > width - 8 || y < 8 || y > height - 8) {
          el.style.opacity = "0"
          el.style.pointerEvents = "none"
          return
        }
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
        el.style.opacity = "1"
        el.style.pointerEvents = "auto"
      })
    }

    const animate = (now: number) => {
      if (disposed) return
      raf = window.requestAnimationFrame(animate)
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      if (!inView) return

      const explodeTarget = explodeTargetRef.current
      if (Math.abs(explodeTarget - explodeCurrent) > 0.0005) {
        explodeCurrent += (explodeTarget - explodeCurrent) * Math.min(1, dt * 7)
        applyExplode(explodeCurrent)
      } else if (explodeCurrent !== explodeTarget) {
        applyExplode(explodeTarget)
      }

      if (fanRotor && fanOnRef.current) {
        fanRotor.rotation.z -= dt * Math.PI * 2 * 1.7
      }

      if (cameraTween) {
        cameraTween.t = Math.min(1, cameraTween.t + dt / cameraTween.duration)
        const k = easeInOutCubic(cameraTween.t)
        camera.position.lerpVectors(cameraTween.fromPosition, cameraTween.toPosition, k)
        controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, k)
        if (cameraTween.t >= 1) cameraTween = null
      }

      controls.update()
      camera.updateMatrixWorld()
      scene.updateMatrixWorld(true)
      renderer.render(scene, camera)
      updateHotspots()
    }

    const onVisibility = () => {
      if (!document.hidden) last = performance.now()
    }
    document.addEventListener("visibilitychange", onVisibility)

    raf = window.requestAnimationFrame(animate)

    return () => {
      disposed = true
      window.cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      controls.removeEventListener("start", onControlStart)
      controls.removeEventListener("end", onControlEnd)
      controls.dispose()
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.geometry?.dispose()
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        materials.forEach((material) => {
          if (!material) return
          for (const keyName of Object.keys(material)) {
            const value = (material as unknown as Record<string, unknown>)[keyName]
            if (value && (value as THREE.Texture).isTexture) {
              ;(value as THREE.Texture).dispose()
            }
          }
          material.dispose()
        })
      })
      envTarget.dispose()
      pmrem.dispose()
      draco.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement)
      }
      resetViewRef.current = null
      applyModeRef.current = null
      frameCameraRef.current = null
    }
  }, [variant])

  const activeHotspot = activeId ? HOTSPOTS.find((hotspot) => hotspot.id === activeId) : null

  const changeMode = (next: ViewMode) => {
    setMode(next)
    setExplodePct(next === "exploded" ? 100 : 0)
    trackEvent("osm1_viewer_mode", {
      placement: "smell_monitor_page",
      variant,
      mode: next,
    })
  }

  const onExplodeChange = (value: number) => {
    setExplodePct(value)
    if (value === 0) {
      setMode("cutaway")
    } else {
      setMode("exploded")
    }
    if (!explodeTrackedRef.current) {
      explodeTrackedRef.current = true
      trackEvent("osm1_viewer_explode", { placement: "smell_monitor_page", variant })
    }
  }

  const stageLabel = variant === "inside" ? "OSM-1 / interior" : "OSM-1 / live CAD"
  const showControls = variant === "inside" && !failed

  return (
    <div
      className={`relative w-full overflow-hidden border border-foreground/15 bg-[#f7f2e8] ${className}`}
      style={{
        background:
          "radial-gradient(120% 95% at 50% 18%, #fffdf8 0%, #f7f2e8 54%, #eee7d9 100%)",
      }}
      role="group"
      aria-label="Interactive 3D model of the opensmell OSM-1 smell monitor"
      data-osm1-viewer={variant}
      data-osm1-ready={ready ? "true" : "false"}
      data-osm1-failed={failed ? "true" : "false"}
    >
      <div
        ref={hostRef}
        className={`absolute inset-x-0 top-0 ${
          variant === "inside" ? "bottom-[80px] sm:bottom-[60px]" : "bottom-0"
        } transition-opacity duration-500 ${
          failed ? "pointer-events-none opacity-0" : ready ? "opacity-100" : "opacity-0"
        }`}
      />

      {poster ? (
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            ready || failed ? "opacity-0" : "opacity-100"
          }`}
        >
          <Image
            src={poster}
            alt={posterAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            loading={variant === "hero" ? "eager" : "lazy"}
            className="object-contain p-3"
          />
        </div>
      ) : null}

      {failed && poster ? (
        <div className="absolute inset-0">
          <Image
            src={poster}
            alt={posterAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-contain p-3"
          />
          <span className="absolute bottom-3 left-3 border border-foreground/20 bg-background/85 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
            Interactive model unavailable — showing still
          </span>
        </div>
      ) : null}

      {!ready && !failed ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="border border-foreground/15 bg-background/70 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">
            Loading OSM-1 / CAD
          </span>
        </div>
      ) : null}

      <div className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[8px] uppercase tracking-[0.16em] text-foreground/55 sm:text-[9px]">
        {stageLabel}
      </div>

      <div className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-foreground/55 sm:text-[9px]">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "#356b43" }} />
        <span className="hidden sm:inline">real-time</span>
        <span className="sm:hidden">live</span>
      </div>

      {ready ? (
        <div className="pointer-events-none absolute inset-0 z-10">
          {HOTSPOTS.map((hotspot) => (
            <button
              key={hotspot.id}
              type="button"
              ref={(el) => {
                if (el) hotspotEls.current.set(hotspot.id, el)
                else hotspotEls.current.delete(hotspot.id)
              }}
              onClick={() => setActiveId((current) => (current === hotspot.id ? null : hotspot.id))}
              aria-label={`${hotspot.label}. ${hotspot.detail}`}
              className="group pointer-events-auto absolute left-0 top-0 flex h-8 w-8 items-center justify-center opacity-0"
              style={{ transform: "translate3d(-100px, -100px, 0) translate(-50%, -50%)" }}
            >
              <span
                className={`block h-2 w-2 flex-none rounded-full border shadow-[0_0_0_2px_rgba(251,248,242,0.75)] transition-colors ${
                  activeId === hotspot.id
                    ? "border-[#356b43] bg-[#356b43]"
                    : "border-foreground/70 bg-background group-hover:border-foreground"
                }`}
              />
              <span
                className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap border border-foreground/20 bg-background/88 px-1.5 py-1 font-mono text-[8px] uppercase tracking-[0.11em] text-foreground/80 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:border-foreground/40 group-hover:text-foreground group-hover:opacity-100 group-focus-visible:opacity-100 sm:block ${
                  activeId === hotspot.id ? "!opacity-100" : ""
                } ${hotspot.side === "left" ? "right-full mr-1.5" : "left-full ml-1.5"}`}
              >
                {hotspot.label}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {activeHotspot ? (
        <div
          className={`absolute left-3 right-3 z-30 max-w-xs border border-foreground/20 bg-background/96 p-3 text-left backdrop-blur-sm ${
            showControls ? "bottom-28 sm:bottom-20" : "bottom-14"
          } sm:right-auto`}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-foreground">
              {activeHotspot.label}
            </span>
            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label="Close detail"
              className="-mr-1 -mt-1 px-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              ×
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            {activeHotspot.detail}
          </p>
        </div>
      ) : null}

      {!showControls ? (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 font-mono text-[8px] uppercase tracking-[0.14em] text-foreground/45">
          {reduced ? (
            "reduced motion"
          ) : (
            <>
              <span className="sm:hidden">Drag · pinch to zoom</span>
              <span className="hidden sm:inline">Drag to orbit · scroll to zoom</span>
            </>
          )}
        </div>
      ) : null}

      {showControls ? (
        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-foreground/15 bg-background/80 px-3 py-2.5 backdrop-blur-sm">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(MODE_LABELS) as ViewMode[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => changeMode(item)}
                  className={`border px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] transition-colors ${
                    mode === item
                      ? "border-foreground bg-foreground text-background"
                      : "border-foreground/20 text-muted-foreground hover:border-foreground/50 hover:text-foreground"
                  }`}
                >
                  {MODE_LABELS[item]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetViewRef.current?.()}
                className="ml-1 border border-transparent px-1.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground underline decoration-border underline-offset-2 transition-colors hover:text-foreground"
              >
                Reset view
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex min-w-[9rem] flex-1 items-center gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground sm:flex-none">
                <span className="whitespace-nowrap">Explode</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={explodePct}
                  disabled={mode !== "exploded"}
                  onChange={(event) => onExplodeChange(Number(event.target.value))}
                  aria-label="Exploded assembly amount"
                  className="h-1 w-full min-w-[5rem] cursor-pointer accent-[#356b43] disabled:cursor-not-allowed disabled:opacity-40 sm:w-24"
                />
              </label>
              <button
                type="button"
                onClick={() => setFanOn((current) => !current)}
                aria-pressed={fanOn}
                className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${fanOn ? "bg-[#356b43]" : "bg-foreground/25"}`}
                />
                Fan {fanOn ? "on" : "off"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 z-10">
        <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-foreground/25" />
        <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-foreground/25" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-foreground/25" />
        <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-foreground/25" />
      </div>
    </div>
  )
}
