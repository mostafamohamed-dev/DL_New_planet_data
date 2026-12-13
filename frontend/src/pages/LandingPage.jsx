import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import PageTransition from "../components/PageTransition";
import WorkspaceShowcase from "../components/WorkspaceShowcase";
import AssistantShowcase from "../components/AssistantShowcase";
import HowItWorksStepper from "../components/HowItWorksStepper";

const marqueeItems = [
  { icon: "photo_camera", label: "Upload Leaf Photo" },
  { icon: "scan", label: "AI Disease Analysis" },
  { icon: "sms", label: "Get Treatment Guidance" },
  { icon: "description", label: "Generate Disease Report" },
  { icon: "verified", label: "Expert-Backed Crop Care" },
];

export default function LandingPage() {
  const scrollToShowcase = () => {
    const target = document.getElementById("detection-preview");
    if (!target) return;

    const navbarOffset = 80;
    const startY = window.scrollY;
    const targetY = target.getBoundingClientRect().top + startY - navbarOffset;
    const distance = targetY - startY;
    const duration = 1150;
    const startTime = performance.now();
    const contentEl = document.getElementById("landing-scroll-root");

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(progress);

      window.scrollTo(0, startY + distance * eased);

      if (contentEl) {
        // Subtle velocity-linked motion blur peaking mid-scroll, crisp at start & finish
        const blurPx = Math.sin(progress * Math.PI) * 2.4;
        contentEl.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "";
      }

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else if (contentEl) {
        contentEl.style.filter = "";
      }
    };

    window.requestAnimationFrame(step);
  };

  return (
    <PageTransition>
      <div id="landing-scroll-root" className="min-h-screen overflow-x-hidden bg-transparent text-[#122017] will-change-[filter]">
        <Navbar variant="landing" />

        <main className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
          <section className="relative flex min-h-[72vh] flex-col items-center justify-center py-14 text-center lg:py-20">
            <div className="mx-auto flex max-w-5xl flex-col items-center">
              <img
                src="/sprout-logo.png"
                alt="Sprout — Diagnose, Understand, Protect"
                className="h-28 w-auto object-contain sm:h-36 lg:h-40"
              />

              <h1 className="mt-8 text-[clamp(2.5rem,5.8vw,4.75rem)] font-bold leading-[1.06] tracking-[-0.045em] text-[#112017]">
                <span className="sm:whitespace-nowrap">Diagnose. Understand.</span>
                <br />
                <span className="marker-highlight text-[#112017] sm:whitespace-nowrap">Protect your crops.</span>
              </h1>

              <p className="mt-7 max-w-2xl text-[18px] leading-8 text-[#415048] sm:text-[19px]">
                Upload a clear image of your plant and get an instant AI diagnosis with expert-backed treatment guidance.
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/workspace"
                  className="inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-b from-[#235f34] to-[#153522] px-8 py-4 text-[16px] font-semibold text-white shadow-[0_18px_30px_rgba(21,53,34,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_36px_rgba(21,53,34,0.34)]"
                >
                  <span className="material-symbols-outlined text-[20px]">upload</span>
                  Start Diagnosis
                </Link>
                <button
                  type="button"
                  onClick={scrollToShowcase}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#122017]/20 bg-white/85 px-7 py-4 text-[16px] font-medium text-[#122017] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#235f34]/45 hover:bg-white"
                >
                  <span>See how it works</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            </div>
          </section>
        </main>

        <div className="relative border-t border-[#235f34]/12 bg-white">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-[#235f34]/10 py-5"
          >
            <div className="marquee-mask overflow-hidden">
              <div className="marquee-track items-center gap-14 pr-14">
                {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className="flex shrink-0 items-center gap-2.5 text-[15px] font-medium text-[#122017]/90"
                  >
                    <span className="material-symbols-outlined text-[20px] text-[#235f34]">
                      {item.icon}
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.section
            id="detection-preview"
            initial={{ opacity: 0, y: 36, scale: 0.985, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20"
          >
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#235f34]">
                01 · Visual Disease Detection
              </p>
              <h3 className="mt-3 text-[clamp(1.9rem,3.6vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.04em] text-[#112017]">
                Scan a leaf. <span className="marker-highlight">Get an instant diagnosis.</span>
              </h3>
              <p className="mt-4 text-[16px] leading-7 text-[#415048]">
                Upload any affected leaf photo for fast ResNet50 classification, confidence scoring, and step-by-step capture guidance.
              </p>
            </div>
            <WorkspaceShowcase />
          </motion.section>

          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#235f34]/20 to-transparent" />
          </div>

          <motion.section
            id="assistant"
            initial={{ opacity: 0, y: 36, scale: 0.985, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 lg:px-8 lg:pb-32 lg:pt-24"
          >
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#235f34]">
                02 · Smart Plant Assistant
              </p>
              <h3 className="mt-3 text-[clamp(1.9rem,3.6vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.04em] text-[#112017]">
                Pick your crop. <span className="marker-highlight">Ask the AI anything.</span>
              </h3>
              <p className="mt-4 text-[16px] leading-7 text-[#415048]">
                Select a plant specimen, explore its known diseases, and get real-time streaming treatment advice grounded in pathology knowledge.
              </p>
            </div>
            <AssistantShowcase />
          </motion.section>

          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#235f34]/20 to-transparent" />
          </div>

          <motion.section
            id="how-it-works"
            initial={{ opacity: 0, y: 36, scale: 0.985, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-7xl px-4 pb-28 pt-20 sm:px-6 lg:px-8 lg:pb-36 lg:pt-24"
          >
            <HowItWorksStepper />
          </motion.section>
        </div>
      </div>
    </PageTransition>
  );
}