
// ==========================================
// 1. DOM ELEMENT SELECTION
// ==========================================

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");

const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");

const filterAll = document.getElementById("filter-all");
const filterPending = document.getElementById("filter-pending");
const filterCompleted = document.getElementById("filter-completed");

const searchInput = document.getElementById("search-input");

const progressBar = document.getElementById("progress-bar");
const progressLabel = document.getElementById("progress-label");
const progressTrack = document.getElementById("progress-track");

const emptyMessage = document.getElementById("empty-message");
const clearCompletedBtn = document.getElementById("clear-completed");

const themeToggle = document.getElementById("theme-toggle");


// ==========================================
// 2. LOAD SAVED TASKS
// ==========================================

function loadTasks() {

    try {

        const savedTasks = JSON.parse(
            localStorage.getItem("todoTasks")
        );

        if (!Array.isArray(savedTasks)) {
            return [];
        }

        // Add default values for older tasks
        return savedTasks
            .filter(task => task && typeof task.task === "string")
            .map(task => ({
                ...task,
                id: task.id ?? Date.now() + Math.random(),
                completed: task.completed === true,
                priority: ["low", "medium", "high"].includes(task.priority)
                    ? task.priority
                    : "medium",
                category: ["Work", "Study", "Personal", "Other"].includes(task.category)
                    ? task.category
                    : "Study",
                dueDate: typeof task.dueDate === "string"
                    ? task.dueDate
                    : ""
            }));

    } catch (error) {

        console.error("Could not load saved tasks:", error);
        return [];

    }

}


let tasks = loadTasks();

let currentFilter = "all";


// ==========================================
// 3. SAVE TASKS
// ==========================================

function saveTasks() {

    try {

        localStorage.setItem(
            "todoTasks",
            JSON.stringify(tasks)
        );

    } catch (error) {

        console.error("Could not save tasks:", error);
        alert("Unable to save tasks. Check your browser storage.");

    }

}


// ==========================================
// 4. DATE UTILITIES
// ==========================================

function getToday() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function formatDate(dateString) {

    if (!dateString) {
        return "";
    }

    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// ==========================================
// 5. UPDATE STATISTICS
// ==========================================

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    totalCount.textContent = `Total: ${total}`;

    completedCount.textContent = `Completed: ${completed}`;

    pendingCount.textContent = `Pending: ${pending}`;

    progressLabel.textContent = `${percentage}% completed`;

    progressBar.style.width = `${percentage}%`;

    progressTrack.setAttribute(
        "aria-valuenow",
        percentage
    );

}


// ==========================================
// 6. RENDER TASKS
// ==========================================

