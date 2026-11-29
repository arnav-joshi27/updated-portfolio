import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import Magnetic from './Magnetic'
import HeroReveal from './HeroReveal'
function Stars() {
  const c = useRef(null)
  useEffect(() => {
    const cv = c.current, g = cv.getContext('2d'); let raf, W, H
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const S = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() * 0.6 + 0.2 }))
    const size = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight }; size(); addEventListener('resize', size)
    const draw = () => { g.clearRect(0, 0, W, H); S.forEach(s => { if (!calm) { s.y += s.z * 0.0004; if (s.y > 1) s.y = 0 } g.fillStyle = `rgba(200,230,255,${s.z})`; g.fillRect(s.x * W, s.y * H, s.z * 2, s.z * 2) }); if (!calm) raf = requestAnimationFrame(draw) }
    draw(); return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={c} aria-hidden className="absolute inset-0 w-full h-full" />
}
export default function Hero() {
  const host = useRef(null)
    return (<section id="home" ref={host} className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16">
    <HeroReveal targetRef={host} /><Stars /><div aria-hidden className="absolute -top-20 right-0 w-[40rem] h-[40rem] rounded-full bg-violet/20 blur-[140px]" />
    <div className="relative max-w-7xl mx-auto px-5 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center w-full">
      <div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2 }} className="text-cyan text-sm md:text-base tracking-widest">AI/ML · IoT · Data Science · Web Development</motion.p>
        <h1 className="font-extrabold leading-[0.95] text-[clamp(3rem,10vw,8rem)] mt-4 overflow-hidden">
          {['ARNAV', 'JOSHI'].map((w, i) => <motion.span key={w} initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ delay: .3 + i * .15, duration: .8, ease: [.2, .8, .2, 1] }} className={`block ${i ? 'grad' : ''}`}>{w}</motion.span>)}
        </h1>
        <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8 }} className="text-xl md:text-3xl font-light mt-6">Building Intelligent Systems. Creating Digital Experiences.</motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="text-neutral-400 max-w-xl mt-4">I explore the intersection of Artificial Intelligence, Machine Learning, IoT and Software Development to build practical, intelligent and impactful solutions.</motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="flex flex-wrap gap-4 mt-8">
          <Magnetic href="#projects" className="bg-cyan text-ink">Explore Projects</Magnetic>
          <Magnetic href="#contact" className="glass">Contact Me</Magnetic></motion.div>
      </div>
    </div>
    <a href="#about" aria-label="Scroll to About" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-neutral-400 animate-bounce"><ArrowDown /></a>
  </section>)
}
