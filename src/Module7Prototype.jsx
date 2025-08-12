import { useEffect, useMemo, useRef, useState } from "react";
import { SCRIPT_V26 } from "./script_v26.js";

const USE_LIVE = import.meta.env.VITE_USE_LIVE_AI === 'true';

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => { try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : initialValue; } catch { return initialValue; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}
function download(filename, text) { const blob = new Blob([text], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=filename; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); }
function classNames(...c){return c.filter(Boolean).join(' ');}

function Hero({ src, alt, caption }){ return (<figure className="hero not-prose"><img src={src} alt={alt}/>{caption&&<figcaption className="px-4 py-2 text-xs text-neutral-600">{caption}</figcaption>}</figure>); }
function Section({ children, title, hero }){ return (<section aria-labelledby={title?.replace(/\s+/g, "-").toLowerCase()} className="max-w-5xl mx-auto p-4 md:p-8">{hero}{title && (<h2 id={title?.replace(/\s+/g, "-").toLowerCase()} className="text-2xl md:text-3xl font-semibold tracking-tight mb-4">{title}</h2>)}<div className="prose prose-neutral max-w-none">{children}</div></section>); }
function ResponseBox({ id, label, value, onChange, rows=6, onAskInline }){ const inputId = `${id}-textarea`; return (<div className="my-4" aria-live="polite"><div className="flex items-center justify-between gap-2"><label htmlFor={inputId} className="block text-sm font-medium">{label}</label>{onAskInline && <button type="button" className="px-2 py-1 rounded-lg border text-xs" onClick={()=>onAskInline(`Can you help me complete the '${label}' exercise?`)}>Ask trainer about this</button>}</div><textarea id={inputId} value={value} onChange={(e)=>onChange(e.target.value)} rows={rows} className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"/></div>); }
function Stepper({ steps, current, setCurrent }){ const percent = Math.round(((current + 1) / steps.length) * 100); return (<div className="sticky top-0 z-10 bg-neutral-50/80 backdrop-blur border-b"><div className="max-w-5xl mx-auto p-4 flex items-center justify-between gap-4"><div className="flex items-center gap-3 text-sm"><span className="font-medium">Step {current + 1} of {steps.length}</span><span aria-hidden="true">•</span><span className={USE_LIVE ? 'text-green-700' : 'text-neutral-500'}>{USE_LIVE ? 'Live trainer enabled' : 'Demo trainer'}</span></div><div className="flex items-center gap-2"><button type="button" className="px-3 py-2 rounded-xl border disabled:opacity-50" onClick={()=>setCurrent((c)=>Math.max(0,c-1))} disabled={current===0}>Back</button><button type="button" className="px-3 py-2 rounded-xl border" onClick={()=>setCurrent((c)=>Math.min(steps.length-1,c+1))}>Next</button></div></div><div className="w-full bg-neutral-200 h-1"><div className="h-1 bg-neutral-800" style={{ width: `${percent}%` }} aria-hidden="true"/></div></div>); }
function Timer({ seconds=300 }){ const [remaining,setRemaining]=useState(seconds); const [running,setRunning]=useState(false); const ref=useRef(null); useEffect(()=>{ if(!running) return; ref.current=setInterval(()=>setRemaining(r=>{ if(r<=1){clearInterval(ref.current); return 0;} return r-1;}),1000); return ()=>clearInterval(ref.current); },[running]); const mm=String(Math.floor(remaining/60)).padStart(2,'0'); const ss=String(remaining%60).padStart(2,'0'); return (<div className="flex items-center gap-3 my-3"><div className="text-xl font-mono">{mm}:{ss}</div><button className="px-3 py-2 rounded-lg border" onClick={()=>setRunning(true)} disabled={running||remaining===0}>Start</button><button className="px-3 py-2 rounded-lg border" onClick={()=>setRunning(false)} disabled={!running}>Pause</button><button className="px-3 py-2 rounded-lg border" onClick={()=>{setRunning(false); setRemaining(seconds);}}>Reset</button></div>); }
function ChatPanel({ open, onClose, sectionKey, quickPrompts=[], onAsk, messages }){ return (<aside className={classNames("fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white border-l shadow-soft transform transition-transform", open?"translate-x-0":"translate-x-full")} role="dialog" aria-label="AI Trainer chat panel"><div className="h-full flex flex-col"><div className="p-4 border-b flex items-center justify-between"><div><h3 className="text-lg font-semibold">Ask the AI Trainer</h3><div className="text-xs mt-1">{import.meta.env.VITE_USE_LIVE_AI==='true' ? 'Live mode' : 'Demo (mocked) mode'}</div></div><button className="px-3 py-2 rounded-lg border" onClick={onClose} aria-label="Close chat">Close</button></div><div className="p-3 border-b"><div className="text-xs text-neutral-600">Section: <span className="font-medium">{sectionKey}</span></div>{quickPrompts.length>0 && (<div className="mt-2 flex flex-wrap gap-2">{quickPrompts.map((p,i)=>(<button key={i} className="px-2 py-1 rounded-full border text-xs" onClick={()=>onAsk(p)}>{p}</button>))}</div>)}</div><div className="flex-1 overflow-auto p-4 space-y-3" aria-live="polite">{messages.map((m,i)=>(<div key={i} className={classNames("rounded-xl p-3 border max-w-[85%]", m.role==='user'?"ml-auto bg-neutral-50":"mr-auto bg-white")}> <div className="text-xs text-neutral-500 mb-1">{m.role==='user'?'You':'AI Trainer'}</div><div className="text-sm whitespace-pre-wrap">{m.content}</div></div>))}</div><ChatInput onAsk={onAsk}/></div></aside>); }
function ChatInput({ onAsk }){ const [text,setText]=useState(""); return (<form className="p-3 border-t flex items-center gap-2" onSubmit={(e)=>{e.preventDefault(); if(!text.trim()) return; onAsk(text.trim()); setText("");}} aria-label="Chat input"><label htmlFor="chat-input" className="sr-only">Ask a question</label><input id="chat-input" className="flex-1 border rounded-lg px-3 py-2" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Ask a question…"/><button type="submit" className="px-3 py-2 rounded-lg border">Send</button></form>); }
function mockAnswer(sectionKey, question){ return 'Okay — let’s think about the next small step.'; }

export default function Module7Prototype(){
  const [travelReflections, setTravelReflections] = usePersistentState('m7.travelReflections','');
  const [travelWorksheet, setTravelWorksheet] = usePersistentState('m7.travelWorksheet','');
  const [travelQuestions, setTravelQuestions] = usePersistentState('m7.travelQuestions','');
  const [educationReflections, setEducationReflections] = usePersistentState('m7.educationReflections','');
  const [educationWorksheet, setEducationWorksheet] = usePersistentState('m7.educationWorksheet','');
  const [educationQuestions, setEducationQuestions] = usePersistentState('m7.educationQuestions','');
  const [hobbiesReflections, setHobbiesReflections] = usePersistentState('m7.hobbiesReflections','');
  const [hobbiesBrainstorm, setHobbiesBrainstorm] = usePersistentState('m7.hobbiesBrainstorm','');
  const [hobbyPortfolioInput, setHobbyPortfolioInput] = usePersistentState('m7.hobbyPortfolioInput','');
  const [current, setCurrent] = usePersistentState('m7.currentStep',0);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = usePersistentState('m7.chatMessages', []);

  const sections = useMemo(()=>[
    { key:'intro', title:'Module 7 – Enjoying Your Time, Your Way', hero:<Hero src="/images/hero-framing.png" alt="Countryside sunrise through a window" caption="Your time, your way." />, content:(<p>Welcome.</p>) },
    { key:'framing', title:'Framing the Topic', hero:<Hero src="/images/hero-framing.png" alt="Countryside sunrise" caption="Balance structure and spontaneity." />, content:(<p>Framing content…</p>) },
    { key:'travel', title:'Travel and Holidays', hero:<Hero src="/images/hero-travel.png" alt="Coastal view" caption="Small adventures count." />, content:(<p>Travel content…</p>) },
    { key:'education', title:'Continuing Education', hero:<Hero src="/images/hero-education.png" alt="Calm countryside" caption="Keep learning, keep curious." />, content:(<p>Education content…</p>) },
    { key:'hobbies', title:'Hobbies and Leisure Pursuits', hero:<Hero src="/images/hero-hobbies.png" alt="Train window with mountains" caption="Explore, try, play, repeat." />, content:(<p>Hobbies content…</p>) },
    { key:'entertainment', title:'Entertainment', hero:<Hero src="/images/hero-entertainment.png" alt="Coastal sunset" caption="Fun for fun’s sake." />, content:(<p>Entertainment content…</p>) },
    { key:'full-script', title:'Full Trainer Script (v2.6) — Verbatim', hero={null}, content:(<article className="prose prose-neutral max-w-none whitespace-pre-wrap">{SCRIPT_V26}</article>) },
  ], []);

  const percent = Math.round(((current + 1) / sections.length) * 100);

  async function onAsk(sectionKey, text){
    setChatOpen(true);
    setMessages(prev=>[...prev,{ role:'user', content:`[${sectionKey}] ${text}`, t:Date.now(), sec:sectionKey }]);
    const reply = 'Okay — let’s think about the next small step.';
    setTimeout(()=>setMessages(prev=>[...prev,{ role:'assistant', content: reply, t:Date.now(), sec:sectionKey }]), 200);
  }

  return (<main id="main" className="min-h-screen text-neutral-900">
    <header className="max-w-5xl mx-auto p-4 md:p-8" role="banner">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Retirement Lifestyle — Module 7 (Photo Banners)</h1>
      <p className="mt-2 text-sm">Demo trainer (no key needed)</p>
    </header>
    <nav className="max-w-5xl mx-auto p-4 md:p-8 flex items-center justify-between">
      <button type="button" className="px-4 py-2 rounded-xl border disabled:opacity-50">Back</button>
      <div className="text-xs text-neutral-600">{percent}% complete</div>
      <button type="button" className="px-4 py-2 rounded-xl border">Next</button>
    </nav>
  </main>);
}
