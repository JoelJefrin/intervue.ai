"""
All calls to the LLM go through here. Keeping this in one place means the
rest of the app never has to know about prompt wording or API details -
routers just call generate_question(), evaluate_answer(), generate_report().

This version calls a local Ollama server instead of a paid API - no API
key, no per-token cost. Install Ollama and pull a model first:

    ollama pull llama3.1

Swap OLLAMA_MODEL in .env for any model you've pulled (mistral, qwen2.5,
phi3, etc). Smaller models are faster but follow the "return only JSON"
instruction less reliably - if you see JSON parsing errors, try a larger
model or one of the "-instruct" variants.
"""
import json
import re
import httpx
from app.config import OLLAMA_URL, OLLAMA_MODEL

OLLAMA_CHAT_URL = f"{OLLAMA_URL}/api/chat"


def _extract_json(text: str) -> dict:
    """Local models don't always follow 'return only JSON' as reliably as
    a hosted frontier model does, so this is more forgiving than a strict
    parse: strip code fences, then grab the substring between the first
    '{' and the last '}'."""
    cleaned = re.sub(r"```json|```", "", text).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1:
        raise ValueError(f"No JSON object found in model output: {text!r}")
    return json.loads(cleaned[start : end + 1])


async def _call_ollama(system: str, user: str) -> dict:
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "stream": False,
        "format": "json",
    }
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            resp = await client.post(OLLAMA_CHAT_URL, json=payload)
    except httpx.ConnectError as e:
        raise RuntimeError(
            "Couldn't reach Ollama at "
            f"{OLLAMA_URL}. Is it installed and running? Start it with "
            "`ollama serve` (or open the Ollama app), and make sure you've "
            f"pulled the model with `ollama pull {OLLAMA_MODEL}`."
        ) from e

    if resp.status_code != 200:
        raise RuntimeError(f"Ollama returned {resp.status_code}: {resp.text}")

    data = resp.json()
    content = data.get("message", {}).get("content", "")
    return _extract_json(content)


async def generate_question(role: str, interview_type: str, difficulty: str,
                             question_number: int, total_questions: int,
                             covered_topics: list, weak_topics: list) -> dict:
    system = (
        f"You are an expert {interview_type} interviewer for a {role} candidate. "
        "You ask exactly one interview question at a time and adapt to the candidate's "
        "demonstrated level. Return ONLY valid JSON, no markdown, no preamble, no "
        'extra commentary: {"question": "...", "topic": "..."}'
    )
    user = (
        f"Candidate role: {role}\n"
        f"Interview type: {interview_type}\n"
        f"Current difficulty: {difficulty}\n"
        f"This is question {question_number} of {total_questions}.\n"
        f"Topics already covered: {', '.join(covered_topics) or 'none yet'}\n"
        f"Weak areas so far: {', '.join(weak_topics) or 'none yet'}\n"
        "Generate the next single interview question. If there are weak areas, "
        "occasionally revisit them with a simpler angle. Keep the question concise "
        "(1-3 sentences)."
    )
    return await _call_ollama(system, user)


async def evaluate_answer(role: str, question: str, topic: str, answer: str, difficulty: str) -> dict:
    system = (
        "You are evaluating one interview answer. Score honestly on a 0-10 scale for "
        "each dimension. Return ONLY valid JSON, no markdown, no extra commentary: "
        '{"technical_correctness":0-10,"communication":0-10,"relevance":0-10,'
        '"structure":0-10,"confidence":0-10,"overall":0-10,"strengths":["..."],'
        '"weaknesses":["..."],"next_action":"deepen|related|simplify"}'
    )
    user = (
        f"Role: {role}\nQuestion: {question}\nTopic: {topic}\n"
        f"Candidate's answer: {answer}\nCurrent difficulty: {difficulty}"
    )
    return await _call_ollama(system, user)


async def generate_report(role: str, interview_type: str, covered_topics: list,
                           weak_topics: list, strong_topics: list, qa_history: list) -> dict:
    system = (
        "You are generating a final interview performance report and a 7-day "
        "preparation plan. Return ONLY valid JSON, no markdown, no extra commentary: "
        '{"overall_score":0-100,"category_scores":{"technical":0-100,"communication":0-100,'
        '"relevance":0-100,"structure":0-100,"confidence":0-100},'
        '"strengths":[{"title":"...","detail":"..."}],'
        '"weaknesses":[{"title":"...","detail":"..."}],'
        '"plan":[{"day":1,"focus":"...","tasks":["...","..."]}]} '
        "- plan must have exactly 7 entries, days 1-7."
    )
    user = (
        f"Role: {role}\nInterview type: {interview_type}\n"
        f"Topics covered: {', '.join(covered_topics)}\n"
        f"Weak topics: {', '.join(weak_topics) or 'none'}\n"
        f"Strong topics: {', '.join(strong_topics) or 'none'}\n"
        f"Per-question evaluations: {json.dumps(qa_history)}"
    )
    return await _call_ollama(system, user)
