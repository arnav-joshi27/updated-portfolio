import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import OrbitLogo from './OrbitLogo'
const links = ['Home', 'About', 'Skills', 'Projects', 'Experience', 'Achievements']
export default function Navbar() {
  const [open, setOpen] = useState(false), [scrolled, setScrolled] = useState(false), [active, setActive] = useState('home')
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40); f(); window.addEventListener('scroll', f, { passive: true })
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    ;[...links.map(l => l.toLowerCase()), 'contact'].forEach(id => { const el = document.getElementById(id); el && io.observe(el) })
    return () => { window.removeEventListener('scroll', f); io.disconnect() }
  }, [])
  const L = ({ id, label }) => <a href={`#${id}`} onClick={() => setOpen(false)} aria-current={active === id ? 'true' : undefined} className={`text-sm transition-colors ${active === id ? 'text-cyan' : 'text-neutral-400 hover:text-white'}`}>{label}</a>
  return (<header className={`fixed top-0 inset-x-0 z-50 transition-all ${scrolled || open ? 'bg-ink/70 backdrop-blur-lg border-b border-white/10' : ''}`}>
    <nav className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between" aria-label="Main">
      <a href="#home" className="flex items-center gap-2 md:gap-2.5 font-extrabold tracking-widest" aria-label="Arnav Joshi, home"><OrbitLogo className="w-8 h-8 md:w-11 md:h-11" /><span>ARNAV JOSHI</span></a>
      <div className="hidden lg:flex items-center gap-7">{links.map(l => <L key={l} id={l.toLowerCase()} label={l} />)}
        <a href="#contact" className="px-4 py-1.5 rounded-full border border-cyan text-cyan text-sm hover:bg-cyan hover:text-ink transition">Contact</a></div>
      <button className="lg:hidden p-2" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </nav>
    <AnimatePresence>{open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden">
      <div className="px-5 pb-6 pt-2 flex flex-col gap-5 text-lg">{[...links, 'Contact'].map(l => <L key={l} id={l.toLowerCase()} label={l} />)}</div></motion.div>}</AnimatePresence>
  </header>)
}
