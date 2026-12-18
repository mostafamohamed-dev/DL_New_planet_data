import json
import logging
import re
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from src.api.schemas import ChatRequest, ChatResponse
from src.services.RAG.generation import ask_rag, ask_rag_stream, ask_llm, _groq_client

logger = logging.getLogger(__name__)
router = APIRouter(tags=["chat"])


def clean_text(text: str) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    cleaned = re.sub(r"##\s*", "", cleaned)
    cleaned = re.sub(r"#\s*", "", cleaned)
    cleaned = re.sub(r"\*([^*]+)\*", r"\1", cleaned)
    cleaned = re.sub(r"```", "", cleaned)
    return cleaned.strip()


@router.post("/chat", response_model=ChatResponse)
async def chat_rag(body: ChatRequest):
    try:
        result = ask_rag(
            question=body.question,
            top_k=5,
            disease_name=body.disease_name,
            plant=body.plant,
        )
        answer = clean_text(result.get("answer", ""))
        return ChatResponse(
            answer=answer,
            model=result.get("model", ""),
            contexts=result.get("contexts", []),
            retrieval_error=result.get("retrieval_error", ""),
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        logger.exception("Unexpected error in /api/chat")
        raise HTTPException(status_code=500, detail=f"Internal error: {exc}")


@router.post("/chat/stream")
def chat_rag_stream(body: ChatRequest):
    def event_generator():
        try:
            for event in ask_rag_stream(
                question=body.question,
                top_k=body.top_k or 5,
                disease_name=body.disease_name,
                plant=body.plant,
            ):
                yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
        except Exception as exc:
            logger.exception("Unexpected error in /api/chat/stream")
            yield f"data: {json.dumps({'type': 'error', 'error': str(exc)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/chat/llm", response_model=ChatResponse)
async def chat_llm(body: ChatRequest):
    try:
        result = ask_llm(question=body.question)
        answer = clean_text(result.get("answer", ""))
        return ChatResponse(
            answer=answer,
            model=result.get("model", ""),
            contexts=[],
            retrieval_error="",
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception as exc:
        logger.exception("Unexpected error in /api/chat/llm")
        raise HTTPException(status_code=500, detail=f"Internal error: {exc}")


@router.post("/chat/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    try:
        audio_bytes = await file.read()
        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Empty audio recording")

        filename = file.filename or "recording.webm"
        content_type = file.content_type or "audio/webm"

        client = _groq_client()
        transcription = client.audio.transcriptions.create(
            model="whisper-large-v3",
            file=(filename, audio_bytes, content_type),
            temperature=0,
            response_format="verbose_json",
        )

        # Filter out silence hallucinations using Whisper's no_speech_prob when available
        segments = getattr(transcription, "segments", None) or []
        if segments:
            kept = []
            for seg in segments:
                no_speech = (
                    seg.get("no_speech_prob", 0.0)
                    if isinstance(seg, dict)
                    else getattr(seg, "no_speech_prob", 0.0)
                )
                seg_text = (
                    seg.get("text", "")
                    if isinstance(seg, dict)
                    else getattr(seg, "text", "")
                )
                if no_speech < 0.65 and seg_text.strip():
                    kept.append(seg_text.strip())
            text = " ".join(kept).strip()
        else:
            text = (getattr(transcription, "text", "") or "").strip()

        return {"text": text}
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Unexpected error in /api/chat/transcribe")
        raise HTTPException(status_code=502, detail=f"Transcription failed: {exc}")