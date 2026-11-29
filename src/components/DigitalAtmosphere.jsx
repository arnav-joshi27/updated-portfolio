import { useEffect, useRef } from 'react'

// One fixed canvas behind the page (z-index -1), one rAF loop. It paints circuit traces, particles, a neural
// network, a faint grid and light sweeps ONLY inside the given section elements, fading in/out with visibility.
// Right side / edges are busy, the centre is erased by a mask so content stays readable.
const PAL = ['0,217,255', '37,99,235', '170,220,255', '139,92,246']
const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

function generate(seed, w, h, mobile) {
  const r = rng(seed), band = () => (r() < 0.72 ? 0.6 + r() * 0.4 : r() < 0.5 ? r() * 0.1 : 0.9 + r() * 0.1) * w
  const area = (w * h) / 90000, k = mobile ? 0.5 : 1
  const traces = Array.from({ length: Math.round(Math.max(6, Math.min(22, area * 0.9)) * k) }, () => {
    let x = band(), y = r() * h, horiz = r() < 0.5; const pts = [[x, y]], cum = [0]
    for (let i = 0, n = 3 + Math.floor(r() * 4); i < n; i++) {
      const len = 50 + r() * 170, dir = r() < 0.5 ? -1 : 1
      if (horiz) x += len * dir; else y += len * dir; horiz = !horiz
      x = Math.min(w, Math.max(0, x)); y = Math.min(h, Math.max(0, y))
      const p = pts[pts.length - 1]; pts.push([x, y]); cum.push(cum[cum.length - 1] + Math.abs(x - p[0]) + Math.abs(y - p[1]))
    }
    return { pts, cum, total: cum[cum.length - 1], depth: r() < 0.5 ? 0.6 : 1.5, s: -r() * 400, sp: 60 + r() * 90, wait: r() * 3 }
  })
  const parts = Array.from({ length: Math.round(Math.max(18, Math.min(90, area * 5)) * k) }, () => ({ x: band(), y: r() * h, vy: -(8 + r() * 26), vx: (r() - 0.5) * 6, sz: 0.6 + r() * 1.7, d: 0.5 + r() * 1.2, ph: r() * 6.28, c: PAL[Math.floor(r() * PAL.length)] }))
  const nodes = Array.from({ length: mobile ? 9 : 17 }, () => ({ x: band(), y: r() * h, vx: (r() - 0.5) * 8, vy: (r() - 0.5) * 8 }))
  return { traces, parts, nodes, w, h, phase: r() * 9, burst: { n: 0, t: -9, next: 3 + r() * 4 } }
}
function pointAt(tr, s) {
  const c = tr.cum; let i = 1; while (i < c.length - 1 && c[i] < s) i++
  const a = tr.pts[i - 1], b = tr.pts[i], f = c[i] === c[i - 1] ? 0 : (s - c[i - 1]) / (c[i] - c[i - 1]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
}

export default function DigitalAtmosphere({ ids }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current, g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const secs = ids.map((id, i) => ({ id, el: document.getElementById(id), seed: 101 + i * 37, st: null, k: 0 })).filter(s => s.el)
    let vw = 0, vh = 0, raf = 0, last = performance.now(), T = 0
    const mobile = () => vw < 768
    const resize = () => { const d = Math.min(devicePixelRatio || 1, mobile() ? 1 : 1.5); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); g.setTransform(d, 0, 0, d, 0, 0); kick() }
    const smooth = x => x * x * (3 - 2 * x)

    const paint = (s, r, dt) => {
      const w = vw, h = r.height, top = r.top
      if (!s.st || Math.abs(s.st.w - w) > 40 || Math.abs(s.st.h - h) > 80) s.st = generate(s.seed, w, h, mobile())
      const S = s.st, ox = 0, inten = s.k, m = mobile()
      g.save(); g.beginPath(); g.rect(ox, Math.max(0, top), w, Math.min(h, vh)); g.clip()
      // faint grid (desktop), fading toward the right-hand side
      if (!m) { const gr = g.createLinearGradient(ox, 0, ox + w, 0); gr.addColorStop(0, 'rgba(0,217,255,0)'); gr.addColorStop(1, `rgba(0,217,255,${0.1 * inten})`)
        g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); const off = (T * 5) % 56
        for (let y = top + off; y < top + h; y += 56) { g.moveTo(ox, y); g.lineTo(ox + w, y) } for (let x = ox; x < ox + w; x += 56) { g.moveTo(x, top); g.lineTo(x, top + h) } g.stroke() }
      // circuit traces, two depth layers with parallax
      g.lineJoin = 'round'
      for (const d of [0.6, 1.5]) {
        const oy = -top * 0.05 * (d - 1), sway = Math.sin(T * 0.25 + S.phase + d) * 3 * d
        g.strokeStyle = `rgba(0,217,255,${(d > 1 ? 0.5 : 0.26) * inten})`; g.lineWidth = d > 1 ? 1.2 : 0.8; g.beginPath()
        S.traces.forEach(tr => { if (tr.depth !== d) return; tr.pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, ox + p[0] + sway, top + p[1] + oy)) }); g.stroke()
        g.fillStyle = `rgba(120,230,255,${0.8 * inten})`
        S.traces.forEach(tr => { if (tr.depth !== d) return; tr.pts.forEach(p => g.fillRect(ox + p[0] + sway - 1.5, top + p[1] + oy - 1.5, 3, 3)) })
        S.traces.forEach(tr => { // travelling pulse
          if (tr.depth !== d) return
          if (!calm) { if (tr.wait > 0) tr.wait -= dt; else { tr.s += tr.sp * dt; if (tr.s > tr.total + 40) { tr.s = -20; tr.wait = 1 + Math.random() * 5 } } }
          const hd = calm ? tr.total * 0.5 : tr.s; if (hd < 0 || hd > tr.total) return
          const tail = Math.max(0, hd - 46), a = pointAt(tr, tail), b = pointAt(tr, hd)
          g.lineCap = 'round'; g.strokeStyle = `rgba(0,217,255,${0.2 * inten})`; g.lineWidth = 6; g.beginPath(); g.moveTo(ox + a[0] + sway, top + a[1] + oy); g.lineTo(ox + b[0] + sway, top + b[1] + oy); g.stroke()
          g.strokeStyle = `rgba(210,250,255,${0.95 * inten})`; g.lineWidth = 1.6; g.stroke()
        })
      }
      // particles (density rises with intensity)
      const cnt = Math.ceil(S.parts.length * (0.5 + 0.5 * inten))
      for (let i = 0; i < cnt; i++) {
        const p = S.parts[i]; if (!calm) { p.y += p.vy * dt; p.x += p.vx * dt; if (p.y < 0) p.y += S.h; if (p.x < 0 || p.x > S.w) p.vx *= -1 }
        const y = top + ((p.y - top * 0.04 * p.d) % S.h + S.h) % S.h, a = (0.5 + 0.4 * Math.sin(T * 1.3 + p.ph)) * inten * Math.min(1, p.d)
        g.fillStyle = `rgba(${p.c},${a})`; if (p.sz > 1.4) { g.beginPath(); g.arc(ox + p.x, y, p.sz, 0, 6.283); g.fill() } else g.fillRect(ox + p.x, y, p.sz * 1.4, p.sz * 1.4)
      }
      // neural network
      const N = S.nodes
      N.forEach(n => { if (!calm) { n.x += n.vx * dt; n.y += n.vy * dt; if (n.x < 0 || n.x > S.w) n.vx *= -1; if (n.y < 0 || n.y > S.h) n.vy *= -1 } })
      g.lineWidth = 0.8
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
        const dx = N[i].x - N[j].x, dy = N[i].y - N[j].y, d = Math.hypot(dx, dy); if (d > 170) continue
        g.strokeStyle = `rgba(80,160,255,${(1 - d / 170) * 0.6 * inten})`; g.beginPath(); g.moveTo(ox + N[i].x, top + N[i].y); g.lineTo(ox + N[j].x, top + N[j].y); g.stroke()
      }
      g.fillStyle = `rgba(150,220,255,${0.7 * inten})`; N.forEach(n => { g.beginPath(); g.arc(ox + n.x, top + n.y, 2, 0, 6.283); g.fill() })
      // occasional cyan burst + light sweep
      const b = S.burst; if (!calm) { b.next -= dt; if (b.next <= 0) { b.n = Math.floor(Math.random() * N.length); b.t = T; b.next = 5 + Math.random() * 6 } }
      const ba = Math.max(0, 1 - (T - b.t) / 1.4); if (ba > 0 && !calm) { const n = N[b.n], rg = g.createRadialGradient(ox + n.x, top + n.y, 0, ox + n.x, top + n.y, 56); rg.addColorStop(0, `rgba(0,217,255,${0.35 * ba * inten})`); rg.addColorStop(1, 'rgba(0,217,255,0)'); g.fillStyle = rg; g.fillRect(ox + n.x - 56, top + n.y - 56, 112, 112) }
      const sy = top + ((((T + S.phase) / 9) % 1) * (h + 300) - 150), sg = g.createLinearGradient(0, sy - 60, 0, sy + 60)
      sg.addColorStop(0, 'rgba(0,217,255,0)'); sg.addColorStop(0.5, `rgba(0,217,255,${0.07 * inten})`); sg.addColorStop(1, 'rgba(0,217,255,0)'); g.fillStyle = sg; g.fillRect(ox, sy - 60, w, 120)
      // composition masks: erase the centre-left (content area) and fade top/bottom edges so nothing looks like a panel
      g.globalCompositeOperation = 'destination-out'
      const mk = g.createLinearGradient(ox, 0, ox + w, 0); mk.addColorStop(0, 'rgba(0,0,0,.2)'); mk.addColorStop(0.15, 'rgba(0,0,0,.8)'); mk.addColorStop(0.45, 'rgba(0,0,0,.92)'); mk.addColorStop(0.62, 'rgba(0,0,0,.5)'); mk.addColorStop(0.8, 'rgba(0,0,0,.1)'); mk.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = mk; g.fillRect(ox, top, w, h)
      const e = Math.min(160, h / 3), tg = g.createLinearGradient(0, top, 0, top + e); tg.addColorStop(0, 'rgba(0,0,0,1)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(ox, top, w, e)
      const bg = g.createLinearGradient(0, top + h - e, 0, top + h); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = bg; g.fillRect(ox, top + h - e, w, e)
      g.globalCompositeOperation = 'source-over'; g.restore()
    }

    const frame = now => {
      raf = 0; const dt = calm ? 0 : Math.min(0.05, (now - last) / 1000); last = now; T += dt
      g.clearRect(0, 0, vw, vh); let any = false
      secs.forEach(s => {
        const r = s.el.getBoundingClientRect(), vis = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, Math.min(r.height, vh))
        const tgt = smooth(Math.min(1, vis * 1.4)); s.k = calm ? tgt : s.k + (tgt - s.k) * 0.06
        if (vis > 0 || s.k > 0.01) { any = true; if (s.k > 0.01) paint(s, r, dt) }
      })
      if (any && !calm && !document.hidden) raf = requestAnimationFrame(frame)
    }
    function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
    resize(); addEventListener('resize', resize); addEventListener('scroll', kick, { passive: true }); document.addEventListener('visibilitychange', kick)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('scroll', kick); document.removeEventListener('visibilitychange', kick) }
  }, [ids])
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: -1, pointerEvents: 'none' }} />
}
