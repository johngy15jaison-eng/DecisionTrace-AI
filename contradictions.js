document.addEventListener("DOMContentLoaded", function () {

    const container = document.getElementById("contradictionList");
    const counter = document.getElementById("totalContradictions");

    if (!container) return;

    // Format meeting date
    function formatDate(date) {

        if (!date) return "Not specified";

        const parts = date.split("-");

        if (parts.length === 3) {
            return parts[2] + "/" + parts[1] + "/" + parts[0];
        }

        return date;
    }

    // Extract dates from decision text
    function extractDates(text) {

        const pattern = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2}\b/gi;

        return (text.match(pattern) || [])
            .map(date => date.toLowerCase());
    }

    // Extract important keywords
    function getKeywords(text) {

        const stopWords = new Set([
            "the", "a", "an", "to", "on", "in",
            "is", "was", "will", "be", "team",
            "agreed", "decided", "we", "that",
            "for", "it", "and", "of", "by",
            "approved", "approve", "rejected",
            "reject", "not", "no", "cancelled",
            "canceled", "accept", "accepted",
            "changed", "change", "from", "instead",
            "now", "previous", "continue",
            "reviewed", "review", "should"
        ]);

        let cleaned = text.toLowerCase();

        extractDates(cleaned).forEach(date => {
            cleaned = cleaned.replace(date, "");
        });

        return new Set(
            cleaned
                .replace(/[^a-z\s]/g, " ")
                .split(/\s+/)
                .filter(word =>
                    word.length > 2 && !stopWords.has(word)
                )
        );
    }

    // Calculate decision similarity
    function similarity(text1, text2) {

        const words1 = getKeywords(text1);
        const words2 = getKeywords(text2);

        if (!words1.size || !words2.size) return 0;

        const common = [...words1].filter(word =>
            words2.has(word)
        ).length;

        const total = new Set([...words1, ...words2]).size;

        return common / total;
    }

    // Detect approval status
    function getStatus(text) {

        const negative =
            /\b(rejected|reject|cancelled|canceled|denied|not approved|not accepted)\b/i;

        const positive =
            /\b(approved|approve|accepted|accept)\b/i;

        if (negative.test(text)) return "negative";

        if (positive.test(text)) return "positive";

        return "unknown";
    }

    // Get the latest mentioned date
    function getFinalDate(text) {

        const dates = extractDates(text);

        if (dates.length === 0) return null;

        return dates[dates.length - 1];
    }

    // Compare two decisions
    function compareDecisions(first, second) {

        if (!first || !second) return null;

        const score = similarity(first, second);

        const date1 = getFinalDate(first);
        const date2 = getFinalDate(second);

        // Detect possible date changes
        if (
            date1 &&
            date2 &&
            date1 !== date2 &&
            score >= 0.35
        ) {
            return "Possible date change: " +
                date1 + " → " + date2;
        }

        // Detect approval status conflicts
        const status1 = getStatus(first);
        const status2 = getStatus(second);

        if (
            score >= 0.35 &&
            status1 !== "unknown" &&
            status2 !== "unknown" &&
            status1 !== status2
        ) {
            return "Approval status conflict";
        }

        return null;
    }

    // Convert decision into text
    function getDecisionText(decision) {

        if (typeof decision === "string") {
            return decision;
        }

        if (decision && typeof decision === "object") {

            return decision.text ||
                decision.decision ||
                decision.description ||
                decision.title ||
                "";
        }

        return "";
    }

    // Create HTML element
    function createText(tag, content) {

        const element = document.createElement(tag);

        element.textContent = content;

        return element;
    }

    // Detect contradictions across meetings
    function detectContradictions() {

        const meetings = getMeetings();
        const conflicts = [];

        for (let i = 0; i < meetings.length; i++) {

            for (let j = i + 1; j < meetings.length; j++) {

                const first = meetings[i];
                const second = meetings[j];

                const decisions1 =
                    first.analysis?.decisions || [];

                const decisions2 =
                    second.analysis?.decisions || [];

                decisions1.forEach(item1 => {

                    decisions2.forEach(item2 => {

                        const d1 = getDecisionText(item1);
                        const d2 = getDecisionText(item2);

                        if (!d1 || !d2) return;

                        if (
                            d1.trim().toLowerCase() ===
                            d2.trim().toLowerCase()
                        ) return;

                        const reason = compareDecisions(d1, d2);

                        if (reason) {

                            conflicts.push({

                                reason: reason,

                                decision1: d1,
                                decision2: d2,

                                meeting1: first.title,
                                meeting2: second.title,

                                date1: first.date,
                                date2: second.date

                            });

                        }

                    });

                });

            }

        }

        return conflicts;
    }

    // Share functions with Memory Graph
    window.detectContradictions = detectContradictions;

    window.compareDecisions = compareDecisions;

    window.decisionSimilarity = similarity;

    // Display detected contradictions
    function renderContradictions() {

        const conflicts = detectContradictions();

        container.replaceChildren();

        if (counter) {
            counter.textContent = conflicts.length;
        }

        if (conflicts.length === 0) {

            const empty = document.createElement("div");

            empty.className = "content-card";

            empty.append(
                createText("h2", "No contradictions detected"),
                createText(
                    "p",
                    "No possible conflicts were found by the current rules."
                )
            );

            container.appendChild(empty);

            return;
        }

        conflicts.forEach((conflict, index) => {

            const card = document.createElement("div");

            card.className = "content-card";

            card.style.marginBottom = "20px";
            card.style.borderLeft = "5px solid #e74c3c";

            const heading = createText(
                "h2",
                "Possible Conflict " + (index + 1)
            );

            heading.style.color = "#e74c3c";

            const reason = createText(
                "p",
                "Reason: " + conflict.reason
            );

            const firstHeading = createText(
                "h3",
                "First Decision"
            );

            const firstDecision = createText(
                "p",
                conflict.decision1
            );

            const firstSource = createText(
                "p",
                "Meeting: " + conflict.meeting1 +
                " | Date: " + formatDate(conflict.date1)
            );

            const divider = document.createElement("hr");

            const secondHeading = createText(
                "h3",
                "Second Decision"
            );

            const secondDecision = createText(
                "p",
                conflict.decision2
            );

            const secondSource = createText(
                "p",
                "Meeting: " + conflict.meeting2 +
                " | Date: " + formatDate(conflict.date2)
            );

            const warning = createText(
                "p",
                "Review required: This may be an intentional decision change."
            );

            warning.style.color = "#b45309";

            card.append(
                heading,
                reason,
                firstHeading,
                firstDecision,
                firstSource,
                divider,
                secondHeading,
                secondDecision,
                secondSource,
                warning
            );

            container.appendChild(card);

        });

    }

    // Refresh after saving meetings
    const form = document.getElementById("meetingForm");

    if (form) {

        form.addEventListener("submit", function () {

            setTimeout(renderContradictions, 100);

        });

    }

    // Refresh when navigating between pages
    document.querySelectorAll(".nav-btn").forEach(button => {

        button.addEventListener("click", function () {

            renderContradictions();

        });

    });

    renderContradictions();

});