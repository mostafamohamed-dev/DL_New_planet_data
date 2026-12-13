import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

const STEP_DURATION_MS = 4800;

const steps = [
  {
    num: "01",
    icon: "upload_file",
    title: "Upload a leaf photo",
    desc: "Drag, drop, or snap a clear photo of any affected leaf right inside the Sprout workspace.",
    url: "sprout.app/workspace",
  },
  {
    num: "02",
    icon: "scan",
    title: "Instant AI disease scan",
    desc: "Our ResNet50 vision model inspects leaf patterns across 38 plant disease classes in under a second.",
    url: "sprout.app/workspace?scan=active",
  },
  {
    num: "03",
    icon: "chat_bubble",
    title: "Ask the AI assistant",
    desc: "Stream knowledge-grounded answers about causes, spread, and prevention tailored to your crop.",
    url: "sprout.app/assistant",
  },
  {
    num: "04",
    icon: "description",
    title: "Generate your disease report",
    desc: "Get a structured diagnosis and treatment plan ready to save, print, or share with your farm team.",
    url: "sprout.app/report",
  },
];

function StepPreview({ stepIndex }) {
  if (stepIndex === 0) {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#235f34]/35 bg-gradient-to-br from-white to-[#eaf3e7]/80 p-6 text-center">
          <motion.div
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#235f34] text-white shadow-[0_12px_24px_rgba(24,63,38,0.24)]"
          >
            <span className="material-symbols-outlined text-[28px]">upload_file</span>
          </motion.div>
          <p className="mt-3 text-base font-bold text-[#122017]">apple_leaf_04.jpg</p>
          <p className="mt-1 text-xs text-[#415048]">Image validated · Sharp focus detected</p>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#235f34] px-3.5 py-1 text-[11px] font-semibold text-white"
          >
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            Ready to scan
          </motion.div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-[#f4f6f2] px-4 py-2.5 text-xs text-[#415048]">
          <span>Supported: JPG, PNG, HEIC</span>
          <span className="font-semibold text-[#235f34]">Up to 20MB</span>
        </div>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="relative overflow-hidden rounded-2xl border border-[#235f34]/15 bg-[#0d2417] p-5 text-white">
          <motion.div
            initial={{ top: "0%" }}
            animate={{ top: ["0%", "88%", "0%"] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#8bd6b6] to-transparent shadow-[0_0_16px_#8bd6b6]"
          />
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#235f34] px-3 py-1 text-[11px] font-semibold text-[#a6f2d1]">
              ResNet50 · 38 Classes
            </span>
            <span className="font-mono text-xs text-[#8bd6b6]">0.42s</span>
          </div>
          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#8bd6b6]">Top Match</p>
          <h4 className="mt-1 text-2xl font-bold tracking-tight">Apple — Apple Scab</h4>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/80">
              <span>Confidence</span>
              <span className="font-bold text-[#a6f2d1]">94.2%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "94.2%" }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[#8bd6b6]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-[#235f34]/12 bg-[#f9faf7] px-3.5 py-2.5">
            <p className="text-[11px] text-[#6c7a71]">2nd Candidate</p>
            <p className="mt-0.5 font-semibold text-[#122017]">Cedar Apple Rust · 3.8%</p>
          </div>
          <div className="rounded-xl border border-[#235f34]/12 bg-[#f9faf7] px-3.5 py-2.5">
            <p className="text-[11px] text-[#6c7a71]">3rd Candidate</p>
            <p className="mt-0.5 font-semibold text-[#122017]">Black Rot · 1.4%</p>
          </div>
        </div>
      </div>
    );
  }

  if (stepIndex === 2) {
    return (
      <div className="flex h-full flex-col justify-between gap-3">
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
            className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-br from-[#235f34] to-[#183f26] px-4 py-3 text-xs leading-5 text-white shadow-sm"
          >
            How do I treat Apple Scab and stop it from spreading?
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.45 }}
            className="flex items-start gap-2.5"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#235f34] to-[#183f26] text-white">
              <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                smart_toy
              </span>
            </span>
            <div className="rounded-2xl rounded-bl-sm border border-[#235f34]/12 bg-[#eef5ef] p-3.5 text-xs leading-5 text-[#14231a]">
              Clear fallen infected leaves to cut overwintering spores, prune dense branches for airflow, and apply a protective copper or sulfur spray from green tip through petal fall.
              <span className="ml-1 inline-block h-3.5 w-1 animate-pulse rounded-full bg-[#235f34] align-middle" />
            </div>
          </motion.div>
        </div>

        <div className="flex items-center justify-between rounded-full border border-[#235f34]/15 bg-[#f4f7f4] py-2 pl-4 pr-2 text-xs text-[#6c7a71]">
          <span>Ask follow-up question...</span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#235f34] text-white">
            <span className="material-symbols-outlined text-[15px]">arrow_upward</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="rounded-2xl border border-[#235f34]/15 bg-[#f9faf7] p-5">
        <div className="flex items-center justify-between border-b border-[#235f34]/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#235f34] text-white">
              <span className="material-symbols-outlined text-[18px]">description</span>
            </span>
            <div>
              <p className="text-xs font-bold text-[#122017]">Crop Health Report</p>
              <p className="text-[11px] text-[#6c7a71]">Apple Scab · 94.2% Confidence</p>
            </div>
          </div>
          <span className="rounded-full bg-[#eaf3e7] px-2.5 py-1 text-[11px] font-semibold text-[#235f34]">
            Verified
          </span>
        </div>

        <div className="mt-3.5 space-y-2 text-xs text-[#2c3c32]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-[#235f34]">check_circle</span>
            <span>Pathogen: Venturia inaequalis (Fungal)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-[#235f34]">check_circle</span>
            <span>Treatment: Sanitation + preventive fungicide cycle</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-[#235f34]">check_circle</span>
            <span>Follow-up: Re-inspect foliage in 7–10 days</span>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="flex items-center justify-between rounded-xl border border-[#235f34]/20 bg-[#eaf3e7] px-4 py-2.5 text-xs font-semibold text-[#183f26]"
      >
        <span className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[17px] text-[#235f34]">task_alt</span>
          Report ready to save or share
        </span>
        <Link to="/workspace" className="text-[#235f34] underline underline-offset-2">
          Start now →
        </Link>
      </motion.div>
    </div>
  );
}

export default function HowItWorksStepper() {
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [paused, activeStep]);

  const current = steps[activeStep];

  return (
    <div
      className="mx-auto max-w-6xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        {/* Left column: Heading + Interactive Auto-Playing Stepper */}
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#235f34]">
            <span className="h-2 w-2 rounded-full bg-[#235f34]" />
            <span>How it works</span>
          </div>

          <h2 className="mt-4 text-[clamp(2.1rem,4.2vw,3.35rem)] font-bold leading-[1.06] tracking-[-0.04em] text-[#112017]">
            From leaf photo to{" "}
            <span className="marker-highlight">healthy crops</span> in four steps.
          </h2>

          <p className="mt-4 text-[16px] leading-7 text-[#415048]">
            No guesswork and no waiting. Click any step, or watch them play automatically.
          </p>

          <div className="mt-8 space-y-3">
            {steps.map((step, idx) => {
              const isActive = idx === activeStep;
              const isCompleted = idx < activeStep;

              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`relative w-full overflow-hidden rounded-2xl border text-left transition-all duration-300 ${
                    isActive
                      ? "border-[#235f34]/45 bg-white p-5 shadow-[0_14px_34px_rgba(24,63,38,0.1)]"
                      : "border-transparent bg-transparent px-4 py-3.5 hover:bg-[#f4f7f4]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isActive
                          ? "bg-[#235f34] text-white shadow-sm"
                          : isCompleted
                          ? "bg-[#eaf3e7] text-[#235f34]"
                          : "bg-[#f0f3ef] text-[#55655c]"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {isActive ? step.icon : isCompleted ? "check" : step.icon}
                      </span>
                    </span>

                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#6c7a71]">
                          {step.num}
                        </span>
                        <span
                          className={`text-[16px] font-semibold tracking-tight ${
                            isActive ? "text-[#112017]" : "text-[#3c4a42]"
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>

                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28 }}
                            className="mt-2 text-sm leading-6 text-[#415048]"
                          >
                            {step.desc}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Animated bottom progress bar for the active step */}
                  {isActive && (
                    <motion.div
                      key={`progress-${activeStep}-${paused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0.45 : 1 }}
                      transition={{
                        duration: paused ? 0.2 : STEP_DURATION_MS / 1000,
                        ease: "linear",
                      }}
                      style={{ transformOrigin: "left" }}
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-[#235f34]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Animated Browser Window synced to active step */}
        <div className="overflow-hidden rounded-[1.75rem] border border-[#235f34]/15 bg-white shadow-[0_24px_65px_rgba(16,56,38,0.1)]">
          <div className="flex items-center justify-between gap-3 border-b border-[#235f34]/10 bg-[#f4f6f2] px-5 py-3.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
            </div>
            <div className="flex-1 rounded-lg bg-white px-3.5 py-1 text-center font-mono text-xs text-[#6c7a71] shadow-inner">
              {current.url}
            </div>
            <img src="/sprout-logo.png" alt="Sprout" className="h-6 w-auto object-contain" />
          </div>

          <div className="min-h-[340px] p-6 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <StepPreview stepIndex={activeStep} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
