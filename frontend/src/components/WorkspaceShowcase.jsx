import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const checklist = [
  "Use a sharp, well-lit leaf photo.",
  "Keep the target leaf centered and in focus.",
  "Avoid heavy shadows and blurry motion.",
];

const tabs = [
  { id: "guide", label: "Capture Guide" },
  { id: "analysis", label: "AI Analysis" },
  { id: "assistant", label: "Assistant" },
];

export default function WorkspaceShowcase() {
  const [activeTab, setActiveTab] = useState("guide");

  return (
    <div className="relative mx-auto max-w-6xl">
      {/* Floating top-left badge */}
      <div className="absolute -top-4 left-4 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="material-symbols-outlined text-[16px] text-[#235f34]">check_circle</span>
        <span>Diagnosis ready · &lt; 1s</span>
      </div>

      {/* Floating top-right badge */}
      <div className="absolute -top-4 right-4 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#235f34] text-white">
          <span className="material-symbols-outlined text-[13px]">description</span>
        </span>
        <span>Disease report ready</span>
      </div>

      {/* Outer showcase frame */}
      <div className="relative rounded-[2rem] border border-[#235f34]/12 bg-[#f9faf7] p-4 shadow-[0_26px_70px_rgba(16,56,38,0.08)] sm:p-7 lg:p-8">
        <p className="mb-5 text-center font-mono text-xs tracking-wide text-[#6c7a71]">
          Live preview · the real Sprout workspace, try switching tabs
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.9fr]">
          {/* Left panel: Browser-style Upload Workspace */}
          <div className="flex flex-col overflow-hidden rounded-[1.5rem] border border-[#235f34]/12 bg-white shadow-[0_14px_38px_rgba(16,56,38,0.06)]">
            {/* Browser chrome bar */}
            <div className="flex items-center gap-3 border-b border-[#235f34]/10 bg-[#f4f6f2] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
              </div>
              <div className="flex-1 rounded-lg bg-white px-3 py-1 text-xs text-[#6c7a71] shadow-inner">
                sprout.app/workspace
              </div>
            </div>

            {/* Upload Image dropzone (from DetectionWorkspacePage) */}
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <Link
                to="/workspace"
                className="group flex min-h-[300px] flex-1 flex-col items-center justify-center gap-4 rounded-[1.25rem] border-2 border-dashed border-[#235f34]/30 bg-gradient-to-br from-white to-[#eaf3e7]/80 px-5 py-8 text-center transition hover:border-[#235f34]/60 hover:bg-[#eaf3e7]/50"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#235f34] text-white shadow-[0_10px_24px_rgba(24,63,38,0.22)] transition-transform duration-300 group-hover:scale-110">
                  <span className="material-symbols-outlined text-[30px]">upload_file</span>
                </div>
                <div>
                  <p className="text-xl font-bold tracking-tight text-[#122017]">Upload Image</p>
                  <p className="mt-1.5 text-sm text-[#415048]">Drag &amp; drop your leaf photo or click to browse</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  {["JPG", "PNG", "HEIC", "Up to 20MB"].map((badge) => (
                    <span
                      key={badge}
                      className="rounded-full bg-[#235f34] px-3 py-1 text-[11px] font-semibold text-white shadow-sm"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </Link>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-[#f4f6f2] px-4 py-2.5 text-xs text-[#415048]">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#235f34]" />
                  <span>Try it: click above to open the live leaf scanner</span>
                </span>
                <Link to="/workspace" className="font-semibold text-[#235f34] hover:underline">
                  Open →
                </Link>
              </div>
            </div>
          </div>

          {/* Right panel: Tabbed Guided Capture / Analysis / Assistant */}
          <div className="flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#235f34]/12 bg-white shadow-[0_14px_38px_rgba(16,56,38,0.06)]">
            <div>
              {/* Panel header with Sprout mark */}
              <div className="flex items-center justify-between border-b border-[#235f34]/10 px-5 py-3.5">
                <img
                  src="/sprout-logo.png"
                  alt="Sprout"
                  className="h-7 w-auto object-contain"
                />
                <span className="rounded-full bg-[#eaf3e7] px-2.5 py-0.5 text-[11px] font-semibold text-[#235f34]">
                  AI Workspace
                </span>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 border-b border-[#235f34]/10 px-4">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative py-3 text-xs font-semibold transition ${
                        isActive ? "text-[#122017]" : "text-[#6c7a71] hover:text-[#235f34]"
                      }`}
                    >
                      {tab.label}
                      {isActive && (
                        <motion.span
                          layoutId="showcase-tab-underline"
                          className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#235f34]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab content */}
              <div className="p-5">
                <AnimatePresence mode="wait">
                  {activeTab === "guide" && (
                    <motion.div
                      key="guide"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#235f34]">
                          Guided capture
                        </p>
                        <h3 className="mt-1 text-xl font-black tracking-tight text-[#122017]">
                          <span className="marker-highlight">Get the cleanest scan</span>
                        </h3>
                        <p className="mt-1.5 text-xs leading-5 text-[#415048]">
                          Keep the image sharp and centered so the model can read the leaf structure clearly.
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {checklist.map((item) => (
                          <div
                            key={item}
                            className="flex items-start gap-2.5 rounded-xl bg-[#eaf3e7] px-3.5 py-2.5"
                          >
                            <span className="material-symbols-outlined mt-0.5 text-[18px] text-[#235f34]">
                              check_circle
                            </span>
                            <p className="text-xs leading-5 text-[#2c3c32]">{item}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-start gap-3 rounded-xl border border-[#235f34]/12 bg-[#f9faf7] p-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#235f34] text-white">
                          <span className="material-symbols-outlined text-[19px]">schedule</span>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#122017]">Workflow direction</p>
                          <p className="mt-0.5 text-[12px] leading-5 text-[#415048]">
                            Upload on the left, review the scan status below, and follow the capture guide.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "analysis" && (
                    <motion.div
                      key="analysis"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#235f34]">
                          Sample Output
                        </p>
                        <h3 className="mt-1 text-xl font-black tracking-tight text-[#122017]">
                          Apple — Apple Scab
                        </h3>
                      </div>

                      <div className="rounded-xl border border-[#235f34]/15 bg-[#eaf3e7]/80 p-4">
                        <div className="flex items-center justify-between text-xs font-bold text-[#183f26]">
                          <span>Model Confidence</span>
                          <span>94.2%</span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                          <div className="h-full w-[94%] rounded-full bg-[#235f34]" />
                        </div>
                      </div>

                      <div className="space-y-2 text-xs leading-5 text-[#415048]">
                        <div className="rounded-xl border border-[#235f34]/10 bg-[#f9faf7] p-3">
                          <span className="font-bold text-[#122017]">Cause:</span> Fungal infection by{" "}
                          <em>Venturia inaequalis</em> thriving in cool, wet spring weather.
                        </div>
                        <div className="rounded-xl border border-[#235f34]/10 bg-[#f9faf7] p-3">
                          <span className="font-bold text-[#122017]">Action:</span> Prune infected shoots, remove fallen leaves, and apply protective fungicide.
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "assistant" && (
                    <motion.div
                      key="assistant"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#235f34] px-3.5 py-2.5 text-xs text-white">
                        How can I prevent Apple Scab next season?
                      </div>
                      <div className="rounded-2xl rounded-bl-sm border border-[#235f34]/12 bg-[#eef5ef] p-3.5 text-xs leading-5 text-[#14231a]">
                        Clear fallen leaves in autumn to cut overwintering spores, improve canopy airflow by pruning, and spray copper or sulfur fungicides starting at green tip.
                      </div>
                      <Link
                        to="/assistant"
                        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#235f34] py-2.5 text-xs font-semibold text-white transition hover:bg-[#183f26]"
                      >
                        <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
                        Open Full AI Assistant
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom status bar */}
            <div className="flex items-center justify-between border-t border-[#235f34]/10 bg-[#f9faf7] px-5 py-3 text-[11px] text-[#415048]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#235f34]/15 bg-white px-2.5 py-1 font-semibold text-[#183f26]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#235f34]" />
                ResNet50 + RAG
              </span>
              <Link to="/workspace" className="font-semibold text-[#235f34] hover:underline">
                Try live →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Floating bottom-left badge */}
      <div className="absolute -bottom-4 left-8 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="h-2.5 w-2.5 rounded-full bg-[#235f34]" />
        <span>38 plant disease classes</span>
      </div>

      {/* Floating bottom-right badge */}
      <div className="absolute -bottom-4 right-8 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="material-symbols-outlined text-[16px] text-[#235f34]">chat_bubble</span>
        <span>Grounded AI guidance</span>
      </div>
    </div>
  );
}
