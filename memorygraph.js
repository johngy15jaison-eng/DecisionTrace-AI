function renderMemoryGraph() {

    const container = document.getElementById("memoryGraph");

    if (!container) return;

    const meetings = getMeetings();

    container.replaceChildren();

    // Format meeting date
    function formatDate(date) {

        if (!date) return "Not specified";

        const parts = date.split("-");

        if (parts.length === 3) {
            return parts[2] + "/" + parts[1] + "/" + parts[0];
        }

        return date;
    }

    // Normalize text for comparison
    function normalize(text) {

        return String(text || "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");
    }

    // Extract text from stored items
    function getItemText(item) {

        if (typeof item === "string") {
            return item;
        }

        return item?.description ||
               item?.task ||
               item?.text ||
               "Not specified.";
    }

    // Sort meetings from oldest to newest
    const sortedMeetings = [...meetings].sort((a, b) => {

        return String(a.date || "")
            .localeCompare(String(b.date || ""));

    });

    if (sortedMeetings.length === 0) {

        container.textContent =
            "No meetings available. Add a meeting first.";

        return;
    }

    const description = document.createElement("p");

    description.className = "graph-description";

    description.textContent =
        "Visual connections between meetings, decisions, tasks and questions.";

    container.appendChild(description);

    // Display Individual Meeting Graphs
    sortedMeetings.forEach(meeting => {

        const graph = document.createElement("div");

        graph.className = "memory-graph-card";

        const meetingNode = document.createElement("div");

        meetingNode.className = "graph-node meeting-node";

        const title = document.createElement("h2");

        title.textContent = meeting.title;

        const date = document.createElement("p");

        date.textContent =
            "Date: " + formatDate(meeting.date);

        meetingNode.append(title, date);

        graph.appendChild(meetingNode);

        const branches = document.createElement("div");

        branches.className = "graph-branches";

        const analysis = meeting.analysis || {};

        const groups = [

            {
                title: "Decisions",
                items: analysis.decisions || [],
                className: "decision-node"
            },

            {
                title: "Action Items",
                items: analysis.tasks || [],
                className: "task-node"
            },

            {
                title: "Open Questions",
                items: analysis.questions || [],
                className: "question-node"
            }

        ];

        groups.forEach(group => {

            if (group.items.length === 0) return;

            const branch = document.createElement("div");

            branch.className = "graph-branch";

            const heading = document.createElement("h3");

            heading.textContent = group.title;

            branch.appendChild(heading);

            group.items.forEach(item => {

                const node = document.createElement("div");

                node.className =
                    "graph-node " + group.className;

                node.textContent = getItemText(item);

                branch.appendChild(node);

            });

            branches.appendChild(branch);

        });

        if (branches.children.length === 0) {

            const empty = document.createElement("p");

            empty.textContent =
                "No decisions, tasks or questions extracted.";

            graph.appendChild(empty);

        } else {

            graph.appendChild(branches);

        }

        container.appendChild(graph);

    });

    // Cross-Meeting Decision Connections
    const connectionSection = document.createElement("div");

    connectionSection.className = "memory-graph-card";

    const connectionHeading = document.createElement("h2");

    connectionHeading.textContent =
        "Cross-Meeting Decision Connections";

    connectionSection.appendChild(connectionHeading);

    let connectionCount = 0;

    const displayedConnections = new Set();

    // Compare decisions between meetings
    for (let i = 0; i < sortedMeetings.length; i++) {

        for (let j = i + 1; j < sortedMeetings.length; j++) {

            const first = sortedMeetings[i];
            const second = sortedMeetings[j];

            const decisions1 =
                first.analysis?.decisions || [];

            const decisions2 =
                second.analysis?.decisions || [];

            decisions1.forEach(item1 => {

                decisions2.forEach(item2 => {

                    const d1 = getItemText(item1);
                    const d2 = getItemText(item2);

                    if (
                        d1 === "Not specified." ||
                        d2 === "Not specified."
                    ) return;

                    const exactMatch =
                        normalize(d1) === normalize(d2);

                    const score =
                        typeof window.decisionSimilarity === "function"
                            ? window.decisionSimilarity(d1, d2)
                            : 0;

                    const reason =
                        typeof window.compareDecisions === "function"
                            ? window.compareDecisions(d1, d2)
                            : null;

                    const isConflict = Boolean(reason);

                    if (
                        !isConflict &&
                        !exactMatch &&
                        score < 0.6
                    ) return;

                    // Prevent identical connection cards
                    const connectionKey = JSON.stringify([
                        normalize(first.title),
                        first.date,
                        normalize(d1),
                        normalize(second.title),
                        second.date,
                        normalize(d2),
                        isConflict
                    ]);

                    if (displayedConnections.has(connectionKey)) {
                        return;
                    }

                    displayedConnections.add(connectionKey);

                    connectionCount++;

                    const card = document.createElement("div");

                    card.className = "connection-card";

                    card.style.borderLeft = isConflict
                        ? "5px solid #e74c3c"
                        : "5px solid #28a76b";

                    const heading = document.createElement("h3");

                    heading.textContent = isConflict
                        ? "Possible Conflict"
                        : "Related Decision";

                    heading.style.color = isConflict
                        ? "#e74c3c"
                        : "#17653b";

                    card.appendChild(heading);

                    // Earlier meeting
                    const firstNode = document.createElement("div");

                    firstNode.className =
                        "graph-node meeting-node";

                    const firstTitle = document.createElement("h3");

                    firstTitle.textContent = first.title;

                    const firstDate = document.createElement("p");

                    firstDate.textContent =
                        "Date: " + formatDate(first.date);

                    firstNode.append(firstTitle, firstDate);

                    const firstDecision = document.createElement("div");

                    firstDecision.className =
                        "graph-node " +
                        (isConflict
                            ? "conflict-node"
                            : "decision-node");

                    firstDecision.textContent = d1;

                    // Connection
                    const connector = document.createElement("p");

                    connector.className = "connection-line";

                    connector.textContent = isConflict
                        ? "↓ Possible Conflict"
                        : "↕ Related Decision";

                    // Later meeting
                    const secondNode = document.createElement("div");

                    secondNode.className =
                        "graph-node meeting-node";

                    const secondTitle = document.createElement("h3");

                    secondTitle.textContent = second.title;

                    const secondDate = document.createElement("p");

                    secondDate.textContent =
                        "Date: " + formatDate(second.date);

                    secondNode.append(secondTitle, secondDate);

                    const secondDecision = document.createElement("div");

                    secondDecision.className =
                        "graph-node " +
                        (isConflict
                            ? "conflict-node"
                            : "decision-node");

                    secondDecision.textContent = d2;

                    card.append(
                        firstNode,
                        firstDecision,
                        connector,
                        secondNode,
                        secondDecision
                    );

                    if (isConflict) {

                        const warning = document.createElement("p");

                        warning.className = "connection-warning";

                        warning.textContent =
                            "Possible decision change. " +
                            "Review required.";

                        card.appendChild(warning);

                    }

                    connectionSection.appendChild(card);

                });

            });

        }

    }

    if (connectionCount === 0) {

        const empty = document.createElement("p");

        empty.textContent =
            "No related decisions found across meetings.";

        connectionSection.appendChild(empty);

    }

    container.appendChild(connectionSection);

}