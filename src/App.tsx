import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight, CalendarDays, Check, CheckCheck, ChevronDown,
  CircleHelp, Clock3, Download, Flame, Folder, LayoutDashboard,
  ListFilter, MoreHorizontal, Plus, Search, Settings2, Sparkles, Target,
  Trash2, X, Zap,
} from "lucide-react";
import { exportCalendar, getGreeting, loadTasks, PROJECTS, saveTasks, STORAGE_KEY, type Priority, type Task, createTask } from "./lib/tasks";

type View = "today" | "upcoming" | "all" | "completed";
type Filter = "all" | Priority;

const seed: Task[] = [
  { id:"demo-1", title:"Finish portfolio landing page", description:"Polish hero section and mobile layout", project:"Side project", priority:"high", dueDate:new Date().toISOString().slice(0,10), completed:false, createdAt:new Date().toISOString() },
  { id:"demo-2", title:"Review JavaScript promises", description:"Practice async / await and error handling", project:"Learning", priority:"medium", dueDate:new Date().toISOString().slice(0,10), completed:false, createdAt:new Date().toISOString() },
  { id:"demo-3", title:"Plan the week ahead", description:"Choose three outcomes that matter most", project:"Personal", priority:"low", dueDate:new Date().toISOString().slice(0,10), completed:false, createdAt:new Date().toISOString() },
  { id:"demo-4", title:"Read 20 pages", description:"A little progress every day", project:"Personal", priority:"low", dueDate:"", completed:true, createdAt:new Date().toISOString() },
];

