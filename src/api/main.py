from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.routes import health, chat, detect, report
from src.services.RAG.retrival import warmup_retrieval
from src.services.RAG.generation import _groq_client
from src.services.cv.classifier import get_classifier

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    logger.info("Preloading models (embedding model, CV classifier, Qdrant & Groq clients)...")
    try:
        warmup_retrieval()
        logger.info("Embedding model and Qdrant client ready.")
    except Exception:
        logger.exception("Failed to preload embedding model / Qdrant client.")

    try:
        _groq_client()
    except Exception:
        logger.exception("Failed to initialize Groq client.")

    try:
        get_classifier()
        logger.info("CV ResNet50 classifier ready.")
    except Exception:
        logger.exception("Failed to preload CV classifier.")

    yield


app = FastAPI(title="CropDisease Assistant API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(detect.router, prefix="/api")
app.include_router(report.router, prefix="/api")