function renderTasks() {

    // Clear previous HTML
    taskList.replaceChildren();


    // Apply filters and search
    const filteredTasks = tasks.filter(task => {

        // Status filter
        if (currentFilter === "pending" && task.completed) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }

        // Search filter
        const searchText = searchInput.value
            .trim()
            .toLowerCase();

        if (
            searchText &&
            !task.task.toLowerCase().includes(searchText)
        ) {
            return false;
        }

        return true;

    });


    // Show empty message when no results
    emptyMessage.hidden = filteredTasks.length !== 0;


    // Create each task
    filteredTasks.forEach(task => {

        const li = document.createElement("li");
        li.classList.add("task-item");


        // ==================================
        // CHECKBOX
        // ==================================

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.classList.add("task-checkbox");
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            `Mark ${task.task} as completed`
        );


        // ==================================
        // TASK DETAILS
        // ==================================

        const details = document.createElement("div");
        details.classList.add("task-details");


        const taskText = document.createElement("span");

        taskText.textContent = task.task;
        taskText.classList.add("task-text");

        if (task.completed) {
            taskText.classList.add("completed");
        }


        // ==================================
        // CATEGORY AND PRIORITY
        // ==================================

        const meta = document.createElement("div");
        meta.classList.add("task-meta");


        const categoryTag = document.createElement("span");

        categoryTag.textContent = task.category;
        categoryTag.classList.add("task-tag");


        const priorityTag = document.createElement("span");

        priorityTag.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);

        priorityTag.classList.add(
            "task-tag",
            `priority-${task.priority}`
        );


        meta.append(categoryTag, priorityTag);


        // ==================================
        // DUE DATE
        // ==================================

        if (task.dueDate) {

            const dateTag = document.createElement("span");

            dateTag.classList.add("task-date");

            dateTag.textContent = `Due: ${formatDate(task.dueDate)}`;

            if (
                task.dueDate < getToday() &&
                !task.completed
            ) {

                dateTag.classList.add("overdue");
                dateTag.textContent += " (Overdue)";

            }

            meta.append(dateTag);

        }


        details.append(taskText, meta);


        // ==================================
        // ACTION BUTTONS
        // ==================================

        const actions = document.createElement("div");
        actions.classList.add("task-actions");


        const editBtn = document.createElement("button");

        editBtn.type = "button";
        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");
        editBtn.setAttribute("aria-label", `Edit ${task.task}`);


        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");
        deleteBtn.setAttribute("aria-label", `Delete ${task.task}`);


        actions.append(editBtn, deleteBtn);


        // ==================================
        // COMPLETE / UNCOMPLETE
        // ==================================

        checkbox.addEventListener("change", () => {

            task.completed = checkbox.checked;

            saveTasks();
            renderTasks();

        });


        // ==================================
        // EDIT TASK
        // ==================================

        editBtn.addEventListener("click", () => {

            const updatedTask = prompt(
                "Edit your task:",
                task.task
            );

            if (updatedTask === null) {
                return;
            }

            const trimmedTask = updatedTask.trim();

            if (trimmedTask === "") {
                alert("Task cannot be empty.");
                return;
            }

            if (trimmedTask.length > 200) {
                alert("Task must be 200 characters or fewer.");
                return;
            }

            task.task = trimmedTask;

            saveTasks();
            renderTasks();

        });


        // ==================================
        // DELETE TASK
        // ==================================

        deleteBtn.addEventListener("click", () => {

            const confirmed = confirm(
                `Delete "${task.task}"?`
            );

            if (!confirmed) {
                return;
            }

            tasks = tasks.filter(
                t => t.id !== task.id
            );

            saveTasks();
            renderTasks();

        });


        // Add elements to task
        li.append(checkbox, details, actions);

        taskList.append(li);

    });


    // ==================================
    // UPDATE REMAINING UI
    // ==================================

    updateStats();

    filterAll.classList.toggle(
        "active",
        currentFilter === "all"
    );

    filterPending.classList.toggle(
        "active",
        currentFilter === "pending"
    );

    filterCompleted.classList.toggle(
        "active",
        currentFilter === "completed"
    );

}


// ==========================================
// 7. ADD NEW TASK
// ==========================================

taskForm.addEventListener("submit", event => {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        return;
    }

    if (taskText.length > 200) {
        alert("Task must be 200 characters or fewer.");
        return;
    }


    const newTask = {

        id: globalThis.crypto?.randomUUID?.() ??
            `${Date.now()}-${Math.random()}`,

        task: taskText,

        completed: false,

        priority: taskPriority.value,

        category: taskCategory.value,

        dueDate: taskDate.value

    };


    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    currentFilter = "all";

    renderTasks();

    taskInput.focus();

});


// ==========================================
// 8. FILTER BUTTONS
// ==========================================

filterAll.addEventListener("click", () => {

    currentFilter = "all";
    renderTasks();

});


filterPending.addEventListener("click", () => {

    currentFilter = "pending";
    renderTasks();

});


filterCompleted.addEventListener("click", () => {

    currentFilter = "completed";
    renderTasks();

});


// ==========================================
// 9. SEARCH TASKS
// ==========================================

searchInput.addEventListener("input", () => {

    renderTasks();

});


// ==========================================
// 10. CLEAR COMPLETED TASKS
// ==========================================

clearCompletedBtn.addEventListener("click", () => {

    const completedTasks = tasks.filter(
        task => task.completed
    );

    if (completedTasks.length === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmed = confirm(
        `Delete all ${completedTasks.length} completed tasks?`
    );

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(
        task => !task.completed
    );

    saveTasks();
    renderTasks();

});


// ==========================================
// 11. DARK MODE
// ==========================================

function applyTheme(theme) {

    const isDark = theme === "dark";

    document.body.classList.toggle(
        "dark-mode",
        isDark
    );

    themeToggle.textContent = isDark
        ? "Light Mode"
        : "Dark Mode";

}


let savedTheme = localStorage.getItem("todoTheme") || "light";

applyTheme(savedTheme);


themeToggle.addEventListener("click", () => {

    savedTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    localStorage.setItem("todoTheme", savedTheme);

    applyTheme(savedTheme);

});


// ==========================================
// 12. INITIAL DISPLAY
// ==========================================

renderTasks();
