const taskInput = document.getElementById("taskInput");
const list = document.getElementById("list");
const addBtn = document.getElementById("addBtn");
const clearBtn = document.getElementById("clear");
const search = document.getElementById("search");
const theme = document.getElementById("theme");

const category = document.getElementById("category");
const priority = document.getElementById("priority");
const dueDate = document.getElementById("dueDate");

const sound = document.getElementById("doneSound");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let draggedIndex = null;

/* 🤖 SMART RULES */
const smartRules = {
  study: ["Read", "Take notes", "Practice", "Revise"],
  workout: ["Warm up", "Exercise", "Cooldown", "Stretch"],
  youtube: ["Script", "Record", "Edit", "Upload"],
  coding: ["Plan", "Code", "Test", "Debug"],
  shopping: ["List", "Compare", "Buy"]
};

/* SAVE */
function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

/* 💡 SMART SUGGESTIONS */
function getSuggestion(text) {
  const t = text.toLowerCase();

  if (t.includes("study")) return "Break into chapters 📚";
  if (t.includes("youtube")) return "Script → Record → Edit 🎬";
  if (t.includes("code")) return "Plan → Build → Test 💻";

  return "Break into smaller steps ✨";
}

/* 📅 AUTO SCHEDULING */
function autoSchedule(todo) {
  const today = new Date();
  let days = 1;

  const t = todo.text.toLowerCase();

  if (t.includes("urgent")) days = 0;
  else if (t.includes("project")) days = 3;
  else if (t.includes("study")) days = 2;

  const d = new Date(today);
  d.setDate(today.getDate() + days);

  todo.dueDate = d.toISOString().split("T")[0];
}

/* 🤖 AUTO BREAK INTO SUBTASKS */
function autoBreak(todo, index) {
  let match = null;

  Object.keys(smartRules).forEach(key => {
    if (todo.text.toLowerCase().includes(key)) {
      match = smartRules[key];
    }
  });

  if (!match) {
    match = ["Plan", "Work", "Review", "Finish"];
  }

  todos[index].subtasks = match.map(t => ({
    text: t,
    done: false
  }));
}

/* 🔔 NOTIFICATION */
function notify(task) {
  if (Notification.permission === "granted") {
    new Notification("⏰ Due Task", {
      body: task.text
    });
  }
}

/* 📊 PROGRESS */
function getProgress(todo) {
  if (!todo.subtasks?.length) return 0;
  const done = todo.subtasks.filter(s => s.done).length;
  return Math.round((done / todo.subtasks.length) * 100);
}

/* ✔️ AUTO COMPLETE */
function autoComplete(todo) {
  if (!todo.subtasks?.length) return;
  if (todo.subtasks.every(s => s.done)) {
    todo.done = true;
    sound.play();
  }
}

/* 🎨 RENDER */
function render(filter = "") {
  list.innerHTML = "";

  const filtered = todos.filter(t =>
    t.text.toLowerCase().includes(filter.toLowerCase())
  );

  filtered.forEach((todo, i) => {
    const li = document.createElement("li");
    li.className = "task";
    li.draggable = true;

    const progress = getProgress(todo);

    li.innerHTML = `
      <div>
        <input type="checkbox" ${todo.done ? "checked" : ""}>

        <strong>${todo.text}</strong>

        <span class="badge ${todo.priority.toLowerCase()}">
          ${todo.priority}
        </span>

        <small>📂 ${todo.category}</small>
        <small>📅 ${todo.dueDate || "No date"}</small>

        <div>
          Progress: ${progress}%
          <div style="height:5px;background:#444;border-radius:5px;">
            <div style="width:${progress}%;height:5px;background:lime;"></div>
          </div>
        </div>

        <button class="expand">📂 Subtasks</button>
        <div class="subtasks" style="display:none;"></div>
      </div>

      <div>
        <button class="edit">✏️</button>
        <button class="del">🗑️</button>
      </div>
    `;

    const cb = li.querySelector("input");
    const del = li.querySelector(".del");
    const edit = li.querySelector(".edit");
    const expand = li.querySelector(".expand");
    const subBox = li.querySelector(".subtasks");

    /* COMPLETE */
    cb.addEventListener("change", () => {
      todos[i].done = cb.checked;
      if (cb.checked) sound.play();
      save();
      render(search.value);
    });

    /* DELETE */
    del.addEventListener("click", () => {
      todos.splice(i, 1);
      save();
      render(search.value);
    });

    /* EDIT */
    edit.addEventListener("click", () => {
      taskInput.value = todo.text;
      category.value = todo.category;
      priority.value = todo.priority;
      dueDate.value = todo.dueDate;
      todos.splice(i, 1);
    });

    /* SUBTASKS */
    expand.addEventListener("click", () => {
      const subs = todos[i].subtasks || [];

      subBox.style.display =
        subBox.style.display === "none" ? "block" : "none";

      subBox.innerHTML = subs.map((s, si) => `
        <div>
          <input type="checkbox" ${s.done ? "checked" : ""} data-si="${si}">
          <span style="text-decoration:${s.done ? "line-through" : "none"}">
            ${s.text}
          </span>
        </div>
      `).join("");

      subBox.querySelectorAll("input").forEach(box => {
        box.addEventListener("change", e => {
          const si = e.target.dataset.si;
          todos[i].subtasks[si].done = e.target.checked;

          autoComplete(todos[i]);

          save();
          render(search.value);
        });
      });
    });

    /* DRAG */
    li.addEventListener("dragstart", () => {
      draggedIndex = i;
      li.classList.add("dragging");
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    list.appendChild(li);
  });

  checkDueDates();
  save();
}

/* ⏰ DUE CHECK */
function checkDueDates() {
  const today = new Date().toISOString().split("T")[0];

  todos.forEach(t => {
    if (t.dueDate === today && !t.notified) {
      notify(t);
      t.notified = true;
    }
  });

  save();
}

/* ➕ ADD */
addBtn.addEventListener("click", () => {
  if (!taskInput.value.trim()) return;

  const newTask = {
    text: taskInput.value,
    category: category.value,
    priority: priority.value,
    dueDate: dueDate.value,
    done: false,
    subtasks: [],
    notified: false
  };

  console.log(getSuggestion(newTask.text));

  if (!newTask.dueDate) autoSchedule(newTask);

  todos.push(newTask);

  autoBreak(newTask, todos.length - 1);

  taskInput.value = "";

  save();
  render();
});

/* 🧹 CLEAR */
clearBtn.addEventListener("click", () => {
  todos = [];
  save();
  render();
});

/* 🔍 SEARCH */
search.addEventListener("input", () => {
  render(search.value);
});

/* 🌙 THEME */
theme.addEventListener("click", () => {
  document.body.classList.toggle("light");
});

/* 🔔 PERMISSION */
if ("Notification" in window) {
  Notification.requestPermission();
}

/* 🧲 DRAG DROP */
list.addEventListener("dragover", e => {
  e.preventDefault();

  const after = getAfter(list, e.clientY);
  const item = todos.splice(draggedIndex, 1)[0];

  if (!after) todos.push(item);
  else {
    const index = [...list.children].indexOf(after);
    todos.splice(index, 0, item);
  }

  draggedIndex = null;
  render(search.value);
});

/* helper */
function getAfter(container, y) {
  const els = [...container.querySelectorAll(".task:not(.dragging)")];

  return els.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    }

    return closest;
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

/* INIT */
render();