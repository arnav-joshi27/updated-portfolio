import { useEffect, useRef } from 'react'

const COUNT = 238
const frameSrc = i => `${import.meta.env.BASE_URL}images/edge-ai-sequence/ezgif-frame-${String(i + 1).padStart(3, '0')}.jpg`

// The one scroll-driven showcase. Tall section + sticky stage: normal scrolling drives the frame index,
// no wheel locking. Frames are drawn on a canvas with contain-fit; a radial mask feathers the teal
// frame edges into the site's dark background without touching the hardware in the centre.
export default function HardwareShowcase() {
  const sec = useRef(null), cv = useRef(null)

  useEffect(() => {
    const section = sec.current, canvas = cv.current, ctx = canvas.getContext('2d')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const imgs = new Array(COUNT).fill(null)        // loaded Image objects (null until ready)
    let target = calm ? COUNT - 1 : 0, current = target, raf = 0, drawn = -1, w = 0, h = 0, dead = false

    const nearest = i => { for (let d = 0; d < COUNT; d++) { if (imgs[i - d]) return i - d; if (imgs[i + d]) return i + d } return -1 }
    const draw = (force) => {
      const i = nearest(Math.round(current)); if (i < 0 || (i === drawn && !force)) return
      const im = imgs[i], s = Math.min(w / im.naturalWidth, h / im.naturalHeight)
      const dw = im.naturalWidth * s, dh = im.naturalHeight * s
      ctx.clearRect(0, 0, w, h); ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); drawn = i
    }
    const tick = () => {
      current += (target - current) * 0.12
      if (Math.abs(target - current) < 0.05) current = target
      draw(false)
      raf = current === target ? 0 : requestAnimationFrame(tick)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const onScroll = () => {
      if (calm) return
      const r = section.getBoundingClientRect(), span = r.height - innerHeight
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
      target = p * (COUNT - 1); kick()
    }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), b = canvas.parentElement.getBoundingClientRect()
      w = b.width; h = b.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(true)
    }
    // Load order: first, last, every 12th (coarse coverage), then the rest; 6 parallel loads.
    const order = [0, COUNT - 1, ...Array.from({ length: COUNT }, (_, i) => i).filter(i => i % 12 === 0 && i), ...Array.from({ length: COUNT }, (_, i) => i)]
    const seen = new Set(), queue = order.filter(i => !seen.has(i) && seen.add(i))
    const worker = () => {
      const i = queue.shift(); if (i === undefined || dead) return
      const im = new Image(); im.decoding = 'async'
      im.onload = () => { imgs[i] = im; if (Math.abs(i - Math.round(current)) < 12) draw(false); worker() }
      im.onerror = worker; im.src = frameSrc(i)
    }
    for (let k = 0; k < 6; k++) worker()
    const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement); resize()
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('scroll', onScroll) }
  }, [])

  return (
    <section id="showcase" ref={sec} aria-label="Edge AI hardware showcase" className="relative h-[320vh] motion-reduce:h-auto">
      <div className="sticky top-0 h-screen motion-reduce:h-[80vh] overflow-hidden pt-16">
        <div className="absolute inset-x-0 bottom-0 top-16 [mask-image:radial-gradient(ellipse_78%_82%_at_50%_50%,#000_58%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_78%_82%_at_50%_50%,#000_58%,transparent_100%)]">
          <canvas ref={cv} role="img" aria-label="Exploded view of an Edge AI smart camera device, revealed as you scroll" className="w-full h-full block" />
        </div>
        <div aria-hidden className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-ink to-transparent pointer-events-none" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-ink to-transparent pointer-events-none" />
        <div className="absolute left-0 right-0 top-24 px-5 pointer-events-none">
          <div className="max-w-7xl mx-auto">
            <p className="text-cyan text-xs sm:text-sm tracking-widest">ENGINEERING MEETS INTELLIGENCE</p>
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-extrabold mt-2">Beyond the <span className="grad">Hardware.</span></h2>
            <p className="text-neutral-300 text-sm sm:text-base max-w-sm mt-3">Exploring the intersection of intelligent systems, embedded technology and neural processing.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
