"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTasks } from "@/hooks/useTasks";
import { NAV } from "@/lib/nav";

// Add your own: "name you say": "address". Only these can be opened.
const APPS = {
  whatsapp: "https://web.whatsapp.com",
  youtube: "https://www.youtube.com",
  gmail: "https://mail.google.com",
  google: "https://www.google.com",
  github: "https://github.com",
  "physics wallah": "https://www.pw.live",
  pw: "https://www.pw.live",
};

const openTab = (url) => window.open(url, "_blank", "noopener,noreferrer");

export default function Command() {
  const router = useRouter();
  const { add, error } = useTasks();
  const [text, setText] = useState("");
  const [reply, setReply] = useState("");

  async function run(e) {
    e.preventDefault();
    const command = text.trim().replace(/[.!?]+$/, "");
    const lower = command.toLowerCase().replace("whats app", "whatsapp").replace("you tube", "youtube");
    let m;
    if ((m = lower.match(/^open (.+)$/))) {
      const page = NAV.find((n) => n.label.toLowerCase() === m[1]);
      if (Object.hasOwn(APPS, m[1])) { openTab(APPS[m[1]]); setReply(`Opening ${m[1]}.`); }
      else if (page) router.push(`/${page.slug}`);
      else setReply(`I don’t know “${m[1]}” yet.`);
    } else if ((m = command.match(/^add task (.+)$/i))) {
      if (await add(m[1].slice(0, 200), "Medium")) setReply(`Added task: ${m[1]}`);
    } else if ((m = command.match(/^search (.+)$/i))) {
      openTab(`https://www.google.com/search?q=${encodeURIComponent(m[1])}`);
      setReply(`Searching for ${m[1]}.`);
    } else if ((m = command.match(/^play (.+)$/i))) {
      openTab(`https://www.youtube.com/results?search_query=${encodeURIComponent(m[1])}`);
      setReply(`Showing YouTube results for ${m[1]}.`);
    } else {
      setReply("Try: open whatsapp, add task revise anatomy, search polity notes, play lofi music.");
    }
  }

  function listen() {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return setReply("Voice input is not supported in this browser. Try Chrome or Edge.");
    const mic = new Speech();
    mic.lang = "en-IN";
    mic.onresult = (e) => { setText(e.results[0][0].transcript); setReply("Check the words, then press Run."); };
    mic.onerror = () => setReply("I couldn’t hear that. Check microphone permission.");
    setReply("Listening...");
    mic.start();
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Command</h1>
      <form onSubmit={run} className="panel flex flex-wrap gap-2">
        <input autoFocus className="field flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="open whatsapp" aria-label="Command" required />
        <button type="button" className="field" onClick={listen}>Speak</button>
        <button className="btn">Run</button>
      </form>
      <p role="status">{error || reply}</p>
    </>
  );
}
