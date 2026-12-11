import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { playNote, noteName } from '../lib/synth.js'
import { site } from '../data/site.js'
import './Keyboard3D.css'

// Teclado de palco em three.js: tocável com mouse, toque e teclado do computador.
const FIRST = 48 // Dó3
const LAST = 84 // Dó6
const BLACK = new Set([1, 3, 6, 8, 10])
const KEYMAP = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75, ç: 76, ';': 76 }
const DEMO = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]] // C · Am · F · G
const ORANGE = new THREE.Color('#ff6a1a')

const WK = { w: 1, gap: 0.05, len: 5.4, h: 0.55 }
const BK = { w: 0.6, len: 3.4, h: 0.6 }

function makeLcdTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const draw = (line1, line2) => {
    const g = c.getContext('2d')
    const grd = g.createLinearGradient(0, 0, 0, 128)
    grd.addColorStop(0, '#2a1206')
    grd.addColorStop(1, '#170903')
    g.fillStyle = grd
    g.fillRect(0, 0, 512, 128)
    g.fillStyle = '#ff7a2e'
    g.shadowColor = '#ff6a1a'
    g.shadowBlur = 14
    g.font = '700 30px "Courier New", monospace'
    g.fillText(line1, 22, 50)
    g.font = '700 46px "Courier New", monospace'
    g.fillText(line2, 22, 106)
    tex.needsUpdate = true
  }
  return { tex, draw }
}

function makeNoteSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  grd.addColorStop(0, 'rgba(255,170,110,1)')
  grd.addColorStop(0.35, 'rgba(255,106,26,.55)')
  grd.addColorStop(1, 'rgba(255,106,26,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#fff'
  g.font = '700 64px serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('♪', 64, 68)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function makeGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grd.addColorStop(0, 'rgba(255,106,26,.55)')
  grd.addColorStop(1, 'rgba(255,106,26,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export default function Keyboard3D() {
  const wrap = useRef(null)

  useEffect(() => {
    const el = wrap.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.55

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200)
    const target = new THREE.Vector3(0, 0, 0.6)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a0a02, 0.5))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(-6, 12, 8)
    scene.add(key)
    const rim = new THREE.PointLight(0xff6a1a, 60, 30, 1.6)
    rim.position.set(6, 2, 6)
    scene.add(rim)
    const back = new THREE.PointLight(0x3a6bff, 30, 30, 1.6)
    back.position.set(-8, 3, -6)
    scene.add(back)

    const rig = new THREE.Group()
    scene.add(rig)

    // teclas
    const whites = []
    for (let m = FIRST; m <= LAST; m++) if (!BLACK.has(m % 12)) whites.push(m)
    const width = whites.length * (WK.w + WK.gap)
    const x0 = -width / 2 + (WK.w + WK.gap) / 2
    const keys = new Map()
    const whiteGeo = new RoundedBoxGeometry(WK.w, WK.h, WK.len, 2, 0.06)
    whiteGeo.translate(0, 0, WK.len / 2)
    const blackGeo = new RoundedBoxGeometry(BK.w, BK.h, BK.len, 2, 0.06)
    blackGeo.translate(0, 0, BK.len / 2)
    const zBack = -WK.len / 2

    let wi = 0
    for (let m = FIRST; m <= LAST; m++) {
      const isBlack = BLACK.has(m % 12)
      const mat = new THREE.MeshPhysicalMaterial(
        isBlack
          ? { color: 0x111111, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, emissive: ORANGE, emissiveIntensity: 0 }
          : { color: 0xf4f1ec, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: ORANGE, emissiveIntensity: 0 }
      )
      const mesh = new THREE.Mesh(isBlack ? blackGeo : whiteGeo, mat)
      const pivot = new THREE.Group()
      if (isBlack) pivot.position.set(x0 + (wi - 0.5) * (WK.w + WK.gap), WK.h / 2 + 0.12, zBack)
      else { pivot.position.set(x0 + wi * (WK.w + WK.gap), 0, zBack); wi++ }
      pivot.add(mesh)
      rig.add(pivot)
      mesh.userData.midi = m
      keys.set(m, { pivot, mesh, mat, down: 0, glow: 0, isBlack })
    }
    const meshes = [...keys.values()].map((k) => k.mesh)

    // chassi
    const chassisW = width + 1.6
    const panelD = 2.6
    const chassisD = WK.len + panelD + 0.6
    const chassisMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0d, roughness: 0.45, metalness: 0.35, clearcoat: 0.4 })
    const chassis = new THREE.Mesh(new RoundedBoxGeometry(chassisW, 1.1, chassisD, 4, 0.3), chassisMat)
    chassis.position.set(0, -0.45, zBack - panelD / 2 + WK.len / 2 + 0.05)
    rig.add(chassis)
    // painel superior inclinado
    const panel = new THREE.Mesh(new RoundedBoxGeometry(chassisW, 0.5, panelD, 3, 0.18), chassisMat)
    panel.position.set(0, 0.3, zBack - panelD / 2 - 0.05)
    rig.add(panel)
    // faixa laranja
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(chassisW - 0.6, 0.04, 0.06),
      new THREE.MeshBasicMaterial({ color: ORANGE })
    )
    strip.position.set(0, 0.56, zBack - 0.12)
    rig.add(strip)
    // visor LCD
    const lcd = makeLcdTexture()
    lcd.draw(`${site.initials} STAGE-25`, 'TOQUE AQUI')
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: lcd.tex, toneMapped: false }))
    screen.rotation.x = -Math.PI / 2
    screen.position.set(-chassisW / 2 + 3.2, 0.56, zBack - panelD / 2 - 0.05)
    rig.add(screen)
    // botões e knobs
    const knobMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1c1c, roughness: 0.3, metalness: 0.6 })
    const knobGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.35, 32)
    const knobs = []
    for (let i = 0; i < 6; i++) {
      const k = new THREE.Mesh(knobGeo, knobMat)
      k.position.set(chassisW / 2 - 1 - i * 0.9, 0.72, zBack - panelD / 2 - 0.05)
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.2), new THREE.MeshBasicMaterial({ color: 0xffffff }))
      dot.position.set(0, 0.18, -0.15)
      k.add(dot)
      k.rotation.y = i * 0.7
      rig.add(k)
      knobs.push(k)
    }
    const padMat = (on) => new THREE.MeshBasicMaterial({ color: on ? ORANGE : 0x2a2a2a })
    const pads = []
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.12, 0.34, 2, 0.04), padMat(false))
      p.position.set(-0.8 + i * 0.66, 0.58, zBack - panelD / 2 - 0.05)
      rig.add(p)
      pads.push(p)
    }
    // brilho no chão
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(chassisW * 1.5, chassisD * 2),
      new THREE.MeshBasicMaterial({ map: makeGlowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    )
    glow.rotation.x = -Math.PI / 2
    glow.position.y = -1.1
    rig.add(glow)

    // notas que sobem
    const spriteTex = makeNoteSprite()
    const sprites = []
    const spawn = (m) => {
      const k = keys.get(m)
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
      s.position.set(k.pivot.position.x, 1, zBack + (k.isBlack ? 2 : 4))
      s.scale.setScalar(0.9)
      s.userData = { life: 0, vx: (Math.random() - 0.5) * 0.6 }
      rig.add(s)
      sprites.push(s)
    }

    // interação
    let lastNote = null
    let lastInteract = 0
    const press = (m, sound = true) => {
      const k = keys.get(m)
      if (!k) return
      k.down = 1
      k.glow = 1
      if (sound) {
        playNote(m)
        lastInteract = performance.now()
        lcd.draw(`${site.initials} STAGE-25  ♪`, noteName(m).toUpperCase())
      }
      spawn(m)
      pads[m % 8].material.color.set(ORANGE)
    }
    const release = (m) => {
      const k = keys.get(m)
      if (k) k.down = 0
      pads[m % 8]?.material.color.set(0x2a2a2a)
    }

    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (e) => {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hits = ray.intersectObjects(meshes, false)
      if (!hits.length) return null
      const black = hits.find((h) => keys.get(h.object.userData.midi).isBlack)
      return (black || hits[0]).object.userData.midi
    }
    let dragging = false
    const onDown = (e) => {
      const m = pick(e)
      if (m == null) return
      dragging = true
      lastNote = m
      press(m)
      renderer.domElement.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      const m = pick(e)
      renderer.domElement.style.cursor = m != null ? 'pointer' : 'default'
      if (!dragging || m == null || m === lastNote) return
      release(lastNote)
      lastNote = m
      press(m)
    }
    const onUp = () => {
      dragging = false
      if (lastNote != null) release(lastNote)
      lastNote = null
    }
    const held = new Set()
    const onKey = (e) => {
      if (e.repeat || e.target.closest?.('input, textarea, select')) return
      const m = KEYMAP[e.key.toLowerCase()]
      if (m == null) return
      if (e.type === 'keydown' && !held.has(m)) { held.add(m); press(m) }
      if (e.type === 'keyup') { held.delete(m); release(m) }
    }
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    renderer.domElement.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)

    // tamanho: o teclado sempre cabe na largura
    const dir = new THREE.Vector3(0, 0.78, 0.86).normalize()
    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const vf = THREE.MathUtils.degToRad(camera.fov)
      const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect)
      const fitW = (chassisW / 2 / 0.94) / Math.tan(hf / 2)
      const fitH = (chassisD * 0.62) / Math.tan(vf / 2)
      camera.position.copy(target).addScaledVector(dir, Math.max(fitW, fitH) + 2)
      camera.lookAt(target)
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    // demo silenciosa quando ninguém está tocando
    let demoStep = 0
    let demoAt = 0
    const demoTick = (now) => {
      if (now - lastInteract < 5000 || now - demoAt < 260) return
      demoAt = now
      const chord = DEMO[Math.floor(demoStep / 4) % DEMO.length]
      const m = chord[demoStep % 4]
      press(m, false)
      setTimeout(() => release(m), 220)
      demoStep++
    }

    let visible = true
    const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    vis.observe(el)

    const clock = new THREE.Clock()
    let raf
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const now = performance.now()
      if (!reduce) demoTick(now)
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      rig.rotation.y = reduce ? 0 : mouse.x * 0.08 + Math.sin(t * 0.4) * 0.03
      rig.rotation.x = reduce ? 0 : mouse.y * 0.04
      rig.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.08
      keys.forEach((k) => {
        const tgt = k.down ? 0.07 : 0
        k.pivot.rotation.x += (tgt - k.pivot.rotation.x) * 0.45
        k.glow += ((k.down ? 1 : 0) - k.glow) * (k.down ? 0.5 : 0.08)
        k.mat.emissiveIntensity = k.glow * (k.isBlack ? 2.2 : 0.9)
      })
      knobs.forEach((kn, i) => { kn.rotation.y += Math.sin(t * 0.5 + i) * 0.002 })
      for (let i = sprites.length - 1; i >= 0; i--) {
        const s = sprites[i]
        s.userData.life += dt
        const l = s.userData.life
        s.position.y += dt * 2.4
        s.position.x += s.userData.vx * dt
        s.material.opacity = Math.max(0, 1 - l / 1.6)
        s.scale.setScalar(0.9 + l * 0.5)
        if (l > 1.6) { rig.remove(s); s.material.dispose(); sprites.splice(i, 1) }
      }
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      vis.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose(); m.dispose() }) })
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className="kb3d">
      <div className="kb3d__stage" ref={wrap} role="application" aria-label="Teclado 3D interativo: clique nas teclas para tocar" />
      <p className="kb3d__hint">
        <span className="kb3d__dot" /> Toque o teclado: clique nas teclas <span className="kb3d__keys">ou use <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd><kbd>G</kbd><kbd>H</kbd><kbd>J</kbd></span>
      </p>
    </div>
  )
}
