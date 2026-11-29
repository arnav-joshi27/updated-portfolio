import { useEffect, useRef } from 'react'

// Compact 3D orbital logo (Three.js, lazy-loaded, transparent canvas). Decorative: aria-hidden.
export default function OrbitLogo({ className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current; let dead = false, cleanup = () => {}
    import('three').then(async THREE => {
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
      if (dead) return
      let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch { return }
      renderer.setClearAlpha(0)
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 0.4, 5.9); cam.lookAt(0, 0, 0)
      const pm = new THREE.PMREMGenerator(renderer), envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envTex; scene.environmentIntensity = 0.55
      scene.add(new THREE.AmbientLight(0x6677aa, 0.5))
      const key = new THREE.PointLight(0x22e4ff, 60, 20); key.position.set(-4, 3, 5); scene.add(key)
      const fill = new THREE.PointLight(0x8b5cf6, 45, 20); fill.position.set(4, -2, 4); scene.add(fill)
      const planet = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 32), new THREE.MeshStandardMaterial({ color: 0x14171c, metalness: 0.92, roughness: 0.22 }))
      scene.add(planet)
      const cols = [0x22e4ff, 0x3b6bff, 0x8b5cf6], rings = []
      cols.forEach((col, i) => {
        const g = new THREE.Group(), R = 1.55 + i * 0.22, e = 0.5 + i * 0.08
        const m = new THREE.Mesh(new THREE.TorusGeometry(R, 0.032, 10, 96), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.1, metalness: 0.4, roughness: 0.3 }))
        m.scale.y = e; g.add(m)
        const sat = new THREE.Mesh(new THREE.SphereGeometry(0.11 - i * 0.012, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }))
        const halo = new THREE.Mesh(new THREE.SphereGeometry(0.2 - i * 0.02, 16, 12), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false })); sat.add(halo); g.add(sat)
        g.rotation.set(1.05 - i * 0.55, i * 0.9 - 0.4, i * 1.1); scene.add(g); rings.push({ g, sat, R, e, sp: 0.35 + i * 0.12, spin: 0.08 + i * 0.05 * (i % 2 ? -1 : 1), t: i * 2.1 })
      })
      const size = () => { const d = Math.min(devicePixelRatio || 1, 3), w = canvas.clientWidth || 44; renderer.setPixelRatio(d); renderer.setSize(w, w, false) }
      size(); const ro = new ResizeObserver(() => { size(); draw() }); ro.observe(canvas)
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      let raf = 0, last = performance.now(), visible = true
      const draw = () => renderer.render(scene, cam)
      const tick = now => {
        raf = 0; const dt = Math.min(0.05, (now - last) / 1000); last = now
        planet.rotation.y += dt * 0.25
        rings.forEach(r => { r.t += dt * r.sp; r.g.rotation.z += dt * r.spin; r.sat.position.set(Math.cos(r.t) * r.R, Math.sin(r.t) * r.R * r.e, 0) })
        draw(); if (visible && !calm && !document.hidden) raf = requestAnimationFrame(tick)
      }
      const start = () => { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick) } }
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : (cancelAnimationFrame(raf), raf = 0) }); io.observe(canvas)
      const vis = () => (document.hidden ? (cancelAnimationFrame(raf), (raf = 0)) : start()); document.addEventListener('visibilitychange', vis)
      raf = requestAnimationFrame(tick)   // first frame (static if reduced motion)
      cleanup = () => {
        cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', vis)
        scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }); envTex.dispose(); pm.dispose(); renderer.dispose()
      }
      if (dead) cleanup()
    })
    return () => { dead = true; cleanup() }
  }, [])
  return <canvas ref={ref} aria-hidden="true" className={`block shrink-0 ${className}`} style={{ filter: 'drop-shadow(0 0 5px rgba(34,228,255,.4)) drop-shadow(0 0 10px rgba(139,92,246,.25))' }} />
}
