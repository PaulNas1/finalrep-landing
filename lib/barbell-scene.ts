import * as THREE from 'three'
import type { WeightUnit } from './app/plates'

/**
 * The 3D barbell. One unit = 10 cm, so the sizes below are real ones: a 2.2 m bar,
 * 45 cm bumper plates, and the standard competition colours.
 *
 * It only draws while something is moving (or, on desktop, while chalk is drifting),
 * so a phone that's just showing the bar isn't burning battery.
 */

type PlateSpec = { r: number; t: number; color: string; ink: string }

const PLATES: Record<WeightUnit, Record<string, PlateSpec>> = {
  kg: {
    '25': { r: 2.25, t: 0.62, color: '#c8171d', ink: '#ffffff' },
    '20': { r: 2.25, t: 0.52, color: '#1450c4', ink: '#ffffff' },
    '15': { r: 2.25, t: 0.42, color: '#f2b200', ink: '#16130a' },
    '10': { r: 2.25, t: 0.34, color: '#12813f', ink: '#ffffff' },
    '5': { r: 1.18, t: 0.3, color: '#e9e9ea', ink: '#141416' },
    '2.5': { r: 1.0, t: 0.24, color: '#c8171d', ink: '#ffffff' },
    '1.25': { r: 0.82, t: 0.2, color: '#a9adb5', ink: '#141416' },
  },
  lbs: {
    '45': { r: 2.25, t: 0.56, color: '#1450c4', ink: '#ffffff' },
    '35': { r: 2.25, t: 0.48, color: '#f2b200', ink: '#16130a' },
    '25': { r: 2.25, t: 0.4, color: '#12813f', ink: '#ffffff' },
    '10': { r: 1.35, t: 0.32, color: '#e9e9ea', ink: '#141416' },
    '5': { r: 1.12, t: 0.26, color: '#1450c4', ink: '#ffffff' },
    '2.5': { r: 0.9, t: 0.2, color: '#12813f', ink: '#ffffff' },
  },
}

const SLEEVE_START = 6.85
const BAR_HALF = 11

type Plate = {
  key: string
  pair: [THREE.Group, THREE.Group]
  x: number
  seat: number // where it rests on the sleeve
  speed: number // building up as it slides off
  delay: number
  leaving: boolean
  t: number
}

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const damp = (from: number, to: number, rate: number, dt: number) => to + (from - to) * Math.exp(-rate * dt)

export type BarbellOptions = {
  fontFamily: string
  reducedMotion: boolean
  /** drift chalk dust while idle (desktop only) */
  ambient: boolean
  onReady?: () => void
}

