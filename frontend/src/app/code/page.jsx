"use client";
import { useState } from "react";

const API = "http://127.0.0.1:8000/code";

export default function CodeStudio() {
  const [url, setUrl] = useState("");
  const [files, setFiles] = useState([]);
  const [path, setPath] = useState("");
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(extra, options) {
    setBusy(true); setStatus("Working..."); setResult(null);
    try {
      const res = await fetch(API + extra, options);
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request rejected.");
      setStatus("");
      return data;
    } catch (err) { setStatus(err.message); }
    finally { setBusy(false); }
  }
  async function load(e) {
    e.preventDefault();
    const list = await call(`/files?url=${encodeURIComponent(url)}`);
    if (!list) return;
    setFiles(list); setPath(list[0] || "");
    if (!list.length) setStatus("No supported code files found.");
  }
  async function run(task) {
    const data = await call("", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, path, task }) });
    if (data) setResult(data);
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Code Studio</h1>
      <form onSubmit={load} className="panel flex flex-wrap gap-2">
        <input className="field flex-1" type="url" value={url} onChange={(e) => { setUrl(e.target.value); setFiles([]); setResult(null); }} placeholder="https://github.com/owner/repository" aria-label="Repository link" required />
        <button className="btn" disabled={busy}>Load files</button>
      </form>
      {files.length > 0 && (
        <section className="panel flex flex-wrap gap-2">
          <select className="field flex-1" value={path} onChange={(e) => { setPath(e.target.value); setResult(null); }} aria-label="File">
            {files.map((f) => <option key={f}>{f}</option>)}
          </select>
          {[["review", "Review"], ["explain", "Explain"], ["tests", "Write tests"]].map(([task, label]) => (
            <button key={task} className="btn" disabled={busy} onClick={() => run(task)}>{label}</button>
          ))}
        </section>
      )}
      <p role="status">{status}</p>
      {result && (
        <>
          <article className="panel whitespace-pre-wrap break-words">{result.answer}</article>
          <pre className="panel overflow-x-auto text-sm">{result.code}</pre>
        </>
      )}
    </>
  );
}
