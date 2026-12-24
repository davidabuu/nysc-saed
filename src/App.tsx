import { MotionConfig } from 'motion/react'
import { BrowserRouter } from 'react-router'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Hero />
        <About />
        <Footer />
      </MotionConfig>
    </BrowserRouter>
  )
}