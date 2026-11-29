import { motion } from 'framer-motion'
import { skills } from '../data/skills'
const colors = ['#22E4FF', '#3B6BFF', '#8B5CF6', '#E040A0', '#22E4FF', '#8B5CF6']
export default function Skills() {
  return (<section id="skills" className="max-w-7xl mx-auto px-5 py-24">
    <h2 className="text-5xl md:text-7xl font-extrabold mb-12">SKILLS</h2>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {skills.map(([cat, items], i) => <motion.div key={cat} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: (i % 3) * .1 }}
        whileHover={{ y: -6 }} className="glass p-6 rounded-md" style={{ borderTop: `2px solid ${colors[i]}` }}>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors[i] }}>{cat}</h3>
        <ul className="flex flex-wrap gap-2">{items.map(s => <li key={s} className="px-3 py-1 text-sm border border-white/15 rounded-full hover:border-white/50 transition">{s}</li>)}</ul></motion.div>)}
    </div></section>)
}
