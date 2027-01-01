document.addEventListener("DOMContentLoaded", function () {

    const exportButton = document.getElementById("exportReport");

    if (!exportButton) return;

    exportButton.addEventListener("click", function () {

        const meetings = getMeetings();

        if (meetings.length === 0) {
            alert("No meetings available to export.");
            return;
        }

        let report = "DECISIONTRACE AI - MEETING REPORT\n";
        report += "========================================\n\n";
        report += "Generated: " + new Date().toLocaleString() + "\n";
        report += "Total Meetings: " + meetings.length + "\n\n";

        meetings.forEach(function (meeting, index) {

            const analysis = meeting.analysis || {};

            report += "MEETING " + (index + 1) + "\n";
            report += "----------------------------------------\n";
            report += "Title: " + meeting.title + "\n";
            report += "Date: " + meeting.date + "\n\n";

            report += "SUMMARY\n";
            report += (analysis.summary || "No summary available.") + "\n\n";

            function addSection(title, items) {

                report += title + "\n";

                if (Array.isArray(items) && items.length > 0) {

                    items.forEach(function (item, i) {

                        const content = typeof item === "string"
                            ? item
                            : JSON.stringify(item);

                        report += (i + 1) + ". " + content + "\n";

                    });

                } else {

                    report += "No records available.\n";

                }

                report += "\n";

            }

            addSection("DISCUSSION POINTS", analysis.discussions);

            addSection("DECISIONS", analysis.decisions);

            addSection("TASKS", analysis.tasks);

            addSection("OPEN QUESTIONS", analysis.questions);

            report += "========================================\n\n";

        });

        // Create downloadable report
        const blob = new Blob([report], {
            type: "text/plain;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "DecisionTrace_Meeting_Report.txt";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);

    });

});