const BASE_URL = "";

function stringifyDetail(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const loc = Array.isArray(item.loc) ? item.loc.join(".") : "field";
        const msg = item.msg || JSON.stringify(item);
        return `${loc}: ${msg}`;
      }
      return String(item);
    }).join(" | ");
  }
  if (detail && typeof detail === "object") {
    if (typeof detail.message === "string") return detail.message;
    return JSON.stringify(detail);
  }
  return "";
}

async function getErrorMessage(res) {
  let payload;
  try {
    payload = await res.json();
  } catch {
    const text = await res.text().catch(() => "");
    return text || `Server error ${res.status}`;
  }

  const detailMsg = stringifyDetail(payload?.detail);
  if (detailMsg) return detailMsg;

  if (typeof payload?.message === "string") return payload.message;
  if (typeof payload?.error === "string") return payload.error;

  return `Server error ${res.status}`;
}

export async function sendChatMessage(
  question,
  topK = 5,
  section = null,
  diseaseName = null,
  plant = null,
) {
  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      top_k: topK,
      section,
      disease_name: diseaseName,
      plant,
    }),
  });
  if (!res.ok) {
    throw new Error(await getErrorMessage(res));
  }
  return res.json();
}

export async function streamChatMessage({
  question,
  topK = 5,
  section = null,
  diseaseName = null,
  plant = null,
  onToken,
  onError,
  onDone,
}) {
  const res = await fetch(`${BASE_URL}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      top_k: topK,
      section,
      disease_name: diseaseName,
      plant,
    }),
  });

  if (!res.ok) {
    throw new Error(await getErrorMessage(res));
  }

  if (!res.body) {
    throw new Error("Streaming response body is unavailable");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const rawEvent of events) {
      const line = rawEvent
        .split("\n")
        .find((l) => l.startsWith("data:"));
      if (!line) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;

      let payload;
      try {
        payload = JSON.parse(jsonStr);
      } catch {
        continue;
      }

      if (payload.type === "token" && payload.content) {
        onToken?.(payload.content);
      } else if (payload.type === "error") {
        onError?.(payload.retrieval_error || payload.error || "Stream error");
      } else if (payload.type === "done") {
        onDone?.(payload);
      }
    }
  }
}

export async function sendLLMMessage(question, history = []) {
  const res = await fetch(`${BASE_URL}/api/chat/llm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
  });
  if (!res.ok) {
    throw new Error(await getErrorMessage(res));
  }
  return res.json();
}

export async function detectImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${BASE_URL}/api/detect`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await getErrorMessage(res));
  }
  return res.json();
}

export async function transcribeAudio(blob) {
  const formData = new FormData();
  const ext = blob.type.includes("mp4") ? "mp4" : blob.type.includes("ogg") ? "ogg" : "webm";
  formData.append("file", blob, `voice.${ext}`);
  const res = await fetch(`${BASE_URL}/api/chat/transcribe`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await getErrorMessage(res));
  }
  return res.json();
}

export async function generateDiseaseReport(diseaseName, plant = null) {
  const res = await fetch(`${BASE_URL}/api/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      disease_name: diseaseName,
      plant,
    }),
  });
  if (!res.ok) {
    throw new Error(await getErrorMessage(res));
  }
  return res.json();
}

export async function checkHealth() {
  const res = await fetch(`${BASE_URL}/api/health`);
  if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
  return res.json();
}

export function detectLanguage(text) {
  if (!text) return "en";
  const arabicRegex = /[\u0600-\u06FF\u0750-\u077F]/;
  return arabicRegex.test(text) ? "ar" : "en";
}
