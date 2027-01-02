"use client";
import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/tasks";

// Sends one HTTP request to FastAPI and returns the JSON reply.
async function send(path = "", method = "GET", body) {
  const res = await fetch(API + path, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Server said ${res.status}`);
  return res.json();
}

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const fail = () => setError("Could not reach the server, so that did not save. Check the backend is running, then refresh.");

  useEffect(() => {
    async function load() {
      // Move Phase 1 browser tasks into the database once. The server ignores repeats.
      const old = JSON.parse(localStorage.getItem("aurora.tasks") || "[]");
      for (const t of [...old].reverse()) await send("", "POST", t);
      localStorage.removeItem("aurora.tasks");
      setTasks(await send());
    }
    load().catch(fail);
  }, []);

  return {
    tasks, error,
    add: async (title, priority, due = null) => {
      try {
        const task = await send("", "POST", { id: crypto.randomUUID(), title, priority, due, done: false });
        setTasks((t) => [task, ...t]);
        return true;
      } catch { fail(); }
    },
    update: async (id, changes) => {
      try {
        const task = await send(`/${id}`, "PATCH", changes);
        setTasks((t) => t.map((x) => (x.id === id ? task : x)));
      } catch { fail(); }
    },
    remove: async (id) => {
      try {
        await send(`/${id}`, "DELETE");
        setTasks((t) => t.filter((x) => x.id !== id));
      } catch { fail(); }
    },
  };
}
