
document.addEventListener("DOMContentLoaded", function () {

    const navButtons = document.querySelectorAll(".nav-btn");
    const pages = document.querySelectorAll(".page");
    const form = document.getElementById("meetingForm");

    let meetings = getMeetings();

    // Sidebar Navigation
    navButtons.forEach(button => {

        button.addEventListener("click", function () {

            navButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            pages.forEach(page => {
                page.classList.remove("active-page");
            });

            const page = document.getElementById(
                button.dataset.page
            );

            if (page) {
                page.classList.add("active-page");
                button.classList.add("active");
            }

            renderMeetings();

            // Open Task Tracker
            if (button.dataset.page === "tasks") {
                renderTaskTracker();
            }

            // Open Memory Graph
            if (button.dataset.page === "graph") {
                renderMemoryGraph();
            }

        });

    });

    // Format Meeting Date
    function formatDate(date) {

        if (!date) return "Not specified";

        const parts = date.split("-");

        if (parts.length === 3) {
            return parts[2] + "/" +
                   parts[1] + "/" +
                   parts[0];
        }

        return date;
    }

    // Create Information Section
    function createSection(heading, items) {

        const section = document.createElement("div");

        section.style.marginTop = "18px";

        const h3 = document.createElement("h3");

        h3.textContent = heading;
        h3.style.color = "#6554c0";

        section.appendChild(h3);

        const ul = document.createElement("ul");

        ul.style.paddingLeft = "22px";
        ul.style.lineHeight = "1.8";

        if (!Array.isArray(items)) {
            items = items ? [items] : [];
        }

        const values = items.length
            ? items
            : ["Not specified."];

        values.forEach(item => {

            const li = document.createElement("li");

            li.textContent = item;

            ul.appendChild(li);

        });

        section.appendChild(ul);

        return section;
    }

    // Analyze and Save Meeting
    if (form) {

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const title = document.getElementById(
                "meetingTitle"
            ).value.trim();

            const date = document.getElementById(
                "meetingDate"
            ).value;

            const notes = document.getElementById(
                "meetingNotes"
            ).value.trim();

            if (!title || !date || !notes) return;

            const result = analyzeMeeting(notes);

            saveMeeting(title, date, notes, result);

            meetings = getMeetings();

            const output = document.getElementById(
                "analysisResult"
            );

            output.replaceChildren();

            const sections = [

                ["Meeting Summary", result.summary],

                ["Key Discussion Points", result.discussions],

                ["Decisions Made", result.decisions],

                ["Open Questions", result.questions],

                ["Action Items", result.tasks]

            ];

            sections.forEach(([heading, items]) => {

                const card = document.createElement("div");

                card.className = "content-card";
                card.style.marginBottom = "15px";

                card.appendChild(
                    createSection(heading, items)
                );

                output.appendChild(card);

            });

            form.reset();

            renderMeetings();

        });

    }

    // Decision Tracker
    function renderDecisions() {

        const decisionList = document.getElementById(
            "decisionList"
        );

        const searchInput = document.getElementById(
            "decisionSearch"
        );

        const trackerCount = document.getElementById(
            "trackerCount"
        );

        const sourceMeetings = document.getElementById(
            "sourceMeetings"
        );

        if (!decisionList) return;

        decisionList.replaceChildren();

        let allDecisions = [];
        let sourceCount = 0;

        meetings.forEach(meeting => {

            const decisions =
                meeting.analysis?.decisions || [];

            if (decisions.length > 0) {
                sourceCount++;
            }

            decisions.forEach(decision => {

                allDecisions.push({

                    text: decision,
                    title: meeting.title,
                    date: meeting.date

                });

            });

        });

        // Update Decision Statistics
        if (trackerCount) {
            trackerCount.textContent = allDecisions.length;
        }

        if (sourceMeetings) {
            sourceMeetings.textContent = sourceCount;
        }

        // Search Decisions
        const search = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const filtered = allDecisions.filter(item => {

            return String(item.text)
                .toLowerCase().includes(search)

                ||

                String(item.title)
                .toLowerCase().includes(search);

        });

        if (filtered.length === 0) {

            decisionList.textContent = search
                ? "No matching decisions found."
                : "No decisions recorded yet.";

            return;

        }

        // Display Decision Cards
        filtered.forEach((item, index) => {

            const card = document.createElement("div");

            card.className = "content-card";
            card.style.marginBottom = "15px";

            const heading = document.createElement("h3");

            heading.textContent = "Decision " + (index + 1);
            heading.style.color = "#6554c0";

            const statement = document.createElement("p");

            statement.textContent = item.text;
            statement.style.fontSize = "16px";
            statement.style.fontWeight = "500";

            const source = document.createElement("p");

            source.textContent = "Meeting: " + item.title;

            const date = document.createElement("p");

            date.textContent =
                "Date: " + formatDate(item.date);

            card.append(
                heading,
                statement,
                source,
                date
            );

            decisionList.appendChild(card);

        });

    }

    // Search Decisions
    const decisionSearch = document.getElementById(
        "decisionSearch"
    );

    if (decisionSearch) {

        decisionSearch.addEventListener(
            "input",
            renderDecisions
        );

    }

    // Meeting History and Dashboard
    function renderMeetings() {

        meetings = getMeetings();

        const history = document.getElementById(
            "historyList"
        );

        const recent = document.getElementById(
            "recentMeetings"
        );

        history.replaceChildren();
        recent.replaceChildren();

        document.getElementById(
            "totalMeetings"
        ).textContent = meetings.length;

        let decisions = 0;
        let questions = 0;

        meetings.forEach(meeting => {

            const analysis = meeting.analysis || {};

            decisions +=
                (analysis.decisions || []).length;

            questions +=
                (analysis.questions || []).length;

        });

        document.getElementById(
            "totalDecisions"
        ).textContent = decisions;

        document.getElementById(
            "openQuestions"
        ).textContent = questions;

        // Task Tracker Statistics
        const allTasks = getAllTasks();

        const completed = allTasks.filter(
            task => task.status === "Completed"
        ).length;

        const pending = allTasks.filter(
            task => task.status === "Pending"
        ).length;

        document.getElementById(
            "pendingTasks"
        ).textContent = pending;

        document.getElementById(
            "completedTasks"
        ).textContent = completed;

        // Update Decision Tracker
        renderDecisions();

        if (meetings.length === 0) {

            history.textContent = "No meetings added yet.";

            recent.textContent = "No meetings added yet.";

            return;

        }

        meetings.forEach((meeting, index) => {

            const analysis = meeting.analysis || {};

            const card = document.createElement("div");

            card.className = "content-card";
            card.style.marginBottom = "20px";

            const title = document.createElement("h2");

            title.textContent = meeting.title;

            const date = document.createElement("p");

            date.textContent =
                "Meeting Date: " + formatDate(meeting.date);

            const details = document.createElement("p");

            details.textContent =

                "Decisions: " +
                (analysis.decisions || []).length +

                " | Tasks: " +
                (analysis.tasks || []).length +

                " | Questions: " +
                (analysis.questions || []).length;

            card.append(title, date, details);

            // Original Meeting Notes
            const notesSection = document.createElement("div");

            const notesHeading = document.createElement("h3");

            notesHeading.textContent = "Original Meeting Notes";
            notesHeading.style.color = "#6554c0";

            const notesText = document.createElement("p");

            notesText.textContent =
                meeting.notes || "No original notes available.";

            notesText.style.whiteSpace = "pre-wrap";
            notesText.style.lineHeight = "1.8";

            notesSection.append(notesHeading, notesText);

            card.appendChild(notesSection);

            // Meeting Summary
            card.appendChild(
                createSection(
                    "Meeting Summary",
                    analysis.summary
                )
            );

            // Discussion Points
            card.appendChild(
                createSection(
                    "Key Discussion Points",
                    analysis.discussions
                )
            );

            // Decisions
            card.appendChild(
                createSection(
                    "Decisions Made",
                    analysis.decisions
                )
            );

            // Open Questions
            card.appendChild(
                createSection(
                    "Open Questions",
                    analysis.questions
                )
            );

            // Action Items
            card.appendChild(
                createSection(
                    "Action Items",
                    analysis.tasks
                )
            );

            history.appendChild(card);

            // Recent Meetings on Dashboard
            if (index < 5) {

                const recentCard = document.createElement("div");

                recentCard.className = "content-card";
                recentCard.style.marginBottom = "15px";

                const recentTitle = document.createElement("h2");

                recentTitle.textContent = meeting.title;

                const recentDate = document.createElement("p");

                recentDate.textContent =
                    "Meeting Date: " + formatDate(meeting.date);

                const recentDetails = document.createElement("p");

                recentDetails.textContent =

                    "Decisions: " +
                    (analysis.decisions || []).length +

                    " | Tasks: " +
                    (analysis.tasks || []).length;

                recentCard.append(
                    recentTitle,
                    recentDate,
                    recentDetails
                );

                recent.appendChild(recentCard);

            }

        });

    }

    // Refresh Dashboard When Task Status Changes
    document.addEventListener(
        "taskStatusChanged",
        function () {
            renderMeetings();
        }
    );

    // Initial Rendering
    renderMeetings();

});
