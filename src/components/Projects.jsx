import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Github, X } from 'lucide-react'
import { projects } from '../data/projects'
import { containers } from '../data/archive'
import { getImage } from '../data/images'

const byId = id => projects.find(p => p.n === id)
const LinkBtns = ({ p }) => p.links.map(l => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/30 text-xs hover:border-cyan">{l.label === 'GitHub' ? <Github size={12} /> : <ArrowUpRight size={12} />}{l.label}</a>)

function ProjectPanel({ p, onOpen }) {
  const src = getImage(p.img)
  return (<article className="flex flex-col rounded border border-cyan/20 bg-black/50 overflow-hidden min-w-0">
    <div className="aspect-[16/8] bg-white/5 shrink-0">{src && <img src={src} alt={`${p.name} interface screenshot`} loading="lazy" className="w-full h-full object-cover object-left-top" />}</div>
    <div className="p-3 flex flex-col gap-2 flex-1">
      <h4 className="font-extrabold text-lg leading-tight">{p.name}</h4>
      <p className="text-[11px] text-neutral-400 line-clamp-3">{p.desc}</p>
      <ul className="flex flex-wrap gap-1">{p.tech.slice(0, 4).map(t => <li key={t} className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded">{t}</li>)}</ul>
      <p className="text-[11px] text-cyan line-clamp-2">{p.mine[0]}</p>
      <div className="flex flex-wrap gap-2 mt-auto pt-1"><button onClick={() => onOpen(p)} className="px-3 py-1.5 rounded-full bg-white text-ink text-xs font-semibold">Details</button><LinkBtns p={p} /></div>
    </div></article>)
}

function Detail({ sel, onClose }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [onClose])
  const src = getImage(sel.img)
  return (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/80 backdrop-blur grid place-items-center p-4" onClick={onClose}>
    <motion.div role="dialog" aria-modal="true" aria-label={sel.name} initial={{ y: 40, scale: .96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40 }} onClick={e => e.stopPropagation()} className="bg-[#111] border border-white/15 rounded-md max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 md:p-8 relative">
      <button autoFocus aria-label="Close details" onClick={onClose} className="absolute top-4 right-4 p-2"><X /></button>
      {src && <img src={src} alt={`${sel.name} interface screenshot`} className="w-full rounded mb-5 border border-white/10" />}
      <p className="text-cyan text-sm">{sel.n} · {sel.cat}</p><h3 className="text-4xl font-extrabold mt-1">{sel.name}</h3><p className="text-mag text-sm mt-1">{sel.status}</p>
      <p className="mt-4 text-neutral-300">{sel.desc}</p>
      <h4 className="mt-6 font-semibold text-cyan">Contribution</h4><ul className="list-disc pl-5 mt-2 space-y-1 text-neutral-300">{sel.mine.map(m => <li key={m}>{m}</li>)}</ul>
      <h4 className="mt-6 font-semibold text-cyan">Technology</h4><ul className="flex flex-wrap gap-1.5 mt-2">{sel.tech.map(t => <li key={t} className="text-xs px-2 py-1 bg-white/5 rounded">{t}</li>)}</ul>
      {sel.note && <p className="mt-6 text-sm text-neutral-400 border-l-2 border-mag pl-3">{sel.note}</p>}
      <div className="flex gap-3 mt-6"><LinkBtns p={sel} /></div>
    </motion.div></motion.div>)
}

function Flat({ onOpen }) { // fallback: no WebGL or reduced motion
  return (<div className="space-y-10">{containers.map(c => <div key={c.n}><h3 className="text-cyan tracking-widest text-sm mb-3">{c.n} · {c.title}</h3>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{c.ids.map(id => <ProjectPanel key={id} p={byId(id)} onOpen={onOpen} />)}</div></div>)}</div>)
}

export default function Projects() {
  const canvas = useRef(null), scene = useRef(null), busy = useRef(false), openIdx = useRef(-1)
  const [active, setActive] = useState(-1), [rect, setRect] = useState(null), [detail, setDetail] = useState(null)
  const [mode, setMode] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'flat' : 'pending'))
  const closeDetail = useCallback(() => setDetail(null), [])

  useEffect(() => { // init once; lifecycle must NOT depend on `mode` (its cleanup would dispose the live scene)
    if (!canvas.current) return
    let s, gone = false
    const gl = document.createElement('canvas'); if (!(gl.getContext('webgl2') || gl.getContext('webgl'))) { setMode('flat'); return }
    import('./archiveScene.js').then(m => { if (gone) return; try { s = m.createArchive(canvas.current, containers); scene.current = s; setMode('3d') } catch { setMode('flat') } }).catch(() => !gone && setMode('flat'))
    return () => { gone = true; s?.dispose(); scene.current = null }
  }, [])

  const select = useCallback(async i => {
    const s = scene.current; if (!s || busy.current || openIdx.current === i) return
    busy.current = true; setDetail(null)
    if (openIdx.current >= 0) { const prev = openIdx.current; setActive(-1); await new Promise(r => setTimeout(r, 300)); await s.close(prev); openIdx.current = -1 }
    await s.open(i); openIdx.current = i; setRect(s.openingRect(i)); setActive(i); busy.current = false
  }, [])
  const close = useCallback(async () => {
    const s = scene.current; if (!s || busy.current || openIdx.current < 0) return
    busy.current = true; setDetail(null); setActive(-1); await new Promise(r => setTimeout(r, 300)); await s.close(openIdx.current); openIdx.current = -1; busy.current = false
  }, [])
  const click = e => { const i = scene.current?.hit(e.clientX, e.clientY); if (i >= 0) select(i) }
  const move = e => { const s = scene.current; if (!s) return; const i = s.hit(e.clientX, e.clientY); s.hover(i); canvas.current.style.cursor = i >= 0 && i !== openIdx.current ? 'pointer' : 'default' }
  useEffect(() => { const k = e => e.key === 'Escape' && !detail && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [close, detail])
  useEffect(() => { // keep overlay aligned on resize
    if (active < 0) return; const f = () => setRect(scene.current?.openingRect(active)); addEventListener('resize', f); return () => removeEventListener('resize', f)
  }, [active])

  const c = containers[active], wide = rect && innerWidth >= 768
  const box = r => { // overlay sized to the projected door opening, with a readable minimum, kept inside the canvas
    const cw = canvas.current.clientWidth, ch = canvas.current.clientHeight
    const w = Math.min(cw - 16, Math.max(r.width, c.ids.length > 2 ? 780 : c.ids.length > 1 ? 560 : 440)), h = Math.min(ch - 16, Math.max(r.height, 490))
    return { left: Math.min(Math.max(8, r.left + r.width / 2 - w / 2), cw - w - 8), top: Math.min(Math.max(8, r.top + r.height / 2 - h / 2), ch - h - 8), width: w, height: h }
  }
  return (<section id="projects" className="max-w-7xl mx-auto px-5 py-24">
    <p className="text-cyan text-xs tracking-widest">PROJECT ARCHIVE</p>
    <h2 className="text-5xl md:text-7xl font-extrabold mt-2">SELECTED <span className="grad">PROJECTS</span></h2>
    <p className="text-neutral-400 text-sm tracking-widest mt-3">FOUR DISCIPLINES. EIGHT PROJECTS. ONE ENGINEERING JOURNEY.</p>
    {mode === 'flat' ? <div className="mt-12"><Flat onOpen={setDetail} /></div> : <>
      <p className="text-neutral-500 text-xs tracking-widest mt-1">SELECT A CONTAINER TO EXPLORE</p>
      <div className="relative -mt-4 h-[66vh] min-h-[480px] max-h-[700px] overflow-hidden">
        <canvas ref={canvas} onClick={click} onPointerMove={move} aria-label="Interactive 3D container archive. Use the buttons below to open a container." className="w-full h-full block" />
        <AnimatePresence>{c && <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}
          className="absolute bg-[#061016]/90 border border-cyan/30 rounded overflow-y-auto p-3 md:p-4 shadow-[0_0_40px_rgba(34,228,255,.15)]"
          style={wide ? box(rect) : { inset: '0.5rem' }}>
          <div className="flex items-center justify-between mb-3"><h3 className="text-cyan text-xs tracking-widest">{c.n} · {c.title}</h3>
            <button autoFocus onClick={close} aria-label="Close container" className="p-1.5 rounded-full border border-white/30 hover:border-cyan"><X size={16} /></button></div>
          <div className="grid gap-3" style={{ gridTemplateColumns: wide ? `repeat(${c.ids.length}, minmax(0,1fr))` : '1fr' }}>
            {c.ids.map(id => <ProjectPanel key={id} p={byId(id)} onOpen={setDetail} />)}</div>
        </motion.div>}</AnimatePresence>
        {mode === 'pending' && <p className="absolute inset-0 grid place-items-center text-neutral-500 text-sm">Loading archive…</p>}
      </div>
      <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label="Containers">
        {containers.map((k, i) => <button key={k.n} onClick={() => select(i)} aria-pressed={active === i} className={`px-3 py-2 text-xs rounded-full border ${active === i ? 'border-cyan text-cyan' : 'border-white/20 text-neutral-300 hover:border-cyan'}`}>{k.n} · {k.title}</button>)}</div>
    </>}
    <AnimatePresence>{detail && <Detail key={detail.n} sel={detail} onClose={closeDetail} />}</AnimatePresence>
  </section>)
}
