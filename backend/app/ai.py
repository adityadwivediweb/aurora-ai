import json
import os
import time

import httpx
from pydantic import BaseModel, Field, TypeAdapter
from datetime import date
from typing import Literal


class Suggestion(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    priority: Literal["High", "Medium", "Low"]
    due: date | None = None


# The only file that knows about Gemini, so the provider is easy to change.
def generate(prompt: str, as_json: bool = False) -> str:
    key = os.environ["GEMINI_API_KEY"]
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    for attempt in range(3):
        res = httpx.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            headers={"x-goog-api-key": key},
            json={"contents": [{"parts": [{"text": prompt}]}],
                  "generationConfig": {"responseMimeType": "application/json" if as_json else "text/plain"}},
            timeout=60,
        )
        if res.status_code != 503 or attempt == 2:
            break
        time.sleep(2 * (attempt + 1))  # Google is busy: wait, then retry
    res.raise_for_status()
    return res.json()["candidates"][0]["content"]["parts"][0]["text"]


def suggest_tasks(text: str, today: date):
    reply = generate(
        f"Today is {today:%A} {today}. You are a planner. Follow the request exactly: its subjects, "
        "number of days, dates, hours and order. Do not add other topics. Make up to 30 tasks; for a "
        "multi-day plan cover every day. Put any time or duration in the title. "
        "Reply with a JSON array of objects with title (under 150 characters), priority (High, Medium "
        f"or Low) and due (YYYY-MM-DD or null).\nRequest: {text}", as_json=True)
    return TypeAdapter(list[Suggestion]).validate_python(json.loads(reply))[:30]
