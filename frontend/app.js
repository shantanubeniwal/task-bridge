const API_URL = "http://localhost:8080/api/tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

let tasks = [];

async function fetchTasks() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`GET /api/tasks failed with status ${response.status}`);
    }
    const data = await response.json();
    tasks = Array.isArray(data) ? data : [];
    renderTasks();
  } catch (error) {
    console.error("Error fetching tasks:", error);
  }
}

async function addTask(title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: cleanTitle }),
    });
    if (!response.ok) {
      throw new Error(`POST /api/tasks failed with status ${response.status}`);
    }
    const created = await response.json();
    tasks.push(created);
    renderTasks();
  } catch (error) {
    console.error("Error adding task:", error);
  }
}

async function toggleTask(id) {
  try {
    const response = await fetch(`${API_URL}/${id}/toggle`, {
      method: "PATCH",
    });
    if (!response.ok) {
      throw new Error(`PATCH /api/tasks/${id}/toggle failed with status ${response.status}`);
    }
    const updated = await response.json();
    tasks = tasks.map((task) => (task.id === id ? updated : task));
    renderTasks();
  } catch (error) {
    console.error("Error toggling task:", error);
  }
}

async function deleteTask(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`DELETE /api/tasks/${id} failed with status ${response.status}`);
    }
    tasks = tasks.filter((task) => task.id !== id);
    renderTasks();
  } catch (error) {
    console.error("Error deleting task:", error);
  }
}

function renderTasks() {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-state";
    emptyLi.textContent = "No tasks yet. Add one above.";
    taskList.appendChild(emptyLi);
    return;
  }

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

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskInput.value.trim()) return;
  addTask(taskInput.value);
  taskInput.value = "";
});

fetchTasks();