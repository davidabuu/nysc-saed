import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import logo from "../../assets/logo.png";
import { ApiError } from "../../lib/api";
import { AccountStep } from "./AccountStep";
import { ApplicationSent } from "./ApplicationSent";

import { DocumentsStep } from "./DocumentsStep";
import { LocationStep } from "./LocationStep";
import { PersonalStep } from "./PersonalStep";
import { registerTrainer } from "./registerTrainer";
import type { TrainerApplication } from "./shema";
import { SkillsStep } from "./SkillsStep";
import { BankStep } from "./BankSetp";

const STEPS = [
  "Your account",
  "About you",
  "Where you work",
  "What you teach",
  "Your bank",
  "Your documents",
];

/** If the backend refuses an answer, take the person back to the step that has it. */
const STEP_FOR_PROBLEM: Record<string, number> = {
  "user.email_taken": 0,
  "trainer.nin_taken": 1,
  "trainer.too_young": 1,
  "lga.not_found": 2,
  "trainer.invalid_skills": 3,
  "trainer.no_skill": 3,
};

type Draft = Partial<TrainerApplication>;

// Moves the keyboard and screen reader to the new step.
const focusHeading = (heading: HTMLHeadingElement | null) =>
  heading?.focus({ preventScroll: true });

export function TrainerRegistrationPage() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({});

  function goTo(nextStep: number, values: Draft) {
    setDraft((current) => ({ ...current, ...values }));
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const sending = useMutation({
    mutationFn: registerTrainer,
    onSuccess: () => window.scrollTo({ top: 0, behavior: "instant" }),
    onError: (error) => {
      toast.error(error.message, { duration: 8_000 });
      const problemStep =
        error instanceof ApiError ? STEP_FOR_PROBLEM[error.code] : undefined;
      if (problemStep !== undefined) goTo(problemStep, {});
    },
  });

  function send(documents: Draft) {
    setDraft((current) => ({ ...current, ...documents }));
    sending.mutate({ ...draft, ...documents } as TrainerApplication);
  }

  // Ask before closing the page while there are unsent answers.
  const hasUnsentAnswers = step > 0 && !sending.isSuccess;
  useEffect(() => {
    if (!hasUnsentAnswers) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsentAnswers]);

  const stepProps = {
    saved: draft,
    onNext: (values: Draft) => goTo(step + 1, values),
    onBack: (values: Draft) => goTo(step - 1, values),
  };

  return (
    <div className="min-h-dvh bg-canvas font-sans text-ink lg:grid lg:grid-cols-[22rem_1fr]">
      <aside className="bg-primary text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="px-5 py-6 lg:px-9 lg:py-8">
          <div className="flex items-center justify-between">
            <img src={logo} alt="NYSC" className="size-12 object-contain lg:size-14" />
            <Link
              to="/login"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg font-medium text-white hover:text-sun focus-visible:ring-2 focus-visible:ring-sun focus-visible:outline-none"
            >
              <ArrowLeft size={18} aria-hidden /> Login
            </Link>
          </div>

          <h1 className="mt-6 font-display text-3xl leading-tight font-semibold tracking-tight">
            Become a SAED trainer
          </h1>
          <p className="mt-2 text-white/85">
            Have your ID, certificate, CV and scheme of work ready.
          </p>

          {/* Phones: one bar */}
          <div className="mt-6 lg:hidden">
            <p className="font-medium">
              Step {step + 1} of {STEPS.length}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
              <motion.div
                className="h-full rounded-full bg-sun"
                initial={false}
                animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
              />
            </div>
          </div>

          {/* Computers: the full list */}
          <ol className="mt-7 hidden lg:block">
            {STEPS.map((label, index) => {
              const done = sending.isSuccess || index < step;
              const current = !sending.isSuccess && index === step;
              return (
                <li
                  key={label}
                  aria-current={current ? "step" : undefined}
                  className="relative flex gap-4 pb-5 last:pb-0"
                >
                  {index < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className={`absolute top-7 left-3.25 h-full w-0.5 transition-colors ${
                        done ? "bg-sun" : "bg-white/25"
                      }`}
                    />
                  )}
                  <span
                    className={`relative flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
                      done
                        ? "border-sun bg-sun text-ink"
                        : current
                          ? "border-sun bg-primary text-sun ring-4 ring-sun/20"
                          : "border-white/50 bg-primary text-white"
                    }`}
                  >
                    {done ? <Check size={16} aria-label="Done" /> : index + 1}
                  </span>
                  <span
                    className={`leading-7 ${current ? "font-semibold text-white" : "text-white/80"}`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      <main className="px-5 py-8 sm:px-10 lg:px-16 lg:py-12">
        {sending.isSuccess ? (
          <ApplicationSent reference={sending.data.reference} />
        ) : (
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mx-auto max-w-2xl"
          >
            <h2
              ref={focusHeading}
              tabIndex={-1}
              className="mb-6 font-display text-2xl font-semibold tracking-tight outline-none lg:text-3xl"
            >
              {STEPS[step]}
            </h2>

            <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
              {step === 0 && <AccountStep {...stepProps} />}
              {step === 1 && <PersonalStep {...stepProps} />}
              {step === 2 && <LocationStep {...stepProps} />}
              {step === 3 && <SkillsStep {...stepProps} />}
              {step === 4 && <BankStep {...stepProps} />}
              {step === 5 && (
                <DocumentsStep
                  {...stepProps}
                  onNext={send}
                  isSending={sending.isPending}
                />
              )}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}