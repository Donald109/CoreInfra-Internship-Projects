const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const viewBtn = document.getElementById("viewBtn");
const taskList = document.getElementById("taskList");
const toast = document.getElementById("toast");

let tasks = [];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "");

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      tasks[index].done = checkbox.checked;
      renderTasks();
      showToast(checkbox.checked ? "Task completed!" : "Task marked incomplete");
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    left.appendChild(checkbox);
    left.appendChild(title);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✘";
    deleteBtn.addEventListener("click", () => {
      tasks.splice(index, 1);
      renderTasks();
      showToast("Task deleted!");
    });

    li.appendChild(left);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

function addTask() {
  const title = taskInput.value.trim();

  if (title === "") {
    return;
  }

  tasks.push({ title: title, done: false });
  taskInput.value = "";
  renderTasks();
  showToast("Task added!");
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

viewBtn.addEventListener("click", () => {
  taskList.classList.toggle("hidden");
  viewBtn.textContent = taskList.classList.contains("hidden") ? "View Tasks" : "Hide Tasks";
});