import { useMemo, useRef, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Layout from "../components/Layout";
import PageTransition from "../components/PageTransition";
import ChatBubble from "../components/ChatBubble";
import TypingIndicator from "../components/TypingIndicator";
import DiseaseReportSidebar from "../components/DiseaseReportSidebar";
import { streamChatMessage, transcribeAudio, generateDiseaseReport } from "../utils/api";

let nextId = 1;

function parseModelClass(classStr) {
  const parts = classStr.split("___");
  if (parts.length !== 2) return null;
  let plant = parts[0].replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const rawDisease = parts[1].replace(/_/g, " ").replace(/\s+/g, " ").trim();

  const plantMap = {
    "Corn (maize)": "Corn (Maize)",
    "Pepper, bell": "Pepper (Bell)",
    "Cherry (including sour)": "Cherry",
  };
  if (plantMap[plant]) plant = plantMap[plant];

  const match = plants.find((p) => p.id.toLowerCase() === plant.toLowerCase());
  if (match) plant = match.id;

  return { plant, disease: rawDisease };
}

const plants = [
  {
    id: "Apple",
    name: "Apple",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBS998xd4yi7pOEP_ZzjYvc1BeOYhFNyWlG2FocG-IZKZZXlwSDSBexsYNw4nV6IK-mzQZORadIyjgu6K94kF3BcFLhty2tpujqjyeFAPd8jkMzmV0IcxQ0mTr4Uupl3dTDSEjOXOgxARCFRGo8xjwS45RRsW3DKY4WGvKI6d_d5VyOb2OIkQOosF8JnxIssVsjkL_RCn-Ss02gClVjT6KcNXSsQBMFdHkGiXcuU45Y9Yihz3A01gZHW_VKNU0UlmF61Cdv0kJ4mN4",
  },
  {
    id: "Cherry",
    name: "Cherry",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBEucCUQFDWdAxffnPwOnUdE9LEmq2rrp0hsOA5GFb3L-ngTjHLiddSXa96oVS9ADpi4TCuwU7PFP6bjwJVdDmuAHavGk6ghXhCQT7n5M17bAjgb7zY-Ken50yIpl_SvqGxEQb0LKYp7TNrTjQ70TQX3KyHiBzeHMZ8FwuWtxFwBK9FsjkiOsPIJfSop2sY6NcxUQ4ausR1elZteYWWpIjzDwjDjxgitC05j3KkYXZYrhC3NPE03R2U2fQaQJ_tHLAKPfB6qLTgHHg",
  },
  {
    id: "Corn (Maize)",
    name: "Corn",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDWAyL7fnamuxcXA2NGXXwm4gtiO66ltihATn-Gmfymhr-GhIeBaH5yIw1f2IIJ7TjNQHFUdQPUUIDsvLGAh1_sPbYF9opJz3hTRKkeR9iLNvtPzIq5EKQgEqNyOxEcN18qkYoK2xg-VO4VHkSGtdm4Mu1hprV-MrflvqigD6xylfc5BIFzIzPVssa_-rbb3IaNHlUc2E6l-HqzNdKDJsExvOTDUWBWcwUysH9U0EprRY8Lnl_ay1ifxjVMyiqfcPupFR2JV0Dk5k4",
  },
  {
    id: "Grape",
    name: "Grape",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC-g4rq-DgX55hEhX-Y1w6DVUakMPmIpH6cpsMadCN4HGoyV02wQ-v4jecgCuCj3GCX8xXqD7xqZHz9ufgme0uCvPAFv_w8mV1IDz1pPDSW4nE97pgEkyaJ8eKzc_gddGz6DnF_MX5gSoBeN0tS_rZaLnMYljHMoZhtaXdUHKyEMPdrjFclYbbLa-llB87at-6vx6rRNYoVKQs_7FefkWMUA9u3kAsAlPGm5ZQ0VLk4lwjK4Ia4TIlKCXpVIdje_QXNgq4N5uO8Los",
  },
  {
    id: "Orange",
    name: "Orange",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBnaZR-i--I1EnewjDdcWVO8pAMGa9e2P3kZi0INrxi_lJ0TDfx0pwd0mJYEf6vJ11pSdicprkrMTdAoT6d0r_uvUtao2PQ9iuERZ1WGHZ24Nqc9MmoPJNMgiPlsimB_rebYFjboRRlwyEaAP9xZx2IfAEGH7s2DXbRcvkZ3bIah-e9P5X_IvGKalcj1sMhwmqXO7sotdhet1fX7OEGcaiXGE4vzgkhJDxD_guCiTekxtdbSDna04rz4LGS_JGPpBzlA7-SgX9K824",
  },
  {
    id: "Peach",
    name: "Peach",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCUZkVJbrECU4LZ4XsG5OY9v4Zaomh5B7UHyb9UrbyB7GQWI5AzytlWo4tXM3D33333iljxE3syxUjGZpkf0SrjIGvGUmLkwgGMdFooMN3WAEcEiwKfLO1KJxfEtCwKqRPaAWRnfCTPbcTOshqK_Un12ULqMnkf7KYjVi79JNiqkfmOJ_J8yTXfIEsZWLfQyx-gxGMpoNIQMenQU5Af5Wjkwqy-KKAwRnGJFe3qO-vyzPZ8TA1WBLPh1PWeMdTpU9BQRACHyQKlMJU",
  },
  {
    id: "Pepper (Bell)",
    name: "Pepper",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAjNpz6qjT3cZG247ouC-cnngyyvCGG3NzC1undqIHFgjRRw7qcTRBVI_ldo0I1rWxxAQw3YNNee-pke5oZG8jEszWxTwOXZBA2e7grTt6wnaqca12dR3rb5Hk0b61HSaf4pUjQMnbzsf9EPuYLHbp0EilcRT8J2BbXjcBUtHf2iXoauTa-t00n_s61_Q3FXvgP2TziWEeZ9c-Z-ZjjlZfwXX_NbyjsFcaweRAMDAPXkhjpGWhDSYo1iIvdaN_Su1rjWilHScr4kWg",
  },
  {
    id: "Potato",
    name: "Potato",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDqOWcUHD5Lf32H8ro97yaakoN9Xnjh6tvHR0R-9aqSfvHB1iPTLZaqbEu0ObJC6WR3De5XocXqTZHxchVBAd9PTksiW1bjaYxcHwGl5fsWPzikmu80zGCJeLHgYPvDCYJreVBV04OEk4HMR-GOfcunCtiy3Jm0krfuhySTETJ2XmQ4ZicseJ303hXxrxW1ffFkwmTfZvMX7XZrHjLw7MVyBzbexR2K2HMaJ4Pd4C3_2AMfervAKWTdroaUDULWz3bRgZ17z1isKJ0",
  },
  {
    id: "Strawberry",
    name: "Strawberry",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBXshpNPyJ2470kn2ofgqHKEx7AaP4wSTZZWaL-SBxvXJoYfzrbEuuKF1IlYKp4cfp3NNZVBTy52D3_9kO30B3pOHFh3B02dY-5_oideOVUOEyQUoNpOMKQN8SVfyhSH1a3N9jrSQMpsFNzPHAaY-K4wNTt8mh5wngyLULYOntWokxAGBY5pG-Ea3HlYlndsrzcz1ScbzIZOiIIuVn4la335y61nz3IBazGMR1TTVcwGz5P-s3lNzjNIm4axh-vI4DiYt9JvZ7ic6E",
  },
  {
    id: "Tomato",
    name: "Tomato",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC-MIJhjhk_xv3EBSjXBG-nxAwt3G9vLaThbqpW3ckKDq1tcs_xskaL-cA-MeyIkSIvck9yymg_0HXVQJ0DfZM4Cod8rO0LJmOoEzTNwdXlf182SKy8HHtodOZySGGRP6dr1r-FlclPT1Tir4U1becXmtmi57d-4xXxL43oEgdQJn7iEIAiLCAGwQF8b1W-7T4L_7ubhzHeo2gQ1WsXSq-718gDvknWa0aePri4XE6Rm43YfeKU3FcR8F7OBIJEMSUBmmsuewnP4c0",
  },
];

const diseasesByPlant = {
  Apple: [
    { id: "Apple Scab - Apple", name: "Apple Scab" },
    { id: "Black Rot - Apple", name: "Black Rot" },
    { id: "Cedar Apple Rust - Apple", name: "Cedar Apple Rust" },
  ],
  Blueberry: [],
  Cherry: [{ id: "Powdery Mildew - Cherry", name: "Powdery Mildew" }],
  "Corn (Maize)": [
    { id: "Gray Leaf Spot - Corn", name: "Gray Leaf Spot" },
    { id: "Common Rust - Corn", name: "Common Rust" },
    { id: "Northern Leaf Blight - Corn", name: "Northern Leaf Blight" },
  ],
  Grape: [
    { id: "Black Rot - Grape", name: "Black Rot" },
    { id: "Esca (Black Measles) - Grape", name: "Esca (Black Measles)" },
    { id: "Isariopsis Leaf Blight - Grape", name: "Isariopsis Leaf Blight" },
  ],
  Orange: [
    {
      id: "Huanglongbing / Citrus Greening - Orange",
      name: "Huanglongbing (Citrus Greening)",
    },
  ],
  Peach: [{ id: "Bacterial Spot - Peach", name: "Bacterial Spot" }],
  "Pepper (Bell)": [
    { id: "Bacterial Spot - Pepper", name: "Bacterial Spot" },
  ],
  Potato: [
    { id: "Early Blight - Potato", name: "Early Blight" },
    { id: "Late Blight - Potato", name: "Late Blight" },
  ],
  Strawberry: [{ id: "Leaf Scorch - Strawberry", name: "Leaf Scorch" }],
  Tomato: [
    { id: "Bacterial Spot - Tomato", name: "Bacterial Spot" },
    { id: "Early Blight - Tomato", name: "Early Blight" },
    { id: "Late Blight - Tomato", name: "Late Blight" },
    { id: "Leaf Mold - Tomato", name: "Leaf Mold" },
    { id: "Septoria Leaf Spot - Tomato", name: "Septoria Leaf Spot" },
    { id: "Spider Mites - Tomato", name: "Spider Mites" },
    { id: "Target Spot - Tomato", name: "Target Spot" },
    { id: "Tomato Yellow Leaf Curl Virus - Tomato", name: "Tomato Yellow Leaf Curl Virus" },
    { id: "Tomato Mosaic Virus - Tomato", name: "Tomato Mosaic Virus" },
  ],
};

function matchDiseaseId(plantId, rawDisease) {
  const diseases = diseasesByPlant[plantId];
  if (!diseases) return null;
  const rawLower = rawDisease.toLowerCase();
  for (const d of diseases) {
    if (d.name.toLowerCase() === rawLower || d.name.toLowerCase().includes(rawLower) || rawLower.includes(d.name.toLowerCase())) {
      return d.id;
    }
  }
  return null;
}

export default function AssistantPage() {
  const location = useLocation();
  const initialDisease = location.state?.disease;

  const parsed = useMemo(() => {
    if (!initialDisease) return null;
    return parseModelClass(initialDisease);
  }, [initialDisease]);

  const [selectedPlant, setSelectedPlant] = useState(parsed?.plant || null);
  const [selectedDisease, setSelectedDisease] = useState(
    parsed ? matchDiseaseId(parsed.plant, parsed.disease) : null
  );
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportsByDisease, setReportsByDisease] = useState({});
  const scrollRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const silenceRafRef = useRef(0);
  const liveTimerRef = useRef(0);
  const chunksRef = useRef([]);
  const handleSendRef = useRef(null);

  const cleanupAudio = () => {
    if (silenceRafRef.current) {
      window.cancelAnimationFrame(silenceRafRef.current);
      silenceRafRef.current = 0;
    }
    if (liveTimerRef.current) {
      window.clearInterval(liveTimerRef.current);
      liveTimerRef.current = 0;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      cleanupAudio();
    };
  }, []);

  const handleVoiceInput = async () => {
    setVoiceError("");

    if (listening && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setListening(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setVoiceError("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      let liveBusy = false;
      let stopped = false;
      let speechStarted = false;
      let latestText = "";

      const transcribeCurrent = async (isFinal = false) => {
        if (chunksRef.current.length === 0) return "";
        if (!isFinal && (liveBusy || stopped)) return "";
        const audioBlob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (audioBlob.size < 600) return "";

        liveBusy = true;
        try {
          const { text } = await transcribeAudio(audioBlob);
          const cleaned = (text || "").trim();
          if (cleaned) {
            latestText = cleaned;
            setDraft(cleaned);
          }
          return cleaned;
        } catch (err) {
          if (isFinal) {
            setVoiceError(err instanceof Error ? err.message : "Voice transcription failed.");
          }
          return "";
        } finally {
          liveBusy = false;
        }
      };

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopped = true;
        cleanupAudio();
        setListening(false);

        if (!speechStarted && !latestText) {
          chunksRef.current = [];
          return;
        }

        setTranscribing(true);
        try {
          const finalText = (await transcribeCurrent(true)) || latestText;
          chunksRef.current = [];
          if (finalText) {
            setDraft(finalText);
            handleSendRef.current?.(finalText);
          } else {
            setVoiceError("Could not hear speech clearly. Please try again.");
          }
        } finally {
          setTranscribing(false);
        }
      };

      // Emit chunks every 800ms and transcribe live every 1.4s once speech is detected
      recorder.start(800);
      setListening(true);

      liveTimerRef.current = window.setInterval(() => {
        if (speechStarted) {
          transcribeCurrent(false);
        }
      }, 1400);

      // Voice activity & silence detection: auto-stop & send after 1.6s of silence once speech starts
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        const audioCtx = new AudioContextCtor();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);

        const data = new Uint8Array(analyser.fftSize);
        let silenceStart = null;
        const recordStart = performance.now();
        const SPEECH_THRESHOLD = 0.022;
        const SILENCE_MS = 1600;
        const MAX_IDLE_MS = 8000;

        const monitorSilence = () => {
          if (stopped || recorder.state === "inactive") return;
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const now = performance.now();

          if (rms > SPEECH_THRESHOLD) {
            speechStarted = true;
            silenceStart = null;
          } else if (speechStarted) {
            if (silenceStart === null) {
              silenceStart = now;
            } else if (now - silenceStart >= SILENCE_MS) {
              recorder.stop();
              return;
            }
          } else if (now - recordStart >= MAX_IDLE_MS) {
            recorder.stop();
            return;
          }

          silenceRafRef.current = window.requestAnimationFrame(monitorSilence);
        };

        silenceRafRef.current = window.requestAnimationFrame(monitorSilence);
      }
    } catch (err) {
      cleanupAudio();
      setListening(false);
      if (err?.name === "NotAllowedError") {
        setVoiceError("Microphone permission was denied. Please allow mic access.");
      } else {
        setVoiceError("Could not access microphone.");
      }
    }
  };

  const step = selectedPlant ? (selectedDisease ? "chat" : "diseases") : "plants";

  const diseaseList = useMemo(() => {
    if (!selectedPlant) return [];
    return diseasesByPlant[selectedPlant] || [];
  }, [selectedPlant]);

  const selectedPlantData = useMemo(() => {
    if (!selectedPlant) return null;
    return plants.find((plant) => plant.id === selectedPlant) || null;
  }, [selectedPlant]);

  const selectedPlantImage = selectedPlantData?.image || "";
  const selectedPlantLabel = selectedPlantData?.name || selectedPlant;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const selectedDiseaseLabel = useMemo(() => {
    if (!selectedDisease || !selectedPlant) return "";
    const options = diseasesByPlant[selectedPlant] || [];
    const match = options.find((item) => item.id === selectedDisease);
    return match?.name || selectedDisease;
  }, [selectedDisease, selectedPlant]);

  useEffect(() => {
    if (!selectedDisease || !selectedPlant) return;
    const intro = {
      id: nextId++,
      role: "ai",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: `Ask me anything about ${selectedDiseaseLabel} on ${selectedPlantLabel}. I can explain spread, risk, and treatment options.`,
      animate: true,
    };
    setMessages([intro]);
  }, [selectedDisease, selectedPlant, selectedDiseaseLabel]);

  const handleSend = async (overrideText) => {
    const raw = typeof overrideText === "string" ? overrideText : draft;
    const question = raw.trim();
    if (!question || loading) return;

    const userMsg = {
      id: nextId++,
      role: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: question,
    };

    const aiMsgId = nextId++;
    let aiMessageAdded = false;

    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setLoading(true);

    try {
      await streamChatMessage({
        question,
        topK: 5,
        diseaseName: selectedDisease,
        plant: selectedPlantLabel,
        onToken: (token) => {
          if (!aiMessageAdded) {
            aiMessageAdded = true;
            setLoading(false);
            setMessages((prev) => [
              ...prev,
              {
                id: aiMsgId,
                role: "ai",
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                text: token,
                streaming: true,
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMsgId ? { ...m, text: m.text + token } : m
              )
            );
          }
        },
        onError: (errText) => {
          setLoading(false);
          if (!aiMessageAdded) {
            aiMessageAdded = true;
            setMessages((prev) => [
              ...prev,
              {
                id: aiMsgId,
                role: "ai",
                time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                text: "I couldn't retrieve an answer right now.",
                warning: errText,
                streaming: false,
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMsgId ? { ...m, warning: errText, streaming: false } : m
              )
            );
          }
        },
        onDone: () => {
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, streaming: false } : m))
          );
        },
      });
    } catch (err) {
      const errMsg = {
        id: aiMsgId,
        role: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: err instanceof Error ? err.message : "An error occurred",
        streaming: false,
      };
      setMessages((prev) =>
        aiMessageAdded
          ? prev.map((m) => (m.id === aiMsgId ? { ...m, streaming: false } : m))
          : [...prev, errMsg]
      );
    } finally {
      setLoading(false);
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, streaming: false } : m))
      );
    }
  };

  handleSendRef.current = handleSend;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const currentReport = selectedDisease ? reportsByDisease[selectedDisease] || null : null;

  const handleGenerateReport = async () => {
    if (!selectedDisease || reportLoading) return;
    setReportLoading(true);
    setReportError("");
    try {
      const data = await generateDiseaseReport(selectedDisease, selectedPlantLabel);
      setReportsByDisease((prev) => ({ ...prev, [selectedDisease]: data }));
    } catch (err) {
      setReportError(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setReportLoading(false);
    }
  };

  const resetToPlants = () => {
    setSelectedPlant(null);
    setSelectedDisease(null);
    setReportOpen(false);
    setMessages([]);
    setDraft("");
  };

  const resetToDiseases = () => {
    setSelectedDisease(null);
    setReportOpen(false);
    setMessages([]);
    setDraft("");
  };

  return (
    <PageTransition>
      <Layout wide>
        <AnimatePresence mode="wait">
          {step === "plants" ? (
            <motion.div
              key="plants"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="mx-auto max-w-7xl space-y-8 px-1 pt-4 sm:px-3"
            >
              <header>
                <h2 className="text-3xl font-black tracking-tight">Select Specimen</h2>
                <p className="mt-2 text-sm text-on-surface-variant">
                  Choose the plant species you wish to analyze. Our models are tuned for these varieties.
                </p>
              </header>
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {plants.map((plant, idx) => (
                  <motion.button
                    key={plant.id}
                    onClick={() => setSelectedPlant(plant.id)}
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ scale: 1.03, y: -6 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22, delay: idx * 0.03 }}
                    className="group relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-[#235f34]/15 bg-white/90 shadow-[0_14px_36px_rgba(16,56,38,0.08)] transition-shadow duration-300 hover:border-[#235f34]/40 hover:shadow-[0_26px_60px_rgba(24,63,38,0.18)] focus:outline-none focus:ring-4 focus:ring-[#235f34]/30"
                  >
                    <img
                      src={plant.image}
                      alt={plant.name}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d2417]/80 via-[#0d2417]/15 to-transparent transition-opacity duration-300" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5 text-left">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a6f2d1]">Specimen</p>
                        <span className="text-xl font-bold tracking-tight text-white drop-shadow-sm">{plant.name}</span>
                      </div>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#235f34]">
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : null}

          {step === "diseases" ? (
            <motion.div
              key="diseases"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="mx-auto max-w-7xl space-y-8 px-1 pt-4 sm:px-3"
            >
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <button
                  onClick={resetToPlants}
                  className="inline-flex items-center gap-2 rounded-full border border-[#235f34]/20 bg-white/85 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#235f34] shadow-sm backdrop-blur transition hover:border-[#235f34] hover:bg-[#235f34] hover:text-white"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  Change plant
                </button>
                <span className="rounded-full bg-[#eaf3e7] px-3.5 py-1.5 text-xs font-semibold text-[#183f26]">
                  Selected: {selectedPlantLabel}
                </span>
              </div>

              <div className="overflow-hidden rounded-[2rem] border border-[#235f34]/15 bg-white/90 shadow-[0_20px_50px_rgba(16,56,38,0.08)] backdrop-blur-md">
                <div className="relative h-56 w-full">
                  <img src={selectedPlantImage} alt={selectedPlantLabel} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d2417]/75 via-[#0d2417]/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 rounded-2xl border border-white/25 bg-white/20 px-5 py-3.5 backdrop-blur-md">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a6f2d1]">Target Specimen</p>
                    <h2 className="mt-0.5 text-3xl font-black tracking-tight text-white">{selectedPlantLabel}</h2>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#235f34]/10 bg-gradient-to-r from-[#eaf3e7]/65 via-white to-white px-7 py-5">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-[#122017]">Select Disease for Analysis</h3>
                    <p className="mt-1 text-sm text-[#415048]">Choose the suspected condition to open a guided AI chat session.</p>
                  </div>
                  <span className="rounded-full bg-[#235f34]/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#235f34]">
                    {diseaseList.length} {diseaseList.length === 1 ? "Condition" : "Conditions"}
                  </span>
                </div>
              </div>

              <div
                className={
                  diseaseList.length === 1
                    ? "grid grid-cols-1 gap-6 md:max-w-2xl"
                    : diseaseList.length === 2
                    ? "grid grid-cols-1 gap-6 md:grid-cols-2"
                    : "grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
                }
              >
                {diseaseList.map((disease, idx) => (
                  <motion.button
                    key={disease.id}
                    onClick={() => setSelectedDisease(disease.id)}
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ scale: 1.03, y: -6 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22, delay: idx * 0.04 }}
                    className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#235f34]/15 bg-white/90 p-7 text-left shadow-[0_14px_36px_rgba(16,56,38,0.07)] backdrop-blur-md transition-colors duration-300 hover:border-[#235f34]/45 hover:shadow-[0_26px_60px_rgba(24,63,38,0.16)] focus:outline-none focus:ring-4 focus:ring-[#235f34]/25"
                  >
                    <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#235f34]/8 blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:bg-[#235f34]/16" />
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#235f34] via-[#4a9368] to-[#8bd6b6] opacity-75 transition-opacity duration-300 group-hover:opacity-100" />

                    <div>
                      <div className="mb-5 flex items-start justify-between gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#235f34] to-[#183f26] text-white shadow-[0_10px_24px_rgba(24,63,38,0.24)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                          <span className="material-symbols-outlined text-[26px]">biotech</span>
                        </div>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf3e7] text-[#235f34] transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#235f34] group-hover:text-white">
                          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                        </span>
                      </div>

                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#235f34]/80">
                        {selectedPlantLabel} Condition
                      </p>
                      <h4 className="mt-1.5 text-2xl font-bold tracking-tight text-[#122017] transition-colors duration-300 group-hover:text-[#235f34]">
                        {disease.name}
                      </h4>
                      <p className="mt-2.5 text-sm leading-6 text-[#415048]">
                        Open the AI assistant for symptoms, causes, and treatment guidance on this condition.
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#235f34]">
                      <span>Start AI Consultation</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : null}

          {step === "chat" ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex h-[calc(100vh-92px)] min-h-[600px] flex-col"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2.5 text-sm">
                <button
                  onClick={resetToDiseases}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#235f34]/20 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#235f34] shadow-sm transition hover:border-[#235f34] hover:bg-[#235f34] hover:text-white"
                >
                  Change disease
                </button>
                <button
                  onClick={resetToPlants}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#235f34]/20 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#235f34] shadow-sm transition hover:border-[#235f34] hover:bg-[#235f34] hover:text-white"
                >
                  Change plant
                </button>
                <span className="rounded-full bg-[#eaf3e7] px-3.5 py-1.5 text-xs font-semibold text-[#183f26]">
                  {selectedPlantLabel} • {selectedDiseaseLabel}
                </span>
              </div>

              <div className="relative flex flex-1 flex-col overflow-hidden rounded-[2rem] border border-[#235f34]/15 bg-white shadow-[0_24px_60px_rgba(16,56,38,0.08)]">
                <div className="flex items-center justify-between border-b border-[#235f34]/10 bg-[#f9fbf8] px-7 py-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#235f34] text-white shadow-sm">
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        psychology
                      </span>
                    </span>
                    <h2 className="text-lg font-bold tracking-tight text-[#122017]">
                      Assistant - {selectedDiseaseLabel} ({selectedPlantLabel})
                    </h2>
                  </div>

                  <motion.button
                    type="button"
                    onClick={() => setReportOpen((prev) => !prev)}
                    onMouseEnter={() => {
                      if (currentReport) setReportOpen(true);
                    }}
                    whileHover={{ scale: 1.12, rotate: -6 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 360, damping: 18 }}
                    title={currentReport ? "View generated disease report" : "Generate disease report"}
                    aria-label="Disease report"
                    className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                      reportOpen || currentReport
                        ? "border-[#235f34] bg-[#235f34] text-white shadow-[0_10px_24px_rgba(24,63,38,0.25)]"
                        : "border-[#235f34]/25 bg-white text-[#235f34] shadow-sm hover:border-[#235f34] hover:bg-[#235f34] hover:text-white"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[21px]">description</span>
                    {currentReport && !reportOpen ? (
                      <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8bd6b6] opacity-75" />
                        <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#235f34]" />
                      </span>
                    ) : null}
                  </motion.button>
                </div>

                <div
                  ref={scrollRef}
                  onClick={() => {
                    if (reportOpen) setReportOpen(false);
                  }}
                  className="flex-1 space-y-6 overflow-y-auto bg-white px-7 py-6 hide-scrollbar"
                >
                  {messages.map((message) => (
                    <ChatBubble key={message.id} message={message} />
                  ))}
                  {loading && <TypingIndicator />}
                </div>

                <div
                  onClick={() => {
                    if (reportOpen) setReportOpen(false);
                  }}
                  className="bg-white px-6 pb-5 pt-2"
                >
                  <div className="mx-auto flex max-w-4xl items-center gap-2 rounded-full border border-[#235f34]/18 bg-[#f4f7f4] py-2 pl-6 pr-2.5 shadow-[0_8px_28px_rgba(16,56,38,0.07)] transition-all focus-within:border-[#235f34]/45 focus-within:bg-white focus-within:shadow-[0_12px_32px_rgba(24,63,38,0.12)]">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={handleKeyDown}
                      dir={/[\u0600-\u06FF]/.test(draft) ? "rtl" : "ltr"}
                      placeholder={
                        listening
                          ? "Listening... speak in English or Arabic"
                          : transcribing
                          ? "Sending..."
                          : `Ask about ${selectedDiseaseLabel}...`
                      }
                      className="w-full bg-transparent py-2 text-[15px] text-[#122017] placeholder:text-[#5c6d63] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleVoiceInput}
                      disabled={transcribing || loading}
                      title={listening ? "Stop & send voice" : "Speak in English or Arabic"}
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition disabled:opacity-50 ${
                        listening
                          ? "animate-pulse bg-[#235f34] text-white shadow-md"
                          : "text-[#415048] hover:bg-[#235f34]/10 hover:text-[#235f34]"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        {listening ? "stop" : transcribing ? "hourglass_top" : "mic"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSend()}
                      disabled={loading || transcribing || !draft.trim()}
                      aria-label="Send message"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#235f34] text-white shadow-sm transition hover:scale-105 hover:bg-[#183f26] disabled:scale-100 disabled:bg-[#235f34]/35 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-[22px]">arrow_upward</span>
                    </button>
                  </div>
                  {voiceError ? (
                    <p className="mt-2 text-center text-xs font-medium text-red-600">{voiceError}</p>
                  ) : (
                    <p className="mt-2.5 text-center text-xs text-[#6c7a71]">
                      Botanical AI can make mistakes. Verify important agricultural advice.
                    </p>
                  )}
                </div>

                <DiseaseReportSidebar
                  open={reportOpen}
                  onClose={() => setReportOpen(false)}
                  diseaseLabel={selectedDiseaseLabel}
                  plantLabel={selectedPlantLabel}
                  report={currentReport}
                  loading={reportLoading}
                  error={reportError}
                  onGenerate={handleGenerateReport}
                />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </Layout>
    </PageTransition>
  );
}