export class BarbellScene {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120)
  private bar = new THREE.Group()
  private plates: Plate[] = []
  private geometry = new Map<string, THREE.BufferGeometry>()
  private materials = new Map<string, THREE.Material>()
  private dust: THREE.Points
  private dustVelocity: Float32Array
  private dustLife: Float32Array
  private barY = 2.25
  private barYTarget = 2.25
  private lift = 0 // seconds into the lift, 0 = not lifting
  private landed = false
  private shake = 0
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  private scroll = 0
  private raf = 0
  private last = 0
  private awakeUntil = 0
  private visible = true
  private disposed = false
  private portrait = false
  private slow = 0 // running average of frame time, in seconds
  private frames = 0
  private eased = false

  constructor(private canvas: HTMLCanvasElement, private options: BarbellOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap

    this.scene.environment = this.buildEnvironment()
    this.buildLights()
    this.buildFloor()
    this.buildBar()
    this.scene.add(this.bar)

    const { points, velocity, life } = this.buildDust()
    this.dust = points
    this.dustVelocity = velocity
    this.dustLife = life
    this.scene.add(points)
  }

  // ── Public ────────────────────────────────────────────────────────────────

  /** Put these plates on each side, heaviest first */
  setLoad(perSide: number[], unit: WeightUnit, instant = false) {
    const now = instant || this.options.reducedMotion
    const wanted = perSide.map((p, i) => ({ plate: String(p), key: `${unit}-${i}-${p}` }))

    // Like loading a real bar: plates stay on up to the first one that differs, and
    // everything outside that comes off before the new ones go on. So no plate ever
    // passes through another.
    const on = this.plates.filter((p) => !p.leaving)
    let same = 0
    while (same < wanted.length && on[same]?.key === wanted[same].key) same += 1
    // Anything still waiting its turn never made it onto the bar, so just drop it
    const waiting = on.slice(same).filter((p) => p.delay > 0)
    waiting.forEach((p) => this.bar.remove(...p.pair))
    this.plates = this.plates.filter((p) => !waiting.includes(p))
    const off = on.slice(same).filter((p) => !waiting.includes(p)).reverse() // outermost first
    off.forEach((plate, i) => {
      plate.leaving = true
      plate.delay = i * 0.05
    })

    let x = SLEEVE_START
    let radius = 0.28
    wanted.forEach(({ plate: weight, key }, i) => {
      const spec = PLATES[unit][weight]
      const seat = x + spec.t / 2
      if (i >= same) {
        const pair: [THREE.Group, THREE.Group] = [this.buildPlate(weight, unit), this.buildPlate(weight, unit)]
        this.bar.add(...pair)
        this.plates.push({
          key, pair, x: now ? seat : BAR_HALF + 4.6, seat, delay: now ? 0 : 0.01 + (i - same) * 0.1, speed: 0, leaving: false, t: spec.t,
        })
      }
      radius = Math.max(radius, spec.r)
      x += spec.t + 0.015
    })
    this.barYTarget = radius
    if (now) {
      this.barY = radius
      this.plates = this.plates.filter((p) => {
        if (p.leaving) this.bar.remove(...p.pair)
        p.x = p.seat
        return !p.leaving
      })
    }
    this.wake(2.6)
  }

  /** One rep: up, down, and it lands */
  rep() {
    if (this.options.reducedMotion || this.lift > 0) return
    this.lift = 0.0001
    this.landed = false
    this.wake(2.4)
  }

  setPointer(x: number, y: number) {
    this.pointer.tx = clamp(x, -1, 1)
    this.pointer.ty = clamp(y, -1, 1)
    this.wake(1)
  }

  /** 0 at the top of the page, 1 once the hero has scrolled away */
  setScroll(progress: number) {
    this.scroll = clamp(progress, 0, 1)
    this.wake(0.4)
  }

  setVisible(visible: boolean) {
    this.visible = visible
    if (visible) this.wake(0.5)
  }

  resize(width: number, height: number) {
    if (!width || !height) return
    this.renderer.setPixelRatio(this.eased ? 1 : Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.portrait = width / height < 1.15
    // The controls sit in a fixed-width column on the left, so on narrower screens
    // slide the whole view right to keep the far plates out from under them
    const shift = this.portrait ? 0 : clamp(580 - width * 0.37, 0, 130)
    if (shift) this.camera.setViewOffset(width, height, -shift, 0, width, height)
    else this.camera.clearViewOffset()
    this.camera.updateProjectionMatrix()
    this.wake(0.3)
  }

  /** Draw a single settled frame (used for the still poster and for tests) */
  renderNow() {
    this.step(0)
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.raf)
    this.geometry.forEach((g) => g.dispose())
    this.materials.forEach((m) => {
      const map = (m as THREE.MeshStandardMaterial).map
      map?.dispose()
      m.dispose()
    })
    this.scene.environment?.dispose()
    this.renderer.dispose()
  }

  // ── Loop ──────────────────────────────────────────────────────────────────

  private wake(seconds: number) {
    this.awakeUntil = Math.max(this.awakeUntil, performance.now() + seconds * 1000)
    if (!this.raf && !this.disposed) {
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  private frame = (now: number) => {
    this.raf = 0
    if (this.disposed || !this.visible) return
    const raw = (now - this.last) / 1000
    const dt = Math.min(raw, 0.05)
    this.last = now
    this.watchSpeed(raw)
    this.step(dt)
    this.renderer.render(this.scene, this.camera)
    const ambient = this.options.ambient && !this.options.reducedMotion && !this.eased
    if (ambient || this.lift > 0 || now < this.awakeUntil) this.raf = requestAnimationFrame(this.frame)
  }

  /** On a device that can't keep up, drop to a lighter version instead of making the page lag */
  private watchSpeed(seconds: number) {
    if (this.eased) return
    this.frames += 1
    if (this.frames < 6) return // the first few include loading
    this.slow = this.slow ? this.slow * 0.9 + seconds * 0.1 : seconds
    if (this.frames < 30 && !(this.frames > 10 && this.slow > 0.12)) return
    if (this.slow > 0.04) {
      this.eased = true
      this.renderer.setPixelRatio(1)
      this.dust.visible = false
      this.scene.traverse((o) => {
        if (o instanceof THREE.DirectionalLight && o.castShadow) {
          o.shadow.mapSize.setScalar(512)
          o.shadow.map?.dispose()
          o.shadow.map = null
        }
      })
    }
  }

  private step(dt: number) {
    // Plates slide along the sleeve. New ones wait until the old ones are clear.
    const clearing = this.plates.some((p) => p.leaving)
    for (const plate of this.plates) {
      if (plate.delay > 0) {
        if (plate.leaving || !clearing) plate.delay -= dt
      } else if (plate.leaving) {
        plate.speed += 90 * dt
        plate.x += plate.speed * dt
      } else {
        plate.x = damp(plate.x, plate.seat, 9, dt)
      }
    }
    // Plates are solid: each one stays outside the one before it
    const keepApart = (row: Plate[]) =>
      row.forEach((plate, i) => {
        const inner = row[i - 1]
        if (inner) plate.x = Math.max(plate.x, inner.x + (inner.t + plate.t) / 2 + 0.015)
      })
    const staying = this.plates.filter((p) => !p.leaving)
    const going = this.plates.filter((p) => p.leaving).sort((p, q) => p.seat - q.seat)
    keepApart(staying)
    keepApart([...staying.filter((p) => p.delay <= 0), ...going])
    for (const plate of this.plates) {
      const [right, left] = plate.pair
      right.position.x = plate.x
      left.position.x = -plate.x
      right.visible = left.visible = plate.delay <= 0 || plate.leaving
      const spin = (plate.x - plate.seat) * 0.35
      right.rotation.x = spin
      left.rotation.x = -spin
      // Fade by scale at the far end, so plates don't pop in or out
      const s = clamp((BAR_HALF + 4.6 - plate.x) / 1.4, 0.001, 1)
      right.scale.setScalar(s)
      left.scale.setScalar(s)
    }
    this.plates = this.plates.filter((p) => {
      const gone = p.leaving && p.x > BAR_HALF + 4.5
      if (gone) this.bar.remove(...p.pair)
      return !gone
    })

    // Bar height: resting on its biggest plate, plus the rep
    this.barY = damp(this.barY, this.barYTarget, 10, dt)
    let up = 0
    if (this.lift > 0) {
      this.lift += dt
      const t = this.lift
      if (t < 0.62) up = 1 - Math.pow(1 - t / 0.62, 3)
      else if (t < 0.86) up = 1
      else if (t < 1.24) up = 1 - Math.pow((t - 0.86) / 0.38, 2)
      else {
        if (!this.landed) {
          this.landed = true
          this.shake = 1
          this.burst()
        }
        const b = t - 1.24
        up = Math.max(0, Math.sin(b * 16) * 0.055 * Math.exp(-b * 7))
        if (b > 0.7) this.lift = 0
      }
    }
    this.bar.position.y = this.barY + up * 2.3
    // The bar never comes up perfectly level
    this.bar.rotation.z = Math.sin(this.lift * 9) * 0.012 * (up > 0.05 ? 1 : 0)

    // Camera: three-quarter view down the bar, near sleeve on the right
    this.pointer.x = damp(this.pointer.x, this.pointer.tx, 4, dt)
    this.pointer.y = damp(this.pointer.y, this.pointer.ty, 4, dt)
    this.shake = damp(this.shake, 0, 9, dt)
    const jolt = this.shake * Math.sin(performance.now() * 0.09) * 0.09
    const s = this.scroll
    if (this.portrait) {
      this.camera.fov = 32
      this.camera.position.set(18.4 + this.pointer.x * 0.5, 4.3 + s * 2, 9.4 - s * 2)
      this.camera.lookAt(6.9, 2.3 + jolt, 0.1)
    } else {
      this.camera.fov = 30
      this.camera.position.set(22.6 + this.pointer.x * 0.9 + s, 4.5 - this.pointer.y * 0.5 + s * 5, 11.4 - s * 4)
      this.camera.lookAt(1.2 + s * 3, 3.45 + jolt, 2.1 - s * 1.5)
    }
    this.camera.updateProjectionMatrix()

    this.stepDust(dt)
  }

  // ── Building ──────────────────────────────────────────────────────────────

  private geo(key: string, make: () => THREE.BufferGeometry) {
    let g = this.geometry.get(key)
    if (!g) this.geometry.set(key, (g = make()))
    return g
  }

  private mat<T extends THREE.Material>(key: string, make: () => T): T {
    let m = this.materials.get(key)
    if (!m) this.materials.set(key, (m = make()))
    return m as T
  }

  private mesh(geometry: THREE.BufferGeometry, material: THREE.Material, shadow = true) {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = shadow
    mesh.receiveShadow = shadow
    return mesh
  }

  /** A dark gym with three strip lights: what the chrome and rubber reflect */
  private buildEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    const room = new THREE.Scene()
    room.background = new THREE.Color('#08080a')
    const strip = (color: string, intensity: number, w: number, h: number, pos: [number, number, number]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
      )
      m.position.set(...pos)
      m.lookAt(0, 0, 0)
      room.add(m)
    }
    strip('#ffffff', 18, 16, 1.2, [0, 11, 3])
    strip('#fff1e4', 9, 2.2, 9, [12, 4, 9])
    strip('#ff5722', 8, 2.4, 9, [5, 3, -12])
    strip('#b9c6da', 3.4, 12, 5, [-12, 5, 6])
    strip('#dfe6f0', 1.5, 9, 7, [14, 0.5, -6]) // what the plate hubs face
    const target = pmrem.fromScene(room, 0.025)
    pmrem.dispose()
    return target.texture
  }

  private buildLights() {
    const key = new THREE.DirectionalLight('#fff4ea', 2.7)
    key.position.set(13, 15, 11)
    key.target.position.set(4, 1, 0)
    key.castShadow = true
    key.shadow.mapSize.setScalar(this.options.ambient ? 2048 : 1024) // smaller on phones
    key.shadow.camera.left = -17
    key.shadow.camera.right = 12
    key.shadow.camera.top = 10
    key.shadow.camera.bottom = -10
    key.shadow.camera.far = 45
    key.shadow.bias = -0.0006
    key.shadow.normalBias = 0.03
    key.shadow.radius = 5
    const rim = new THREE.DirectionalLight('#ff6a35', 2.2)
    rim.position.set(2, 6, -14)
    this.scene.add(key, key.target, rim, new THREE.HemisphereLight('#c9d3e2', '#1a0f0a', 0.35))
  }

  /** Rubber gym flooring with the coloured flecks real gyms have */
  private buildFloor() {
    const size = 1024
    const c = document.createElement('canvas')
    c.width = c.height = size
    const g = c.getContext('2d')!
    g.fillStyle = '#0f0f11'
    g.fillRect(0, 0, size, size)
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    for (let i = 0; i < 5200; i++) {
      const pick = rnd()
      g.fillStyle = pick > 0.93 ? '#7a2f17' : pick > 0.6 ? '#33343a' : '#1e1f23'
      const r = 0.6 + rnd() * 2.1
      g.beginPath()
      g.ellipse(rnd() * size, rnd() * size, r, r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7)
      g.fill()
    }
    const map = new THREE.CanvasTexture(c)
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(5, 5)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8

    const a = document.createElement('canvas')
    a.width = a.height = 256
    const ag = a.getContext('2d')!
    const grad = ag.createRadialGradient(128, 128, 20, 128, 128, 126)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.45, '#9a9a9a')
    grad.addColorStop(1, '#000')
    ag.fillStyle = grad
    ag.fillRect(0, 0, 256, 256)

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(24, 64),
      new THREE.MeshStandardMaterial({ map, alphaMap: new THREE.CanvasTexture(a), transparent: true, roughness: 0.95, metalness: 0, envMapIntensity: 0.12 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(5, 0, 0)
    floor.receiveShadow = true
    this.scene.add(floor)
  }

  private steel() {
    return this.mat('steel', () => new THREE.MeshStandardMaterial({ color: '#c6cad1', metalness: 1, roughness: 0.24 }))
  }

  private buildBar() {
    const cylinder = (r: number, len: number, x: number, material: THREE.Material, segments = 40) => {
      const m = this.mesh(new THREE.CylinderGeometry(r, r, len, segments), material)
      m.rotation.z = Math.PI / 2
      m.position.x = x
      this.bar.add(m)
      return m
    }
    // Knurling: a fine cross-hatch in the bump map
    const k = document.createElement('canvas')
    k.width = k.height = 64
    const kg = k.getContext('2d')!
    kg.fillStyle = '#888'
    kg.fillRect(0, 0, 64, 64)
    kg.lineWidth = 3
    for (let i = -64; i < 128; i += 16) {
      kg.strokeStyle = '#222'
      kg.beginPath(); kg.moveTo(i, 0); kg.lineTo(i + 64, 64); kg.stroke()
      kg.beginPath(); kg.moveTo(i + 64, 0); kg.lineTo(i, 64); kg.stroke()
    }
    const bump = new THREE.CanvasTexture(k)
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping
    bump.repeat.set(4, 46)
    const knurl = new THREE.MeshStandardMaterial({ color: '#9a9ea6', metalness: 1, roughness: 0.42, bumpMap: bump, bumpScale: 1.2 })

    cylinder(0.14, SLEEVE_START * 2, 0, this.steel())
    cylinder(0.146, 4.3, 4.1, knurl)
    cylinder(0.146, 4.3, -4.1, knurl)
    cylinder(0.146, 1.2, 0, knurl)
    for (const side of [1, -1]) {
      const len = BAR_HALF - SLEEVE_START
      cylinder(0.25, len, side * (SLEEVE_START + len / 2), this.steel())
      cylinder(0.42, 0.28, side * (SLEEVE_START - 0.15), this.steel(), 48)
      const cap = cylinder(0.19, 0.03, side * (BAR_HALF + 0.012), this.mat('cap', () => new THREE.MeshStandardMaterial({ color: '#ff5722', roughness: 0.5 })))
      cap.castShadow = false
    }
  }

  private buildPlate(weight: string, unit: WeightUnit) {
    const { r, t, color, ink } = PLATES[unit][weight]
    const key = `${unit}-${weight}`
    const chrome = weight === '1.25'
    const group = new THREE.Group()

    const body = this.geo(`body-${key}`, () => {
      const h = t / 2
      const lip = Math.max(0.045, t * 0.11) // how far the face sits below the rim
      const rim = r * 0.86
      const b = 0.05
      const half: [number, number][] = [
        [0.26, h - lip], [rim - 0.1, h - lip], [rim - 0.04, h - lip + 0.012], [rim, h - 0.012], [rim + 0.03, h],
        [r - b, h], [r - b * 0.35, h - b * 0.3], [r, h - b],
      ]
      const profile = [
        ...half.map(([x, y]) => new THREE.Vector2(x, y)),
        ...[...half].reverse().map(([x, y]) => new THREE.Vector2(x, -y)),
      ]
      const g = new THREE.LatheGeometry(profile.reverse(), 96)
      g.rotateZ(-Math.PI / 2)
      return g
    })
    const rubber = this.mat(`rubber-${key}`, () =>
      new THREE.MeshPhysicalMaterial({
        color, roughness: chrome ? 0.28 : 0.62, metalness: chrome ? 0.95 : 0, clearcoat: chrome ? 0 : 0.12, clearcoatRoughness: 0.5, envMapIntensity: chrome ? 1 : 0.55,
      }),
    )
    group.add(this.mesh(body, rubber))

    const hubR = Math.min(0.78, r * 0.42)
    const hub = this.mesh(this.geo(`hub-${key}`, () => {
      const g = new THREE.CylinderGeometry(hubR, hubR, t - Math.max(0.045, t * 0.11) * 1.1, 56)
      g.rotateZ(Math.PI / 2)
      return g
    }), this.mat('hub', () => new THREE.MeshStandardMaterial({ color: '#a7acb5', metalness: 1, roughness: 0.36 })))
    group.add(hub)
    // The turned groove around the hub
    const groove = this.geo(`groove-${key}`, () => new THREE.RingGeometry(hubR * 0.8, hubR * 0.86, 56))
    const dark = this.mat('groove', () => new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: 0.6, roughness: 0.6 }))
    for (const side of [1, -1]) {
      const ring = new THREE.Mesh(groove, dark)
      ring.rotation.y = (side * Math.PI) / 2
      ring.position.x = side * ((t - Math.max(0.045, t * 0.11) * 1.1) / 2 + 0.004)
      group.add(ring)
    }

    // Lettering on both faces
    const lip = Math.max(0.045, t * 0.11)
    const face = this.geo(`face-${key}`, () => new THREE.RingGeometry(hubR + 0.02, r * 0.85, 72, 1))
    const decal = this.mat(`decal-${key}`, () =>
      new THREE.MeshStandardMaterial({ map: this.decal(weight, unit, ink), transparent: true, roughness: 0.6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }),
    )
    for (const side of [1, -1]) {
      const m = new THREE.Mesh(face, decal)
      m.rotation.y = (side * Math.PI) / 2
      m.position.x = side * (t / 2 - lip + 0.006)
      m.receiveShadow = true
      group.add(m)
    }
    return group
  }

  /** Weight at the sides, FINALREP around the top and bottom */
  private decal(weight: string, unit: WeightUnit, ink: string) {
    const S = 1024
    const c = document.createElement('canvas')
    c.width = c.height = S
    const g = c.getContext('2d')!
    g.translate(S / 2, S / 2)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const big = Number(weight) >= 10
    // Curved text, letters widened to match the logo's extended face
    const arc = (text: string, radius: number, size: number, centre: number, flip: boolean, stretch = 1.28) => {
      g.font = `900 ${size}px ${this.options.fontFamily}, Archivo, Arial Black, sans-serif`
      const letters = text.split('')
      const widths = letters.map((ch) => g.measureText(ch).width * stretch + size * 0.04)
      const total = widths.reduce((a, b) => a + b, 0) / radius
      let angle = -total / 2
      letters.forEach((ch, i) => {
        const step = widths[i] / radius
        const at = centre + (flip ? -(angle + step / 2) : angle + step / 2)
        g.save()
        g.rotate(at)
        g.translate(0, flip ? radius : -radius)
        g.scale(stretch, 1)
        g.fillText(ch, 0, 0)
        g.restore()
        angle += step
      })
    }
    const R = S / 2
    if (big) {
      arc('FINALREP', R * 0.78, 92, 0, false)
      arc('FINALREP', R * 0.78, 92, 0, true)
      for (const x of [-1, 1]) {
        g.save()
        g.translate(x * R * 0.7, 0)
        g.scale(1.2, 1)
        g.font = `900 190px ${this.options.fontFamily}, Archivo, Arial Black, sans-serif`
        g.fillText(weight, 0, -22)
        g.font = `800 62px ${this.options.fontFamily}, Archivo, Arial Black, sans-serif`
        g.fillText(unit === 'kg' ? 'KG' : 'LB', 0, 92)
        g.restore()
      }
    } else {
      arc(`${weight} ${unit === 'kg' ? 'KG' : 'LB'}`, R * 0.74, 170, 0, false, 1.15)
      arc('FINALREP', R * 0.76, 92, 0, true, 1.2)
    }
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    return map
  }

  // ── Chalk ─────────────────────────────────────────────────────────────────

  private buildDust() {
    const count = 260
    const position = new Float32Array(count * 3)
    const velocity = new Float32Array(count * 3)
    const life = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      position[i * 3] = -6 + Math.random() * 20
      position[i * 3 + 1] = Math.random() * 8
      position[i * 3 + 2] = -5 + Math.random() * 11
      velocity[i * 3] = (Math.random() - 0.5) * 0.1
      velocity[i * 3 + 1] = 0.03 + Math.random() * 0.08
      velocity[i * 3 + 2] = (Math.random() - 0.5) * 0.1
    }
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,.9)')
    grad.addColorStop(0.35, 'rgba(255,255,255,.28)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 0.11, transparent: true, opacity: 0.5, depthWrite: false, color: '#ffe9dc' }),
    )
    points.frustumCulled = false
    return { points, velocity, life }
  }

  private burst() {
    const p = this.dust.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < 180; i++) {
      const side = i % 3 === 0 ? -1 : 1
      const angle = Math.random() * Math.PI * 2
      const speed = 1.2 + Math.random() * 3.6
      p.setXYZ(i, side * (SLEEVE_START + Math.random() * 1.6), 0.06, (Math.random() - 0.5) * 0.8)
      this.dustVelocity[i * 3] = Math.cos(angle) * speed
      this.dustVelocity[i * 3 + 1] = 0.5 + Math.random() * 2.2
      this.dustVelocity[i * 3 + 2] = Math.sin(angle) * speed
      this.dustLife[i] = 1.6 + Math.random() * 1.4
    }
    p.needsUpdate = true
    this.wake(3.2)
  }

  private stepDust(dt: number) {
    if (dt === 0) return
    const p = this.dust.geometry.attributes.position as THREE.BufferAttribute
    const v = this.dustVelocity
    for (let i = 0; i < p.count; i++) {
      const burst = this.dustLife[i] > 0
      if (burst) {
        this.dustLife[i] -= dt
        v[i * 3] *= 1 - 2.4 * dt
        v[i * 3 + 1] = v[i * 3 + 1] * (1 - 2.2 * dt) - 0.25 * dt
        v[i * 3 + 2] *= 1 - 2.4 * dt
      }
      let y = p.getY(i) + v[i * 3 + 1] * dt
      if (y < 0.03) y = 0.03
      if (y > 9) {
        y = 0.1
        v[i * 3 + 1] = 0.03 + Math.random() * 0.08
      }
      if (!burst && v[i * 3 + 1] < 0.02) v[i * 3 + 1] = 0.03 + Math.random() * 0.08
      p.setXYZ(i, p.getX(i) + v[i * 3] * dt, y, p.getZ(i) + v[i * 3 + 2] * dt)
    }
    p.needsUpdate = true
  }
}
