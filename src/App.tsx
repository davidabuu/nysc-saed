import { MotionConfig } from "motion/react";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import { Toaster } from "sonner";
import { About } from "./components/About";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { PartnerRegisterPage } from "./components/PartnerRegisterPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import { CampsPage } from "./features/camps/CampPage";
import { CampPeoplePage } from "./features/camps/CampPeoplePage";
import { GatePage } from "./features/camps/GatePage";
import { LeaveRequestsPage } from "./features/camps/LeaveRequestPage";
import { MyCampPage } from "./features/camps/MyCampPage";
import { CertificatePage } from "./features/certificates/CertificatePage";
import { ClassMonitorPage } from "./features/class-monitor/ClassMonitorPage";
import { FindClassPage } from "./features/corps-training/FindClasses";
import { MyClassPage } from "./features/corps-training/MyClassPage";
import { AppShell } from "./features/shell/AppShell";
import { NotBuiltYet } from "./features/shell/NotBuiltYet";
import { AlertPage } from "./features/sos/AlertPage";

import { EmergencyPage } from "./features/sos/EmergencyPage";
import { StaffPage } from "./features/staff/StaffPage";
import { TrainerRegistrationPage } from "./features/trainer-registration/TrainerRegistrationPage";
import { BatchPage } from "./features/trainers/BatchePage";
import { BatchesPage } from "./features/trainers/BatchesPage";
import { ReviewPage } from "./features/trainers/ReviewPage";
import { TrainerFile } from "./features/trainers/TrainerFile";
import { TrainersPage } from "./features/trainers/TrainersPage";
import { ClassPage } from "./features/training/ClassPage";
import { MyClassesPage } from "./features/training/MyClassesPage";
import { NewClassPage } from "./features/training/NextClassPage";
import { AlertsPage } from "./features/sos/AlertPages";

function LandingPage() {
  return (
    <>
      <Hero />
      <About />
      <Footer />
    </>
  );
}

function ComingNext() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas px-5 text-center font-sans text-ink">
      <h1 className="font-display text-3xl font-semibold">
        This page is not built yet
      </h1>
      <Link
        to="/login"
        className="font-semibold text-primary underline"
      >
        Back to login
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Toaster
          position="top-center"
          richColors
          closeButton
          toastOptions={{ className: "font-sans" }}
        />
        <Routes>
          {/* Anyone can open these */}
          <Route
            path="/"
            element={<LandingPage />}
          />
          <Route
            path="/login"
            element={<LoginPage />}
          />
          <Route
            path="/register/trainer"
            element={<TrainerRegistrationPage />}
          />
          <Route
            path="/register/partner"
            element={<PartnerRegisterPage />}
          />
          <Route
            path="/certificate/:number"
            element={<CertificatePage />}
          />

          {/* Only people who are logged in */}
          <Route element={<RequireAuth />}>
            <Route
              path="/app"
              element={<AppShell />}
            >
              {/* Corps member: training, camp and emergency */}
              <Route
                path="find-class"
                element={<FindClassPage />}
              />
              <Route
                path="my-class"
                element={<MyClassPage />}
              />
              <Route
                path="my-camp"
                element={<MyCampPage />}
              />
              <Route
                path="emergency"
                element={<EmergencyPage />}
              />

              {/* Security: the camp gate */}
              <Route
                path="gate"
                element={<GatePage />}
              />

              {/* Trainer: classes */}
              <Route
                path="classes"
                element={<MyClassesPage />}
              />
              <Route
                path="classes/new"
                element={<NewClassPage />}
              />
              <Route
                path="classes/:classId"
                element={<ClassPage />}
              />

              {/* HQ, state and LGI: SOS alerts */}
              <Route
                path="sos"
                element={<AlertsPage />}
              />
              <Route
                path="sos/:alertId"
                element={<AlertPage />}
              />

              {/* State: review trainers */}
              <Route
                path="review"
                element={<ReviewPage />}
              >
                <Route
                  path=":trainerId"
                  element={<TrainerFile />}
                />
              </Route>

              {/* HQ: approve batches */}
              <Route
                path="batches"
                element={<BatchesPage />}
              />
              <Route
                path="batches/:batchId"
                element={<BatchPage />}
              >
                <Route
                  path=":trainerId"
                  element={<TrainerFile />}
                />
              </Route>

              {/* HQ, state and LGI: trainers and classes they are allowed to see */}
              <Route
                path="trainers"
                element={<TrainersPage />}
              >
                <Route
                  path=":trainerId"
                  element={<TrainerFile />}
                />
              </Route>
              <Route
                path="training"
                element={<ClassMonitorPage />}
              />

              {/* HQ and state: camps */}
              <Route
                path="camps"
                element={<CampsPage />}
              />
              <Route
                path="camps/:campId"
                element={<CampPeoplePage />}
              />
              <Route
                path="leave-requests"
                element={<LeaveRequestsPage />}
              />

              {/* HQ and state: the people who run the system */}
              <Route
                path="staff"
                element={<StaffPage />}
              />

              {/* Pages we have not built yet */}
              <Route
                path="*"
                element={<NotBuiltYet />}
              />
            </Route>
          </Route>

          <Route
            path="*"
            element={<ComingNext />}
          />
        </Routes>
      </MotionConfig>
    </BrowserRouter>
  );
}