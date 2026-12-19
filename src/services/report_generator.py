"""Generate structured plant disease reports from Knowledge_base Markdown files."""

import argparse
from datetime import datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path
import re
from typing import Any, Dict, List, Optional

KB_DIR = Path(__file__).resolve().parents[2] / "Knowledge_base"

SECTION_LABELS: Dict[str, str] = {
    "definition": "Overview & Definition",
    "danger": "Severity & Risk",
    "symptoms": "Key Symptoms",
    "spread": "How It Spreads",
    "conditions": "Favorable Conditions",
    "timeline": "Timeline & Progression",
    "pathogen": "Pathogen Biology",
    "cycle": "Disease Cycle",
    "actions": "Immediate Actions",
    "treatment": "Treatment & Cultural Control",
    "management": "Chemical & Ongoing Management",
    "scouting": "Field Scouting & Monitoring",
    "geography": "Geographic Distribution",
}

PREFERRED_ORDER = [
    "definition",
    "danger",
    "symptoms",
    "actions",
    "treatment",
    "management",
    "spread",
    "conditions",
    "timeline",
    "scouting",
    "pathogen",
    "cycle",
    "geography",
]


def _normalize(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (text or "").lower()).strip()


def _similarity(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    tokens_a = set(a.split())
    tokens_b = set(b.split())
    overlap = len(tokens_a & tokens_b) / max(len(tokens_a | tokens_b), 1)
    seq = SequenceMatcher(None, a, b).ratio()
    return (overlap * 0.65 + seq * 0.35) * 100.0


def _parse_markdown_file(md_path: Path) -> Dict[str, Any]:
    raw = md_path.read_text(encoding="utf-8")
    lines = raw.splitlines()

    title = md_path.stem.replace("_", " ").title()
    pathogen = ""
    disease_type = ""
    host = ""

    raw_sections: Dict[str, List[str]] = {}
    current_key: Optional[str] = None

    for line in lines:
        stripped = line.strip()
        if stripped.startswith("# ") and not stripped.startswith("## "):
            title = stripped[2:].strip()
            continue

        if stripped.startswith("## "):
            current_key = stripped[3:].strip().lower()
            raw_sections.setdefault(current_key, [])
            continue

        if current_key is None:
            m_pathogen = re.match(r"\*\*Pathogen:\*\*\s*(.+)", stripped, re.IGNORECASE)
            if m_pathogen:
                pathogen = m_pathogen.group(1).strip()
                continue
            m_type = re.match(r"\*\*Type:\*\*\s*(.+)", stripped, re.IGNORECASE)
            if m_type:
                disease_type = m_type.group(1).strip()
                continue
            m_host = re.match(r"\*\*Host:\*\*\s*(.+)", stripped, re.IGNORECASE)
            if m_host:
                host = m_host.group(1).strip()
                continue
        else:
            if stripped:
                # Skip boilerplate intro line ("This section is about ...")
                if stripped.lower().startswith("this section is about"):
                    continue
                raw_sections[current_key].append(stripped)

    ordered_keys = [k for k in PREFERRED_ORDER if k in raw_sections] + [
        k for k in raw_sections.keys() if k not in PREFERRED_ORDER
    ]

    sections: List[Dict[str, str]] = []
    for key in ordered_keys:
        content = "\n\n".join(raw_sections[key]).strip()
        if not content:
            continue
        sections.append(
            {
                "key": key,
                "heading": SECTION_LABELS.get(key, key.replace("_", " ").title()),
                "content": content,
            }
        )

    return {
        "title": title,
        "pathogen": pathogen,
        "type": disease_type,
        "host": host,
        "source_file": md_path.name,
        "sections": sections,
    }


def find_knowledge_file(
    disease_name: str,
    plant: Optional[str] = None,
    kb_dir: Path = KB_DIR,
) -> Path:
    """Find the best matching Markdown file inside Knowledge_base for the given disease & plant."""
    md_files = sorted(kb_dir.glob("*.md"))
    if not md_files:
        raise FileNotFoundError(f"No markdown files found in {kb_dir}")

    target_full = _normalize(f"{disease_name} {plant or ''}")
    target_disease = _normalize(disease_name)
    target_plant = _normalize(plant or "")

    best_path: Optional[Path] = None
    best_score = -1.0

    for md_path in md_files:
        first_line = ""
        try:
            with md_path.open("r", encoding="utf-8") as handle:
                for line in handle:
                    if line.strip().startswith("# "):
                        first_line = line.strip()[2:].strip()
                        break
        except Exception:
            continue

        norm_title = _normalize(first_line)
        norm_stem = _normalize(md_path.stem)

        # Exact title match gets immediate priority
        if norm_title and (norm_title == target_disease or norm_title == target_full):
            return md_path

        score_title = _similarity(target_full, norm_title) if norm_title else 0.0
        score_stem = _similarity(target_full, norm_stem)
        score_disease = _similarity(target_disease, norm_title or norm_stem)
        score = max(score_title, score_stem, score_disease * 0.95)

        # Bonus if the plant name explicitly matches the file title or filename
        if target_plant and (target_plant in norm_title or target_plant in norm_stem):
            score += 12.0

        if score > best_score:
            best_score = score
            best_path = md_path

    if best_path is None or best_score < 45.0:
        raise FileNotFoundError(
            f"Could not find a matching Knowledge_base report for '{disease_name}' ({plant or 'any plant'})."
        )
    return best_path


def generate_disease_report(
    disease_name: str,
    plant: Optional[str] = None,
    kb_dir: Path = KB_DIR,
) -> Dict[str, Any]:
    """Build a structured disease report dictionary from the matching Knowledge_base .md file."""
    if not disease_name or not disease_name.strip():
        raise ValueError("disease_name is required")

    md_path = find_knowledge_file(disease_name=disease_name, plant=plant, kb_dir=kb_dir)
    parsed = _parse_markdown_file(md_path)
    parsed["plant"] = plant or parsed.get("host", "")
    parsed["generated_at"] = datetime.now(timezone.utc).isoformat()
    return parsed


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate a structured crop disease report from Knowledge_base")
    parser.add_argument("--disease", required=True, help="Disease name (e.g. 'Bacterial Spot - Pepper')")
    parser.add_argument("--plant", default=None, help="Optional plant name (e.g. 'Pepper')")
    args = parser.parse_args()

    report = generate_disease_report(disease_name=args.disease, plant=args.plant)
    print(f"# {report['title']} ({report['source_file']})")
    print(f"Pathogen: {report['pathogen']} | Type: {report['type']} | Host: {report['host']}")
    print(f"Sections: {[s['heading'] for s in report['sections']]}")


if __name__ == "__main__":
    main()
