<p align="center">
  <img src="frontend/public/sprout-logo.png" alt="SPROUT Logo" width="180" />
</p>



<p align="center">
  Your AI-powered companion for plant health snap a photo of a leaf for an instant disease diagnosis, chat in English or Arabic by text or voice with a knowledge-grounded assistant, and export structured agronomic disease reports.
</p>

---

## 🎥 Demo

<!-- Replace the line below with your GitHub user-attachments video URL (e.g. https://github.com/user-attachments/assets/...) -->
https://github.com/user-attachments/assets/1e316bac-2f34-4db9-99a5-fbb2565edb81

---

## ✨ What SPROUT Does

SPROUT combines Computer Vision, Retrieval-Augmented Generation (RAG), speech-to-text, and structured reporting into one end-to-end plant health platform:

1. 🖼️ **Computer Vision Disease Detection** — upload a leaf photo and a fine-tuned **MobileNetV2** classifier identifies the most likely disease across **38 plant-disease classes**, returning confidence scores and top-5 alternatives.
2. 🔍 **Server-Side Grad-CAM Interpretability** — automatically saves 3-panel Grad-CAM visualizations (`Original | Heatmap | Overlay`) server-side for valid plant scans to support developer inspection and model explainability.
3. 🤖 **Multilingual Streaming RAG Assistant (English & Arabic)** — ask questions in natural language (English or Arabic) and receive real-time **Server-Sent Events (SSE)** streamed answers grounded in a curated plant-disease knowledge base via Qdrant and Groq.
4. 🎙️ **Voice Input (Speech-to-Text)** — speak your question directly in the assistant using Groq **Whisper (`whisper-large-v3`)** with automatic silence-hallucination filtering.
5. 📄 **Structured Disease Reports & PDF Export** — generate comprehensive, structured agronomic reports (overview, severity, symptoms, immediate actions, cultural & chemical management, scouting) directly from the knowledge base and export them to PDF from the UI.

---

## 🛠️ Core Technologies

| System | Stack |
|---|---|
| 🧠 **CV Model** | MobileNetV2 fine-tuned on 38 plant-disease classes (PlantVillage + PlantDoc field adaptation) |
| 🛡️ **Plant Gatekeeper** | CLIP (`openai/clip-vit-base-patch32`) zero-shot plant vs. non-plant validator |
| 🔬 **Explainability** | Server-side Grad-CAM (PyTorch hooks + Matplotlib) |
| 🔥 **CV Framework** | PyTorch, Torchvision, Pillow, NumPy |
| 🔗 **Embeddings** | Sentence-Transformers (`intfloat/multilingual-e5-large`, 1024-dim, EN/AR) |
| 🗄️ **Vector Database** | Qdrant (semantic search + metadata payload indexing) |
| 💡 **LLM & Voice STT** | Groq OpenAI-compatible API (`openai/gpt-oss-120b` + `whisper-large-v3`) |
| 📊 **Tracing** | LangSmith (async background span tracing) |
| ⚡ **Backend API** | FastAPI + Uvicorn (lifespan model preloading + SSE streaming) |
| 🎨 **Frontend** | React 18 + Vite + Tailwind CSS + Framer Motion + React Router |

---

## 📁 Project Structure

```text
CropDisease-Assistant/
├── src/
│   ├── api/                        # FastAPI app, schemas, and routes
│   │   ├── main.py                 # App entry point + startup lifespan preloading
│   │   ├── schemas.py              # Pydantic request/response models
│   │   └── routes/
│   │       ├── chat.py             # /api/chat, /api/chat/stream, /api/chat/llm, /api/chat/transcribe
│   │       ├── detect.py           # /api/detect
│   │       ├── report.py           # /api/report
│   │       └── health.py           # /api/health
│   ├── services/                   # Service layer
│   │   ├── RAG/                    # RAG retrieval, generation, streaming, and tracing
│   │   │   ├── generation.py       # ask_rag, ask_rag_stream, ask_llm + LangSmith spans
│   │   │   ├── prompt.py           # Language-aware (EN/AR) grounded prompt builder
│   │   │   └── retrival.py         # Qdrant semantic search + startup warmup
│   │   ├── cv/                     # Computer vision pipeline
│   │   │   ├── classifier.py       # PlantDiseaseClassifier: load, validate, predict, Grad-CAM
│   │   │   ├── model.py            # MobileNetV2, BaselineCNN, ResNet50 architectures
│   │   │   ├── plant_validator.py  # CLIP zero-shot plant-leaf gatekeeper
│   │   │   ├── gradcam.py          # Server-side 3-panel Grad-CAM generator
│   │   │   ├── predict.py          # High-level predict() helper
│   │   │   ├── constants.py        # 38 plant-disease class labels
│   │   │   ├── data_loader.py      # ImageFolder train/val loaders
│   │   │   ├── train.py            # Training script
│   │   │   ├── evaluate_plantdoc.py       # PlantDoc domain-shift evaluation
│   │   │   ├── evaluate_plantdoc_exp3.py  # Experiment 3 evaluation pipeline
│   │   │   ├── models/             # Trained checkpoints & evaluation metadata
│   │   │   └── gradcam_outputs/    # Server-side Grad-CAM visualizations
│   │   └── report_generator.py     # Structured disease report parser for Knowledge_base/
│   ├── core/
│   │   └── index_builder.py        # Embeds knowledge base JSON and uploads to Qdrant
│   ├── infrastructure/
│   │   └── qdrant/vectorstore.py   # QdrantDBProvider client & payload index management
│   └── config.py                   # Centralized Pydantic settings
├── frontend/                       # React + Vite web application (SPROUT UI)
│   ├── public/sprout-logo.png      # SPROUT brand logo
│   └── src/
│       ├── pages/                  # LandingPage, DetectionWorkspacePage, AssistantPage, HistoryPage, SettingsPage
│       └── components/             # Navbar, DiseaseReportSidebar, ChatBubble, Showcases, InteractiveDotGrid
├── Knowledge_base/                 # Curated plant-disease Markdown & JSON knowledge source
├── pyproject.toml
└── requirements.txt
```

---

## 🚀 Getting Started

### 1️⃣ Clone and install

```bash
# Using uv (recommended)
uv sync

# Or using pip
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 2️⃣ Configure environment variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Core variables:

```ini
# 🗄️ Qdrant — vector database for the RAG knowledge base
QDRANT__URL="https://your-cluster-id.cloud.qdrant.io:6333"
QDRANT__API_KEY="your-qdrant-api-key"
QDRANT__COLLECTION_NAME="plant_diseases_kb"
QDRANT__DATA_JSON_PATH="Knowledge_Base/diseases_from_md.json"

# 🔗 HuggingFace multilingual embedding model (EN & AR)
HUGGINGFACE__MODEL_NAME="intfloat/multilingual-e5-large"
HUGGINGFACE__MODEL_DIMENSIONS=1024

# 💡 Groq — LLM & Whisper voice transcription
GROQ__API_KEY="your-groq-api-key"
GROQ__MODEL="openai/gpt-oss-120b"

# 🖼️ CV Model, CLIP Gatekeeper & Grad-CAM
CV__MODEL_PATH="src/services/cv/models/final_selected_model.pth"
CV__PLANT_GATE_ENABLED=true
CV__PLANT_GATE_MODEL="openai/clip-vit-base-patch32"
CV__GRADCAM_ENABLED=true

# 📊 Optional: LangSmith tracing
LANGSMITH__API_KEY="your-langsmith-key"
LANGSMITH__TRACING=true
LANGSMITH__PROJECT="CropDisease"
```

### 3️⃣ Build the RAG knowledge index

Before chatting, embed and upload your disease knowledge to Qdrant:

```bash
python -m src.core.index_builder
```

This reads the JSON file configured in `QDRANT__DATA_JSON_PATH`, embeds each record, uploads vectors in batches with retry protection, and creates payload indexes for `metadata.disease_name` and `metadata.plant`.

### 4️⃣ Start the API

```bash
uvicorn src.api.main:app --reload --host 0.0.0.0 --port 8000
```

At startup, FastAPI's lifespan handler automatically preloads the embedding model, Qdrant client, Groq client, and CV classifier so the first user request is fast.

Interactive API docs are available at `http://localhost:8000/docs`.

### 5️⃣ Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The SPROUT web app runs at `http://localhost:5173`.

---

## 🤖 RAG, Streaming & Voice Assistant

The chat assistant follows a multilingual Retrieval-Augmented Generation pipeline:

1. 💬 **Text or Voice Input** — users type a question in English or Arabic, or record audio transcribed via Groq Whisper (`whisper-large-v3`).
2. 🔗 **Embed the Query** — encoded with `intfloat/multilingual-e5-large` (normalized dense embeddings).
3. 🔍 **Semantic Retrieval** — retrieves top-k matching chunks from Qdrant, optionally filtered by `disease_name` or `plant`.
4. 📝 **Language-Aware Grounded Prompt** — detects English vs. Arabic automatically and constrains the LLM strictly to the retrieved context.
5. ⚡ **Streamed Generation** — streams tokens in real time over SSE (`POST /api/chat/stream`) using Groq.
6. 📊 **Async Tracing** — optionally logs retrieval and generation spans to LangSmith in a background thread pool without adding response latency.

### Chat & Voice Endpoints

| Endpoint | Description |
|---|---|
| `POST /api/chat` | Standard RAG-based JSON answer |
| `POST /api/chat/stream` | Real-time SSE streamed RAG answer (`text/event-stream`) |
| `POST /api/chat/llm` | Direct LLM answer without retrieval |
| `POST /api/chat/transcribe` | Speech-to-text transcription via Groq Whisper (`whisper-large-v3`) |

### Example RAG request

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "question": "How do I treat tomato early blight?",
    "top_k": 5,
    "disease_name": "early_blight",
    "plant": "tomato"
  }'
