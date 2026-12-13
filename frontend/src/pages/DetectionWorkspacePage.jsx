import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import PageTransition from "../components/PageTransition";
import Card from "../components/Card";
import UploadBox from "../components/UploadBox";
import ProgressBar from "../components/ProgressBar";
import { useI18n } from "../hooks/useI18n";
import { detectImage } from "../utils/api";

function formatDiseaseName(name) {
  return name.replace(/_/g, " ").replace(/___/g, " - ");
}

export default function DetectionWorkspacePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Waiting for upload");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFile = useCallback((f) => {
    setPreview(URL.createObjectURL(f));
    setFileName(f.name);
    setFile(f);
    setError("");
    setProgress(0);
    setStatusText("Waiting for upload");
    setResult(null);
  }, []);

  const handleScan = useCallback(async () => {
    if (!file) return;
    setScanning(true);
    setError("");
    setProgress(30);
    setStatusText("Analyzing leaf image...");
    setResult(null);

    try {
      const res = await detectImage(file);
      setResult(res);
      setProgress(100);
      setStatusText(formatDiseaseName(res.top_class));
    } catch (err) {
      setError(err.message || "Prediction failed");
      setProgress(0);
      setStatusText("Error");
    } finally {
      setScanning(false);
    }
  }, [file]);

  const handleCancel = useCallback(() => {
    setScanning(false);
    setProgress(0);
    setStatusText("Waiting for upload");
    setResult(null);
  }, []);

  const checklist = [
    "Use a sharp, well-lit leaf photo.",
    "Keep the target leaf centered and in focus.",
    "Avoid heavy shadows and blurry motion.",
  ];

  return (
    <PageTransition>
      <Layout>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.18fr_0.82fr] xl:gap-8">
          <div className="space-y-6">
            <UploadBox onFile={handleFile} preview={preview} fileName={fileName} />

            {(preview || scanning || result || error) && (
              <Card className="space-y-4 border-[#235f34]/12 bg-white/90 p-6 shadow-[0_24px_60px_rgba(16,56,38,0.08)]">
                {scanning && <ProgressBar value={progress} />}
                {error && (
                  <p className="text-center text-sm font-semibold text-red-700">{error}</p>
                )}
                {result && result.top_confidence >= 30 && (
                  <div className="rounded-2xl bg-[#eaf3e7] px-4 py-3 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#235f34]">Detected Disease</p>
                    <p className="mt-1 text-lg font-bold text-[#235f34]">{statusText}</p>
                  </div>
                )}
                {result && result.top_confidence >= 30 && (
                  <button
                    onClick={() => navigate("/assistant", { state: { disease: result.top_class } })}
                    className="w-full rounded-xl bg-primary py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-primary/90"
                  >
                    Ask Assistant
                  </button>
                )}
                {result && result.top_confidence < 30 && (
                  <p className="text-center text-sm font-semibold text-red-700">
                    This photo is not related to the detected disease or not clear enough please upload another clearer, well-lit photo
                  </p>
                )}
                {preview && !scanning && !result && !error && (
                  <button
                    onClick={handleScan}
                    className="w-full rounded-xl bg-[#235f34] py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[#1a4a28]"
                  >
                    Start Diagnosis
                  </button>
                )}
                {(scanning || result) && (
                  <button
                    onClick={handleCancel}
                    className="text-sm font-bold uppercase tracking-wider text-tertiary/70 transition hover:text-tertiary"
                  >
                    {t.detect.cancel}
                  </button>
                )}
              </Card>
            )}
          </div>

          <div className="space-y-6 xl:pt-1">
            <Card className="overflow-hidden border-[#235f34]/12 bg-white/90 p-0 shadow-[0_24px_60px_rgba(16,56,38,0.08)]">
              <div className="border-b border-[#235f34]/12 px-6 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#235f34]">Guided capture</p>
                <h3 className="mt-2 text-2xl font-black tracking-tight">Get the cleanest scan</h3>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                  Keep the image sharp and centered so the model can read the leaf structure clearly.
                </p>
              </div>

              <div className="space-y-4 px-6 py-5">
                {checklist.map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-2xl bg-[#eaf3e7] px-4 py-3">
                    <span className="material-symbols-outlined mt-0.5 text-[20px] text-[#235f34]">check_circle</span>
                    <p className="text-sm leading-6 text-on-surface-variant">{item}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="border-[#235f34]/12 bg-white/80 p-5 shadow-[0_18px_50px_rgba(16,56,38,0.06)] backdrop-blur">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#235f34] text-white">
                  <span className="material-symbols-outlined text-[24px]">schedule</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-on-surface">Workflow direction</p>
                  <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                    Upload on the left, review the scan status below, and keep the capture guide aligned on the right.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Layout>
    </PageTransition>
  );
}
