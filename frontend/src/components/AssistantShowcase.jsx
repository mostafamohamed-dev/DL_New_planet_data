import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const specimens = [
  {
    id: "Apple",
    name: "Apple",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBS998xd4yi7pOEP_ZzjYvc1BeOYhFNyWlG2FocG-IZKZZXlwSDSBexsYNw4nV6IK-mzQZORadIyjgu6K94kF3BcFLhty2tpujqjyeFAPd8jkMzmV0IcxQ0mTr4Uupl3dTDSEjOXOgxARCFRGo8xjwS45RRsW3DKY4WGvKI6d_d5VyOb2OIkQOosF8JnxIssVsjkL_RCn-Ss02gClVjT6KcNXSsQBMFdHkGiXcuU45Y9Yihz3A01gZHW_VKNU0UlmF61Cdv0kJ4mN4",
    diseases: ["Apple Scab", "Black Rot", "Cedar Apple Rust"],
    sampleQuestion: "How do I stop Apple Scab from spreading in spring?",
    sampleAnswer:
      "Remove overwintered fallen leaves, prune to improve canopy airflow, and apply a protective fungicide from green tip through petal fall.",
  },
  {
    id: "Cherry",
    name: "Cherry",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBEucCUQFDWdAxffnPwOnUdE9LEmq2rrp0hsOA5GFb3L-ngTjHLiddSXa96oVS9ADpi4TCuwU7PFP6bjwJVdDmuAHavGk6ghXhCQT7n5M17bAjgb7zY-Ken50yIpl_SvqGxEQb0LKYp7TNrTjQ70TQX3KyHiBzeHMZ8FwuWtxFwBK9FsjkiOsPIJfSop2sY6NcxUQ4ausR1elZteYWWpIjzDwjDjxgitC05j3KkYXZYrhC3NPE03R2U2fQaQJ_tHLAKPfB6qLTgHHg",
    diseases: ["Powdery Mildew"],
    sampleQuestion: "What are the early signs of Powdery Mildew on cherry?",
    sampleAnswer:
      "Look for white powdery patches on young leaves and shoot tips that cause curling. Prune water sprouts and apply sulfur or potassium bicarbonate early.",
  },
  {
    id: "Corn",
    name: "Corn",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDWAyL7fnamuxcXA2NGXXwm4gtiO66ltihATn-Gmfymhr-GhIeBaH5yIw1f2IIJ7TjNQHFUdQPUUIDsvLGAh1_sPbYF9opJz3hTRKkeR9iLNvtPzIq5EKQgEqNyOxEcN18qkYoK2xg-VO4VHkSGtdm4Mu1hprV-MrflvqigD6xylfc5BIFzIzPVssa_-rbb3IaNHlUc2E6l-HqzNdKDJsExvOTDUWBWcwUysH9U0EprRY8Lnl_ay1ifxjVMyiqfcPupFR2JV0Dk5k4",
    diseases: ["Gray Leaf Spot", "Common Rust", "Northern Leaf Blight"],
    sampleQuestion: "How can I manage Northern Leaf Blight in corn?",
    sampleAnswer:
      "Rotate away from corn for 1–2 seasons, choose resistant hybrids, and apply a foliar fungicide near tasseling if lesions appear on upper leaves.",
  },
  {
    id: "Grape",
    name: "Grape",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC-g4rq-DgX55hEhX-Y1w6DVUakMPmIpH6cpsMadCN4HGoyV02wQ-v4jecgCuCj3GCX8xXqD7xqZHz9ufgme0uCvPAFv_w8mV1IDz1pPDSW4nE97pgEkyaJ8eKzc_gddGz6DnF_MX5gSoBeN0tS_rZaLnMYljHMoZhtaXdUHKyEMPdrjFclYbbLa-llB87at-6vx6rRNYoVKQs_7FefkWMUA9u3kAsAlPGm5ZQ0VLk4lwjK4Ia4TIlKCXpVIdje_QXNgq4N5uO8Los",
    diseases: ["Black Rot", "Esca (Black Measles)", "Isariopsis Leaf Blight"],
    sampleQuestion: "Why are my grape berries shriveling into hard black mummies?",
    sampleAnswer:
      "That is classic Grape Black Rot. Remove and destroy mummified fruit, open the canopy for sunlight, and protect clusters from pre-bloom through veraison.",
  },
  {
    id: "Orange",
    name: "Orange",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBnaZR-i--I1EnewjDdcWVO8pAMGa9e2P3kZi0INrxi_lJ0TDfx0pwd0mJYEf6vJ11pSdicprkrMTdAoT6d0r_uvUtao2PQ9iuERZ1WGHZ24Nqc9MmoPJNMgiPlsimB_rebYFjboRRlwyEaAP9xZx2IfAEGH7s2DXbRcvkZ3bIah-e9P5X_IvGKalcj1sMhwmqXO7sotdhet1fX7OEGcaiXGE4vzgkhJDxD_guCiTekxtdbSDna04rz4LGS_JGPpBzlA7-SgX9K824",
    diseases: ["Huanglongbing (Citrus Greening)"],
    sampleQuestion: "How do I spot Citrus Greening early?",
    sampleAnswer:
      "Check for asymmetrical blotchy mottling across leaf veins and lopsided bitter fruit. Control Asian citrus psyllids and use certified disease-free nursery stock.",
  },
  {
    id: "Peach",
    name: "Peach",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCUZkVJbrECU4LZ4XsG5OY9v4Zaomh5B7UHyb9UrbyB7GQWI5AzytlWo4tXM3D33333iljxE3syxUjGZpkf0SrjIGvGUmLkwgGMdFooMN3WAEcEiwKfLO1KJxfEtCwKqRPaAWRnfCTPbcTOshqK_Un12ULqMnkf7KYjVi79JNiqkfmOJ_J8yTXfIEsZWLfQyx-gxGMpoNIQMenQU5Af5Wjkwqy-KKAwRnGJFe3qO-vyzPZ8TA1WBLPh1PWeMdTpU9BQRACHyQKlMJU",
    diseases: ["Bacterial Spot"],
    sampleQuestion: "How do I prevent Bacterial Spot on peach leaves?",
    sampleAnswer:
      "Plant tolerant cultivars, maintain balanced nitrogen without excessive soft growth, and apply copper sprays during dormancy and early petal fall.",
  },
  {
    id: "Pepper",
    name: "Pepper",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAjNpz6qjT3cZG247ouC-cnngyyvCGG3NzC1undqIHFgjRRw7qcTRBVI_ldo0I1rWxxAQw3YNNee-pke5oZG8jEszWxTwOXZBA2e7grTt6wnaqca12dR3rb5Hk0b61HSaf4pUjQMnbzsf9EPuYLHbp0EilcRT8J2BbXjcBUtHf2iXoauTa-t00n_s61_Q3FXvgP2TziWEeZ9c-Z-ZjjlZfwXX_NbyjsFcaweRAMDAPXkhjpGWhDSYo1iIvdaN_Su1rjWilHScr4kWg",
    diseases: ["Bacterial Spot"],
    sampleQuestion: "What causes dark water-soaked spots on bell pepper leaves?",
    sampleAnswer:
      "Xanthomonas bacterial spot spreads rapidly in warm rain. Use pathogen-free seed, switch to drip irrigation, and avoid working wet foliage.",
  },
  {
    id: "Potato",
    name: "Potato",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDqOWcUHD5Lf32H8ro97yaakoN9Xnjh6tvHR0R-9aqSfvHB1iPTLZaqbEu0ObJC6WR3De5XocXqTZHxchVBAd9PTksiW1bjaYxcHwGl5fsWPzikmu80zGCJeLHgYPvDCYJreVBV04OEk4HMR-GOfcunCtiy3Jm0krfuhySTETJ2XmQ4ZicseJ303hXxrxW1ffFkwmTfZvMX7XZrHjLw7MVyBzbexR2K2HMaJ4Pd4C3_2AMfervAKWTdroaUDULWz3bRgZ17z1isKJ0",
    diseases: ["Early Blight", "Late Blight"],
    sampleQuestion: "How can I tell Potato Early Blight apart from Late Blight?",
    sampleAnswer:
      "Early Blight forms dark concentric target-ring spots on older leaves, whereas Late Blight creates rapidly expanding dark water-soaked lesions with white mold underneath.",
  },
  {
    id: "Tomato",
    name: "Tomato",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC-MIJhjhk_xv3EBSjXBG-nxAwt3G9vLaThbqpW3ckKDq1tcs_xskaL-cA-MeyIkSIvck9yymg_0HXVQJ0DfZM4Cod8rO0LJmOoEzTNwdXlf182SKy8HHtodOZySGGRP6dr1r-FlclPT1Tir4U1becXmtmi57d-4xXxL43oEgdQJn7iEIAiLCAGwQF8b1W-7T4L_7ubhzHeo2gQ1WsXSq-718gDvknWa0aePri4XE6Rm43YfeKU3FcR8F7OBIJEMSUBmmsuewnP4c0",
    diseases: ["Early Blight", "Late Blight", "Leaf Mold", "Septoria Leaf Spot"],
    sampleQuestion: "How do I treat Tomato Early Blight effectively?",
    sampleAnswer:
      "Prune lower affected leaves, mulch soil to stop spore splash, water at the base, and apply copper or chlorothalonil fungicide on a 7–10 day schedule.",
  },
];

