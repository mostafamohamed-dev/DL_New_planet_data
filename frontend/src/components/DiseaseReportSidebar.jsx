import { AnimatePresence, motion } from "framer-motion";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function exportReportToPdf(report) {
  if (!report) return;
  const printWin = window.open("", "_blank", "width=920,height=780");
  if (!printWin) return;

  const dateStr = report.generated_at
    ? new Date(report.generated_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString();

  const sectionsHtml = (report.sections || [])
    .map(
      (sec) => `
      <section class="sec">
        <h2>${escapeHtml(sec.heading)}</h2>
        <p>${escapeHtml(sec.content).replace(/\n\n/g, "</p><p>")}</p>
      </section>`
    )
    .join("");

  const logoUrl = `${window.location.origin}/sprout-logo.png`;

  printWin.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(report.title)} — Sprout Disease Report</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;
      color: #14231a;
      background: #ffffff;
      margin: 0;
      padding: 36px 44px;
      line-height: 1.65;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid #235f34;
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    .header img { height: 48px; width: auto; }
    .date { font-size: 12px; color: #55655c; text-align: right; }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #235f34;
      margin: 0 0 6px;
    }
    h1 {
      font-size: 28px;
      margin: 0 0 14px;
      color: #112017;
      letter-spacing: -0.02em;
    }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 24px;
    }
    .pill {
      background: #eaf3e7;
      border: 1px solid rgba(35, 95, 52, 0.2);
      color: #183f26;
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .sec {
      margin-bottom: 18px;
      page-break-inside: avoid;
      background: #f9fbf8;
      border-left: 4px solid #235f34;
      border-radius: 8px;
      padding: 14px 18px;
    }
    .sec h2 {
      font-size: 15px;
      color: #235f34;
      margin: 0 0 6px;
    }
    .sec p {
      font-size: 13px;
      margin: 0 0 8px;
      color: #24332a;
    }
    .sec p:last-child { margin-bottom: 0; }
    .footer {
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid #dbe5dc;
      font-size: 11px;
      color: #6c7a71;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 18px 24px; }
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="${logoUrl}" alt="Sprout" />
    <div class="date">
      <strong>Crop Disease Report</strong><br/>
      Generated ${escapeHtml(dateStr)}
    </div>
  </div>
  <p class="eyebrow">Sprout Knowledge Base Report</p>
  <h1>${escapeHtml(report.title)}</h1>
  <div class="meta">
    ${report.pathogen ? `<span class="pill">Pathogen: ${escapeHtml(report.pathogen)}</span>` : ""}
    ${report.type ? `<span class="pill">Type: ${escapeHtml(report.type)}</span>` : ""}
    ${report.host ? `<span class="pill">Host: ${escapeHtml(report.host)}</span>` : ""}
  </div>
  ${sectionsHtml}
  <div class="footer">
    <span>Sprout — Diagnose. Understand. Protect.</span>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`);
  printWin.document.close();
}

export default function DiseaseReportSidebar({
  open,
  onClose,
  diseaseLabel,
  plantLabel,
  report,
  loading,
  error,
  onGenerate,
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          key="report-sidebar"
          initial={{ x: "100%", opacity: 0.4 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0.4 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-y-0 right-0 z-30 flex w-full max-w-[390px] flex-col border-l border-[#235f34]/15 bg-[#fbfcf9] shadow-[-18px_0_48px_rgba(16,56,38,0.12)]"
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-[#235f34]/10 bg-white px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf3e7] text-[#235f34]">
                <span className="material-symbols-outlined text-[18px]">description</span>
              </span>
              <div>
                <p className="text-sm font-bold text-[#122017]">Disease Report</p>
                <p className="text-[11px] text-[#55655c]">
                  {diseaseLabel} ({plantLabel})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report panel"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#55655c] transition hover:bg-[#eaf3e7] hover:text-[#235f34]"
            >
              <span className="material-symbols-outlined text-[19px]">close</span>
            </button>
          </div>

          {/* Sidebar Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5 hide-scrollbar">
            {!report && !loading && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#235f34] to-[#183f26] text-white shadow-[0_12px_28px_rgba(24,63,38,0.22)]">
                  <span className="material-symbols-outlined text-[30px]">summarize</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#122017]">Generate Full Report</h3>
                <p className="mt-2 max-w-[260px] text-xs leading-6 text-[#415048]">
                  Pulls the complete structured pathology profile for <strong>{diseaseLabel}</strong> directly from the Knowledge Base so you can review and export it as PDF.
                </p>
                {error && (
                  <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onGenerate}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#235f34] to-[#183f26] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(24,63,38,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(24,63,38,0.32)]"
                >
                  <span className="material-symbols-outlined text-[19px]">auto_awesome</span>
                  Generate Report
                </button>
              </div>
            )}

            {loading && (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                <span className="material-symbols-outlined animate-spin text-[34px] text-[#235f34]">
                  progress_activity
                </span>
                <p className="text-sm font-semibold text-[#122017]">Building disease report...</p>
                <p className="text-xs text-[#55655c]">Reading Knowledge_base file for {diseaseLabel}</p>
              </div>
            )}

            {report && !loading && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#235f34]/15 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#eaf3e7] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#235f34]">
                      Report Ready
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold tracking-tight text-[#112017]">{report.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {report.pathogen && (
                      <span className="rounded-full bg-[#f2f7f3] px-2.5 py-1 text-[11px] font-medium text-[#183f26]">
                        <strong>Pathogen:</strong> {report.pathogen}
                      </span>
                    )}
                    {report.type && (
                      <span className="rounded-full bg-[#f2f7f3] px-2.5 py-1 text-[11px] font-medium text-[#183f26]">
                        <strong>Type:</strong> {report.type}
                      </span>
                    )}
                    {report.host && (
                      <span className="rounded-full bg-[#f2f7f3] px-2.5 py-1 text-[11px] font-medium text-[#183f26]">
                        <strong>Host:</strong> {report.host}
                      </span>
                    )}
                  </div>
                </div>

                {(report.sections || []).map((section) => (
                  <div
                    key={section.key}
                    className="rounded-2xl border border-[#235f34]/10 bg-white p-4"
                  >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#235f34]">
                      {section.heading}
                    </h4>
                    <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#24332a]">
                      {section.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar Footer: Export as PDF */}
          {report && !loading && (
            <div className="flex items-center gap-2.5 border-t border-[#235f34]/10 bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => exportReportToPdf(report)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#235f34] to-[#183f26] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(24,63,38,0.22)] transition hover:opacity-95"
              >
                <span className="material-symbols-outlined text-[19px]">picture_as_pdf</span>
                Export as PDF
              </button>
              <button
                type="button"
                onClick={onGenerate}
                title="Regenerate report"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#235f34]/20 bg-[#f4f7f4] text-[#235f34] transition hover:bg-[#eaf3e7]"
              >
                <span className="material-symbols-outlined text-[19px]">refresh</span>
              </button>
            </div>
          )}
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
