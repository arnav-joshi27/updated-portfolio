import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar' 
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Skills from './components/Skills'
import HardwareShowcase from './components/HardwareShowcase'
import Projects from './components/Projects'
import Services from './components/Services'
import Experience from './components/Experience'
import Achievements from './components/Achievements'
import Contact from './components/Contact'
import Footer from './components/Footer'
import DigitalAtmosphere from './components/DigitalAtmosphere'
const ATMOS = ['skills', 'projects', 'experience', 'achievements', 'services']
export default function App() {
  return (<MotionConfig reducedMotion="user"><DigitalAtmosphere ids={ATMOS} /><Navbar /><main><Hero /><Marquee /><About /><Skills /><HardwareShowcase /><Projects /><Experience /><Achievements /><Services /><Contact /></main><Footer /></MotionConfig>)
}
