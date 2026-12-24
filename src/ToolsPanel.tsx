import { ArrowUpRight, BrainCircuit, CheckSquare, Code2, Compass, FileSearch, Layers3, MessageSquareText, Sparkles } from 'lucide-react';
import './tools.css';

type Props = { onNavigate: (page: string) => void };
const tools = [
  { title: 'Web research', group: 'Discover', description: 'Explore a question with current web search and a concise, source aware summary.', icon: Compass, page: 'Research', tag: 'Live sources' },
  { title: 'Document analyst', group: 'Understand', description: 'Ask questions about PDF, DOCX, XLSX, CSV, JSON, Markdown, and text files.', icon: FileSearch, page: 'My files', tag: '7 formats' },
  { title: 'Code reviewer', group: 'Build', description: 'Explain code, find likely bugs, and get focused improvement suggestions.', icon: Code2, page: 'Code assistant', tag: 'Developer' },
  { title: 'Memory search', group: 'Remember', description: 'Recall useful details from your Hindsight AURA-AI memory bank.', icon: BrainCircuit, page: 'Memories', tag: 'Hindsight' },
  { title: 'AI workspace', group: 'Create', description: 'Draft, plan, brainstorm, or work through a question with AURA.', icon: MessageSquareText, page: 'AI Chat', tag: 'Flexible' },
  { title: 'Task planner', group: 'Organize', description: 'Turn priorities into a simple list and track what is done.', icon: CheckSquare, page: 'Tasks & notes', tag: 'Your workspace' },
];

export default function ToolsPanel({ onNavigate }: Props) {
  return <section className="tools-page">
    <div className="tools-heading"><p className="eyebrow"><span className="status-dot"/> AURA TOOLKIT</p><h1>Choose the right tool.</h1><p className="subtitle">A focused workspace for research, documents, code, memory, and planning.</p></div>
    <div className="tools-feature"><div className="tools-feature-icon"><Layers3 size={19}/></div><div><span>ONE WORKSPACE, MANY WAYS TO THINK</span><h2>Start with what you need to do.</h2><p>Each tool opens its own workspace. Your files are processed for their request, and your tasks stay in this browser.</p></div><Sparkles className="tools-feature-spark" size={22}/></div>
    <div className="tools-grid">{tools.map(tool => <article className="tool-card" key={tool.title}><div className="tool-card-top"><span className="tool-icon"><tool.icon size={17}/></span><span className="tool-tag">{tool.tag}</span></div><p className="tool-group">{tool.group}</p><h2>{tool.title}</h2><p className="tool-description">{tool.description}</p><button onClick={() => onNavigate(tool.page)}>Open tool <ArrowUpRight size={14}/></button></article>)}</div>
    <p className="tools-note"><Sparkles size={14}/> AI results can be imperfect. Review important details before acting on them.</p>
  </section>;
}
