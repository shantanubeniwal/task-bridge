const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

// Temporary in-memory state (will be replaced by Java REST API calls)
let tasks = [
  { id: 1, title: "Build frontend UI", completed: true },
  { id: 2, title: "Connect Java Spring Boot backend", completed: false }
];

function renderTasks() {
  taskList.innerHTML = "";
  emptyState.style.display = tasks.length === 0 ? "block" : "none";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    const span = document.createElement("span");
    span.className = "task-title";
    span.textContent = task.title;
    span.addEventListener("click", () => toggleTask(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.appendChild(span);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

function addTask(title) {
  const newTask = {
    id: Date.now(),
    title: title.trim(),
    completed: false
  };
  tasks.push(newTask);
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskInput.value.trim()) return;
  addTask(taskInput.value);
  taskInput.value = "";
});

// Initial render
renderTasks();