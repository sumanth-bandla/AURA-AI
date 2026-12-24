import { useEffect, useState } from 'react';
import ChatPanel from './ChatPanel';
import TasksPanel from './TasksPanel';
import ResearchPanel from './ResearchPanel';
import FilesPanel from './FilesPanel';
import AnalyticsPanel from './AnalyticsPanel';
import SettingsPanel from './SettingsPanel';
import DashboardPanel from './DashboardPanel';
import CodePanel from './CodePanel';
import ToolsPanel from './ToolsPanel';
import SearchDialog from './SearchDialog';
import AuthPage from './AuthPage';
import { supabase } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { Activity, ArrowUpRight, Bell, BrainCircuit, Check, ChevronDown, ChevronRight, CircleHelp, Compass, FolderOpen, Headphones, LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Code2, Search, Settings2, Sparkles, SquarePen, X, BookOpen, LoaderCircle, RotateCw, Wrench } from 'lucide-react';

const initialTasks = [
  { title: 'Review Q4 product roadmap', time: 'Today · 2:30 PM', done: false },
  { title: 'Send project update to Maya', time: 'Today · 4:00 PM', done: false },
  { title: 'Read saved research notes', time: 'Tomorrow · 9:00 AM', done: true },
];
const nav = [
  { title: 'Workspace', items: [{ label: 'Overview', icon: LayoutDashboard }, { label: 'AI Chat', icon: Sparkles }, { label: 'Tools', icon: Wrench }, { label: 'Memories', icon: BrainCircuit }, { label: 'Research', icon: Compass }, { label: 'My files', icon: FolderOpen }, { label: 'Code assistant', icon: Code2 }] },
  { title: 'Your space', items: [{ label: 'Tasks & notes', icon: Check }, { label: 'Activity', icon: Activity }, { label: 'Settings', icon: Settings2 }] },
];

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [guestMode, setGuestMode] = useState(() => localStorage.getItem('aura-guest-mode') === '1');
  const [active, setActive] = useState('Overview');
  const [tasks, setTasks] = useState<{id?:string;title:string;time:string;done:boolean}[]>(() => { try { const saved=localStorage.getItem('aura-tasks'); if(saved){const parsed=JSON.parse(saved) as {id?:string;title:string;due?:string;time?:string;done:boolean}[]; return parsed.map(task=>({id:task.id,title:task.title,time:task.due||task.time||'Whenever you’re ready',done:task.done}));} } catch {} return initialTasks; });
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifRead, setNotifRead] = useState(false);
  const [toast, setToast] = useState('');
  const [memoryQuery, setMemoryQuery] = useState('');
  const [memoryText, setMemoryText] = useState('');
  const [memoryResults, setMemoryResults] = useState<{id?:string;text:string;type?:string;context?:string;mentioned_at?:string}[]>([]);
  const [memoryBusy, setMemoryBusy] = useState(false);
  const [memoryReady, setMemoryReady] = useState<boolean|null>(null);
  const notify = (text: string) => { setToast(text); window.setTimeout(() => setToast(''), 2400); };
  const memoryRequest = async (kind:'recall'|'retain') => {
    const value = kind==='recall'?memoryQuery.trim():memoryText.trim(); if(!value) return;
    setMemoryBusy(true);
    try { const response=await fetch(`/api/memories/${kind}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(kind==='recall'?{query:value}:{content:value})}); const data=await response.json(); if(!response.ok) throw new Error(data.detail||'The memory request failed.'); setMemoryReady(true); if(kind==='recall'){setMemoryResults(data.results||[]); if(!(data.results||[]).length) notify('No matching memories found');} else {setMemoryText('');notify('Saved to your Hindsight bank');} }
    catch(error){const text=error instanceof Error?error.message:'Could not reach the memory service.'; if(text.includes('Failed to fetch')){setMemoryReady(false);notify('Start the AURA API and configure its Hindsight key first');}else notify(text)} finally {setMemoryBusy(false)}
  };
  const checkMemory = async () => { try{const response=await fetch('/api/memories/status');const data=await response.json();setMemoryReady(Boolean(data.configured));}catch{setMemoryReady(false)} };
  useEffect(()=>{if(active==='Memories') void checkMemory();},[active]);
  useEffect(()=>{localStorage.setItem('aura-tasks',JSON.stringify(tasks.map((task,index)=>({id:task.id??('task-'+index),title:task.title,due:task.time,done:task.done}))));},[tasks]);
  useEffect(()=>{const sync=()=>{try{const saved=localStorage.getItem('aura-tasks');if(saved){const parsed=JSON.parse(saved) as {id?:string;title:string;due?:string;time?:string;done:boolean}[];setTasks(parsed.map(task=>({id:task.id,title:task.title,time:task.due||task.time||'Whenever you’re ready',done:task.done})));}}catch{}};window.addEventListener('aura-tasks-updated',sync);return()=>window.removeEventListener('aura-tasks-updated',sync)},[]);
  useEffect(()=>{const navigate=(event:Event)=>{setActive((event as CustomEvent<string>).detail)};window.addEventListener('aura-navigate',navigate);return()=>window.removeEventListener('aura-navigate',navigate)},[]);
  useEffect(()=>{const key=(event:KeyboardEvent)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();setSearchOpen(true)}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!session && !guestMode) {
    return (
      <AuthPage
        onGuestContinue={() => {
          localStorage.setItem('aura-guest-mode', '1');
          setGuestMode(true);
        }}
      />
    );
  }

  const userName = (session?.user?.user_metadata?.full_name as string | undefined) || session?.user?.email?.split('@')[0] || 'Sumanth';
  const userInitials = userName.slice(0, 2).toUpperCase();
  const signOut = async () => {
    if (supabase && session) await supabase.auth.signOut();
    localStorage.removeItem('aura-guest-mode');
    setGuestMode(false);
    setSession(null);
  };

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={() => setActive('Overview')}><span className="brand-mark">A</span><span>AURA <span className="brand-ai">AI</span></span></a>
      <button className="workspace-picker" onClick={() => notify('Personal workspace')}><span className="workspace-avatar">A</span><span className="workspace-name">Personal workspace<small>Free plan</small></span><ChevronDown size={15}/></button>
      <button className="new-chat" onClick={() => {localStorage.removeItem('aura-chat-history');window.dispatchEvent(new Event('aura-new-chat'));setActive('AI Chat');}}><SquarePen size={16}/> New conversation <span className="shortcut">⌘ K</span></button>
      <nav>{nav.map(group => <div className="nav-group" key={group.title}><p className="nav-label">{group.title}</p>{group.items.map(item => <button key={item.label} className={`nav-item ${active === item.label ? 'selected' : ''}`} onClick={() => {setActive(item.label); setMenuOpen(false);}}><item.icon size={17}/><span>{item.label==='Overview'?'Dashboard':item.label==='Activity'?'Analytics':item.label==='My files'?'Files':item.label==='Tasks & notes'?'Notes':item.label}</span>{item.label === 'Tasks & notes' && <span className="nav-count">3</span>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={15}/></div><strong>A little more magic?</strong><p>Explore what AURA can do for you.</p><button onClick={() => notify('More AURA features are coming soon')}>Explore features <ChevronRight size={14}/></button></div><button className="nav-item" onClick={() => notify('Help center coming soon')}><CircleHelp size={17}/> Help & support</button><button className="nav-item" onClick={() => void signOut()}><LogOut size={17}/> {session ? 'Sign out' : 'Sign in'}</button><button className="profile" onClick={() => setActive('Settings')}><span className="profile-avatar">{userInitials}</span><span className="profile-name">{userName}<small>{session ? session.user.email : 'Guest account'}</small></span><MoreHorizontal size={18}/></button></div>
    </aside>
    {menuOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={19}/></button><span className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{active}</strong></span></div><div className="top-actions"><button className="search-pill" onClick={() => setSearchOpen(true)}><Search size={15}/><span>Search anything...</span><kbd>⌘ K</kbd></button><div style={{position:'relative'}}><button className="icon-button notification" aria-label="Notifications" onClick={() => setNotifOpen(v => !v)}><Bell size={18}/>{!notifRead && <i/>}</button>{notifOpen && <div style={{position:'absolute',right:0,top:'calc(100% + 8px)',width:'300px',background:'#16141a',border:'1px solid rgba(234,189,99,0.25)',borderRadius:'14px',padding:'12px',boxShadow:'0 16px 40px rgba(0,0,0,0.5)',zIndex:50}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'10px'}}><strong style={{fontSize:'13px'}}>Notifications</strong><button onClick={()=>{setNotifRead(true);setNotifOpen(false)}} style={{background:'transparent',border:0,color:'#eabd63',fontSize:'12px',cursor:'pointer'}}>Mark all read</button></div><div style={{display:'grid',gap:'8px',fontSize:'13px'}}>{tasks.filter(t=>!t.done).slice(0,3).map((t,i)=><button key={i} onClick={()=>{setActive('Tasks & notes');setNotifOpen(false)}} style={{textAlign:'left',padding:'8px 10px',borderRadius:'8px',border:'1px solid rgba(255,255,255,0.08)',background:'#111015',color:'#f4f1ea',cursor:'pointer'}}><div style={{fontWeight:600}}>{t.title}</div><small style={{color:'#9e978e'}}>{t.time}</small></button>)}{tasks.filter(t=>!t.done).length===0 && <div style={{color:'#9e978e',padding:'6px 0'}}>You're all caught up!</div>}</div></div>}</div><span className="top-avatar">{userInitials}</span></div></header>
      <div className="page-content">{active === 'Overview' ? <DashboardPanel tasks={tasks} setTasks={setTasks} onNavigate={setActive}/>  : active === 'AI Chat' ? <ChatPanel notify={notify} onNavigate={setActive}/>: active === 'Tools' ? <ToolsPanel onNavigate={setActive}/>: active === 'Code assistant' ? <CodePanel/> : active === 'Activity' ? <AnalyticsPanel/> : active === 'Settings' ? <SettingsPanel session={session} onSignOut={signOut}/> : active === 'My files' ? <FilesPanel/> : active === 'Research' ? <ResearchPanel/> : active === 'Tasks & notes' ? <TasksPanel/> : active === 'Memories' ? <section className="memory-page"><div className="memory-head"><div><p className="eyebrow"><span className="status-dot"/> YOUR LONG-TERM CONTEXT</p><h1>Memories</h1><p className="subtitle">Keep useful details close, and find them again when you need them.</p></div><a className="bank-link" href="https://ui.hindsight.ai/banks/AURA-AI?view=data" target="_blank" rel="noreferrer"><span className="bank-live"/> Hindsight bank <strong>AURA-AI</strong><ArrowUpRight size={14}/></a></div><div className={`connection-banner ${memoryReady?'connected':''}`}><span className="connection-icon">{memoryReady?<Check size={17}/>:<BrainCircuit size={17}/>}</span><div><strong>{memoryReady?'Hindsight API key configured':'Connect your Hindsight bank'}</strong><p>{memoryReady?'Search and save requests will use the AURA-AI bank.':'Add a Hindsight API key to the backend environment, then start the API server to search and save memories.'}</p></div><button className="refresh-status" onClick={checkMemory} aria-label="Check Hindsight connection"><RotateCw size={15}/></button></div><div className="memory-grid"><article className="memory-card recall-card"><div className="memory-card-head"><div className="memory-icon recall-icon"><Search size={16}/></div><div><h2>Recall a memory</h2><p>Ask a question to find relevant context.</p></div></div><form className="memory-form" onSubmit={e=>{e.preventDefault();memoryRequest('recall')}}><label htmlFor="memory-query">What would you like to remember?</label><div className="memory-input-row"><input id="memory-query" value={memoryQuery} onChange={e=>setMemoryQuery(e.target.value)} placeholder="What do I prefer for project updates?"/><button disabled={memoryBusy||!memoryQuery.trim()} aria-label="Search memories">{memoryBusy?<LoaderCircle size={16} className="spin"/>:<Search size={16}/>}</button></div></form><div className="memory-results">{memoryResults.length?memoryResults.map((item,i)=><div className="memory-result" key={item.id||i}><div className="result-meta"><span>{(item.type||'memory').replace('_',' ')}</span>{item.mentioned_at&&<time>{new Date(item.mentioned_at).toLocaleDateString()}</time>}</div><p>{item.text}</p>{item.context&&<small>{item.context}</small>}</div>):<div className="memory-empty"><BookOpen size={19}/><span>Search your bank to see matching memories here.</span></div>}</div></article><article className="memory-card save-card"><div className="memory-card-head"><div className="memory-icon save-icon"><Plus size={17}/></div><div><h2>Save something useful</h2><p>AURA will organize it for future recall.</p></div></div><form className="memory-form" onSubmit={e=>{e.preventDefault();memoryRequest('retain')}}><label htmlFor="memory-text">What should AURA remember?</label><textarea id="memory-text" value={memoryText} onChange={e=>setMemoryText(e.target.value)} placeholder="I prefer short project updates with clear next steps."/><button className="save-memory-button" disabled={memoryBusy||!memoryText.trim()}>{memoryBusy?<><LoaderCircle size={15} className="spin"/> Savingâ€¦</>:<>Save to memory <ArrowUpRight size={14}/></>}</button></form><div className="privacy-note"><Settings2 size={14}/> Only save details you want available in future conversations.</div></article></div><div className="memory-footnote"><BrainCircuit size={15}/> Stored and retrieved with Hindsightâ€™s memory bank <strong>AURA-AI</strong>.</div></section> : <section className="empty-page"><div className="empty-icon">{active==='Research'?<Compass size={24}/>:active==='My files'?<FolderOpen size={24}/>:active==='Tasks & notes'?<Check size={24}/>:<Activity size={24}/>}</div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>{active}</h1><p className="subtitle">A calm place to keep everything moving. This space is ready to grow with you.</p><button className="hero-cta" onClick={()=>setActive('AI Chat')}>Ask AURA to help <span><ChevronRight size={16}/></span></button><div className="empty-hint"><Settings2 size={16}/> More tools are on their way. For now, you can start a conversation with AURA anytime.</div></section>}</div>
      <button className="help-float" onClick={() => notify('How can we help? Support is coming soon')}><Headphones size={17}/><span>Need a hand?</span></button>
    </main>{searchOpen&&<SearchDialog onClose={()=>setSearchOpen(false)} onNavigate={setActive}/>} {toast&&<div className="toast"><span><Check size={14}/></span>{toast}<button onClick={()=>setToast('')}><X size={14}/></button></div>}
  </div>
}
