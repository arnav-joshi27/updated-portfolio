import { experience } from '../data/experience'
export default function Experience() {
  return (<section id="experience" className="max-w-5xl mx-auto px-5 py-24">
    <h2 className="text-5xl md:text-7xl font-extrabold mb-12">EXPERIENCE</h2>
    <ol className="border-l border-white/15 ml-2 space-y-10">{experience.map(e => <li key={e.org} className="pl-8 relative">
      <span aria-hidden className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-cyan" />
      <h3 className="text-2xl font-semibold">{e.org}</h3><p className="text-cyan">{e.role}</p>
      <ul className="list-disc pl-5 mt-3 text-neutral-400 space-y-1">{e.points.map(p => <li key={p}>{p}</li>)}</ul></li>)}</ol></section>)
}
