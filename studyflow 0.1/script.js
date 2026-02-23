// Initial Data
let tasks = JSON.parse(localStorage.getItem('student_tasks')) || [];
let streak = parseInt(localStorage.getItem('streak')) || 0;
let notes = localStorage.getItem('notes') || '';
const today = new Date().toISOString().split('T')[0];

// DOM Elements
const tasksContainer = document.getElementById('tasksList');
const streakSpan = document.getElementById('streakDisplay');
const doneSpan = document.getElementById('doneCount');
const pendingSpan = document.getElementById('pendingCount');
const donutCanvas = document.getElementById('donutChart');
const barCanvas = document.getElementById('barChart');
const searchInput = document.getElementById('searchInput');
const taskTitle = document.getElementById('taskTitle');
const taskSubject = document.getElementById('taskSubject');
const taskDate = document.getElementById('taskDate');
const taskTime = document.getElementById('taskTime');
const addBtn = document.getElementById('addTaskBtn');
const fab = document.getElementById('fabAdd');
const notesText = document.getElementById('notesText');
const summarySpan = document.getElementById('summaryText');
const ringPercent = document.getElementById('ringPercent');
const progressCircle = document.getElementById('progressCircle');
let donutChart, barChart;
let timerIntervals = {};

taskDate.value = today;
notesText.value = notes;

// Dark Mode
document.getElementById('darkModeToggle').addEventListener('click', () => document.body.classList.toggle('dark'));

// Fullscreen
document.getElementById('fullscreenBtn').addEventListener('click', () => {
  if(!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
});

// Calendar
document.getElementById('calendarBtn').addEventListener('click', ()=>taskDate.showPicker());

// PDF Export
document.getElementById('exportPdfBtn').addEventListener('click', ()=>{
  html2pdf().from(document.getElementById('dashboard')).set({margin:0.5, filename:'tasks.pdf'}).save();
});

// Reset
document.getElementById('resetAllBtn').addEventListener('click', ()=>{
  if(confirm("Clear ALL tasks, streaks, charts?")){
    tasks=[]; streak=0; notes=''; localStorage.clear();
    notesText.value=''; renderAll();
  }
});

// Notes Auto-save
notesText.addEventListener('input', e=>{ notes=e.target.value; localStorage.setItem('notes', notes); });

// Add Task
addBtn.addEventListener('click', addTask);
fab.addEventListener('click', addTask);

// Search
searchInput.addEventListener('input', renderTasks);

renderAll();

function saveTasks(){ 
  localStorage.setItem('student_tasks', JSON.stringify(tasks));
  localStorage.setItem('streak', streak);
  updateStatsAndCharts();
}

function updateStatsAndCharts(){
  const done=tasks.filter(t=>t.completed).length;
  const pending=tasks.length-done;
  doneSpan.innerText=done;
  pendingSpan.innerText=pending;
  streakSpan.innerText=streak;

  // Summary
  const todayTasks = tasks.filter(t=>t.date===today);
  summarySpan.innerText=todayTasks.length ? todayTasks.map(t=>t.title).join(', ') : 'No tasks today';

  // Donut
  if(donutChart) donutChart.destroy();
  donutChart = new Chart(donutCanvas,{
    type:'doughnut',
    data:{labels:['Done','Pending'], datasets:[{data:[done,pending],backgroundColor:['#4f7df3','#ffae42'], borderWidth:0}]},
    options:{cutout:'70%', plugins:{legend:{display:false}}}
  });

  // Bar
  const subjects=['Math','Physics','Literature','History'];
  const counts = subjects.map(s=>tasks.filter(t=>t.subject===s).length);
  if(barChart) barChart.destroy();
  barChart = new Chart(barCanvas,{
    type:'bar',
    data:{labels:subjects,datasets:[{label:'Tasks',data:counts,backgroundColor:'#4f7df3'}]},
    options:{scales:{y:{beginAtZero:true}}, plugins:{legend:{display:false}}}
  });

  // Progress Ring
  const percent = tasks.length ? Math.round((done/tasks.length)*100) : 0;
  ringPercent.textContent = percent+'%';
  const dashOffset = 326.56 - (326.56 * percent)/100;
  progressCircle.setAttribute('stroke-dashoffset', dashOffset);
}

function renderTasks(){
  const filter = searchInput.value.toLowerCase();
  let html='';
  tasks.forEach((task,index)=>{
    if(!task.title.toLowerCase().includes(filter)) return;
    html+=`<div class="task-card" data-id="${index}">
      <div>
        <input type="checkbox" class="task-check" ${task.completed?'checked':''} data-index="${index}">
        <span>${task.title} (${task.subject}) - ${task.date} ${task.time}</span>
      </div>
      <button onclick="deleteTask(${index})"><i class="fas fa-trash"></i></button>
    </div>`;
  });
  tasksContainer.innerHTML = html || '<p style="padding:10px;">No tasks found</p>';

  document.querySelectorAll('.task-check').forEach(cb=>{
    cb.addEventListener('change', function(){
      const idx = this.dataset.index;
      tasks[idx].completed=this.checked;
      if(this.checked) streak++; else streak=Math.max(0,streak-1);
      saveTasks();
      renderTasks();
    });
  });
  updateStatsAndCharts();
}

window.deleteTask = idx=>{
  tasks.splice(idx,1);
  saveTasks();
  renderTasks();
}

function addTask(){
  const title=taskTitle.value.trim(); if(!title) return alert('Enter task title');
  const subject=taskSubject.value, date=taskDate.value, time=taskTime.value;
  let timerSec=parseInt(prompt('Set countdown seconds (0 for no timer)','0'));
  timerSec = isNaN(timerSec)?0:timerSec;
  tasks.push({title, subject, date, time, timerDuration:timerSec, remaining:timerSec, completed:false});
  taskTitle.value=''; saveTasks(); renderTasks();
}

function renderAll(){ renderTasks(); updateStatsAndCharts(); }