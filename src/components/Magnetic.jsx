import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
export default function Magnetic({ children, className = '', ...p }) {
  const r = useRef(null); const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 15 }), sy = useSpring(y, { stiffness: 200, damping: 15 })
  const move = e => { const b = r.current.getBoundingClientRect(); x.set((e.clientX - b.left - b.width / 2) * 0.3); y.set((e.clientY - b.top - b.height / 2) * 0.3) }
  const leave = () => { x.set(0); y.set(0) }
  return <motion.a ref={r} style={{ x: sx, y: sy }} onMouseMove={move} onMouseLeave={leave} className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold ${className}`} {...p}>{children}</motion.a>
}
