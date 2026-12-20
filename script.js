import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://weffmfqdinsgquvkvprs.supabase.co";
// Paste only the Supabase Publishable key here. Never use a Secret/service_role key in browser code.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FAW0ht2Ca3QET46pHDM26A_Qao6Jf-i";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

(async () => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const authScreen = $("#authScreen");
  const appShell = $("#appShell");
  const authForm = $("#authForm");
  const authEmail = $("#authEmail");
  const authPassword = $("#authPassword");
  const authSubmit = $("#authSubmit");
  const authTitle = $("#authTitle");
  const authSubtitle = $("#authSubtitle");
  const authSwitchText = $("#authSwitchText");
  const authModeToggle = $("#authModeToggle");
  const authMessage = $("#authMessage");
  const googleSignIn = $("#googleSignIn");
  let isSignUp = false;
  let currentUser = null;
  let tasks = [];
  let currentFilter = "all";
  let toastTimer;
  let STORAGE_KEY = "focusflow.tasks.v1";

  function setAuthMessage(message, success = false) {
    authMessage.textContent = message;
    authMessage.classList.toggle("success", success);
  }
  function setAuthMode(signUp) {
    isSignUp = signUp;
    authTitle.textContent = signUp ? "Create your account." : "Welcome back.";
    authSubtitle.textContent = signUp ? "Sign up to start organizing your study life." : "Sign in to continue to your workspace.";
    authSubmit.textContent = signUp ? "Create account" : "Sign in";
    authSwitchText.textContent = signUp ? "Already have an account?" : "Don't have an account?";
    authModeToggle.textContent = signUp ? "Sign in" : "Create account";
    authPassword.autocomplete = signUp ? "new-password" : "current-password";
    setAuthMessage("");
  }
  function showSignedInUser(user) {
    currentUser = user;
    STORAGE_KEY = `focusflow.tasks.v1.${user.id}`;
    authScreen.hidden = true;
    appShell.hidden = false;
    const email = user.email || "Signed in";
    const displayName = user.user_metadata?.full_name || user.user_metadata?.name || email.split("@")[0] || "Student";
    $("#userName").textContent = displayName;
    $("#userEmail").textContent = email;
    $("#userAvatar").textContent = displayName.trim().charAt(0).toUpperCase();
    window.dispatchEvent(new CustomEvent("focusflow-auth-ready", { detail: { user } }));
  }
  function showSignedOut() {
    currentUser = null;
    appShell.hidden = true;
    authScreen.hidden = false;
    setAuthMode(false);
  }

  const SUPABASE_CONFIGURED = SUPABASE_PUBLISHABLE_KEY !== "PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE";
  if (!SUPABASE_CONFIGURED) {
    showSignedOut();
    setAuthMessage("Setup needed: add your Supabase Publishable key in script.js.");
  } else {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) console.error("Could not read Supabase session:", error);
    if (session?.user) showSignedInUser(session.user);
    else showSignedOut();
    supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession?.user) showSignedInUser(nextSession.user);
      else showSignedOut();
    });
  }

  authModeToggle.addEventListener("click", () => setAuthMode(!isSignUp));
  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!SUPABASE_CONFIGURED) return setAuthMessage("First add your Supabase Publishable key in script.js.");
    authSubmit.disabled = true;
    authSubmit.textContent = isSignUp ? "Creating account..." : "Signing in...";
    setAuthMessage("");
    try {
      const credentials = { email: authEmail.value.trim(), password: authPassword.value };
      const result = isSignUp
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (isSignUp && !result.data.session) setAuthMessage("Account created. Check your email and confirm it, then sign in.", true);
      else if (result.data.user) showSignedInUser(result.data.user);
    } catch (error) {
      setAuthMessage(error.message || "Authentication failed. Please try again.");
    } finally {
      authSubmit.disabled = false;
      authSubmit.textContent = isSignUp ? "Create account" : "Sign in";
    }
  });
  googleSignIn.addEventListener("click", async () => {
    if (!SUPABASE_CONFIGURED) return setAuthMessage("First add your Supabase Publishable key in script.js.");
    googleSignIn.disabled = true;
    setAuthMessage("Connecting to Google...");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
    if (error) { setAuthMessage(error.message); googleSignIn.disabled = false; }
  });
  $("#logoutButton").addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) showToast(error.message);
  });

  const todayISO = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  };
  const addDays = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  };
  const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const starterTasks = [
    {id:makeId(),title:"Finish Data Structures assignment",description:"Complete linked lists and stack implementation questions.",category:"Assignment",priority:"high",due:addDays(0),estimate:"2 hours",completed:false,created:Date.now()-50000},
    {id:makeId(),title:"Build portfolio homepage",description:"Create the hero section and add project cards.",category:"Project",priority:"medium",due:addDays(2),estimate:"3+ hours",completed:false,created:Date.now()-40000},
    {id:makeId(),title:"Revise Operating Systems",description:"Review process scheduling and memory management.",category:"Exam",priority:"high",due:addDays(4),estimate:"1 hour",completed:false,created:Date.now()-30000},
    {id:makeId(),title:"Read 10 pages of a tech book",description:"A little learning every day adds up.",category:"Personal",priority:"low",due:addDays(1),estimate:"30 min",completed:true,created:Date.now()-20000}
  ];

 
