const $ = (id) => document.getElementById(id);

let tasks = JSON.parse(localStorage.getItem('focusdesk-tasks') || '[]');
const saveTasks = () => localStorage.setItem('focusdesk-tasks', JSON.stringify(tasks));

function renderTasks() {
  $('task-list').innerHTML = '';
  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = task.done;
    check.setAttribute('aria-label', `Mark ${task.text} complete`);
    check.addEventListener('change', () => { tasks[index].done = check.checked; saveTasks(); renderTasks(); });
    const label = document.createElement('label'); label.textContent = task.text;
    const remove = document.createElement('button'); remove.className = 'remove'; remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${task.text}`);
    remove.addEventListener('click', () => { tasks.splice(index, 1); saveTasks(); renderTasks(); });
    li.append(check, label, remove); $('task-list').append(li);
  });
  const remaining = tasks.filter(t => !t.done).length;
  $('task-count').textContent = `${remaining} remaining`;
}
$('task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = $('task-input').value.trim();
  if (!text) return;
  tasks.push({ text, done: false }); saveTasks(); renderTasks();
  $('task-input').value = '';
});
renderTasks();

$('notes').value = localStorage.getItem('focusdesk-notes') || '';
$('notes').addEventListener('input', () => localStorage.setItem('focusdesk-notes', $('notes').value));

$('summarize').addEventListener('click', () => {
  const text = $('source-text').value.trim();
  if (!text) { $('summary').textContent = 'Add some text first.'; return; }
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const words = text.toLowerCase().match(/[a-z0-9']+/g) || [];
  const stop = new Set(['the','and','for','that','with','this','from','are','was','were','have','has','had','you','your','but','not','they','their','will','would','can','could','about','into','its']);
  const freq = {};
  words.forEach(w => { if (w.length > 3 && !stop.has(w)) freq[w] = (freq[w] || 0) + 1; });
  const scored = sentences.map((s, i) => ({
    s: s.trim(), i,
    score: (s.toLowerCase().match(/[a-z0-9']+/g) || []).reduce((n,w) => n + (freq[w] || 0), 0)
  }));
  const count = Math.min(3, Math.max(1, Math.ceil(sentences.length / 3)));
  const chosen = scored.sort((a,b) => b.score - a.score).slice(0,count).sort((a,b) => a.i - b.i);
  $('summary').textContent = chosen.map(x => x.s).join(' ');
});
$('clear').addEventListener('click', () => { $('source-text').value = ''; $('summary').textContent = 'Your short summary will appear here.'; });
