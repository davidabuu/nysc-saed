import { MotionConfig } from 'motion/react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { LoginPage } from './components/LoginPage'
import { PartnerRegisterPage } from './components/PartnerRegisterPage'
import { TrainerRegisterPage } from './components/TrainerRegisterPage'

function LandingPage() {
  return (
    <>
      <Hero />
      <About />
      <Footer />
    </>
  )
}

function ComingNext() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas px-5 text-center font-sans text-ink">
      <h1 className="font-display text-3xl font-semibold">This page is not built yet</h1>
      <Link to="/login" className="font-semibold text-primary underline">
        Back to login
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/trainer" element={<TrainerRegisterPage />} />
          <Route path="/register/partner" element={<PartnerRegisterPage />} />
          <Route path="*" element={<ComingNext />} />
        </Routes>
      </MotionConfig>
    </BrowserRouter>
  )
}