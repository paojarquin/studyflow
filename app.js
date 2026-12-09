"use strict";

// StudyFlow: HTML = structure, CSS = presentation, JS = interactions,
// Python = optional local API & JSON persistence. Works on GitHub Pages too.
const ICONS = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  'check-square':'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  timer:'<circle cx="12" cy="13" r="9"/><path d="M12 8v5l3 2M9 2h6"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20v-9"/>',
  settings:'<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5"/><circle cx="12" cy="12" r="4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  x:'<path d="M5 5 19 19M19 5 5 19"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  pencil:'<path d="M12 20h9M4 20l4.2-.9L19 8.2 15.8 5 5 15.8z"/><path d="m13.5 7.5 3 3"/>',
  trash:'<path d="M4 7h16M10 3h4M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  spark:'<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  chevronL:'<path d="m15 6-6 6 6 6"/>',
  chevronR:'<path d="m9 6 6 6-6 6"/>',
  play:'<path d="m9 5 11 7-11 7z"/>',
  pause:'<path d="M9 5v14M15 5v14"/>',
  reset:'<path d="M3 11a9 9 0 1 0 3-6M3 3v6h6"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  upload:'<path d="M12 21V9m-4 4 4-4 4 4M4 7V3h16v4"/>',
  moon:'<path d="M20 15.5A8 8 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
  book:'<path d="M12 5C9 3 6 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zM12 5v15"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  trend:'<path d="m3 17 7-7 4 4 7-7M15 7h6v6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  laptop:'<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M2 20h20"/>',
};
const icon = (name, size = 19) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
const $ = sel => document.querySelector(sel);
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const DATE = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'});
const prettyDate = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? DATE.format(new Date(iso+'T12:00:00')) : 'No date';
const todayISO = (date = new Date()) => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const addDays = (date,n) => {const d = new Date(date.getFullYear(),date.getMonth(),date.getDate()+n);return d;};
const readJSON = (key, fallback) => { try {const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch{return fallback;} };
const writeJSON = (key,value) => { try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;} };
const state = {view:'home',tasks:[],settings:{name:'Student',theme:'violet'},focus:[],filter:'all',search:'',weekOffset:0,backend:false,deleteId:null,mode:readJSON('sf6_mode','light')==='dark'?'dark':'light',timer:{duration:25*60,remaining:25*60,running:false,endsAt:0,mode:'focus',custom:false,linkedTaskId:''},toastHandle:null};
const storageKey = 'studyflow_web_v6';
const mobileMenu = () => $('#appShell').classList.remove('menu-open');
const pending = () => state.tasks.filter(t=>!t.completed);
// Urgent means unfinished and due in the next three days, including overdue tasks.
const needsAttention = t => !t.completed && Boolean(t.due_date) && t.due_date <= todayISO(addDays(new Date(),3));
const sortTasks = tasks => [...tasks].sort((a,b)=>(a.completed===b.completed?0:a.completed?1:-1)||String(a.due_date).localeCompare(String(b.due_date))||({High:0,Medium:1,Low:2}[a.priority]??1)-({High:0,Medium:1,Low:2}[b.priority]??1));
const percent = () => state.tasks.length ? Math.round(state.tasks.filter(t=>t.completed).length/state.tasks.length*100):0;
const toast = message => {const node=$('#toast');node.textContent=message;node.classList.add('shown');clearTimeout(state.toastHandle);state.toastHandle=setTimeout(()=>node.classList.remove('shown'),3200);};
function setAppearance(){document.body.dataset.theme=state.settings.theme||'violet';document.body.dataset.mode=state.mode;document.querySelector('meta[name="theme-color"]').content=state.mode==='dark'?'#11131c':'#f7f8fc';}
function displayError(e){toast(`Couldn't save: ${e.message||e}`);}