async function loadTasks() {
  if (!currentUser) return [];

  try {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (data.length > 0) {
      return data.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description || "",
        category: row.category || "Personal",
        priority: row.priority || "medium",
        due: row.due_date || "",
        estimate: row.estimate || "",
        completed: row.completed || false,
        created: new Date(row.created_at).getTime()
      }));
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    const oldTasks = saved ? JSON.parse(saved) : starterTasks;

    if (oldTasks.length > 0) {
      tasks = oldTasks;
      await saveTasks();
    }

    return oldTasks;
  } catch (error) {
    console.error("Cloud loading error:", error);
    showToast("Cloud loading failed. Please try again.");
    return [];
  }
}

async function saveTasks() {
  if (!currentUser) return;

  try {
    const cloudTasks = tasks.map(task => ({
      id: task.id,
      user_id: currentUser.id,
      title: task.title,
      description: task.description || "",
      category: task.category,
      priority: task.priority,
      due_date: task.due || null,
      estimate: task.estimate || "",
      completed: task.completed,
      created_at: new Date(task.created || Date.now()).toISOString()
    }));

    if (cloudTasks.length > 0) {
      const { error } = await supabase
        .from("tasks")
        .upsert(cloudTasks, { onConflict: "id" });

      if (error) throw error;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Cloud saving error:", error);
    showToast("Cloud save failed. Please try again.");
  }
}

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function formatDate(dateString) {
    if (!dateString) return "No due date";
    return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined,{month:"short",day:"numeric"});
  }
  function dateStatus(task) {
    if (!task.due || task.completed) return {text:task.due ? `Due ${formatDate(task.due)}` : "No due date",className:""};
    if (task.due < todayISO()) return {text:`Overdue · ${formatDate(task.due)}`,className:"overdue"};
    if (task.due === todayISO()) return {text:"Due today",className:"today"};
    return {text:`Due ${formatDate(task.due)}`,className:""};
  }
  function visibleTasks() {
    const query = $("#searchInput").value.trim().toLowerCase();
    const category = $("#categoryFilter").value;
    const status = $("#statusFilter").value;
    let result = tasks.filter(task => {
      const textMatch = `${task.title} ${task.description} ${task.category}`.toLowerCase().includes(query);
      const categoryMatch = category === "all" || task.category === category;
      const statusMatch = status === "all" || (status === "completed" ? task.completed : !task.completed);
      let filterMatch = true;
      if (currentFilter === "today") filterMatch = task.due === todayISO() && !task.completed;
      else if (currentFilter === "upcoming") filterMatch = task.due > todayISO() && !task.completed;
      else if (currentFilter === "completed") filterMatch = task.completed;
      else if (currentFilter.startsWith("priority-")) filterMatch = task.priority === currentFilter.replace("priority-","");
      return textMatch && categoryMatch && statusMatch && filterMatch;
    });
    const sort = $("#sortSelect").value;
    const priorityOrder = {high:0,medium:1,low:2};
    result.sort((a,b) => {
      if (sort === "priority") return priorityOrder[a.priority]-priorityOrder[b.priority];
      if (sort === "created") return b.created-a.created;
      if (sort === "title") return a.title.localeCompare(b.title);
      return (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31");
    });
    return result;
  }
  function renderTask(task) {
    const due = dateStatus(task);
    return `<article class="task-card ${task.completed ? "is-complete" : ""}">
      <input class="task-check" type="checkbox" data-action="toggle" data-id="${escapeHTML(task.id)}" ${task.completed ? "checked" : ""} aria-label="Mark ${escapeHTML(task.title)} as ${task.completed ? "active" : "completed"}">
      <div class="task-main"><div class="task-title">${escapeHTML(task.title)}</div>
        ${task.description ? `<div class="task-description">${escapeHTML(task.description)}</div>` : ""}
        <div class="task-meta"><span class="tag">${escapeHTML(task.category)}</span>
          <span class="priority-tag ${escapeHTML(task.priority)}">${escapeHTML(task.priority[0].toUpperCase()+task.priority.slice(1))}</span>
          <span class="due-label ${due.className}">${escapeHTML(due.text)}</span></div>
      </div>
      <div class="task-side"><div class="task-actions">
        <button class="task-action" data-action="edit" data-id="${escapeHTML(task.id)}" title="Edit task" aria-label="Edit task">✎</button>
        <button class="task-action" data-action="delete" data-id="${escapeHTML(task.id)}" title="Delete task" aria-label="Delete task">×</button>
      </div><span class="estimate">◷ ${escapeHTML(task.estimate)}</span></div>
    </article>`;
  }
  function renderStats() {
    const total = tasks.length, completed = tasks.filter(t=>t.completed).length, active = total-completed;
    const dueToday = tasks.filter(t=>!t.completed && t.due===todayISO()).length;
    const overdue = tasks.filter(t=>!t.completed && t.due && t.due<todayISO()).length;
    const percent = total ? Math.round(completed/total*100) : 0;
    $("#totalStat").textContent=total; $("#activeStat").textContent=`${active} active`;
    $("#completedStat").textContent=completed; $("#completionRate").textContent=`${percent}%`;
    $("#dueTodayStat").textContent=dueToday; $("#overdueStat").textContent=overdue;
    $("#allCount").textContent=total; $("#todayCount").textContent=dueToday;
    $("#ringPercent").textContent=`${percent}%`;
    $("#progressRing").style.background=`conic-gradient(#9b8cff ${percent}%,#2b3650 ${percent}% 100%)`;
    $("#progressMessage").textContent=percent===100 && total ? "Outstanding work!" : percent>=60 ? "You're on a roll!" : percent>0 ? "Good progress!" : "A fresh start!";
    $("#progressDetail").textContent=total ? `${completed} of ${total} tasks completed` : "Add a task and build momentum.";
    const weekStart = new Date(); weekStart.setDate(weekStart.getDate()-6); weekStart.setHours(0,0,0,0);
    const weekCount = tasks.filter(t=>t.completed && t.completedAt && t.completedAt>=weekStart.getTime()).length;
    $("#weeklyCount").textContent=`${Math.min(weekCount,7)} / 7`;
    $("#weeklyBar").style.width=`${Math.min(weekCount/7*100,100)}%`;
  }
  function render() {
    const list = visibleTasks();
    $("#taskList").innerHTML=list.map(renderTask).join("");
    $("#taskList").hidden=list.length===0; $("#emptyState").hidden=list.length!==0;
    $("#visibleCount").textContent=list.length; $("#footerSummary").textContent=`Showing ${list.length} of ${tasks.length} tasks`;
    renderStats();
    const names={all:"Overview",today:"Today",upcoming:"Upcoming",completed:"Completed","priority-high":"High priority","priority-medium":"Medium priority","priority-low":"Low priority"};
    $("#breadcrumbTitle").textContent=names[currentFilter]||"Overview";
    $("#listHeading").childNodes[0].textContent=(currentFilter==="all"?"All tasks":names[currentFilter])+" ";
    $("#pageTitle").innerHTML=currentFilter==="today"?'Your <span>day, your pace.</span>':currentFilter==="completed"?'Look what you’ve <span>achieved.</span>':'Good day, <span>let\'s focus.</span>';
  }
  function showToast(message) {
    const toast=$("#toast"); toast.textContent=message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2400);
  }
  function openModal(task=null, presetCategory=null) {
    $("#taskForm").reset(); $("#taskId").value=task?.id||"";
    $("#taskTitle").value=task?.title||""; $("#taskDescription").value=task?.description||"";
    $("#taskCategory").value=task?.category||presetCategory||"Assignment";
    $("#taskPriority").value=task?.priority||"medium"; $("#taskDue").value=task?.due||todayISO();
    $("#taskEstimate").value=task?.estimate||"1 hour"; $("#modalTitle").textContent=task?"Edit task":"Create a task";
    $("#modalBackdrop").hidden=false; document.body.style.overflow="hidden";
    setTimeout(()=>$("#taskTitle").focus(),50);
  }
  function closeModal() { $("#modalBackdrop").hidden=true; document.body.style.overflow=""; }
  function handleTaskSubmit(event) {
    event.preventDefault();
    const title=$("#taskTitle").value.trim();
    if (!title) { $("#taskTitle").focus(); return; }
    const id=$("#taskId").value, existing=tasks.find(t=>t.id===id);
    const task={id:id||makeId(),title,description:$("#taskDescription").value.trim(),category:$("#taskCategory").value,
      priority:$("#taskPriority").value,due:$("#taskDue").value,estimate:$("#taskEstimate").value,
      completed:existing?.completed||false,completedAt:existing?.completedAt||null,created:existing?.created||Date.now()};
    if (existing) tasks=tasks.map(t=>t.id===id?task:t); else tasks.unshift(task);
    saveTasks(); render(); closeModal(); showToast(existing?"Task updated successfully":"New task added");
  }
  function handleListAction(event) {
    const target=event.target.closest("[data-action]"); if (!target) return;
    const {action,id}=target.dataset, task=tasks.find(t=>t.id===id); if (!task) return;
    if (action==="toggle") { task.completed=target.checked; task.completedAt=target.checked?Date.now():null; saveTasks(); render(); showToast(target.checked?"Task completed. Great job!":"Task moved back to active"); }
    else if (action==="edit") openModal(task);
    else if (action==="delete") { if (!confirm(`Delete "${task.title}"?`)) return; tasks=tasks.filter(t=>t.id!==id); saveTasks(); render(); showToast("Task deleted"); }
  }
  function setFilter(filter) {
    currentFilter=filter; $$(".nav-item").forEach(button=>button.classList.toggle("active",button.dataset.filter===filter));
    render(); if (window.innerWidth<=900) $("#sidebar").classList.remove("open");
  }
  function bindEvents() {
    $("#taskForm").addEventListener("submit",handleTaskSubmit);
    $("#taskList").addEventListener("click",handleListAction); $("#taskList").addEventListener("change",handleListAction);
    $$(".nav-item").forEach(button=>button.addEventListener("click",()=>setFilter(button.dataset.filter)));
    ["searchInput","sortSelect","categoryFilter","statusFilter"].forEach(id=>$("#"+id).addEventListener(id==="searchInput"?"input":"change",render));
    $("#addTaskTop").addEventListener("click",()=>openModal()); $("#emptyAddBtn").addEventListener("click",()=>openModal());
    $("#closeModal").addEventListener("click",closeModal); $("#cancelModal").addEventListener("click",closeModal);
    $("#modalBackdrop").addEventListener("click",event=>{if(event.target===$("#modalBackdrop"))closeModal();});
    $("#filterToggle").addEventListener("click",()=>$("#filterRow").classList.toggle("show"));
    $("#resetFilters").addEventListener("click",()=>{$("#categoryFilter").value="all";$("#statusFilter").value="all";$("#searchInput").value="";render();});
    $("#quickAssignment").addEventListener("click",()=>openModal(null,"Assignment"));
    $("#quickProject").addEventListener("click",()=>openModal(null,"Project"));
    $("#quickExam").addEventListener("click",()=>openModal(null,"Exam"));
    $("#clearCompletedBtn").addEventListener("click",()=>{
      const count=tasks.filter(t=>t.completed).length;
      if(!count){showToast("No completed tasks to clear");return;}
      if(confirm(`Remove ${count} completed task${count===1?"":"s"}?`)){tasks=tasks.filter(t=>!t.completed);saveTasks();render();showToast("Completed tasks cleared");}
    });
    $("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape")closeModal();
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){event.preventDefault();$("#searchInput").focus();}
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="n"){event.preventDefault();openModal();}
    });
  }
  function init() {
    $("#todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
    bindEvents();
  }
  
window.addEventListener("focusflow-auth-ready", async () => {
  tasks = await loadTasks();
  bindEvents();
  render();
});

if (currentUser) {
  tasks = await loadTasks();
  bindEvents();
  render();
}

})();
