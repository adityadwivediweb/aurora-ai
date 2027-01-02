import json
import os

import httpx
from pydantic import BaseModel, Field, TypeAdapter
from datetime import date
from typing import Literal


class Suggestion(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    priority: Literal["High", "Medium", "Low"]
    due: date | None = None


# The only file that knows about Gemini, so the provider is easy to change.
def suggest_tasks(text: str, today: date):
    key = os.environ["GEMINI_API_KEY"]
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    prompt = (f"Today is {today:%A} {today}. Turn this request into 1 to 7 short study or life tasks. "
              "Reply with a JSON array of objects with title, priority (High, Medium or Low) "
              f"and due (YYYY-MM-DD or null).\nRequest: {text}")
    res = httpx.post(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        headers={"x-goog-api-key": key},
        json={"contents": [{"parts": [{"text": prompt}]}],
              "generationConfig": {"responseMimeType": "application/json"}},
        timeout=60,
    )
    res.raise_for_status()
    reply = res.json()["candidates"][0]["content"]["parts"][0]["text"]
    return TypeAdapter(list[Suggestion]).validate_python(json.loads(reply))[:7]
