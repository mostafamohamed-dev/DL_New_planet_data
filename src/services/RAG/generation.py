import logging
import os
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from functools import lru_cache
from typing import Any, Dict, Iterator, Optional
from uuid import uuid4

_TRACE_EXECUTOR = ThreadPoolExecutor(max_workers=2, thread_name_prefix="langsmith-trace")

from openai import OpenAI

from src.config import settings
from src.services.RAG.prompt import build_prompt
from src.services.RAG.retrival import retrieve

logger = logging.getLogger(__name__)

#        LangSmith tracing setup
@lru_cache(maxsize=1)
def _read_dotenv() -> Dict[str, str]:
    env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".env"))
    if not os.path.exists(env_path):
        return {}
    values: Dict[str, str] = {}
    try:
        with open(env_path, "r", encoding="utf-8") as handle:
            for raw_line in handle:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                if key:
                    values[key] = value.strip().strip('"').strip("'")
        return values
    except Exception:
        logger.exception("Failed to read .env for LangSmith tracing.")
        return {}


def _env(name: str, default: str = "") -> str:
    return os.getenv(name) or _read_dotenv().get(name, default)


def _is_true(value: str) -> bool:
    return value.lower() in {"1", "true", "yes", "on"}


def _setup_tracing() -> bool:
    enabled = bool(settings.langsmith.tracing) or _is_true(_env("LANGSMITH_TRACING")) or _is_true(_env("LANGSMITH_TRACING_V2"))
    api_key = settings.langsmith.api_key or _env("LANGSMITH_API_KEY") or _env("LANGSMITH__API_KEY")
    if not enabled or not api_key:
        return False

    os.environ["LANGSMITH_TRACING"] = "true"
    os.environ["LANGSMITH_TRACING_V2"] = "true"
    os.environ["LANGSMITH_API_KEY"] = api_key
    os.environ.setdefault("LANGSMITH_PROJECT", settings.langsmith.project or _env("LANGSMITH_PROJECT", "CropDisease"))
    os.environ.setdefault("LANGSMITH_ENDPOINT", settings.langsmith.endpoint or _env("LANGSMITH_ENDPOINT", "https://api.smith.langchain.com"))
    return True


TRACING_ENABLED = _setup_tracing()


@lru_cache(maxsize=1)
def _trace_client():
    if not TRACING_ENABLED:
        return None
    try:
        from langsmith.client import Client

        return Client(
            api_key=os.environ["LANGSMITH_API_KEY"],
            api_url=os.environ["LANGSMITH_ENDPOINT"],
            auto_batch_tracing=True,
        )
    except Exception:
        logger.exception("LangSmith is configured but could not be initialized.")
        return None


class TraceSpan:
    def __init__(
        self,
        name: str,
        run_type: str,
        inputs: Dict[str, Any],
        parent_id: Optional[str] = None,
    ) -> None:
        self.id = str(uuid4())
        self.name = name
        self.run_type = run_type
        self.inputs = inputs
        self.parent_id = parent_id
        self.outputs: Dict[str, Any] = {}
        self.client = _trace_client()

    def __enter__(self) -> "TraceSpan":
        if self.client:
            client = self.client
            payload = dict(
                id=self.id,
                name=self.name,
                run_type=self.run_type,
                inputs=self.inputs,
                project_name=os.environ.get("LANGSMITH_PROJECT", "CropDisease"),
                parent_run_id=self.parent_id,
            )

            def _send_create():
                try:
                    client.create_run(**payload)
                except Exception:
                    logger.debug("Failed to create LangSmith run: %s", self.name)

            _TRACE_EXECUTOR.submit(_send_create)
        return self

    def __exit__(self, exc_type: Any, exc: Any, _tb: Any) -> None:
        if not self.client:
            return
        client = self.client
        run_id = self.id
        outputs = self.outputs or None
        error = str(exc) if exc else None
        end_time = datetime.now(timezone.utc)

        def _send_update():
            try:
                client.update_run(
                    run_id,
                    end_time=end_time,
                    outputs=outputs,
                    error=error,
                )
            except Exception:
                logger.debug("Failed to update LangSmith run: %s", self.name)

        _TRACE_EXECUTOR.submit(_send_update)


def _clip(value: Any, limit: int = 4000) -> str:
    return str(value or "").replace("\x00", " ").strip()[:limit].strip()


@lru_cache(maxsize=1)
def _groq_client() -> OpenAI:
    return OpenAI(
        api_key=settings.groq.api_key,
        base_url=settings.groq.base_url,
    )


def _llm_extra_kwargs() -> Dict[str, Any]:
    # Reduce hidden reasoning latency for gpt-oss reasoning models so the first token arrives fast.
    if "gpt-oss" in (settings.groq.model or "").lower():
        return {"reasoning_effort": "low"}
    return {}