function dateLabel(date: string) {
  if (!date) return "No date";
  const value = new Date(date + "T00:00:00");
  if (Number.isNaN(value.getTime())) return "No date";
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate()+1);
  if (value.getTime() === today.getTime()) return "Today";
  if (value.getTime() === tomorrow.getTime()) return "Tomorrow";
  return value.toLocaleDateString("en", { month:"short", day:"numeric" });
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === null ? seed : loadTasks(localStorage);
    } catch {
      return seed;
    }
  });
  const [view, setView] = useState<View>("today");
  const [project, setProject] = useState("All projects");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState({ title:"", description:"", project:"Personal", priority:"medium" as Priority, dueDate:new Date().toISOString().slice(0,10) });
  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    setStorageWarning(!saveTasks(localStorage, tasks));
  }, [tasks]);

  const today = new Date().toISOString().slice(0,10);
  const completed = tasks.filter(t => t.completed).length;
  const openTasks = tasks.filter(t => !t.completed);
  const todayTasks = openTasks.filter(t => t.dueDate === today);
  const overdue = openTasks.filter(t => t.dueDate && t.dueDate < today);
  const visible = useMemo(() => tasks.filter(task => {
    if (view === "today" && (task.completed || task.dueDate !== today)) return false;
    if (view === "upcoming" && (task.completed || !task.dueDate || task.dueDate <= today)) return false;
    if (view === "completed" && !task.completed) return false;
    if (view === "all" && task.completed) return false;
    if (project !== "All projects" && task.project !== project) return false;
    if (filter !== "all" && task.priority !== filter) return false;
    const needle = query.trim().toLowerCase();
    if (needle && !`${task.title} ${task.description} ${task.project}`.toLowerCase().includes(needle)) return false;
    return true;
  }).sort((a,b) => Number(a.completed)-Number(b.completed) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999") || ({high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority])), [tasks,view,project,filter,query,today]);

  function notify(message: string) { setNotice(message); window.setTimeout(() => setNotice(""), 2600); }
  function addTask(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    setTasks(current => [createTask({ ...draft, title:draft.title.trim(), description:draft.description.trim() }), ...current]);
    setDraft({ title:"", description:"", project:"Personal", priority:"medium", dueDate:today });
    setShowForm(false); notify("Task added to your flow");
  }
  function toggleTask(id: string) {
    setTasks(current => current.map(task => task.id === id ? { ...task, completed:!task.completed } : task));
  }
  function deleteTask(id: string) {
    setTasks(current => current.filter(task => task.id !== id)); notify("Task removed");
  }
  function exportIcs() {
    const blob = new Blob([exportCalendar(tasks)], { type:"text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "taskflow-calendar.ics"; anchor.click(); URL.revokeObjectURL(url);
    notify("Calendar file exported — import it into Google Calendar");
  }
  const title = view === "today" ? "Today" : view === "upcoming" ? "Upcoming" : view === "completed" ? "Completed" : "All tasks";

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="TaskFlow home"><span className="brand-mark"><Check size={21}/></span><span>taskflow<span className="brand-dot">.</span></span></a>
      <div className="workspace-label">WORKSPACE <button className="tiny-icon" aria-label="Workspace options"><MoreHorizontal size={17}/></button></div>
      <nav className="nav-group" aria-label="Main navigation">
        <NavButton active={view==="today"} icon={<LayoutDashboard size={18}/>} label="Today" count={todayTasks.length} onClick={()=>setView("today")}/>
        <NavButton active={view==="upcoming"} icon={<CalendarDays size={18}/>} label="Upcoming" count={openTasks.filter(t=>t.dueDate>today).length} onClick={()=>setView("upcoming")}/>
        <NavButton active={view==="all"} icon={<ListFilter size={18}/>} label="All tasks" count={openTasks.length} onClick={()=>setView("all")}/>
        <NavButton active={view==="completed"} icon={<CheckCheck size={18}/>} label="Completed" count={completed} onClick={()=>setView("completed")}/>
      </nav>
      <div className="side-divider"/>
      <div className="workspace-label">YOUR PROJECTS <button className="tiny-icon" aria-label="Add project" onClick={()=>notify("Projects are ready to customize in the next iteration")}><Plus size={16}/></button></div>
      <div className="project-list">
        {PROJECTS.map((name,i)=><button key={name} className={project===name?"project-link selected":"project-link"} onClick={()=>{setProject(project===name?"All projects":name);setView("all")}}><span className={`project-dot dot-${i}`}/>{name}<span className="project-count">{tasks.filter(t=>t.project===name&&!t.completed).length}</span></button>)}
      </div>
      <div className="sidebar-bottom">
        <div className="focus-card"><div className="focus-icon"><Target size={18}/></div><strong>Small steps, big wins.</strong><p>You're building a little momentum every day.</p><div className="focus-progress"><span style={{width:`${tasks.length?completed/tasks.length*100:0}%`}}/></div><small>{completed} of {tasks.length} tasks completed</small></div>
        <button className="nav-button settings-button" onClick={exportIcs}><Settings2 size={17}/> Export calendar <ArrowUpRight size={14}/></button>
        <div className="profile"><div className="avatar">A</div><div><strong>Your workspace</strong><small>Personal plan</small></div><MoreHorizontal size={18} className="profile-more"/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>{title}</strong></div>
        <div className="top-actions"><div className="search-box"><Search size={16}/><input aria-label="Search tasks" placeholder="Search anything..." value={query} onChange={e=>setQuery(e.target.value)}/><kbd>⌘ K</kbd></div><button className="top-avatar" aria-label="Profile">A</button></div>
      </header>
      <section className="content">
        <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR DAILY OVERVIEW</div><h1>{getGreeting(new Date().getHours())}, let's make it count<span>.</span></h1><p className="subtitle">A clear mind starts with a clear plan. Here's your focus for today.</p></div><button className="primary-button" onClick={()=>setShowForm(true)}><Plus size={17}/> Add a task</button></div>
        <div className="stats-grid">
          <StatCard label="Due today" value={todayTasks.length} icon={<CalendarDays size={18}/>} tone="lime" helper="Things to move forward"/>
          <StatCard label="Overdue" value={overdue.length} icon={<Clock3 size={18}/>} tone="peach" helper={overdue.length?"Worth a quick look":"You're all caught up"}/>
          <StatCard label="Completed" value={completed} icon={<CheckCheck size={18}/>} tone="lavender" helper="Tasks you've finished"/>
          <StatCard label="Completion" value={`${tasks.length?Math.round(completed/tasks.length*100):0}%`} icon={<Flame size={18}/>} tone="blue" helper="Your progress so far"/>
        </div>
        <div className="task-toolbar"><div className="section-title"><div><h2>{title}</h2><span>{visible.length} {visible.length===1?"task":"tasks"} in your list</span></div></div><div className="toolbar-actions"><div className="filter-wrap"><ListFilter size={15}/><select aria-label="Filter by priority" value={filter} onChange={e=>setFilter(e.target.value as Filter)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select><ChevronDown size={13}/></div><button className="icon-button" title="Export Google Calendar file" onClick={exportIcs}><Download size={17}/></button></div></div>
        <div className="task-list">
          {visible.length===0?<div className="empty-state"><div className="empty-icon"><Sparkles size={23}/></div><h3>Nothing on your plate.</h3><p>{query?"Try a different search.":"Enjoy the breathing room, or add a task to get started."}</p><button className="secondary-button" onClick={()=>setShowForm(true)}><Plus size={16}/> Create a task</button></div>:visible.map(task=><article className={task.completed?"task-row is-complete":"task-row"} key={task.id}>
            <button className="check-button" aria-label={task.completed?"Mark as not completed":`Complete ${task.title}`} onClick={()=>toggleTask(task.id)}>{task.completed&&<Check size={14}/>}</button>
            <div className="task-copy"><div className="task-name">{task.title}</div>{task.description&&<p>{task.description}</p>}<div className="task-meta"><span className="task-project"><Folder size={12}/>{task.project}</span><span className={`priority priority-${task.priority}`}><i/>{task.priority}</span><span className={task.dueDate&&task.dueDate<today&&!task.completed?"due overdue-due":"due"}><CalendarDays size={12}/>{dateLabel(task.dueDate)}</span></div></div>
            <button className="delete-button" aria-label={`Delete ${task.title}`} onClick={()=>deleteTask(task.id)}><Trash2 size={16}/></button>
          </article>)}
        </div>
        <button className="add-inline" onClick={()=>setShowForm(true)}><Plus size={16}/> Add another task</button>
        <div className="bottom-note"><span><Zap size={14}/> Keep your focus close.</span><span>Made for meaningful work <span className="heart">✳</span></span></div>
      </section>
    </main>
    {showForm&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowForm(false)}}><form className="task-modal" onSubmit={addTask}><div className="modal-heading"><div><span className="eyebrow">NEW TASK</span><h2>Make it happen.</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={()=>setShowForm(false)}><X size={18}/></button></div><label>Task title<input autoFocus required maxLength={120} placeholder="What needs to get done?" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Description <span className="optional">Optional</span><textarea rows={3} maxLength={500} placeholder="Add a little context..." value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label><div className="form-row"><label>Project<select value={draft.project} onChange={e=>setDraft({...draft,project:e.target.value})}>{PROJECTS.map(p=><option key={p}>{p}</option>)}</select></label><label>Priority<select value={draft.priority} onChange={e=>setDraft({...draft,priority:e.target.value as Priority})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div><label>Due date<input type="date" value={draft.dueDate} onChange={e=>setDraft({...draft,dueDate:e.target.value})}/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary-button" type="submit"><Plus size={16}/> Create task</button></div></form></div>}
    {storageWarning&&<div className="toast warning"><CircleHelp size={16}/> Browser storage is unavailable. Changes may not persist.</div>}
    {notice&&<div className="toast"><Check size={16}/>{notice}</div>}
  </div>;
}

function NavButton({active,icon,label,count,onClick}:{active:boolean;icon:React.ReactNode;label:string;count:number;onClick:()=>void}) {
  return <button className={active?"nav-button active":"nav-button"} onClick={onClick}>{icon}<span>{label}</span><small>{count}</small></button>;
}
function StatCard({label,value,icon,tone,helper}:{label:string;value:string|number;icon:React.ReactNode;tone:string;helper:string}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><strong>{value}</strong><small>{helper}</small></div>;
}

export default App;