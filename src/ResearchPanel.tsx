import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Compass, ExternalLink, LoaderCircle, Search, Sparkles } from 'lucide-react';

type Source = { url: string; title: string };
export default function ResearchPanel() {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<Source[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const research = async (event: FormEvent) => {
    event.preventDefault(); const value=query.trim(); if(value.length<3||busy)return;
    setBusy(true);setError('');setAnswer('');setSources([]);
    try { const response=await fetch('/api/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:value})});const data=await response.json();if(!response.ok)throw new Error(data.detail||'Research did not complete.');setAnswer(data.answer);setSources(data.sources||[]); }
    catch(cause){setError(cause instanceof Error?cause.message:'Could not reach AURA research.');}
    finally{setBusy(false)}
  };
  return <section className="research-page"><div className="research-heading"><p className="eyebrow"><span className="status-dot"/> AURA RESEARCH</p><h1>Explore an idea.</h1><p className="subtitle">Ask a question. AURA will look for current sources and bring back a grounded summary.</p></div><form className="research-search" onSubmit={research}><Search size={18}/><input aria-label="Research question" value={query} onChange={event=>setQuery(event.target.value)} placeholder="What would you like to understand?"/><button disabled={busy||query.trim().length<3}>{busy?<><LoaderCircle className="spin" size={15}/> Looking…</>:<>Research <ArrowUpRight size={15}/></>}</button></form><div className="research-content">{busy?<div className="research-loading"><div><Sparkles className="spin" size={17}/></div><strong>Putting the pieces together…</strong><span>Searching for recent, useful sources.</span></div>:error?<div className="research-error"><Compass size={18}/><strong>Research couldn’t run</strong><p>{error}</p></div>:answer?<><article className="research-answer"><div className="answer-label"><Sparkles size={14}/> RESEARCH SUMMARY</div><div className="answer-text">{answer}</div></article>{sources.length>0&&<section className="research-sources"><h2>Sources <span>{sources.length}</span></h2>{sources.map(source=><a href={source.url} target="_blank" rel="noreferrer" key={source.url}><span><strong>{source.title}</strong><small>{source.url}</small></span><ExternalLink size={15}/></a>)}</section>}</>:<div className="research-empty"><div><Compass size={21}/></div><h2>Curiosity is a good place to start.</h2><p>Try a specific question or topic above. AURA will return a short summary with source links.</p></div>}</div></section>;
}