// When Python's server is running, it manages the files. On GitHub Pages the
// same interface uses browser localStorage, because Pages cannot run Python.
async function request(path,method='GET',body){const response=await fetch(`./api/${path}`,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,cache:'no-store'});const text=await response.text();let result;try{result=JSON.parse(text);}catch{throw new Error('Python server unavailable');}if(!response.ok)throw new Error(result.error||'Please try again');return result;}
async function initializeStorageBase(){
  try{
    const data=await request('bootstrap');
    if(!data||!Array.isArray(data.tasks)||!data.settings)throw new Error('Invalid response');
    state.backend=true;state.tasks=data.tasks;state.settings={name:data.settings.name||'Student',theme:['violet','sage','rose'].includes(data.settings.theme)?data.settings.theme:'violet'};state.focus=Array.isArray(data.focus)?data.focus:[];
  }catch{
    state.backend=false;const data=readJSON(storageKey,{});state.tasks=Array.isArray(data.tasks)?data.tasks:[];state.settings={name:String(data.settings?.name||'Student'),theme:['violet','sage','rose'].includes(data.settings?.theme)?data.settings.theme:'violet'};state.focus=Array.isArray(data.focus)?data.focus:[];
  }
  setAppearance();render();
}
function saveLocalBase(){if(!writeJSON(storageKey,{tasks:state.tasks,settings:state.settings,focus:state.focus}))toast('Could not save in this browser. Check storage settings.');}
function validateTaskBase(raw){
  const title=String(raw.title||'').trim(),course=String(raw.course||'').trim()||'General',due_date=String(raw.due_date||'').trim(),priority=String(raw.priority||'Medium'),notes=String(raw.notes||'').trim();
  if(!title||title.length>120)throw new Error('Enter an assignment title (1–120 characters).');
  if(course.length>60||notes.length>2000)throw new Error('Course or notes are too long.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(due_date)||todayISO(new Date(due_date+'T12:00:00'))!==due_date)throw new Error('Choose a valid due date.');
  if(!['High','Medium','Low'].includes(priority))throw new Error('Choose a valid priority.');
  return {title,course,due_date,priority,notes};
}
async function addTaskBase(payload){const clean=validateTask(payload);if(state.backend){const saved=await request('tasks','POST',clean);state.tasks.push(saved);}else{state.tasks.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),...clean,completed:false,created_at:new Date().toISOString()});saveLocal();}}
async function updateTaskBase(id,payload){let newTask;if(state.backend)newTask=await request(`tasks/${encodeURIComponent(id)}`,'PUT',payload);else{const old=state.tasks.find(t=>t.id===id);if(!old)throw new Error('Assignment not found');newTask={...old,...(Object.keys(payload).length===1&&'completed'in payload?payload:validateTask(payload))};}state.tasks=state.tasks.map(t=>t.id===id?newTask:t);if(!state.backend)saveLocal();}
async function removeTask(id){if(state.backend)await request(`tasks/${encodeURIComponent(id)}`,'DELETE');state.tasks=state.tasks.filter(t=>t.id!==id);if(!state.backend)saveLocal();}
async function updateSettings(changes){const next={...state.settings,...changes};if(next.name.length>40||!['violet','sage','rose'].includes(next.theme))throw new Error('Invalid preferences');state.settings=state.backend?await request('settings','PUT',next):next;if(!state.backend)saveLocal();setAppearance();render();}
async function recordFocusBase(minutes){if(state.backend){const session=await request('focus','POST',{minutes});state.focus.push(session);}else{state.focus.push({date:todayISO(),minutes,completed_at:new Date().toISOString()});saveLocal();}}
const taskSummary = t=>{const day=t.due_date,now=todayISO();if(t.completed)return 'Completed';if(day<now)return `Overdue · ${prettyDate(day)}`;if(day===now)return 'Due today';if(day===todayISO(addDays(new Date(),1)))return 'Due tomorrow';return `Due ${prettyDate(day)}`;};
function updateStatic(){
  $('#navPending').textContent=pending().length;
  $('#sidebarName').textContent=state.settings.name;
  $('#sidebarAvatar').textContent=state.settings.name.charAt(0).toUpperCase()||'S';
  $('#todayLabel').textContent=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).format(new Date());
  const names={home:'Overview',tasks:'Assignments',planner:'Weekly planner',focus:'Focus space',insights:'Insights',settings:'Personalize'};
  $('#breadcrumb').textContent=names[state.view]||'Overview';
  document.querySelectorAll('[data-view]').forEach(btn=>{const active=btn.dataset.view===state.view;btn.classList.toggle('active',active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');});
  $('#storageLabel').textContent=state.backend?'Saved with Python · on this Mac':'Saved in this browser · no sync across devices';
}
function render(){setAppearance();updateStatic();const views={home:renderHome,tasks:renderTasks,planner:renderPlanner,focus:renderFocus,insights:renderInsights,settings:renderSettings};$('#page').innerHTML=(views[state.view]||renderHome)();}
function statCard(name,value,annotation,which,ic){return `<div class="stat-card"><div class="stat-icon ${which}">${icon(ic)}</div><div><div class="stat-label">${name}</div><div class="stat-value">${value}</div><div class="stat-note">${annotation}</div></div></div>`;}
function rowBase(t, actions=true){return `<div class="task-line"><button class="task-check ${t.completed?'done':''}" data-action="toggle" data-id="${escapeHTML(t.id)}" type="button" aria-label="${t.completed?'Mark incomplete':'Mark complete'}: ${escapeHTML(t.title)}">${t.completed?icon('check',15):''}</button><div class="task-information"><div class="task-name ${t.completed?'completed':''}">${escapeHTML(t.title)}</div><div class="task-meta"><span>${escapeHTML(t.course||'General')}</span><span class="small-dot"></span><span>${escapeHTML(taskSummary(t))}</span></div></div><span class="priority ${String(t.priority||'Medium').toLowerCase()}">${escapeHTML(t.priority||'Medium')}</span>${actions?`<div class="task-actions"><button class="icon-button" type="button" data-action="edit" data-id="${escapeHTML(t.id)}" aria-label="Edit ${escapeHTML(t.title)}">${icon('pencil')}</button><button class="icon-button trash" type="button" data-action="ask-delete" data-id="${escapeHTML(t.id)}" aria-label="Delete ${escapeHTML(t.title)}">${icon('trash')}</button></div>`:''}</div>`;}
function emptyState(message='Nothing on your list yet.',description='Create your first assignment to get started.',action=true){return `<div class="empty-state"><div class="empty-symbol">${icon('check-square')}</div><h3>${message}</h3><p>${description}</p>${action?`<button class="button button-primary button-sm" data-action="new">${icon('plus')} Add assignment</button>`:''}</div>`;}
function renderHomeBase(){
  const total=state.tasks.length,done=state.tasks.filter(t=>t.completed).length,remain=total-done,pct=percent();
  const next=sortTasks(pending()).slice(0,4);
  const attentionCount=state.tasks.filter(needsAttention).length;
  return `<section class="hero"><div class="hero-copy"><div class="hero-eyebrow"><i></i> YOUR SPACE TO GROW</div><h1>Good ${greeting()}, ${escapeHTML(state.settings.name)}. ✨<br>Let's make it count.</h1><p>Your goals are closer than you think. Find your rhythm, keep moving forward, and enjoy the process.</p><button class="hero-button" type="button" data-action="new">${icon('plus')} Add something to my list</button></div><div class="hero-decoration" aria-hidden="true"><div class="hero-center"><span>✦</span></div><div class="hero-float a">✦  Stay curious</div><div class="hero-float b">✓  Keep growing</div></div></section>
  ${attentionCount?`<div class="attention-banner"><div class="attention-banner-icon">${icon('clock',22)}</div><div class="attention-banner-content"><strong>${attentionCount} assignment${attentionCount===1?'':'s'} need attention</strong><span>Overdue or due within the next 3 days</span></div><button class="button button-light button-sm" type="button" data-action="attention-filter">View tasks ${icon('arrow',14)}</button></div>`:''}
  <div class="stats-row">${statCard('Total assignments',total,'Across all your courses','violet','book')}${statCard('Completed',done,'Every step matters','green','check-square')}${statCard('Still to do',remain,'You’ve got this','orange','target')}</div>
  <div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>Your priorities</h2><p>A little focus goes a long way</p></div><button class="text-link" data-view="tasks">View all ${icon('arrow',14)}</button></div><div class="task-stack">${next.length?next.map(t=>row(t,false)).join(''):emptyState('You’re all caught up!','Add something new whenever you’re ready.')}</div></section><div class="side-widgets"><section class="panel progress-panel"><div class="panel-head"><div><h2>Your progress</h2><p>Look how far you’ve come</p></div></div><div class="progress-donut" style="--p:${pct}"><div class="progress-inner"><strong>${pct}%</strong><small>COMPLETE</small></div></div><p class="progress-caption">${done} of ${total} assignments finished</p></section><section class="focus-tile"><div class="focus-tile-icon">${icon('timer')}</div><div><h3>Need a little focus?</h3><p>One clear mind. One focused session.</p><button class="text-link" data-view="focus">Start focusing ${icon('arrow',14)}</button></div></section></div></div>`;
}
function greeting(){const hr=new Date().getHours();return hr<12?'morning':hr<17?'afternoon':'evening';}
function filteredTasksBase(){return sortTasks(state.tasks.filter(t=>(state.filter==='all'||(state.filter==='pending'&&!t.completed)||(state.filter==='completed'&&t.completed)||(state.filter==='attention'&&needsAttention(t)))&&(`${t.title} ${t.course||''} ${t.notes||''}`).toLowerCase().includes(state.search.toLowerCase())));}
function renderTasksBase(){return `<div class="header-area"><div><span class="section-kicker">KEEP IT ALL TOGETHER</span><h1 class="page-heading">My assignments</h1><p class="page-description">All your responsibilities, organized in one calm place.</p></div><button class="button button-primary" type="button" data-action="new">${icon('plus')} New</button></div><div class="toolbar"><div class="filters">${[['all','All tasks'],['pending','To do'],['completed','Completed'],['attention','Needs attention']].map(([id,label])=>`<button type="button" class="filter-button ${state.filter===id?'selected':''}" data-filter="${id}">${label}</button>`).join('')}</div><label class="search-box">${icon('search')}<input id="searchInput" type="search" placeholder="Search assignments…" autocomplete="off" value="${escapeHTML(state.search)}" aria-label="Search assignments"></label></div><div class="panel assignments-panel" id="taskList">${taskListBody()}</div><div class="list-count" id="taskCount">${filteredTasks().length} assignments shown</div>`;}
function taskListBody(){const tasks=filteredTasks();return tasks.length?tasks.map(t=>row(t,true)).join(''):emptyState(state.search?'No matching assignments.':'Nothing here yet.',state.search?'Try a different search or filter.':'Add a task, or switch to another filter.',!state.search&&state.filter==='all');}
function updateTaskList(){if($('#taskList'))$('#taskList').innerHTML=taskListBody();if($('#taskCount'))$('#taskCount').textContent=`${filteredTasks().length} assignments shown`;}
function mondayOf(date){const d=new Date(date.getFullYear(),date.getMonth(),date.getDate());d.setDate(d.getDate()-(d.getDay()+6)%7);return d;}
function renderPlanner(){const start=addDays(mondayOf(new Date()),state.weekOffset*7),end=addDays(start,6),today=todayISO();return `<div class="header-area"><div><span class="section-kicker">SEE WHAT'S COMING</span><h1 class="page-heading">Weekly planner</h1><p class="page-description">A clearer week starts with a calmer plan.</p></div><div class="week-tools"><button class="round-control" data-action="week-prev" aria-label="Previous week">${icon('chevronL')}</button><button class="button button-light button-sm" data-action="week-today">Today</button><button class="round-control" data-action="week-next" aria-label="Next week">${icon('chevronR')}</button></div></div><div class="panel"><div class="panel-head"><div><h2>${prettyDate(todayISO(start))} – ${prettyDate(todayISO(end))}</h2><p>Assignments by due date</p></div><button class="text-link" data-action="new">${icon('plus')} Add task</button></div><div class="week-grid">${Array.from({length:7},(_,i)=>{const d=addDays(start,i),iso=todayISO(d),tasks=sortTasks(state.tasks.filter(t=>t.due_date===iso));return `<div class="day-card ${iso===today?'today':''}"><div class="day-name">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</div><div class="day-date">${d.getDate()}</div>${tasks.length?tasks.map(t=>`<div class="day-entry ${t.completed?'done':''}" title="${escapeHTML(t.title)}">${escapeHTML(t.title)}</div>`).join(''):`<div class="day-placeholder">No deadlines ✦</div>`}</div>`;}).join('')}</div><p class="planner-note">Tip: Your planner is based on assignment deadlines. To move a task to another day, edit its due date.</p></div>`;}
function renderFocusBase(){const t=state.timer,pct=Math.max(0,Math.min(100,100*(1-t.remaining/t.duration))),mins=Math.floor(t.remaining/60),secs=t.remaining%60;return `<div class="header-area"><div><span class="section-kicker">FIND YOUR FLOW</span><h1 class="page-heading">Focus space</h1><p class="page-description">Put distractions aside. You've got this.</p></div></div><div class="focus-layout"><section class="panel focus-main"><span class="section-kicker">A MOMENT JUST FOR YOU</span><h2>Focus on what matters.</h2><p class="subline">Choose a session and settle into your flow.</p><div class="focus-clock" id="focusClock" style="--progress:${pct}"><div class="clock-content"><strong id="timerDigits">${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}</strong><span>${t.mode==='break'?'BREAK TIME':'FOCUS SESSION'}</span></div></div><div class="timer-actions"><button class="button button-primary" data-action="timer-toggle" id="timerToggle">${icon(t.running?'pause':'play')}${t.running?'Pause':t.mode==='break'?'Start break':'Start focus'}</button><button class="button button-light" data-action="timer-reset">${icon('reset')}Reset</button></div><div class="session-mode" role="group" aria-label="Timer mode"><button type="button" class="${t.mode!=='break'?'selected':''}" data-timer-mode="focus" aria-pressed="${t.mode!=='break'}">Focus</button><button type="button" class="${t.mode==='break'?'selected':''}" data-timer-mode="break" aria-pressed="${t.mode==='break'}">Break</button></div><div class="preset-buttons" aria-label="Timer duration">${[5,10,15,20,25].map(n=>`<button type="button" class="preset ${!t.custom&&t.duration===n*60?'selected':''}" data-minutes="${n}">${n} min</button>`).join('')}<button type="button" class="preset ${t.custom?'selected':''}" data-action="timer-custom">Custom</button></div>${t.custom?`<div class="custom-timer"><label for="customTimerMinutes">Custom duration (minutes)</label><div class="custom-timer-input"><input type="number" id="customTimerMinutes" min="1" max="600" step="1" value="${Math.floor(t.duration/60)}"><button type="button" class="button button-light button-sm" data-action="timer-custom-apply">Set time</button></div></div>`:''}</section><section class="panel focus-tip"><span class="section-kicker">SIMPLE, NOT STRESSFUL</span><h3>How to find your flow</h3><p>StudyFlow's focus timer makes it easier to work in manageable sessions.</p><ul><li><span class="step-number">1</span>Choose one assignment that matters right now.</li><li><span class="step-number">2</span>Put your phone aside and press Start.</li><li><span class="step-number">3</span>Take a break when the timer ends. Celebrate your progress.</li></ul><div class="info-notice" style="margin-top:25px"><strong>${state.focus.length}</strong> focus sessions logged on this device / Python workspace.</div></section></div>`;}
function renderInsightsBase(){const courses=new Map();for(const t of state.tasks){const name=t.course||'General',d=courses.get(name)||{count:0,done:0};d.count++;d.done+=t.completed?1:0;courses.set(name,d);}const weekStart=mondayOf(new Date()),bars=Array.from({length:7},(_,i)=>{const d=todayISO(addDays(weekStart,i));return {day:['M','T','W','T','F','S','S'][i],count:state.tasks.filter(t=>t.due_date===d).length};});const max=Math.max(1,...bars.map(b=>b.count));return `<div class="header-area"><div><span class="section-kicker">YOUR GROWTH IN NUMBERS</span><h1 class="page-heading">Insights</h1><p class="page-description">See your progress, learn your patterns, keep going.</p></div></div><div class="stats-row">${statCard('Assignments',state.tasks.length,'Total tracked','violet','book')}${statCard('Finished',state.tasks.filter(t=>t.completed).length,'Things you accomplished','green','check-square')}${statCard('Completion rate',percent()+'%','Keep building your rhythm','orange','trend')}</div><div class="insight-grid"><section class="panel insight-panel"><div class="panel-head"><div><h2>This week's deadlines</h2><p>Assignments due each day</p></div></div><div class="bar-chart">${bars.map(b=>`<div class="bar-col"><div class="bar-track"><div class="bar-fill" style="height:${Math.max(0,b.count/max*100)}%"></div></div><label>${b.day} ${b.count?`· ${b.count}`:''}</label></div>`).join('')}</div></section><section class="panel insight-panel"><div class="panel-head"><div><h2>Progress by course</h2><p>Celebrate what you've finished</p></div></div>${courses.size?[...courses].sort((a,b)=>a[0].localeCompare(b[0])).map(([name,d])=>`<div class="course-row"><div class="course-row-top"><span>${escapeHTML(name)}</span><small>${d.done}/${d.count} finished</small></div><div class="tiny-track"><div style="width:${Math.round(d.done/d.count*100)}%"></div></div></div>`).join(''):emptyState('No data yet','Add assignments to see your progress by course.',false)}</section></div>`;}
function renderSettings(){return `<div class="header-area"><div><span class="section-kicker">MAKE IT YOURS</span><h1 class="page-heading">Personalize</h1><p class="page-description">Your study space should feel like you.</p></div></div><div class="settings-grid"><section class="panel settings-card"><h2>Choose your colors</h2><p>Three thoughtfully designed palettes. Switch any time.</p><div class="theme-grid">${[['violet','Violet'],['sage','Sage'],['rose','Rosé']].map(([id,label])=>`<button type="button" class="theme-choice ${state.settings.theme===id?'selected':''}" data-theme-choice="${id}" aria-pressed="${state.settings.theme===id}"><div class="theme-preview ${id}"></div><strong>${label}</strong></button>`).join('')}</div><h2 style="margin-top:30px">Appearance</h2><p>Pick the lighting that suits your mood.</p><div class="segmented"><button data-mode-choice="light" class="${state.mode==='light'?'selected':''}">${icon('sun',15)} Light</button><button data-mode-choice="dark" class="${state.mode==='dark'?'selected':''}">${icon('moon',15)} Dark</button></div></section><section class="panel settings-card"><h2>Make it personal</h2><p>What should StudyFlow call you?</p><form id="profileForm"><label class="settings-field">Display name<input id="profileName" maxlength="40" value="${escapeHTML(state.settings.name)}" required></label><div class="settings-actions"><button class="button button-primary button-sm" type="submit">${icon('check')} Save my name</button></div></form><h2 style="margin-top:30px">Your data</h2><p>Back up your assignments, or move them between devices manually.</p><div class="settings-actions"><button class="button button-light button-sm" data-action="export-json">${icon('download')} Export backup</button><button class="button button-light button-sm" data-action="import-json">${icon('upload')} Import backup</button><button class="button button-light button-sm" data-action="export-csv">${icon('download')} Export CSV</button></div><input id="importFile" type="file" accept="application/json,.json" hidden><div class="info-notice" style="margin-top:22px"><strong>${state.backend?'Python mode:':'Website mode:'}</strong> ${state.backend?'Your Mac runs the Python API, which saves tasks in JSON files.':'This browser stores your tasks locally. Publishing a link does not automatically sync data between different devices.'}</div></section></div>`;}

function navigate(view){state.view=view;mobileMenu();render();window.scrollTo({top:0,behavior:'smooth'});}
function openTaskBase(id){const t=id?state.tasks.find(t=>t.id===id):null;$('#taskDialogTitle').textContent=t?'Edit assignment':'Create assignment';$('#submitText').textContent=t?'Save changes':'Save assignment';$('#editId').value=t?.id||'';$('#fieldTitle').value=t?.title||'';$('#fieldCourse').value=t?.course||'';$('#fieldDate').value=t?.due_date||todayISO();$('#fieldPriority').value=t?.priority||'Medium';$('#fieldNotes').value=t?.notes||'';$('#taskOverlay').hidden=false;document.body.style.overflow='hidden';setTimeout(()=>$('#fieldTitle').focus(),50);}
function closeTask(){$('#taskOverlay').hidden=true;if($('#deleteOverlay').hidden)document.body.style.overflow='';}
function askDelete(id){const t=state.tasks.find(item=>item.id===id);if(!t)return;state.deleteId=id;$('#deleteDescription').textContent=`“${t.title}” will be permanently removed.`;$('#deleteOverlay').hidden=false;document.body.style.overflow='hidden';}
function cancelDelete(){state.deleteId=null;$('#deleteOverlay').hidden=true;if($('#taskOverlay').hidden)document.body.style.overflow='';}
async function saveTaskFormBase(event){event.preventDefault();const id=$('#editId').value,payload={title:$('#fieldTitle').value,course:$('#fieldCourse').value,due_date:$('#fieldDate').value,priority:$('#fieldPriority').value,notes:$('#fieldNotes').value};const submit=event.target.querySelector('[type="submit"]');submit.disabled=true;try{if(id)await updateTask(id,payload);else await addTask(payload);closeTask();render();toast(id?'Assignment updated.':'Your assignment has been added!');}catch(e){displayError(e);}finally{submit.disabled=false;}}
async function toggleTask(id){const t=state.tasks.find(item=>item.id===id);if(!t)return;try{await updateTask(id,{completed:!Boolean(t.completed)});render();toast(!t.completed?'You did it! One more step forward.':'Moved back to your to-do list.');}catch(e){displayError(e);}}
async function confirmDelete(){if(!state.deleteId)return;try{await removeTask(state.deleteId);cancelDelete();render();toast('Assignment deleted.');}catch(e){displayError(e);}}
// Focus and break use the same presets; only completed focus sessions are logged.
function timerPreset(minutes){
  if(state.timer.running){toast('Pause the timer before changing its duration.');return;}
  const mode=state.timer.mode||'focus';
  state.timer={duration:minutes*60,remaining:minutes*60,running:false,endsAt:0,mode,custom:false,linkedTaskId:''};render();
}
function timerSetMode(mode){
  if(!['focus','break'].includes(mode))return;
  if(state.timer.running){toast('Pause the timer before switching modes.');return;}
  const minutes=mode==='break'?5:25;
  state.timer={duration:minutes*60,remaining:minutes*60,running:false,endsAt:0,mode,custom:false,linkedTaskId:''};render();
}
function timerChooseCustom(){
  if(state.timer.running){toast('Pause the timer before choosing a custom duration.');return;}
  state.timer.custom=true;render();
  $('#customTimerMinutes')?.focus();
}
function timerApplyCustom(){
  const minutes=Number($('#customTimerMinutes')?.value);
  if(!Number.isInteger(minutes)||minutes<1||minutes>600){toast('Choose between 1 and 600 minutes.');return;}
  state.timer={duration:minutes*60,remaining:minutes*60,running:false,endsAt:0,mode:state.timer.mode||'focus',custom:true,linkedTaskId:''};
  render();toast(`${minutes}-minute ${state.timer.mode} timer is ready.`);
}
function timerReset(){
  const {duration,mode,custom}=state.timer;
  state.timer={duration,remaining:duration,running:false,endsAt:0,mode:mode||'focus',custom:!!custom,linkedTaskId:''};render();
}
function updateClock(){
  const t=state.timer;if(!t.running)return;
  const remaining=Math.max(0,Math.ceil((t.endsAt-Date.now())/1000));t.remaining=remaining;
  if($('#timerDigits')){$('#timerDigits').textContent=`${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;$('#focusClock')?.style.setProperty('--progress',100*(1-remaining/t.duration));}
  if(remaining===0){
    t.running=false;t.endsAt=0;
    if(t.mode==='focus'){
      const taskId=t.linkedTaskId||'';
      recordFocus(t.duration/60,taskId,'timer').then(()=>{render();toast('Focus session complete. Your time was saved!');}).catch(e=>displayError(e));
    }else{render();toast('Break complete. Ready to focus?');}
  }
}
function csvValue(value){let v=String(value??'');if(/^[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
function downloadFile(name,content,mime){const blob=new Blob([content],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),250);}
function exportJSONBase(){downloadFile('StudyFlow_Backup.json',JSON.stringify({version:6,tasks:state.tasks,settings:state.settings,focus:state.focus},null,2),'application/json');toast('Backup downloaded.');}
function exportCSVBase(){const columns=['Title','Course','Due date','Priority','Status','Notes'],rows=state.tasks.map(t=>[t.title,t.course,t.due_date,t.priority,t.completed?'Completed':'To do',t.notes]);downloadFile('StudyFlow_Assignments.csv','\ufeff'+[columns,...rows].map(r=>r.map(csvValue).join(',')).join('\r\n'),'text/csv;charset=utf-8');toast('CSV exported.');}
async function importJSONBase(file){if(!file)return;try{if(file.size>1000000)throw new Error('Backup too large (maximum 1 MB).');const data=JSON.parse(await file.text()),incoming=Array.isArray(data)?data:data.tasks;if(!Array.isArray(incoming))throw new Error('Invalid StudyFlow backup.');if(incoming.length>1000)throw new Error('Too many tasks in one file.');const clean=incoming.map(t=>({...validateTask(t),completed:Boolean(t.completed)}));if(!window.confirm(`Import ${clean.length} assignments? This will add them to your current list.`))return;let added=0;for(const t of clean){await addTask(t);if(t.completed){const newTask=state.tasks[state.tasks.length-1];await updateTask(newTask.id,{completed:true});}added++;}render();toast(`Imported ${added} assignments. ${state.backend?'Saved by Python.':'Saved in this browser.'}`);}catch(e){displayError(e);}finally{const input=$('#importFile');if(input)input.value='';}}

// Event delegation keeps the code simple even when the page HTML changes.
document.addEventListener('click',async event=>{
  const node=event.target.closest('[data-view],[data-action],[data-filter],[data-minutes],[data-timer-mode],[data-theme-choice],[data-mode-choice]');if(!node)return;
  if(node.dataset.view){navigate(node.dataset.view);return;}
  if(node.dataset.filter){state.filter=node.dataset.filter;render();return;}
  if(node.dataset.minutes){timerPreset(Number(node.dataset.minutes));return;}
  if(node.dataset.timerMode){timerSetMode(node.dataset.timerMode);return;}
  if(node.dataset.themeChoice){try{await updateSettings({theme:node.dataset.themeChoice});toast('New theme applied.');}catch(e){displayError(e);}return;}
  if(node.dataset.modeChoice){state.mode=node.dataset.modeChoice;writeJSON('sf6_mode',state.mode);render();toast('Appearance updated.');return;}
  const action=node.dataset.action,id=node.dataset.id;
  if(action==='menu')$('#appShell').classList.toggle('menu-open');
  if(action==='new')openTask();
  if(action==='attention-filter'){state.filter='attention';navigate('tasks');}
  if(action==='edit')openTask(id);
  if(action==='toggle')await toggleTask(id);
  if(action==='ask-delete')askDelete(id);
  if(action==='close-task')closeTask();
  if(action==='cancel-delete')cancelDelete();
  if(action==='confirm-delete')await confirmDelete();
  if(action==='week-prev'){state.weekOffset--;render();}
  if(action==='week-next'){state.weekOffset++;render();}
  if(action==='week-today'){state.weekOffset=0;render();}
  if(action==='timer-toggle')timerToggle();
  if(action==='timer-reset')timerReset();
  if(action==='timer-custom')timerChooseCustom();
  if(action==='timer-custom-apply')timerApplyCustom();
  if(action==='export-json')exportJSON();
  if(action==='export-csv')exportCSV();
  if(action==='import-json')$('#importFile')?.click();
});
document.addEventListener('submit',async event=>{
  if(event.target.id==='taskForm'){await saveTaskForm(event);}
  if(event.target.id==='profileForm'){event.preventDefault();try{await updateSettings({name:$('#profileName').value.trim()||'Student'});toast('Profile updated.');}catch(e){displayError(e);}}
});
document.addEventListener('input',event=>{if(event.target.id==='searchInput'){state.search=event.target.value;updateTaskList();}});
document.addEventListener('change',event=>{if(event.target.id==='importFile')importJSON(event.target.files[0]);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(!$('#deleteOverlay').hidden)cancelDelete();else if(!$('#taskOverlay').hidden)closeTask();else mobileMenu();}});

// Final feature integration below uses the original renderer and theme.

// ------------------------------------------------------
// FINAL FEATURES — reusable classes, subtasks & study time
// ------------------------------------------------------
const TASK_TYPES = ['Homework','Exam','Project','Reading','Essay','Other'];
const className = value => String(value||'').trim().slice(0,60);
const taskProgress = t => {
  const list=Array.isArray(t.subtasks)?t.subtasks:[];
  return list.length ? Math.round(list.filter(s=>s.done).length/list.length*100)
                     : Number(t.progress_manual||0);
};
const studiedMinutes = id => state.focus.filter(x=>!id || x.task_id===id).reduce((n,x)=>n+Number(x.minutes||0),0);
const readableTime = m => `${Math.floor(Number(m||0)/60)}h ${String(Number(m||0)%60).padStart(2,'0')}m`;
const makeId = () => (typeof crypto!=='undefined' && crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'-'+Math.random();
const savedClassOptions = () => state.classes.filter(c=>!c.archived).sort((a,b)=>a.name.localeCompare(b.name));

async function initializeStorage(){
  try {
    const data=await request('bootstrap');
    if(!Array.isArray(data.tasks))throw new Error('Invalid response');
    state.backend=true;
    state.tasks=data.tasks;
    state.settings={name:data.settings?.name||'Student',theme:['violet','sage','rose'].includes(data.settings?.theme)?data.settings.theme:'violet'};
    state.focus=Array.isArray(data.focus)?data.focus:[];
    state.classes=Array.isArray(data.classes)?data.classes:[];
  } catch(e) {
    state.backend=false;
    const data=readJSON(storageKey,{});
    state.tasks=Array.isArray(data.tasks)?data.tasks:[];
    state.settings={name:String(data.settings?.name||'Student'),theme:['violet','sage','rose'].includes(data.settings?.theme)?data.settings.theme:'violet'};
    state.focus=Array.isArray(data.focus)?data.focus:[];
    state.classes=Array.isArray(data.classes)?data.classes:[];
  }
  setAppearance();render();
}
function saveLocal(){
  if(!writeJSON(storageKey,{tasks:state.tasks,settings:state.settings,focus:state.focus,classes:state.classes}))
    toast('Could not save. Check browser storage settings.');
}
function validateTask(raw){
  const clean=validateTaskBase(raw);
  const estimate=Number(raw.estimate_minutes||0), progress=Number(raw.progress_manual||0);
  if(!Number.isInteger(estimate)||estimate<0||estimate>30000)throw new Error('Invalid estimated time.');
  if(!Number.isInteger(progress)||progress<0||progress>100)throw new Error('Progress must be 0–100%.');
  const items=raw.subtasks||[];
  if(!Array.isArray(items)||items.length>60)throw new Error('Maximum 60 checklist items.');
  const subtasks=items.map(i=>({id:String(i.id||makeId()),text:String(i.text||'').trim().slice(0,160),done:!!i.done}));
  if(subtasks.some(i=>!i.text))throw new Error('Enter a name for each checklist item.');
  if(!TASK_TYPES.includes(raw.task_type||'Other'))throw new Error('Choose a valid assignment type.');
  return {...clean,task_type:raw.task_type||'Other',estimate_minutes:estimate,
          progress_manual:progress,subtasks};
}
async function addTask(payload){
  const clean=validateTask(payload);
  if(state.backend){state.tasks.push(await request('tasks','POST',clean));}
  else{state.tasks.push({id:makeId(),...clean,completed:false,created_at:new Date().toISOString()});saveLocal();}
}
async function updateTask(id,payload){
  let newTask;
  if(state.backend){newTask=await request(`tasks/${encodeURIComponent(id)}`,'PUT',payload);}
  else{
    const old=state.tasks.find(t=>t.id===id);
    if(!old)throw new Error('Assignment not found');
    newTask={...old,...(Object.keys(payload).length===1&&'completed'in payload?payload:validateTask(payload))};
  }
  state.tasks=state.tasks.map(t=>t.id===id?newTask:t);
  if(!state.backend)saveLocal();
}
async function createClass(name){
  const cleaned=className(name);
  if(!cleaned)throw new Error('Please enter a class name.');
  let item;
  if(state.backend)item=await request('classes','POST',{name:cleaned});
  else {
    item=state.classes.find(c=>c.name.toLowerCase()===cleaned.toLowerCase());
    if(item)item.archived=false;
    else {item={id:makeId(),name:cleaned,archived:false};state.classes.push(item);}
    saveLocal();
  }
  const index=state.classes.findIndex(c=>c.id===item.id||c.name.toLowerCase()===item.name.toLowerCase());
  if(index>=0)state.classes[index]=item;else state.classes.push(item);
  return item;
}
async function archiveClass(id,archived){
  if(state.backend){const saved=await request(`classes/${encodeURIComponent(id)}`,'PUT',{archived});
    state.classes=state.classes.map(c=>c.id===id?saved:c);
  } else {state.classes=state.classes.map(c=>c.id===id?{...c,archived}:c);saveLocal();}
}
async function deleteSavedClass(id){
  const c=state.classes.find(x=>x.id===id);
  if(!c)throw new Error('Class not found');
  const impacted=state.tasks.filter(t=>String(t.course||'').toLowerCase()===c.name.toLowerCase()).length;
  const message=`Delete the saved class “${c.name}”?${impacted?`\n\n${impacted} linked assignment(s) will be kept and moved to General.`:'\n\nNo assignments will be deleted.'}\n\nThis cannot be undone.`;
  if(!window.confirm(message))return false;
  if(state.backend){
    const result=await request(`classes/${encodeURIComponent(id)}`,'DELETE');
    state.tasks=state.tasks.map(t=>String(t.course||'').toLowerCase()===c.name.toLowerCase()?{...t,course:'General'}:t);
    if(!result.ok)throw new Error('Could not delete class');
  } else {
    state.tasks=state.tasks.map(t=>String(t.course||'').toLowerCase()===c.name.toLowerCase()?{...t,course:'General'}:t);
  }
  state.classes=state.classes.filter(x=>x.id!==id);
  if(state.courseFilter===c.name)state.courseFilter='all';
  if(state.focusTaskId && !state.tasks.some(t=>t.id===state.focusTaskId))state.focusTaskId='';
  if(!state.backend)saveLocal();
  return true;
}
function classOptions(selected='__custom__'){
  const options=savedClassOptions().map(c=>`<option value="${escapeHTML(c.name)}">${escapeHTML(c.name)}</option>`).join('');
  return `${options}<option value="__custom__">Other / one-time class…</option><option value="__none__">Personal / no class</option>`;
}
function toggleCourseForm(){
  const isCustom=$('#fieldCourseChoice').value==='__custom__';
  $('#courseCustomWrap').hidden=!isCustom;
  if(!isCustom)$('#fieldSaveCourse').checked=false;
}
function openTask(id){
  openTaskBase(id);
  const task=id?state.tasks.find(t=>t.id===id):null;
  state.draftSubtasks=Array.isArray(task?.subtasks)?task.subtasks.map(s=>({...s})):[];
  $('#fieldType').value=TASK_TYPES.includes(task?.task_type)?task.task_type:'Other';
  const estimated=Math.max(0,Number(task?.estimate_minutes||0));
  $('#fieldEstimateHours').value=Math.floor(estimated/60);
  $('#fieldEstimateMinutes').value=estimated%60;
  $('#fieldProgress').value=task?.progress_manual||0;
  $('#fieldSaveCourse').checked=false;
  const course=task?.course||'';
  $('#fieldCourseChoice').innerHTML=classOptions();
  if(!task && savedClassOptions().length){$('#fieldCourseChoice').value=savedClassOptions()[0].name;}
  else if(!task){$('#fieldCourseChoice').value='__custom__';}
  else if(course==='General' || !course){$('#fieldCourseChoice').value='__none__';}
  else if(savedClassOptions().some(c=>c.name===course)){$('#fieldCourseChoice').value=course;}
  else{$('#fieldCourseChoice').value='__custom__';$('#fieldCourse').value=course;}
  toggleCourseForm();refreshDraftSubtasks();
}
function refreshDraftSubtasks(){
  $('#draftSubtasks').innerHTML=state.draftSubtasks.map((s,i)=>`<div class="mini-item ${s.done?'done':''}"><input type="checkbox" data-subtask-toggle="${i}" ${s.done?'checked':''} aria-label="Complete ${escapeHTML(s.text)}"><span>${escapeHTML(s.text)}</span><button type="button" data-subtask-remove="${i}" aria-label="Remove step">×</button></div>`).join('');
  const n=state.draftSubtasks.length,d=state.draftSubtasks.filter(s=>s.done).length;
  $('#subtaskSummary').textContent=n?`${d} of ${n} checked · ${Math.round(d/n*100)}%`:'Optional steps';
  $('#manualProgressWrap').hidden=n>0;
  $('#manualProgressValue').textContent=`${$('#fieldProgress').value}%`;
}
function addDraftSubtask(){
  const input=$('#subtaskInput'), text=input.value.trim();
  if(!text)return;
  if(state.draftSubtasks.length>=60){toast('Maximum 60 checklist steps.');return;}
  state.draftSubtasks.push({id:makeId(),text,done:false});input.value='';refreshDraftSubtasks();input.focus();
}
async function saveTaskForm(event){
  event.preventDefault();
  const id=$('#editId').value, choice=$('#fieldCourseChoice').value;
  const custom=className($('#fieldCourse').value);
  const course=choice==='__none__'?'General':choice==='__custom__'?(custom||'General'):choice;
  const payload={title:$('#fieldTitle').value,course,due_date:$('#fieldDate').value,
    priority:$('#fieldPriority').value,notes:$('#fieldNotes').value,
    task_type:$('#fieldType').value,estimate_minutes:Number($('#fieldEstimateHours').value||0)*60+Number($('#fieldEstimateMinutes').value||0),
    progress_manual:Number($('#fieldProgress').value||0),subtasks:state.draftSubtasks};
  const submit=event.target.querySelector('[type="submit"]');submit.disabled=true;
  try {
    const hh=Number($('#fieldEstimateHours').value||0),mm=Number($('#fieldEstimateMinutes').value||0);
    if(!Number.isInteger(hh)||hh<0||hh>500||!Number.isInteger(mm)||mm<0||mm>59||hh*60+mm>30000)throw new Error('Enter valid hours (0–500) and minutes (0–59).');
    validateTask(payload);
    if(choice==='__custom__' && custom && $('#fieldSaveCourse').checked) await createClass(custom);
    if(id)await updateTask(id,payload);else await addTask(payload);
    closeTask();render();toast(id?'Assignment updated.':'Assignment added!');
  }catch(e){displayError(e);}finally{submit.disabled=false;}
}
function row(t,actions=true){
  const progress=taskProgress(t),steps=Array.isArray(t.subtasks)?t.subtasks.length:0;
  const mini=`<div class="task-mini-details"><span class="type-pill">${escapeHTML(t.task_type||'Other')}</span>${Number(t.estimate_minutes)?`<span>${icon('clock',12)} ${readableTime(t.estimate_minutes)} planned</span>`:''}${studiedMinutes(t.id)?`<span>${readableTime(studiedMinutes(t.id))} studied</span>`:''}</div>
     <div class="progress-inline"><div class="track"><span style="width:${progress}%"></span></div><span>${progress}% progress${steps?` · ${t.subtasks.filter(s=>s.done).length}/${steps} steps`:''}</span></div>`;
  return `<div class="task-line"><button class="task-check ${t.completed?'done':''}" data-action="toggle" data-id="${escapeHTML(t.id)}" type="button" aria-label="${t.completed?'Mark incomplete':'Mark complete'}: ${escapeHTML(t.title)}">${t.completed?icon('check',15):''}</button><div class="task-information"><div class="task-name ${t.completed?'completed':''}">${escapeHTML(t.title)}</div><div class="task-meta"><span>${escapeHTML(t.course||'General')}</span><span class="small-dot"></span><span>${escapeHTML(taskSummary(t))}</span></div>${mini}</div><span class="priority ${String(t.priority||'Medium').toLowerCase()}">${escapeHTML(t.priority||'Medium')}</span>${actions?`<div class="task-actions"><button class="icon-button" type="button" data-action="edit" data-id="${escapeHTML(t.id)}" aria-label="Edit ${escapeHTML(t.title)}">${icon('pencil')}</button><button class="icon-button trash" type="button" data-action="ask-delete" data-id="${escapeHTML(t.id)}" aria-label="Delete ${escapeHTML(t.title)}">${icon('trash')}</button></div>`:''}</div>`;
}
function filteredTasks(){
  return sortTasks(state.tasks.filter(t=>
    (state.filter==='all'||(state.filter==='pending'&&!t.completed)||(state.filter==='completed'&&t.completed)||(state.filter==='attention'&&needsAttention(t)))&&
    (state.courseFilter==='all'||t.course===state.courseFilter)&&
    (state.typeFilter==='all'||(t.task_type||'Other')===state.typeFilter)&&
    (`${t.title} ${t.course||''} ${t.notes||''}`).toLowerCase().includes(state.search.toLowerCase())
  ));
}
function renderTasks(){
  const courses=[...new Set([...savedClassOptions().map(c=>c.name),...state.tasks.map(t=>t.course).filter(Boolean)])].sort();
  const extra=`<div class="extra-controls"><button type="button" class="button button-light button-sm" data-action="manage-classes">${icon('book',16)} Manage classes</button><select id="courseFilter" aria-label="Filter by course"><option value="all">All classes</option>${courses.map(c=>`<option value="${escapeHTML(c)}" ${state.courseFilter===c?'selected':''}>${escapeHTML(c)}</option>`).join('')}</select><select id="typeFilter" aria-label="Filter by type"><option value="all">All types</option>${TASK_TYPES.map(t=>`<option ${state.typeFilter===t?'selected':''} value="${t}">${t}</option>`).join('')}</select></div>`;
  return renderTasksBase().replace('<div class="panel assignments-panel"',extra+'<div class="panel assignments-panel"');
}
function renderHome(){
  const totalMinutes=studiedMinutes(),estimated=state.tasks.reduce((n,t)=>n+Number(t.estimate_minutes||0),0);
  const hint=`<div class="panel" style="margin:0 0 20px;padding:17px 22px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap"><div><strong style="font-size:14px">Your study time</strong><p style="color:var(--muted);font-size:12px;margin:5px 0 0">${readableTime(totalMinutes)} tracked · ${readableTime(estimated)} estimated across all assignments</p></div><button class="button button-light button-sm" data-view="focus">Open Focus space ${icon('arrow',14)}</button></div>`;
  return renderHomeBase().replace('<div class="dashboard-grid">',hint+'<div class="dashboard-grid">');
}
function timerToggle(){
  const t=state.timer;
  if(t.running){t.remaining=Math.max(0,Math.ceil((t.endsAt-Date.now())/1000));t.running=false;t.endsAt=0;}
  else{if(t.remaining===t.duration)t.linkedTaskId=t.mode==='focus'?state.focusTaskId:'';t.endsAt=Date.now()+t.remaining*1000;t.running=true;}
  render();
}
function renderFocus(){
  const options=state.tasks.filter(t=>!t.completed).map(t=>`<option value="${escapeHTML(t.id)}" ${state.focusTaskId===t.id?'selected':''}>${escapeHTML(t.title)} · ${escapeHTML(t.course||'General')}</option>`).join('');
  const selected=state.tasks.find(t=>t.id===state.focusTaskId && !t.completed);
  const picker=`<label class="focus-task-picker">Assignment for this session (optional)<select id="focusTaskChoice" ${(state.timer.running||state.timer.remaining<state.timer.duration)?'disabled':''}><option value="">General focus / no assignment</option>${options}</select></label>`;
  const total=studiedMinutes(),linked=selected?studiedMinutes(selected.id):0;
  const destination=selected?`<strong>${escapeHTML(selected.title)}</strong> <span>(${escapeHTML(selected.course||'General')})</span>`:'<strong>No assignment selected</strong>';
  const extra=`<div class="panel journal-panel" style="margin-top:18px"><div class="panel-head"><div><h2>Study time journal</h2><p>Track your hours and compare them with your plan</p></div></div><div class="summary-grid"><div class="time-stat">Total focused time<strong>${readableTime(total)}</strong></div><div class="time-stat">Selected assignment<strong>${selected?readableTime(linked):'Choose a task above'}</strong></div></div><div class="time-destination" role="status">${icon('target',18)}<div><span class="destination-label">Manual study time will be added to:</span><div class="destination-name">${destination}</div></div></div><form class="manual-time" id="manualFocusForm"><label>Minutes studied outside the timer<input id="manualMinutes" type="number" min="1" max="600" required placeholder="e.g. 45" ${selected?'':'disabled'}></label><button class="button button-primary button-sm" type="submit" ${selected?'':'disabled'}>Add to assignment</button></form><p class="field-hint">${selected?'The time will be recorded for the assignment shown above.':'Select an assignment above to add study time manually.'} Completed focus timer sessions are logged automatically. Breaks do not count.</p></div>`;
  return renderFocusBase().replace('<div class="timer-actions">',picker+'<div class="timer-actions">')+extra;
}
function renderInsights(){
  const total=studiedMinutes(),estimated=state.tasks.reduce((s,t)=>s+Number(t.estimate_minutes||0),0);
  const comparisons=state.tasks.filter(t=>Number(t.estimate_minutes)||studiedMinutes(t.id)).slice(0,10);
  return renderInsightsBase()+`<section class="panel" style="margin-top:20px"><div class="panel-head"><div><h2>Estimated vs. actual time</h2><p>Small estimates help plan realistic study blocks</p></div></div><div class="summary-grid"><div class="time-stat">Total planned<strong>${readableTime(estimated)}</strong></div><div class="time-stat">Total studied<strong>${readableTime(total)}</strong></div></div>${comparisons.map(t=>`<div class="class-row"><strong>${escapeHTML(t.title)}</strong><small>${readableTime(t.estimate_minutes)} planned · ${readableTime(studiedMinutes(t.id))} studied</small></div>`).join('')}</section>`;
}
async function recordFocus(minutes,taskId='',source='timer'){
  const data={minutes:Number(minutes),task_id:taskId||'',source};
  if(state.backend){state.focus.push(await request('focus','POST',data));}
  else {state.focus.push({...data,id:makeId(),date:todayISO(),completed_at:new Date().toISOString()});saveLocal();}
}
function exportJSON(){
  downloadFile('StudyFlow_Backup.json',JSON.stringify({version:7,tasks:state.tasks,classes:state.classes,settings:state.settings,focus:state.focus},null,2),'application/json');
  toast('Full backup downloaded.');
}
function exportCSV(){
  const cols=['Title','Class','Type','Due date','Priority','Status','Progress %','Estimated minutes','Actual minutes','Notes'];
  const rows=state.tasks.map(t=>[t.title,t.course,t.task_type||'Other',t.due_date,t.priority,t.completed?'Completed':'To do',taskProgress(t),t.estimate_minutes||0,studiedMinutes(t.id),t.notes]);
  downloadFile('StudyFlow_Assignments.csv','\ufeff'+[cols,...rows].map(r=>r.map(csvValue).join(',')).join('\r\n'),'text/csv;charset=utf-8');toast('CSV exported.');
}
async function importJSON(file){
  if(!file)return;
  try {
    if(file.size>1000000)throw new Error('Backup too large (1 MB maximum).');
    const parsed=JSON.parse(await file.text());
    const data=Array.isArray(parsed)?{tasks:parsed}:parsed;
    if(!data || !Array.isArray(data.tasks))throw new Error('Invalid backup file.');
    if(data.tasks.length>1000)throw new Error('Too many assignments in backup.');
    const clean=data.tasks.map(t=>({...validateTask(t),id:String(t.id||makeId()),completed:!!t.completed,created_at:t.created_at}));
    const cls=(Array.isArray(data.classes)?data.classes:[]).map(c=>({id:String(c.id||makeId()),name:className(c.name),archived:!!c.archived})).filter(c=>c.name);
    const sessions=(Array.isArray(data.focus)?data.focus:[]).filter(f=>Number(f.minutes)>=1&&Number(f.minutes)<=600).map(f=>({...f,id:String(f.id||makeId())}));
    if(!confirm(`Merge ${clean.length} assignments, ${cls.length} classes, and ${sessions.length} study sessions? Matching IDs won't be duplicated.`))return;
    if(state.backend){
      const result=await request('import','POST',{tasks:clean,classes:cls,focus:sessions});
      state.tasks=result.data.tasks;state.classes=result.data.classes;state.focus=result.data.focus;
      toast(`Imported ${result.added_tasks} new assignments.`);
    } else {
      const ids=new Set(state.tasks.map(t=>t.id));
      for(const t of clean)if(!ids.has(t.id)){state.tasks.push(t);ids.add(t.id);}
      const names=new Set(state.classes.map(c=>c.name.toLowerCase()));
      for(const c of cls)if(!names.has(c.name.toLowerCase())){state.classes.push(c);names.add(c.name.toLowerCase());}
      const focusIds=new Set(state.focus.map(f=>f.id));
      for(const f of sessions)if(!focusIds.has(f.id)){state.focus.push(f);focusIds.add(f.id);}
      saveLocal();toast('Backup merged.');
    }
    render();
  } catch(e){displayError(e);} finally {if($('#importFile'))$('#importFile').value='';}
}
function renderClassesList(){
  const list=$('#classesList');if(!list)return;
  list.innerHTML=state.classes.length?state.classes.slice().sort((a,b)=>Number(a.archived)-Number(b.archived)||a.name.localeCompare(b.name)).map(c=>`<div class="class-row ${c.archived?'archived':''}"><div><strong>${escapeHTML(c.name)}</strong><small>${c.archived?'Archived — hidden from new assignments':'Saved for future assignments'}</small></div><div class="class-actions"><button class="button button-light button-sm" type="button" data-class-toggle="${escapeHTML(c.id)}">${c.archived?'Restore':'Archive'}</button><button class="button button-danger-outline button-sm" type="button" data-class-delete="${escapeHTML(c.id)}" aria-label="Delete ${escapeHTML(c.name)}">Delete</button></div></div>`).join(''):`<p class="field-hint">No saved classes yet. You can still use a class once without saving it.</p>`;
}
function openClasses(){$('#classesOverlay').hidden=false;document.body.style.overflow='hidden';renderClassesList();}
function closeClasses(){$('#classesOverlay').hidden=true;if($('#taskOverlay').hidden&&$('#deleteOverlay').hidden)document.body.style.overflow='';}

// These listeners handle only the NEW controls; the original app keeps its handlers.
document.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-subtask-remove],[data-action="add-subtask"],[data-action="manage-classes"],[data-action="close-classes"],[data-class-toggle],[data-class-delete]');
  if(!btn)return;
  if(btn.dataset.subtaskRemove!==undefined){state.draftSubtasks.splice(Number(btn.dataset.subtaskRemove),1);refreshDraftSubtasks();}
  if(btn.dataset.action==='add-subtask')addDraftSubtask();
  if(btn.dataset.action==='manage-classes')openClasses();
  if(btn.dataset.action==='close-classes')closeClasses();
  if(btn.dataset.classToggle!==undefined){
    const c=state.classes.find(x=>x.id===btn.dataset.classToggle);
    if(c)try{await archiveClass(c.id,!c.archived);renderClassesList();toast('Class updated.');}catch(err){displayError(err);}
  }
  if(btn.dataset.classDelete!==undefined){
    try{if(await deleteSavedClass(btn.dataset.classDelete)){renderClassesList();render();toast('Class deleted. Your assignments were kept.');}}catch(err){displayError(err);}
  }
});
document.addEventListener('change',e=>{
  if(e.target.id==='fieldCourseChoice')toggleCourseForm();
  if(e.target.dataset.subtaskToggle!==undefined){state.draftSubtasks[Number(e.target.dataset.subtaskToggle)].done=e.target.checked;refreshDraftSubtasks();}
  if(e.target.id==='courseFilter'){state.courseFilter=e.target.value;render();}
  if(e.target.id==='typeFilter'){state.typeFilter=e.target.value;render();}
  if(e.target.id==='focusTaskChoice'){state.focusTaskId=e.target.value;render();}
});
document.addEventListener('input',e=>{
  if(e.target.id==='fieldProgress')$('#manualProgressValue').textContent=e.target.value+'%';
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='subtaskInput' && e.key==='Enter'){e.preventDefault();addDraftSubtask();}
  if(e.key==='Escape'&&!$('#classesOverlay').hidden)closeClasses();
});
document.addEventListener('submit',async e=>{
  if(e.target.id==='classForm'){
    e.preventDefault();const field=$('#newClassName');
    try{await createClass(field.value);field.value='';renderClassesList();toast('Class saved.');}
    catch(err){displayError(err);}
  }
  if(e.target.id==='manualFocusForm'){
    e.preventDefault();const minutes=Number($('#manualMinutes').value);
    if(!state.focusTaskId||!state.tasks.some(t=>t.id===state.focusTaskId&&!t.completed)){toast('Choose an assignment first.');return;}
    if(!Number.isInteger(minutes)||minutes<1||minutes>600){toast('Enter 1–600 minutes.');return;}
    try{await recordFocus(minutes,state.focusTaskId,'manual');render();toast('Time added to the selected assignment.');}
    catch(err){displayError(err);}
  }
});

function init(){document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));initializeStorage();setInterval(updateClock,250);if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').catch(()=>{});} }
state.classes=[];state.draftSubtasks=[];state.focusTaskId="";state.courseFilter="all";state.typeFilter="all";
init();