```

---

## 🖼️ Computer Vision System

SPROUT's disease detector uses a **fine-tuned MobileNetV2** trained on **38 plant-disease classes** with strong field augmentation and **PlantDoc + PlantVillage Replay** domain adaptation (Experiment 3) to generalize from lab datasets to real-world field photos.

### Pipeline Highlights

- 🛡️ **CLIP Zero-Shot Plant Gatekeeper** — validates uploaded images against plant vs. non-plant prompts (`openai/clip-vit-base-patch32`) and rejects blank, flat, or non-leaf photos before classification.
- ✅ **Auto-Architecture Checkpoint Loading** — automatically detects and loads `MobileNetV2`, `BaselineCNN`, `PlantDiseaseResNet`, or `ResNet50` checkpoints.
- 📊 **Confidence & Uncertainty Guardrails** — evaluates top-1 confidence (`CV__MIN_CONFIDENCE`), normalized entropy (`CV__ENTROPY_THRESHOLD`), and top-1 vs. top-2 margin (`CV__GAP_THRESHOLD`), with optional **test-time augmentation (TTA)** and **temperature scaling**.
- 🔬 **Server-Side Grad-CAM** — generates and saves a 3-panel visual explanation (`Original | Heatmap | Overlay`) to `src/services/cv/gradcam_outputs/` for valid plant predictions.

### Model Evaluation Summary (Experiment 3 — MobileNetV2 Fine-Tuned)

| Benchmark | Top-1 Accuracy | Top-3 Accuracy | Macro F1 |
|---|---:|---:|---:|
| **PlantVillage / Kaggle Test** | 93.38% | — | 93.30% |
| **PlantDoc (Full Image — Real Field)** | 63.98% | 85.17% | 61.58% |
| **PlantDoc (Cropped Leaf — Real Field)** | 63.94% | 87.61% | 60.74% |

### Detection Endpoint

| Endpoint | Description |
|---|---|
| `POST /api/detect` | Validate and classify a leaf image into top-5 disease predictions |

### Example request

```bash
curl -X POST http://localhost:8000/api/detect \
  -F "file=@leaf.jpg"
