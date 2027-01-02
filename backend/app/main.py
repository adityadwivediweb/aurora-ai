from contextlib import asynccontextmanager
from datetime import date
from typing import Literal
from uuid import UUID

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .ai import suggest_tasks
from .database import create_tables, query
from .research import run_research
from .documents import router as documents_router
from .skilltwin import router as skilltwin_router
from .code import router as code_router

Priority = Literal["High", "Medium", "Low"]


class Task(BaseModel):  # Pydantic rejects bad input before it reaches the database
    id: UUID
    title: str = Field(min_length=1, max_length=200)
    priority: Priority = "Medium"
    done: bool = False
    due: date | None = None


class Changes(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    done: bool | None = None
    due: date | None = None


@asynccontextmanager
async def lifespan(app):
    create_tables()
    yield


app = FastAPI(title="Aurora API", lifespan=lifespan)
# Only our frontend's address may call this API from a browser.
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"],
                   allow_methods=["*"], allow_headers=["*"])


app.include_router(documents_router)
app.include_router(skilltwin_router)
app.include_router(code_router)


@app.get("/tasks")
def list_tasks():
    return query("SELECT * FROM tasks ORDER BY created_at DESC")


@app.post("/tasks")
def add_task(t: Task):
    query("INSERT INTO tasks (id, title, priority, done, due) VALUES (%s,%s,%s,%s,%s) ON CONFLICT (id) DO NOTHING",
          (t.id, t.title, t.priority, t.done, t.due))
    return query("SELECT * FROM tasks WHERE id=%s", (t.id,))[0]


@app.patch("/tasks/{task_id}")
def change_task(task_id: UUID, c: Changes):
    rows = query("UPDATE tasks SET title=COALESCE(%s,title), done=COALESCE(%s,done), due=CASE WHEN %s THEN %s::date ELSE due END WHERE id=%s RETURNING *",
                 (c.title, c.done, "due" in c.model_fields_set, c.due, task_id))
    if not rows:
        raise HTTPException(404, "Task not found")
    return rows[0]


@app.delete("/tasks/{task_id}")
def delete_task(task_id: UUID):
    if not query("DELETE FROM tasks WHERE id=%s RETURNING id", (task_id,)):
        raise HTTPException(404, "Task not found")
    return {"ok": True}


class Goal(BaseModel):
    id: UUID
    title: str = Field(min_length=1, max_length=200)
    student: Literal["UPSC", "MBBS"]
    deadline: date


@app.get("/goals")
def list_goals():
    return query("SELECT * FROM goals ORDER BY deadline")


@app.post("/goals")
def add_goal(g: Goal):
    query("INSERT INTO goals (id, title, student, deadline) VALUES (%s,%s,%s,%s) ON CONFLICT (id) DO NOTHING",
          (g.id, g.title, g.student, g.deadline))
    return g


@app.delete("/goals/{goal_id}")
def delete_goal(goal_id: UUID):
    if not query("DELETE FROM goals WHERE id=%s RETURNING id", (goal_id,)):
        raise HTTPException(404, "Goal not found")
    return {"ok": True}


class Message(BaseModel):
    text: str = Field(min_length=1, max_length=1000)
    today: date


@app.post("/assistant")
def assistant(m: Message):  # only suggests; nothing is saved until you approve it
    try:
        return suggest_tasks(m.text, m.today)
    except KeyError:
        raise HTTPException(503, "Add GEMINI_API_KEY to backend/.env and restart the backend.")
    except Exception as e:
        print("AI error:", type(e).__name__, e)
        raise HTTPException(502, "The AI request failed. The backend terminal shows why.")


class Topic(BaseModel):
    topic: str = Field(min_length=2, max_length=1000)
    history: list[str] = Field(default=[], max_length=6)


@app.get("/research")
def list_research():
    return query("SELECT * FROM research ORDER BY created_at DESC LIMIT 20")


@app.post("/research")
def new_research(t: Topic):
    try:
        return run_research(t.topic, t.history)
    except KeyError as e:
        raise HTTPException(503, f"Missing {e} (check backend/.env and restart).")
    except Exception as e:
        print("Research error:", type(e).__name__, e)
        raise HTTPException(502, "Research failed. The backend terminal shows why.")


@app.delete("/research/{research_id}")
def delete_research(research_id: int):
    query("DELETE FROM research WHERE id=%s", (research_id,))
    return {"ok": True}
