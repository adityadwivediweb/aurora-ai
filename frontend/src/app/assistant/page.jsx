"use client";
import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";

export default function Assistant() {
  const { add, error } = useTasks();
  const [text, setText] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(e) {
    e.preventDefault();
    setBusy(true); setIdeas([]); setStatus("Thinking...");
    try {
      const res = await fetch("http://127.0.0.1:8000/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, today: new Date().toLocaleDateString("en-CA") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request rejected.");
      setIdeas(data);
      setStatus("Check these, then add the ones you want.");
    } catch (err) { setStatus(err.message); }
    setBusy(false);
  }
  async function approve(idea) {
    if (await add(idea.title, idea.priority, idea.due)) {
      setIdeas((list) => list.filter((x) => x !== idea));
      setStatus("Added to your tasks.");
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold">AI Assistant</h1>
      <form onSubmit={ask} className="panel flex flex-wrap gap-2">
        <input className="field flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Revise Physiology tomorrow" aria-label="Your request" maxLength={1000} required />
        <button className="btn" disabled={busy}>Suggest tasks</button>
      </form>
      <p role="status">{error || status}</p>
      {ideas.length > 1 && <button className="btn" onClick={async () => { for (const i of ideas) await approve(i); }}>Add all {ideas.length}</button>}
      {ideas.map((i, n) => (
        <div key={n} className="panel flex flex-wrap items-center justify-between gap-3">
          <span>{i.title} ({i.priority}{i.due ? `, due ${i.due}` : ""})</span>
          <button className="btn" onClick={() => approve(i)}>Add</button>
        </div>
      ))}
    </>
  );
}
