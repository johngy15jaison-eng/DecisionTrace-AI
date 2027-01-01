// DecisionTrace AI - Task Tracker

function getTaskStatuses() {
    return JSON.parse(
        localStorage.getItem("taskStatuses") || "{}"
    );
}

// Save Task Status
function saveTaskStatus(id, status) {

    const statuses = getTaskStatuses();

    statuses[id] = status;

    localStorage.setItem(
        "taskStatuses",
        JSON.stringify(statuses)
    );

    renderTaskTracker();

    document.dispatchEvent(
        new Event("taskStatusChanged")
    );
}

// Collect Tasks from All Meetings
function getAllTasks() {

    const meetings = getMeetings();
    const statuses = getTaskStatuses();
    const allTasks = [];

    meetings.forEach((meeting, meetingIndex) => {

        const tasks = meeting.analysis?.tasks || [];

        tasks.forEach((task, taskIndex) => {

            const description =
                typeof task === "string"
                    ? task
                    : task.description || task.task || "";

            if (!description) return;

            const id = `${meetingIndex}-${taskIndex}`;

            // Extract Assigned Person
            const personMatch = description.match(
                /^([A-Z][a-z]+)\s+(?:must|should|will|needs to|has to)/i
            );

            // Extract Deadline
            const deadlineMatch = description.match(
                /\b(?:by|before|on)\s+((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,\s*\d{4})?|\d{4}-\d{2}-\d{2})/i
            );

            allTasks.push({

                id: id,

                description: description,

                person: personMatch
                    ? personMatch[1]
                    : "Not assigned",

                deadline: deadlineMatch
                    ? deadlineMatch[1]
                    : "Not specified",

                meeting: meeting.title,

                date: meeting.date,

                status: statuses[id] || "Pending"

            });

        });

    });

    return allTasks;
}

// Escape HTML
function escapeTaskText(value) {

    return String(value).replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );

}

// Display Task Tracker
function renderTaskTracker() {

    const container =
        document.getElementById("taskTrackerContent");

    if (!container) return;

    const tasks = getAllTasks();

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const pending = tasks.length - completed;

    container.innerHTML = `

        <header class="page-header">
            <h1>Task Tracker</h1>
            <p>Track tasks extracted from your meetings.</p>
        </header>

        <div class="task-stats">

            <div class="task-stat">
                <h3>Total Tasks</h3>
                <h2>${tasks.length}</h2>
            </div>

            <div class="task-stat">
                <h3>Pending Tasks</h3>
                <h2>${pending}</h2>
            </div>

            <div class="task-stat">
                <h3>Completed Tasks</h3>
                <h2>${completed}</h2>
            </div>

        </div>

        <div id="taskList"></div>

    `;

    const taskList = document.getElementById("taskList");

    if (tasks.length === 0) {

        taskList.innerHTML = `
            <div class="content-card">
                <p>No tasks found. Add a meeting first.</p>
            </div>
        `;

        return;
    }

    tasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";

        card.innerHTML = `

            <h3>
                ${escapeTaskText(task.description)}
            </h3>

            <p>
                <strong>Assigned to:</strong>
                ${escapeTaskText(task.person)}
            </p>

            <p>
                <strong>Deadline:</strong>
                ${escapeTaskText(task.deadline)}
            </p>

            <p>
                <strong>Meeting:</strong>
                ${escapeTaskText(task.meeting)}
            </p>

            <p>
                <strong>Status:</strong>
                <span class="task-status ${task.status.toLowerCase()}">
                    ${escapeTaskText(task.status)}
                </span>
            </p>

            <button class="task-action">

                ${task.status === "Pending"
                    ? "Mark as Completed"
                    : "Mark as Pending"}

            </button>

        `;

        card.querySelector("button").addEventListener(
            "click",
            () => {

                const newStatus =
                    task.status === "Pending"
                        ? "Completed"
                        : "Pending";

                saveTaskStatus(task.id, newStatus);

            }
        );

        taskList.appendChild(card);

    });

}