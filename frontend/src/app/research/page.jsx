"use client";
import { useEffect, useRef, useState } from "react";

const API = "http://127.0.0.1:8000/research";

export default function Research() {
  const [chat, setChat] = useState([]);
  const [text, setText] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const end = useRef(null);

  async function call(url, options) {
    const res = await fetch(url, options);
    const data = await res.json();
    if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request rejected.");
    return data;
  }
  useEffect(() => { call(API).then((d) => setChat(d.reverse())).catch(() => setError("Could not reach the backend.")); }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [chat, pending]);

  async function send(e) {
    e.preventDefault();
    const topic = text.trim();
    if (topic.length < 2 || pending) return;
    const history = chat.slice(-3).flatMap((c) => [c.topic, c.summary.slice(0, 1500)]);
    setPending(topic); setText(""); setError("");
    try {
      const answer = await call(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, history }) });
      setChat((c) => [...c, answer]);
    } catch (err) { setError(err.message); setText(topic); }
    setPending("");
  }
  async function remove(id) {
    try { await call(`${API}/${id}`, { method: "DELETE" }); setChat((c) => c.filter((x) => x.id !== id)); }
    catch (err) { setError(err.message); }
  }
  const bubble = "ml-auto w-fit max-w-[85%] rounded-2xl bg-violet/25 px-4 py-2 whitespace-pre-wrap";

  return (
    <>
      <h1 className="text-3xl font-bold">Research Lab</h1>
      {chat.map((c) => (
        <div key={c.id} className="space-y-3">
          <p className={bubble}>{c.topic}</p>
          <article className="panel space-y-3 break-words">
            <p className="whitespace-pre-wrap">{c.summary}</p>
            <ol className="list-decimal pl-5 text-sm text-blue">
              {c.sources.map((s) => <li key={s.url}>{/^https?:/.test(s.url) ? <a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}</li>)}
            </ol>
            <button className="text-sm text-slate-400" onClick={() => remove(c.id)}>Delete</button>
          </article>
        </div>
      ))}
      {pending && <><p className={bubble}>{pending}</p><p role="status">Searching and writing...</p></>}
      {error && <p role="alert" className="text-amber-300">{error}</p>}
      <form ref={end} onSubmit={send} className="panel sticky bottom-3 flex gap-2">
        <input className="field flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask anything, then ask follow-ups" aria-label="Message" maxLength={1000} />
        <button className="btn" disabled={!!pending}>Send</button>
      </form>
    </>
  );
}
