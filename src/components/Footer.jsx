import { ArrowUp } from 'lucide-react'
export default function Footer() {
  return (<footer className="border-t border-white/10 px-5 py-8 flex items-center justify-between max-w-7xl mx-auto text-sm text-neutral-500">
    <p>© {new Date().getFullYear()} Arnav Joshi</p>
    <a href="#home" aria-label="Back to top" className="p-3 rounded-full border border-white/20 hover:border-cyan hover:text-cyan"><ArrowUp size={16} /></a></footer>)
}