#       Generation functions
def ask_rag(
    question: str,
    top_k: int = 5,
    disease_name: Optional[str] = None,
    plant: Optional[str] = None,
) -> Dict[str, Any]:
    with TraceSpan(
        name="Rag",
        run_type="chain",
        inputs={
            "question": question,
            "top_k": top_k,
            "disease_name": disease_name,
            "plant": plant,
        },
    ) as chain_span:
        try:
            with TraceSpan(
                name="retrieve_context",
                run_type="retriever",
                inputs={
                    "query": question,
                    "top_k": top_k,
                    "disease_name": disease_name,
                    "plant": plant,
                },
                parent_id=chain_span.id,
            ) as retriever_span:
                contexts = retrieve(
                    query=question,
                    top_k=top_k,
                    disease_name=disease_name,
                    plant=plant,
                )
                documents = [
                    {
                        "page_content": c.get("text", ""),
                        "metadata": c.get("metadata", {}),
                        "score": c.get("score", 0.0),
                    }
                    for c in contexts
                ]
                retriever_span.outputs = {
                    "documents": documents,
                    "contexts": contexts,
                }
        except Exception as exc:
            chain_span.outputs = {"error": str(exc)}
            return {
                "answer": "",
                "model": settings.groq.model,
                "contexts": [],
                "retrieval_error": str(exc),
            }

        if not contexts:
            chain_span.outputs = {"answer": "No relevant information found.", "contexts": []}
            return {
                "answer": "No relevant information found.",
                "model": settings.groq.model,
                "contexts": [],
                "retrieval_error": "",
            }

        context_texts = [c.get("text", "") for c in contexts]
        prompt = build_prompt(question=question, contexts=context_texts)

        with TraceSpan(
            name="prompt",
            run_type="prompt",
            inputs={"question": question, "contexts": context_texts},
            parent_id=chain_span.id,
        ) as prompt_span:
            prompt_span.outputs = {"prompt": prompt}

        try:
            with TraceSpan(
                name="llm",
                run_type="llm",
                inputs={
                    "model": settings.groq.model,
                    "temperature": settings.groq.temperature,
                    "max_tokens": settings.groq.max_tokens,
                    "contexts": context_texts,
                    "messages": [{"role": "user", "content": _clip(prompt)}],
                },
                parent_id=chain_span.id,
            ) as llm_span:
                client = _groq_client()
                response = client.chat.completions.create(
                    model=settings.groq.model,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=settings.groq.temperature,
                    max_tokens=settings.groq.max_tokens,
                    **_llm_extra_kwargs(),
                )
                answer = response.choices[0].message.content
                llm_span.outputs = {"answer": answer}
        except Exception as exc:
            answer = f"Error generating response: {exc}"

        chain_span.outputs = {"answer": answer, "contexts": contexts}

        return {
            "answer": answer,
            "model": settings.groq.model,
            "contexts": contexts,
            "retrieval_error": "",
        }


def ask_rag_stream(
    question: str,
    top_k: int = 5,
    disease_name: Optional[str] = None,
    plant: Optional[str] = None,
) -> Iterator[Dict[str, Any]]:
    with TraceSpan(
        name="RagStream",
        run_type="chain",
        inputs={
            "question": question,
            "top_k": top_k,
            "disease_name": disease_name,
            "plant": plant,
        },
    ) as chain_span:
        try:
            with TraceSpan(
                name="retrieve_context",
                run_type="retriever",
                inputs={
                    "query": question,
                    "top_k": top_k,
                    "disease_name": disease_name,
                    "plant": plant,
                },
                parent_id=chain_span.id,
            ) as retriever_span:
                contexts = retrieve(
                    query=question,
                    top_k=top_k,
                    disease_name=disease_name,
                    plant=plant,
                )
                retriever_span.outputs = {"contexts": contexts}
        except Exception as exc:
            chain_span.outputs = {"error": str(exc)}
            yield {"type": "error", "retrieval_error": str(exc)}
            return

        if not contexts:
            msg = "No relevant information found."
            chain_span.outputs = {"answer": msg, "contexts": []}
            yield {"type": "token", "content": msg}
            yield {"type": "done", "model": settings.groq.model}
            return

        context_texts = [c.get("text", "") for c in contexts]
        prompt = build_prompt(question=question, contexts=context_texts)
        chunks: list[str] = []

        try:
            with TraceSpan(
                name="llm",
                run_type="llm",
                inputs={
                    "model": settings.groq.model,
                    "temperature": settings.groq.temperature,
                    "max_tokens": settings.groq.max_tokens,
                    "messages": [{"role": "user", "content": _clip(prompt)}],
                },
                parent_id=chain_span.id,
            ) as llm_span:
                client = _groq_client()
                stream = client.chat.completions.create(
                    model=settings.groq.model,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=settings.groq.temperature,
                    max_tokens=settings.groq.max_tokens,
                    stream=True,
                    **_llm_extra_kwargs(),
                )
                for chunk in stream:
                    delta = chunk.choices[0].delta.content if chunk.choices else None
                    if delta:
                        chunks.append(delta)
                        yield {"type": "token", "content": delta}
                full_answer = "".join(chunks)
                llm_span.outputs = {"answer": full_answer}
        except Exception as exc:
            err_msg = f"Error generating response: {exc}"
            chain_span.outputs = {"error": err_msg}
            yield {"type": "error", "error": err_msg}
            return

        chain_span.outputs = {"answer": "".join(chunks), "contexts": contexts}
        yield {"type": "done", "model": settings.groq.model}


def ask_llm(question: str) -> Dict[str, Any]:
    with TraceSpan(
        name="Rag",
        run_type="chain",
        inputs={"question": question},
    ) as chain_span:
        try:
            with TraceSpan(
                name="llm",
                run_type="llm",
                inputs={
                    "model": settings.groq.model,
                    "temperature": settings.groq.temperature,
                    "max_tokens": settings.groq.max_tokens,
                    "messages": [{"role": "user", "content": _clip(question)}],
                },
                parent_id=chain_span.id,
            ) as llm_span:
                client = _groq_client()
                response = client.chat.completions.create(
                    model=settings.groq.model,
                    messages=[{"role": "user", "content": question}],
                    temperature=settings.groq.temperature,
                    max_tokens=settings.groq.max_tokens,
                    **_llm_extra_kwargs(),
                )
                answer = response.choices[0].message.content
                llm_span.outputs = {"answer": answer}
        except Exception as exc:
            answer = f"Error: {exc}"

        chain_span.outputs = {"answer": answer}

        return {
            "answer": answer,
            "model": settings.groq.model,
        }
