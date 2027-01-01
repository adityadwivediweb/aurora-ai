"use client";
import { useState } from "react";
import { Pencil, Trash2, Check } from "lucide-react";

export default function Tasks({ tasks, error, add, update, remove }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [editing, setEditing] = useState(null); // { id, title }

  function submit(e) {
    e.preventDefault(); // stop the page reloading
    if (!title.trim()) return;
    add(title.trim(), priority);
    setTitle("");
  }
  function saveEdit(e) {
    e.preventDefault();
    if (editing.title.trim()) update(editing.id, { title: editing.title.trim() });
    setEditing(null);
  }

  return (
    <section className="panel space-y-3">
      <h2 className="text-lg font-semibold">Your tasks</h2>
      {error && <p role="alert" className="text-amber-300">{error}</p>}
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <input className="field flex-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" aria-label="Task title" maxLength={200} />
        <select className="field" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option>High</option><option>Medium</option><option>Low</option>
        </select>
        <button className="btn">Add task</button>
      </form>
      {tasks.length === 0 && <p className="text-slate-400">No tasks yet. Add your first one above.</p>}
      <ul className="space-y-2">
        {tasks.map((t) => (
          <li key={t.id} className="field flex flex-wrap items-center gap-3">
            <input type="checkbox" className="size-5 accent-violet-500" checked={t.done} onChange={() => update(t.id, { done: !t.done })} aria-label={`Complete ${t.title}`} />
            {editing?.id === t.id ? (
              <form onSubmit={saveEdit} className="flex flex-1 gap-2">
                <input autoFocus className="field flex-1" value={editing.title} onChange={(e) => setEditing({ id: t.id, title: e.target.value })} aria-label="Edit title" />
                <button aria-label="Save"><Check size={18} /></button>
              </form>
            ) : (
              <>
                <span className={`flex-1 break-words min-w-0 ${t.done ? "text-slate-500 line-through" : ""}`}>{t.title}</span>
                <span className="text-sm text-slate-400">{t.priority}</span>
                <input type="date" className="field text-sm" value={t.due || ""} onChange={(e) => update(t.id, { due: e.target.value || null })} aria-label={`Due date for ${t.title}`} />
                <button onClick={() => setEditing({ id: t.id, title: t.title })} aria-label="Edit"><Pencil size={16} /></button>
              </>
            )}
            <button onClick={() => window.confirm("Delete this task?") && remove(t.id)} aria-label="Delete"><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}
