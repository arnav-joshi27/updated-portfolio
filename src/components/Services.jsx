import { motion } from 'framer-motion'
import { services } from '../data/skills'
const c = ['#22E4FF', '#3B6BFF', '#8B5CF6', '#E040A0', '#22E4FF']
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } }
export default function Services() {
  return (<section id="services" aria-label="Areas of work" className="py-24"><div className="max-w-6xl mx-auto px-5">
    <motion.h2 {...reveal} className="text-5xl md:text-7xl font-extrabold text-white mb-12">AREAS OF WORK</motion.h2>
    <ol>{services.map(([t, d], i) => <motion.li key={t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} className="grid md:grid-cols-[6rem_1fr_1.2fr] gap-2 md:gap-8 py-6 border-t border-white/10 group">
      <span className="text-3xl font-extrabold" style={{ color: c[i] }}>0{i + 1}</span>
      <h3 className="text-2xl font-semibold text-neutral-100 group-hover:translate-x-2 transition-transform">{t}</h3><p className="text-neutral-400">{d}</p></motion.li>)}</ol></div></section>)
}
