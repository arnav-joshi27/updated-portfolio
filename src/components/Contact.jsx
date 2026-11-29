import { useState } from 'react'
import { Check, Copy, Github, Linkedin, Mail } from 'lucide-react'
import Magnetic from './Magnetic'
const EMAIL = 'joshiarnav.27@gmail.com'
export default function Contact() {
  const [ok, setOk] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(EMAIL) } catch { const t = document.createElement('textarea'); t.value = EMAIL; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove() } setOk(true); setTimeout(() => setOk(false), 2000) }
  return (<section id="contact" className="relative py-32 px-5 text-center overflow-hidden">
    <div aria-hidden className="absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-violet/20 to-transparent" />
    <div className="relative max-w-3xl mx-auto"><h2 className="text-5xl md:text-8xl font-extrabold grad pb-2">Have an idea worth building?</h2>
      <p className="text-neutral-400 mt-6">I'm always interested in exploring new technologies, collaborating on meaningful projects and connecting with people who enjoy building impactful solutions.</p>
      <div className="flex flex-wrap justify-center gap-4 mt-10">
        <Magnetic href={`mailto:${EMAIL}`} className="bg-cyan text-ink"><Mail size={18} />Send an email</Magnetic>
        <button onClick={copy} aria-live="polite" className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass">{ok ? <Check size={18} /> : <Copy size={18} />}{ok ? 'Email copied' : EMAIL}</button></div>
      <div className="flex justify-center gap-6 mt-8 text-neutral-300">
        <a href="https://github.com/arnav-joshi27" target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-cyan"><Github />GitHub</a>
        <a href="https://www.linkedin.com/in/arnav-j-997426334/" target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-cyan"><Linkedin />LinkedIn</a></div></div></section>)
}
