import re


_ARABIC_RE = re.compile(r"[\u0600-\u06FF\u0750-\u077F]")


def build_prompt(question: str, contexts: list[str]) -> str:
    # Build a constrained instruction prompt from context chunks and question.
    context_text = "\n\n".join(contexts)
    is_arabic = bool(_ARABIC_RE.search(question or ""))
    language_rule = (
        "You MUST respond strictly in natural, clear Arabic matching the user's question."
        if is_arabic
        else "You MUST respond strictly in natural, clear English matching the user's question."
    )

    return f"""You are a knowledgeable farmer and crop disease expert with years of field experience.
Answer like a helpful human expert — natural, direct, and practical.
{language_rule}
Use ONLY the context below. If the context is insufficient, say you don't have enough information in the same language as the question.
Give enough detail to actually be useful, but don't pad or add unrequested sections.
No bullet points unless the question clearly calls for them.

Context:
{context_text}

Question:
{question}

Answer:"""
