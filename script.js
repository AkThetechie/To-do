
// ==========================================
// 1. DOM ELEMENT SELECTION
// ==========================================

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");

const filterAll = document.getElementById("filter-all");
const filterPending = document.getElementById("filter-pending");
const filterCompleted = document.getElementById("filter-completed");


// ==========================================
// 2. TASK DATA
// ==========================================

let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];

let currentFilter = "all";


// ==========================================
// 3. SAVE TASKS
// ==========================================

function saveTasks() {
    localStorage.setItem("todoTasks", JSON.stringify(tasks));
}


// ==========================================
// 4. UPDATE STATISTICS
// ==========================================

function updateStats() {

    const completed = tasks.filter(task => task.completed).length;

    const pending = tasks.length - completed;

    totalCount.textContent = `Total: ${tasks.length}`;

    completedCount.textContent = `Completed: ${completed}`;

    pendingCount.textContent = `Pending: ${pending}`;
}


// ==========================================
// 5. DISPLAY TASKS
// ==========================================

function renderTasks() {

    // Clear existing list
    taskList.replaceChildren();

    // Apply selected filter
    let filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });


    // Create HTML elements for every task
    filteredTasks.forEach(task => {

        const li = document.createElement("li");
        li.classList.add("task-item");

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // Task description
        const taskText = document.createElement("span");
        taskText.textContent = task.task;
        taskText.classList.add("task-text");

        if (task.completed) {
            taskText.classList.add("completed");
        }

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.type = "button";
        deleteBtn.classList.add("delete-btn");


        // ==================================
        // 6. COMPLETE / UNCOMPLETE TASK
        // ==================================

        checkbox.addEventListener("change", () => {

            task.completed = checkbox.checked;

            saveTasks();
            renderTasks();

        });


        // ==================================
        // 7. DELETE TASK
        // ==================================

        deleteBtn.addEventListener("click", () => {

            tasks = tasks.filter(t => t.id !== task.id);

            saveTasks();
            renderTasks();

        });


        // Add elements to list item
        li.append(checkbox, taskText, deleteBtn);

        // Add list item to UL
        taskList.append(li);

    });


    // Update statistics
    updateStats();

    // Update active filter button
    filterAll.classList.toggle("active", currentFilter === "all");
    filterPending.classList.toggle("active", currentFilter === "pending");
    filterCompleted.classList.toggle("active", currentFilter === "completed");

}


// ==========================================
// 8. ADD NEW TASK
// ==========================================

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        return;
    }

    const newTask = {
        id: Date.now(),
        task: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    currentFilter = "all";

    renderTasks();

});


// ==========================================
// 9. FILTER BUTTONS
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
// 10. INITIAL DISPLAY
// ==========================================

renderTasks();
