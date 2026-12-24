import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronRight, FileText, Plus, Trash2 } from 'lucide-react';

type Task = { id: string; title: string; due: string; done: boolean };
type Note = { id: string; title: string; body: string; updated: string };
const starterTasks: Task[] = [
  { id: 'roadmap', title: 'Review Q4 product roadmap', due: 'Today · 2:30 PM', done: false },
  { id: 'update', title: 'Send project update to Maya', due: 'Today · 4:00 PM', done: false },
  { id: 'research', title: 'Read saved research notes', due: 'Tomorrow · 9:00 AM', done: true },
];
function read<T>(key: string, fallback: T): T { try { const item = localStorage.getItem(key); return item ? JSON.parse(item) as T : fallback; } catch { return fallback; } }

export default function TasksPanel() {
  const [tasks, setTasks] = useState<Task[]>(() => read('aura-tasks', starterTasks));
  const [notes, setNotes] = useState<Note[]>(() => read('aura-notes', []));
  const [newTask, setNewTask] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  useEffect(() => { localStorage.setItem('aura-tasks', JSON.stringify(tasks)); window.dispatchEvent(new Event('aura-tasks-updated')); }, [tasks]);
  useEffect(() => { localStorage.setItem('aura-notes', JSON.stringify(notes)); window.dispatchEvent(new Event('aura-notes-updated')); }, [notes]);
  const addTask = (event: FormEvent) => { event.preventDefault(); const title = newTask.trim(); if (!title) return; setTasks([{ id: crypto.randomUUID(), title, due: 'Whenever you’re ready', done: false }, ...tasks]); setNewTask(''); };
  const addNote = (event: FormEvent) => { event.preventDefault(); const body = noteBody.trim(); if (!body) return; const title = noteTitle.trim() || body.split('\n')[0].slice(0, 44); setNotes([{ id: crypto.randomUUID(), title, body, updated: new Date().toLocaleString() }, ...notes]); setNoteTitle(''); setNoteBody(''); };

  return <section className="tasks-page"><div className="tasks-page-head"><div><p className="eyebrow"><span className="status-dot"/> MAKE ROOM FOR WHAT MATTERS</p><h1>Tasks & notes</h1><p className="subtitle">A simple place to hold the things you don’t want to forget.</p></div><div className="task-summary"><span>{tasks.filter(task => !task.done).length}</span> open tasks <span className="summary-sep">·</span> {notes.length} notes</div></div><div className="tasks-layout"><section className="tasks-board"><div className="task-board-head"><div className="panel-title-icon"><Check size={16}/></div><div><h2>Your tasks</h2><p>Small steps count, too.</p></div></div><form className="task-add-form" onSubmit={addTask}><input aria-label="New task" placeholder="Add a task…" value={newTask} onChange={event => setNewTask(event.target.value)}/><button aria-label="Add task" disabled={!newTask.trim()}><Plus size={16}/></button></form><div className="full-task-list">{tasks.length ? tasks.map(task => <div className={`full-task-row ${task.done?'task-done':''}`} key={task.id}><button className="task-check" aria-label={task.done?'Mark task open':'Complete task'} onClick={() => setTasks(tasks.map(item => item.id === task.id ? { ...item, done: !item.done } : item))}>{task.done&&<Check size={12}/>}</button><span className="full-task-text"><strong>{task.title}</strong><small>{task.due}</small></span><button className="delete-task" aria-label={`Delete ${task.title}`} onClick={() => setTasks(tasks.filter(item => item.id !== task.id))}><Trash2 size={14}/></button></div>) : <div className="tasks-empty"><Check size={18}/> Your task list is clear.</div>}</div></section><section className="notes-board"><div className="task-board-head"><div className="panel-title-icon notes-title-icon"><FileText size={16}/></div><div><h2>Your notes</h2><p>Capture a thought before it wanders off.</p></div></div><form className="note-add-form" onSubmit={addNote}><input aria-label="Note title" placeholder="Give this note a title (optional)" value={noteTitle} onChange={event => setNoteTitle(event.target.value)}/><textarea aria-label="Note content" placeholder="Write a note…" value={noteBody} onChange={event => setNoteBody(event.target.value)}/><button disabled={!noteBody.trim()}>Save note <ArrowUpRight size={14}/></button></form><div className="saved-notes">{notes.map(note => <article className="saved-note" key={note.id}><div><h3>{note.title}</h3><small>{note.updated}</small></div><p>{note.body}</p><button aria-label={`Delete note ${note.title}`} onClick={() => setNotes(notes.filter(item => item.id !== note.id))}><Trash2 size={13}/></button></article>)}{notes.length===0&&<div className="tasks-empty notes-empty"><FileText size={18}/> Your saved notes will show up here.</div>}</div></section></div><p className="local-note"><ChevronRight size={13}/> Tasks and notes are saved in this browser on this device.</p></section>;
}
