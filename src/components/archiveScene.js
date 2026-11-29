import * as THREE from 'three'
// Isolated 3D scene for the Project Archive: 4 containers, gantry crane, pick/open/close sequences.
const W = 2.6, H = 2.0, D = 3.6, T = 0.08, RAIL_Y = 3.7, GROUND = 0, CYAN = 0x22e4ff, REST_SY = RAIL_Y - 1.4
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function corrTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d')
  for (let x = 0; x < 128; x += 8) { g.fillStyle = '#454d57'; g.fillRect(x, 0, 8, 64); g.fillStyle = '#262b32'; g.fillRect(x, 0, 3, 64); g.fillStyle = '#6a7480'; g.fillRect(x + 5, 0, 1, 64) }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * 128, Math.random() * 64, Math.random() * 12, 1) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1); t.colorSpace = THREE.SRGBColorSpace; return t
}
function labelTexture(n, title) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d')
  g.fillStyle = '#22e4ff'; g.font = '800 120px Kanit, sans-serif'; g.fillText(n, 24, 130)
  g.fillRect(28, 150, 90, 5); g.fillStyle = '#f2f2f2'; g.font = '600 38px Kanit, sans-serif'
  const words = title.split(' '), lines = []; let l = ''
  words.forEach(w => { if ((l + ' ' + w).length > 16) { lines.push(l); l = w } else l = l ? l + ' ' + w : w }); lines.push(l)
  lines.slice(0, 4).forEach((t, i) => g.fillText(t, 28, 205 + i * 42))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function createArchive(canvas, containers) {
  const host = canvas.parentElement
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80)
  scene.add(new THREE.AmbientLight(0x9fb0c4, 1.2))
  const fill = new THREE.DirectionalLight(0xd6e6ff, 1.1); fill.position.set(0, 4, 14); scene.add(fill)
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(5, 10, 8); sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; scene.add(sun)
  const rimL = new THREE.PointLight(CYAN, 22, 26); rimL.position.set(-8, 4, -3); scene.add(rimL)
  const rimR = new THREE.PointLight(0x3b6bff, 22, 26); rimR.position.set(8, 4, -3); scene.add(rimR)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: 0.6 }))
  ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND + 0.002; ground.receiveShadow = true; scene.add(ground)

  const corr = corrTexture(), steel = new THREE.MeshStandardMaterial({ color: 0x8a96a3, metalness: 0.8, roughness: 0.35 })
  const mk = (geo, mat, p, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = true; parent.add(m); return m }
  // crane
  const rail = mk(new THREE.BoxGeometry(26, 0.22, 0.4), steel, [0, RAIL_Y, 0], scene)
  const trolley = mk(new THREE.BoxGeometry(0.9, 0.4, 0.7), steel, [0, RAIL_Y - 0.35, 0], scene)
  const cable = mk(new THREE.CylinderGeometry(0.045, 0.045, 1, 10), steel, [0, 0, 0], scene)
  const spreader = mk(new THREE.BoxGeometry(W, 0.16, 0.5), steel, [0, 0, 0], scene)
  const glow = new THREE.MeshBasicMaterial({ color: CYAN })
  mk(new THREE.BoxGeometry(26, 0.04, 0.52), glow, [0, RAIL_Y - 0.16, 0], scene); mk(new THREE.BoxGeometry(W - 0.2, 0.03, 0.52), glow, [0, 0.085, 0], spreader)
  const cr = { x: 0, z: 0, sy: REST_SY, sx: 0.35, ry: 0 }
  const applyCrane = () => {
    trolley.position.set(cr.x, RAIL_Y - 0.35, cr.z); spreader.position.set(cr.x, cr.sy, cr.z); spreader.scale.x = cr.sx; spreader.rotation.y = cr.ry
    const len = RAIL_Y - 0.35 - cr.sy; cable.scale.y = len; cable.position.set(cr.x, cr.sy + len / 2, cr.z)
  }
  // containers
  const cs = containers.map((info, i) => {
    const g = new THREE.Group(); g.userData.i = i
    const wall = new THREE.MeshStandardMaterial({ map: corr, color: 0xe3e9f0, metalness: 0.55, roughness: 0.6 })
    const frame = new THREE.MeshStandardMaterial({ color: 0x6c7683, metalness: 0.8, roughness: 0.4, emissive: CYAN, emissiveIntensity: 0 })
    const B = (w, h, d, x, y, z, m) => mk(new THREE.BoxGeometry(w, h, d), m, [x, y, z], g)
    B(W, T, D, 0, T / 2, 0, wall); B(W, T, D, 0, H - T / 2, 0, wall); B(T, H, D, -W / 2 + T / 2, H / 2, 0, wall); B(T, H, D, W / 2 - T / 2, H / 2, 0, wall); B(W, H, T, 0, H / 2, -D / 2 + T / 2, wall)
    ;[-1, 1].forEach(s => { B(0.14, H, 0.14, s * (W / 2 - 0.07), H / 2, D / 2 - 0.07, frame); [-1, 1].forEach(z => B(0.22, 0.12, 0.22, s * (W / 2 - 0.11), H + 0.05, z * (D / 2 - 0.11), frame)) })
    B(W, 0.14, 0.14, 0, H - 0.07, D / 2 - 0.07, frame); B(W, 0.14, 0.14, 0, 0.07, D / 2 - 0.07, frame)
    const doors = [-1, 1].map(s => {
      const p = new THREE.Group(); p.position.set(s * (W / 2 - 0.14), 0, D / 2 - 0.03); g.add(p)
      const dw = (W - 0.28) / 2; mk(new THREE.BoxGeometry(dw, H - 0.28, 0.06), wall, [-s * dw / 2, H / 2, 0], p)
      ;[0.3, 0.65].forEach(o => mk(new THREE.CylinderGeometry(0.02, 0.02, H - 0.3, 8), steel, [-s * o, H / 2, 0.05], p))
      p.userData.s = s; return p
    })
    const labelMat = new THREE.MeshBasicMaterial({ map: labelTexture(info.n, info.title), transparent: true })
    const label = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, (W - 0.4) * 0.586), labelMat); label.position.set(0, H / 2, D / 2 + 0.07); g.add(label)
    const light = new THREE.PointLight(CYAN, 0, 5); light.position.set(0, H / 2, 0); g.add(light)
    scene.add(g); return { g, doors, labelMat, light, frame, rest: {}, tgt: {} }
  })

  let dead = false, dirty = true, raf = 0, lifted = -1, sel = -1, aspect = 1
  const tween = (ms, fn) => new Promise(res => { const t0 = performance.now(); const f = now => { if (dead) return res(); const t = Math.min(1, (now - t0) / ms); fn(ease(t)); dirty = true; t < 1 ? requestAnimationFrame(f) : res() }; requestAnimationFrame(f) })
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const craneTo = (to, ms) => { const f = { ...cr }; return tween(ms, k => { for (const key in to) cr[key] = f[key] + (to[key] - f[key]) * k; applyCrane() }) }
  const pose = (c, k, dy = 0) => {
    const a = c.rest, b = c.tgt, L = (p, q) => p + (q - p) * k
    c.g.position.set(L(a.x, b.x), L(a.y, b.y) + dy, L(a.z, b.z)); c.g.rotation.y = L(a.ry, b.ry); c.g.scale.setScalar(L(1, b.s))
    const s = c.g.scale.x; Object.assign(cr, { x: c.g.position.x, z: c.g.position.z, sy: c.g.position.y + H * s + 0.13, sx: s, ry: c.g.rotation.y }); applyCrane()
  }
  const setDoors = (c, k) => { c.doors.forEach(d => (d.rotation.y = d.userData.s * 1.5 * k)); c.labelMat.opacity = 1 - k; c.light.intensity = 4 * k }
  const layout = () => {
    const narrow = aspect < 1, fitW = narrow ? 6.6 : 15.0, tan = Math.tan((35 / 2) * Math.PI / 180)
    const dist = Math.max(8, fitW / 2 / (tan * aspect), 2.7 / tan), ly = narrow ? 0.9 : 1.7, pitch = narrow ? 0.66 : 0.16
    camera.position.set(0, ly + dist * Math.sin(pitch), dist * Math.cos(pitch)); camera.lookAt(0, ly, 0); camera.aspect = aspect; camera.updateProjectionMatrix()
    const wide = [[-4.425, 0.5, 0.05], [-1.475, -0.5, -0.04], [1.475, 0.3, 0.04], [4.425, -0.4, -0.05]], tall = [[-1.55, 2.2, 0.04], [1.55, 1.8, -0.04], [-1.55, -2.9, -0.03], [1.55, -3.3, 0.03]]
    const df = dist * 0.6, visW = 2 * df * tan * aspect, visH = 2 * df * tan, s = Math.min(2.5, (0.94 * visW) / W, (0.74 * visH) / H)
    const dirV = new THREE.Vector3(0, ly, 0).sub(camera.position).normalize(), pt = camera.position.clone().addScaledVector(dirV, df)
    cs.forEach((c, i) => {
      const [x, z, ry] = (narrow ? tall : wide)[i]; c.rest = { x, y: GROUND, z, ry, s: 1 }
      c.tgt = { x: 0, y: pt.y - (H * s) / 2, z: pt.z - (D * s) / 2, ry: 0, s }
      if (i === lifted) pose(c, 1); else { c.g.position.set(x, GROUND, z); c.g.rotation.y = ry; c.g.scale.setScalar(1) }
    }); dirty = true
  }
  const resize = () => { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); aspect = r.width / Math.max(1, r.height); layout() }
  applyCrane()
  const ro = new ResizeObserver(resize); ro.observe(host); resize()
  const loop = () => { raf = requestAnimationFrame(loop); if (dirty) { renderer.render(scene, camera); dirty = false } }; loop()
  const ray = new THREE.Raycaster(), v = new THREE.Vector2()

  return {
    hit(cx, cy) {
      const r = canvas.getBoundingClientRect(); v.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(v, camera)
      const h = ray.intersectObjects(cs.map(c => c.g), true)[0]; let o = h && h.object; while (o && o.userData.i === undefined) o = o.parent; return o ? o.userData.i : -1
    },
    hover(i) { cs.forEach((c, k) => { if (k !== sel) c.frame.emissiveIntensity = k === i ? 0.3 : 0 }); dirty = true },
    openingRect(i) {
      const c = cs[i], r = canvas.getBoundingClientRect(); c.g.updateMatrixWorld(true)
      const P = (x, y) => { const p = c.g.localToWorld(new THREE.Vector3(x, y, D / 2)).project(camera); return [((p.x + 1) / 2) * r.width, ((1 - p.y) / 2) * r.height] }
      const a = P(-(W / 2 - 0.14), H - 0.14), b = P(W / 2 - 0.14, 0.14); return { left: a[0], top: a[1], width: b[0] - a[0], height: b[1] - a[1] }
    },
    async open(i) {
      const c = cs[i]; sel = i; c.frame.emissiveIntensity = 0.45
      await craneTo({ x: c.rest.x, z: c.rest.z, ry: c.rest.ry }, 1000)
      await craneTo({ sy: GROUND + H + 0.13, sx: 1 }, 900); await wait(350)
      lifted = i; await tween(1700, k => pose(c, k)); await tween(380, k => pose(c, 1, -0.04 * Math.sin(Math.PI * k))); await wait(250)
      await tween(1300, k => setDoors(c, k))
    },
    async close(i) {
      const c = cs[i]
      await tween(1000, k => setDoors(c, 1 - k)); await wait(150)
      await tween(1600, k => pose(c, 1 - k)); lifted = -1
      await tween(380, k => { c.g.position.y = GROUND - 0.04 * Math.sin(Math.PI * k) }); c.g.position.y = GROUND; await wait(250)
      await craneTo({ sy: REST_SY, sx: 0.35 }, 800); await craneTo({ x: 0, z: 0, ry: 0 }, 900)
      c.frame.emissiveIntensity = 0; sel = -1; dirty = true
    },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect()
      scene.traverse(o => { o.geometry?.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { x.map?.dispose(); x.dispose() }) })
      renderer.dispose()
    },
  }
}
