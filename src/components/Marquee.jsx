import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { marquee } from '../data/skills'
export default function Marquee() {
  const r = useRef(null); const { scrollYProgress } = useScroll({ target: r, offset: ['start end', 'end start'] })
  const a = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']), b = useTransform(scrollYProgress, [0, 1], ['-30%', '0%'])
  return (<section ref={r} aria-label="Technologies" className="py-12 overflow-hidden border-y border-white/10">
    {marquee.map((row, i) => <motion.div key={i} style={{ x: i ? b : a }} className={`flex gap-10 whitespace-nowrap text-4xl md:text-7xl font-extrabold ${i ? 'text-transparent [-webkit-text-stroke:1px_#666]' : ''}`}>
      {[...row, ...row, ...row].map((t, j) => <span key={j}>{t}<span className="text-cyan mx-5">✦</span></span>)}</motion.div>)}
  </section>)
}