export default function AssistantShowcase() {
  const [activeId, setActiveId] = useState("Apple");
  const activePlant = specimens.find((s) => s.id === activeId) || specimens[0];

  return (
    <div className="relative mx-auto max-w-6xl">
      {/* Floating top-left badge */}
      <div className="absolute -top-4 left-4 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="material-symbols-outlined text-[16px] text-[#235f34]">eco</span>
        <span>10+ crop varieties supported</span>
      </div>

      {/* Floating top-right badge */}
      <div className="absolute -top-4 right-4 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#235f34] text-white">
          <span className="material-symbols-outlined text-[13px]">bolt</span>
        </span>
        <span>Live streaming answers</span>
      </div>

      {/* Outer showcase frame */}
      <div className="relative rounded-[2rem] border border-[#235f34]/12 bg-[#f9faf7] p-4 shadow-[0_26px_70px_rgba(16,56,38,0.08)] sm:p-7 lg:p-8">
        <p className="mb-5 text-center font-mono text-xs tracking-wide text-[#6c7a71]">
          Interactive preview · click any plant specimen to explore its AI guidance
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.9fr]">
          {/* Left panel: Browser-style Select Specimen Grid */}
          <div className="flex flex-col overflow-hidden rounded-[1.5rem] border border-[#235f34]/12 bg-white shadow-[0_14px_38px_rgba(16,56,38,0.06)]">
            <div className="flex items-center gap-3 border-b border-[#235f34]/10 bg-[#f4f6f2] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#d3dcd4]" />
              </div>
              <div className="flex-1 rounded-lg bg-white px-3 py-1 text-xs text-[#6c7a71] shadow-inner">
                sprout.app/assistant
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-end justify-between gap-2">
                <div>
                  <h3 className="text-lg font-black tracking-tight text-[#122017]">Select Specimen</h3>
                  <p className="text-xs text-[#415048]">
                    Choose a plant species to preview its diseases and AI assistant.
                  </p>
                </div>
                <span className="hidden rounded-full bg-[#eaf3e7] px-2.5 py-1 text-[11px] font-semibold text-[#235f34] sm:inline-block">
                  Selected: {activePlant.name}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {specimens.map((plant) => {
                  const isSelected = plant.id === activeId;
                  return (
                    <motion.button
                      key={plant.id}
                      type="button"
                      onClick={() => setActiveId(plant.id)}
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`group relative aspect-[4/3] overflow-hidden rounded-2xl border text-left transition ${
                        isSelected
                          ? "border-[#235f34] ring-2 ring-[#235f34]/40 shadow-[0_10px_24px_rgba(24,63,38,0.18)]"
                          : "border-[#235f34]/12 hover:border-[#235f34]/40"
                      }`}
                    >
                      <img
                        src={plant.image}
                        alt={plant.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d2417]/85 via-[#0d2417]/15 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-2.5">
                        <span className="text-xs font-bold text-white drop-shadow-sm">{plant.name}</span>
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[12px] transition ${
                            isSelected
                              ? "bg-[#235f34] text-white"
                              : "bg-white/25 text-white group-hover:bg-[#235f34]"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[13px]">
                            {isSelected ? "check" : "arrow_forward"}
                          </span>
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right panel: Dynamic Assistant Preview for Selected Plant */}
          <div className="flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#235f34]/12 bg-white shadow-[0_14px_38px_rgba(16,56,38,0.06)]">
            <div>
              <div className="flex items-center justify-between border-b border-[#235f34]/10 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#235f34] to-[#183f26] text-white">
                    <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      psychology
                    </span>
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#122017]">Sprout AI Assistant</p>
                    <p className="text-[11px] text-[#415048]">{activePlant.name} Knowledge Base</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#eaf3e7] px-2.5 py-0.5 text-[11px] font-semibold text-[#235f34]">
                  RAG Active
                </span>
              </div>

              <div className="p-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePlant.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#235f34]">
                        Tracked Conditions
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {activePlant.diseases.map((disease) => (
                          <span
                            key={disease}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#235f34]/18 bg-[#eaf3e7] px-3 py-1 text-xs font-semibold text-[#183f26]"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#235f34]" />
                            {disease}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-gradient-to-br from-[#235f34] to-[#183f26] px-4 py-3 text-xs leading-5 text-white shadow-sm">
                        {activePlant.sampleQuestion}
                      </div>
                      <div className="rounded-2xl rounded-bl-sm border border-[#235f34]/12 bg-[#eef5ef] p-4 text-xs leading-6 text-[#14231a]">
                        {activePlant.sampleAnswer}
                      </div>
                    </div>

                    <Link
                      to="/assistant"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#235f34] to-[#183f26] py-3 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
                      Chat about {activePlant.name} Diseases
                    </Link>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#235f34]/10 bg-[#f9faf7] px-5 py-3 text-[11px] text-[#415048]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#235f34]/15 bg-white px-2.5 py-1 font-semibold text-[#183f26]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#235f34]" />
                Qdrant + Groq
              </span>
              <Link to="/assistant" className="font-semibold text-[#235f34] hover:underline">
                Open Assistant →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Floating bottom-left badge */}
      <div className="absolute -bottom-4 left-8 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="h-2.5 w-2.5 rounded-full bg-[#235f34]" />
        <span>Curated pathology knowledge</span>
      </div>

      {/* Floating bottom-right badge */}
      <div className="absolute -bottom-4 right-8 z-20 hidden items-center gap-2 rounded-full border border-[#235f34]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#122017] shadow-[0_8px_24px_rgba(16,56,38,0.09)] sm:inline-flex">
        <span className="material-symbols-outlined text-[16px] text-[#235f34]">mic</span>
        <span>Voice &amp; text questions</span>
      </div>
    </div>
  );
}
