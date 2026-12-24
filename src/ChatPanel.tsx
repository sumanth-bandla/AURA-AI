import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LoaderCircle, Mic, Plus, Send, Sparkles, Trash2, Volume2, VolumeX } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string };
type Props = { notify: (text: string) => void; onNavigate: (page: string) => void };
type SpeechResult = { [index: number]: { transcript: string }; isFinal: boolean };
type SpeechEngine = { lang: string; interimResults: boolean; onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechResult> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };

export default function ChatPanel({ notify, onNavigate }: Props) {
  const [messages, setMessages] = useState<Message[]>(() => {
    try { return JSON.parse(localStorage.getItem('aura-chat-history') || '[]') as Message[]; }
    catch { return []; }
  });
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechEngine|null>(null);
  useEffect(() => { localStorage.setItem('aura-chat-history', JSON.stringify(messages)); window.dispatchEvent(new Event('aura-chat-updated')); }, [messages]);
  useEffect(()=>{const reset=()=>{setMessages([]);setDraft('');localStorage.removeItem('aura-chat-history')};window.addEventListener('aura-new-chat',reset);return()=>window.removeEventListener('aura-new-chat',reset)},[]);
  useEffect(() => {
    const queued = localStorage.getItem('aura-chat-draft');
    if (queued) {
      localStorage.removeItem('aura-chat-draft');
      void send(queued);
    }
  }, []);

  const send = async (text = draft) => {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...messages, { role: 'user' as const, content }];
    setMessages(next);
    setDraft('');
    setBusy(true);
    try {
      const response = await fetch('/api/chat/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.slice(-20), remember }) });
      if (!response.ok) { const data=await response.json(); throw new Error(data.detail || 'AURA could not respond. Please try again.'); }
      if (!response.body) throw new Error('This browser cannot stream a reply.');
      const reader=response.body.getReader();const decoder=new TextDecoder();let buffer='';let answer='';let remembered=false;
      setMessages([...next,{role:'assistant',content:''}]);
      while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const blocks=buffer.split('\n\n');buffer=blocks.pop()||'';for(const block of blocks){const line=block.split('\n').find(part=>part.startsWith('data: '));if(!line)continue;const event=JSON.parse(line.slice(6)) as {delta?:string;error?:string;done?:boolean;remembered?:boolean};if(event.error)throw new Error(event.error);if(event.delta){answer+=event.delta;setMessages([...next,{role:'assistant',content:answer}]);}if(event.done)remembered=Boolean(event.remembered);}}
      if(remember&&remembered)notify('This conversation turn was saved to Hindsight');
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Could not reach AURA.';
      notify(detail.includes('Failed to fetch') ? 'Start the AURA API and add the provider key to backend/.env' : detail);
      setMessages(messages);
      setDraft(content);
    } finally { setBusy(false); }
  };
  const listen = () => {
    if(listening){recognitionRef.current?.stop();setListening(false);return;}
    const speechWindow = window as unknown as { SpeechRecognition?: new () => SpeechEngine; webkitSpeechRecognition?: new () => SpeechEngine };
    const Speech = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Speech) { notify('Voice input is not available in this browser.'); return; }
    try { const recognition = new Speech(); recognitionRef.current=recognition; recognition.lang = navigator.language || 'en-US'; recognition.interimResults = false; recognition.onresult = event => { const text=event.results[event.resultIndex]?.[0]?.transcript; if(text)setDraft(current=>current?`${current} ${text}`:text); }; recognition.onerror = () => { setListening(false); notify('Microphone access failed. Check browser permissions.'); }; recognition.onend = () => setListening(false); recognition.start(); setListening(true); }
    catch { setListening(false); notify('The microphone could not start. Try again.'); }
  };
  useEffect(()=>()=>{recognitionRef.current?.stop();if('speechSynthesis' in window)window.speechSynthesis.cancel()},[]);
  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) { notify('Spoken replies are not available in this browser.'); return; }
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    window.speechSynthesis.cancel(); const utterance=new SpeechSynthesisUtterance(text); utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>setSpeaking(false);setSpeaking(true);window.speechSynthesis.speak(utterance);
  };

  return <section className="chat-page"><div className="chat-heading"><p className="eyebrow"><span className="status-dot"/> YOUR THINKING SPACE</p><h1>What’s on your mind?</h1><p className="subtitle">Big question, tiny task, half-formed thought — start anywhere.</p></div><div className="chat-thread">{messages.length===0?<div className="chat-welcome"><div className="chat-orb"><Sparkles size={20}/></div><h2>Hi, I’m AURA.</h2><p>Tell me what you’re working through. We can figure it out together.</p><div className="suggestions">{['Help me plan my day','I have an idea to explore','Help me get unstuck'].map(s=><button key={s} onClick={()=>send(s)}>{s}<ArrowUpRight size={14}/></button>)}</div></div>:<div className="messages">{messages.map((item,i)=>item.role==='assistant'?<div className="assistant-message" key={i}><span className="message-icon"><Sparkles size={15}/></span><div><strong>AURA</strong><p>{item.content}</p><button className="speak-button" onClick={()=>speak(item.content)} aria-label={speaking?'Stop spoken reply':'Speak this reply'}>{speaking?<VolumeX size={13}/>:<Volume2 size={13}/>} {speaking?'Stop':'Listen'}</button></div></div>:<div className="user-message" key={i}>{item.content}</div>)}{busy&&<div className="assistant-message"><span className="message-icon"><LoaderCircle className="spin" size={15}/></span><div><strong>AURA</strong><p className="thinking-text">Thinking it through…</p></div></div>}</div>}</div><div className="composer"><textarea aria-label="Message AURA" placeholder="Share a thought, ask a question..." value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void send()}}}/><div className="composer-bottom"><span><button className="composer-tool" onClick={()=>onNavigate('My files')} aria-label="Attach a file"><Plus size={15}/></button><button className={`composer-tool ${listening?'listening':''}`} onClick={listen} aria-label={listening?'Stop voice input':'Start voice input'}><Mic size={15}/></button><label className="remember-toggle"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Save this turn to Hindsight</label><span className="composer-hint">AURA can make mistakes. You’re in control.</span></span><button className="send-button" onClick={()=>void send()} aria-label="Send message" disabled={busy||!draft.trim()}><Send size={15}/></button></div><div className="chat-controls"><span>Chat history is stored in this browser.</span><button onClick={()=>{setMessages([]);localStorage.removeItem('aura-chat-history')}}><Trash2 size={12}/> Clear conversation</button></div></div></section>;
}
