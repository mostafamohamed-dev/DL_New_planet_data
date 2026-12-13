import { cn } from "../utils/cn";
import { useI18n } from "../hooks/useI18n";
import { detectLanguage } from "../utils/api";

function formatDisplayText(text) {
  if (!text) return "";
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/```/g, "");
}

export default function ChatBubble({ message }) {
  const { t } = useI18n();
  const isUser = message.role === "user";
  const displayText = isUser ? message.text || "" : formatDisplayText(message.text || "");
  const detectedLang = detectLanguage(displayText);
  const isRtl = detectedLang === "ar";

  return (
    <div className={cn("flex gap-3.5", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#235f34] to-[#183f26] text-white shadow-[0_6px_16px_rgba(24,63,38,0.22)]">
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            smart_toy
          </span>
        </div>
      )}
      <div className={cn("max-w-4xl", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "rounded-[1.5rem] px-6 py-4",
            isUser
              ? "rounded-br-md bg-gradient-to-br from-[#235f34] to-[#183f26] text-white shadow-[0_10px_24px_rgba(24,63,38,0.2)]"
              : "rounded-bl-md border border-[#235f34]/12 bg-[#eef5ef] text-[#14231a]"
          )}
        >
          <p className="text-[15px] leading-7 whitespace-pre-wrap" dir={isRtl ? "rtl" : "ltr"}>
            {displayText}
            {message.streaming ? (
              <span className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-full bg-[#235f34] align-middle" />
            ) : null}
          </p>
          {message.warning && (
            <div className="mt-4 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-amber-900">
              <div className="mb-1 flex items-center gap-2 text-sm font-bold">
                <span className="material-symbols-outlined text-base">warning</span>
                {t.assistant.warningTitle}
              </div>
              <p className="text-sm">{message.warning}</p>
            </div>
          )}
        </div>
        <p className={cn("mt-1.5 text-xs text-[#6c7a71]", isUser ? "text-right" : "text-left")}>
          {message.time}
        </p>
      </div>
    </div>
  );
}
