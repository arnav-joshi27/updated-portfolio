import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
const text = "I'm Arnav Joshi, a Computer Science and Engineering student specializing in Data Science at VIT Chennai."
const Ch = ({ c, p, range }) => { const o = useTransform(p, range, [.15, 1]); return <motion.span style={{ opacity: o }}>{c}</motion.span> }
export default function About() {
  const r = useRef(null); const { scrollYProgress: p } = useScroll({ target: r, offset: ['start 85%', 'end 55%'] })
  const chars = [...text]
  return (<section id="about" className="max-w-6xl mx-auto px-5 py-28 grid md:grid-cols-[1.5fr_1fr] gap-12">
    <div><h2 className="text-5xl md:text-7xl font-extrabold">A LITTLE <span className="grad">ABOUT ME</span></h2>
      <p ref={r} className="mt-8 text-2xl md:text-3xl font-light leading-snug" aria-label={text}>{chars.map((c, i) => <Ch key={i} c={c} p={p} range={[i / chars.length * .8, i / chars.length * .8 + .2]} />)}</p>
      <div className="mt-6 space-y-4 text-neutral-400 max-w-2xl">
        <p>I'm interested in building intelligent systems that connect software, data and real-world applications. My work spans machine learning, computer vision, IoT-based monitoring systems and web development.</p>
        <p>I enjoy taking ideas from concept to working prototypes: building a machine-learning model, integrating sensors with a backend, or creating an interactive web experience.</p>
        <p>I'm continuously exploring new technologies, improving my engineering skills and working on projects that solve meaningful problems.</p></div></div>
    <aside className="glass p-6 self-start rounded-md relative">
      <div aria-hidden className="absolute -top-px -left-px w-6 h-6 border-t-2 border-l-2 border-cyan" />
      <h3 className="text-cyan mb-4">Education</h3>
      <dl className="space-y-3 text-sm"><div><dt className="text-neutral-500">Degree</dt><dd>B.Tech, Computer Science and Engineering (Data Science)</dd></div>
        <div><dt className="text-neutral-500">University</dt><dd>VIT Chennai</dd></div>
        <div><dt className="text-neutral-500">Expected graduation</dt><dd>2029</dd></div>
        <div><dt className="text-neutral-500">Current semester</dt><dd>3rd</dd></div>
        <div><dt className="text-neutral-500">CGPA</dt><dd className="text-3xl font-extrabold grad inline-block">8.96</dd></div></dl></aside>
  </section>)
}
