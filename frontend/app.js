const API_URL = "http://localhost:8080/api/tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const connectionBar = document.getElementById("connection-bar");
const statusMessage = document.getElementById("status-message");
const retryBtn = document.getElementById("retry-btn");
const appContent = document.getElementById("app-content");

let tasks = [];
let lastRetryAction = fetchTasks;

function setAppVisible(isVisible) {
  if (!appContent) return;
  appContent.classList.toggle("hidden", !isVisible);
}

function setConnectionBarVisible(isVisible) {
  if (!connectionBar) return;
  connectionBar.classList.toggle("hidden", !isVisible);
}

function setStatus(message = "", isError = false, retryAction = null) {
  if (!statusMessage) return;
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", Boolean(message && isError));

  if (message) {
    lastRetryAction = retryAction || fetchTasks;
    setConnectionBarVisible(true);
  } else {
    setConnectionBarVisible(false);
  }
}

async function fetchTasks() {
  setAppVisible(false);
  setStatus("Connecting to server...", false, fetchTasks);

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }
    const data = await response.json();
    tasks = Array.isArray(data) ? data : [];
    setStatus("");
    setAppVisible(true);
    renderTasks();
  } catch (error) {
    console.error("Error fetching tasks:", error);
    setAppVisible(false);
    setStatus(
      "Error: Unable to connect to the server at http://localhost:8080/api/tasks.",
      true,
      fetchTasks
    );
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
      throw new Error(`Failed to add task (${response.status})`);
    }
    const created = await response.json();
    tasks.push(created);
    setStatus("");
    setAppVisible(true);
    renderTasks();
  } catch (error) {
    console.error("Error adding task:", error);
    setAppVisible(false);
    setStatus(
      "Failed to add task. Check that the backend is running.",
      true,
      () => addTask(cleanTitle)
    );
  }
}

async function toggleTask(id) {
  try {
    const response = await fetch(`${API_URL}/${id}/toggle`, {
      method: "PATCH",
    });
    if (!response.ok) {
      throw new Error(`Failed to update task (${response.status})`);
    }
    const updated = await response.json();
    tasks = tasks.map((task) => (task.id === id ? updated : task));
    setStatus("");
    setAppVisible(true);
    renderTasks();
  } catch (error) {
    console.error("Error toggling task:", error);
    setAppVisible(false);
    setStatus("Failed to update task status.", true, () => toggleTask(id));
  }
}

async function deleteTask(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`Failed to delete task (${response.status})`);
    }
    tasks = tasks.filter((task) => task.id !== id);
    setStatus("");
    setAppVisible(true);
    renderTasks();
  } catch (error) {
    console.error("Error deleting task:", error);
    setAppVisible(false);
    setStatus("Failed to delete task.", true, () => deleteTask(id));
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

if (retryBtn) {
  retryBtn.addEventListener("click", async () => {
    retryBtn.disabled = true;
    retryBtn.textContent = "Retrying...";
    try {
      await lastRetryAction();
    } finally {
      retryBtn.disabled = false;
      retryBtn.textContent = "Retry";
    }
  });
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskInput.value.trim()) return;
  addTask(taskInput.value);
  taskInput.value = "";
});

fetchTasks();