```

### Example response

```json
{
  "predictions": [
    {"class_name": "Apple___Apple_scab", "confidence": 88.42},
    {"class_name": "Apple___Cedar_apple_rust", "confidence": 6.15},
    {"class_name": "Apple___Black_rot", "confidence": 3.12}
  ],
  "top_class": "Apple___Apple_scab",
  "top_confidence": 88.42,
  "is_valid_plant": true,
  "message": null
}
```

### 🔧 Tuning the CV Model

Configure CV behavior through environment variables:

```ini
CV__MODEL_PATH="src/services/cv/models/final_selected_model.pth"
CV__IMAGE_SIZE=224
CV__MIN_CONFIDENCE=45.0
CV__ENTROPY_THRESHOLD=0.45
CV__GAP_THRESHOLD=10.0
CV__PLANT_GATE_ENABLED=true
CV__PLANT_GATE_MODEL="openai/clip-vit-base-patch32"
CV__PLANT_GATE_MIN_PROB=0.55
CV__GRADCAM_ENABLED=true
CV__GRADCAM_DIR="src/services/cv/gradcam_outputs"
CV__TEMPERATURE=1.0          # <1.0 sharpens confidence, >1.0 softens it
CV__TTA_ENABLED=false        # enable test-time augmentation
CV__DEVICE="auto"            # auto, cpu, or cuda
```

---

## 📄 Structured Disease Reports

SPROUT includes a dedicated report engine (`src/services/report_generator.py`) that matches a detected or requested disease against `Knowledge_base/*.md` and returns a clean, ordered agronomic report (Overview, Severity & Risk, Key Symptoms, Immediate Actions, Treatment, Management, Spread, Conditions, Timeline, Scouting, Pathogen Biology, Disease Cycle, and Geography). In the web app, reports open in a slide-over sidebar with one-click **PDF export**.

| Endpoint | Description |
|---|---|
| `POST /api/report` | Generate a structured disease report from `Knowledge_base/` |

### Example request

```bash
curl -X POST http://localhost:8000/api/report \
  -H "Content-Type: application/json" \
  -d '{
    "disease_name": "Bacterial Spot",
    "plant": "Pepper"
  }'
```

---

## 🏋️ Training Your Own CV Model

If you want to retrain the disease classifier:

1. 📂 Prepare your dataset under `dataset/train` and `dataset/valid`, with one folder per class.
2. 🏃 Run the training script:

```bash
python -m src.services.cv.train
```

The best checkpoint is saved to `models/best_model.pth`.

---

## 📋 Environment Reference

| Variable | Purpose |
|---|---|
| `QDRANT__URL` | Qdrant cluster URL |
| `QDRANT__API_KEY` | Qdrant API key |
| `QDRANT__COLLECTION_NAME` | Collection name for disease vectors |
| `QDRANT__UPLOAD_BATCH_SIZE` | Batch size for Qdrant index uploads |
| `QDRANT__DATA_JSON_PATH` | Path to disease knowledge JSON data |
| `HUGGINGFACE__MODEL_NAME` | Sentence-Transformers embedding model (`intfloat/multilingual-e5-large`) |
| `HUGGINGFACE__MODEL_DIMENSIONS` | Embedding dimension (`1024`) |
| `GROQ__API_KEY` | Groq API key (used for LLM chat & Whisper STT) |
| `GROQ__MODEL` | Groq LLM model name |
| `GROQ__TEMPERATURE` | LLM sampling temperature |
| `GROQ__MAX_TOKENS` | Max tokens in LLM response |
| `LANGSMITH__API_KEY` | LangSmith API key |
| `LANGSMITH__TRACING` | Enable/disable async LangSmith tracing |
| `LANGSMITH__PROJECT` | LangSmith project name |
| `CV__MODEL_PATH` | Path to CV checkpoint (`src/services/cv/models/final_selected_model.pth`) |
| `CV__NUM_CLASSES` | Number of plant-disease classes (`38`) |
| `CV__IMAGE_SIZE` | Input image resolution (`224`) |
| `CV__MIN_CONFIDENCE` | Minimum top-1 confidence (%) to accept a prediction |
| `CV__ENTROPY_THRESHOLD` | Max normalized entropy threshold for reliable predictions |
| `CV__GAP_THRESHOLD` | Min top-1 vs. top-2 confidence gap (percentage points) |
| `CV__PLANT_GATE_ENABLED` | Enable/disable CLIP zero-shot plant-leaf validator |
| `CV__PLANT_GATE_MODEL` | HuggingFace CLIP model ID (`openai/clip-vit-base-patch32`) |
| `CV__PLANT_GATE_MIN_PROB` | Minimum CLIP probability to accept an image as a plant leaf |
| `CV__GRADCAM_ENABLED` | Enable/disable server-side Grad-CAM output generation |
| `CV__GRADCAM_DIR` | Output directory for saved Grad-CAM overlays |
| `CV__TEMPERATURE` | Softmax temperature for CV confidence calibration |
| `CV__TTA_ENABLED` | Enable/disable test-time augmentation |
| `CV__DEVICE` | Inference device (`auto`, `cpu`, or `cuda`) |
