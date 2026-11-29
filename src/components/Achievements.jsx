import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import { achievements } from '../data/achievements'
export default function Achievements() {
  return (<section id="achievements" className="max-w-6xl mx-auto px-5 py-24">
    <h2 className="text-4xl sm:text-5xl md:text-7xl font-extrabold mb-12">ACHIEVEMENTS</h2>
    <div className="grid md:grid-cols-3 gap-5">{achievements.map((a, i) => <motion.div key={a.e} initial={{ opacity: 0, scale: .94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * .12 }} whileHover={{ y: -8 }} className="glass p-6 rounded-md">
      <Trophy className="text-mag" /><p className="text-5xl font-extrabold grad mt-4 inline-block">{a.t}</p>
      <p className="mt-2">{a.e}</p>{a.p && <p className="text-sm text-neutral-400 mt-3">Project: {a.p}</p>}</motion.div>)}</div></section>)
}
