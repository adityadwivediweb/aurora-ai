from contextlib import asynccontextmanager
from typing import Literal
from uuid import UUID

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .database import create_tables, query

Priority = Literal["High", "Medium", "Low"]


class Task(BaseModel):  # Pydantic rejects bad input before it reaches the database
    id: UUID
    title: str = Field(min_length=1, max_length=200)
    priority: Priority = "Medium"
    done: bool = False


class Changes(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    done: bool | None = None


@asynccontextmanager
async def lifespan(app):
    create_tables()
    yield


app = FastAPI(title="Aurora API", lifespan=lifespan)
# Only our frontend's address may call this API from a browser.
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"],
                   allow_methods=["*"], allow_headers=["*"])


@app.get("/tasks")
def list_tasks():
    return query("SELECT * FROM tasks ORDER BY created_at DESC")


@app.post("/tasks")
def add_task(t: Task):
    query("INSERT INTO tasks (id, title, priority, done) VALUES (%s,%s,%s,%s) ON CONFLICT (id) DO NOTHING",
          (t.id, t.title, t.priority, t.done))
    return query("SELECT * FROM tasks WHERE id=%s", (t.id,))[0]


@app.patch("/tasks/{task_id}")
def change_task(task_id: UUID, c: Changes):
    rows = query("UPDATE tasks SET title=COALESCE(%s,title), done=COALESCE(%s,done) WHERE id=%s RETURNING *",
                 (c.title, c.done, task_id))
    if not rows:
        raise HTTPException(404, "Task not found")
    return rows[0]


@app.delete("/tasks/{task_id}")
def delete_task(task_id: UUID):
    if not query("DELETE FROM tasks WHERE id=%s RETURNING id", (task_id,)):
        raise HTTPException(404, "Task not found")
    return {"ok": True}
