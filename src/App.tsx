import { MotionConfig } from 'motion/react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { PartnerRegisterPage } from './components/PartnerRegisterPage'
import { LoginPage } from './features/auth/LoginPage'
import { RequireAuth } from './features/auth/RequireAuth'
import { AppShell } from './features/shell/AppShell'
import { NotBuiltYet } from './features/shell/NotBuiltYet'
import { TrainerRegistrationPage } from './features/trainer-registration/TrainerRegistrationPage'
import { BatchesPage } from './features/trainers/BatchesPage'

import { ReviewPage } from './features/trainers/ReviewPage'
import { TrainerFile } from './features/trainers/TrainerFile'
import { BatchPage } from './features/trainers/BatchePage'
import { StaffPage } from './features/staff/StaffPage'
import { TrainersPage } from './features/trainers/TrainersPage'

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
        <Toaster position="top-center" richColors closeButton toastOptions={{ className: 'font-sans' }} />
        <Routes>
          {/* Anyone can open these */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/trainer" element={<TrainerRegistrationPage />} />
          <Route path="/register/partner" element={<PartnerRegisterPage />} />

          {/* Only people who are logged in */}
          <Route element={<RequireAuth />}>
            <Route path="/app" element={<AppShell />}>
              {/* State: review trainers */}
              <Route path="review" element={<ReviewPage />}>
                <Route path=":trainerId" element={<TrainerFile />} />
              </Route>
<Route path="trainers" element={<TrainersPage />}>
  <Route path=":trainerId" element={<TrainerFile />} />
</Route>
              {/* HQ: approve batches */}
              <Route path="batches" element={<BatchesPage />} />
              <Route path="batches/:batchId" element={<BatchPage />}>
                <Route path=":trainerId" element={<TrainerFile />} />
              </Route>
<Route path="staff" element={<StaffPage />} />
              {/* Pages we have not built yet */}
              <Route path="*" element={<NotBuiltYet />} />
            </Route>
          </Route>

          <Route path="*" element={<ComingNext />} />
        </Routes>
      </MotionConfig>
    </BrowserRouter>
  )
}