function analyzeMeeting(notes) {

    const sentences = notes
        .split(/[.!?\n]+/)
        .map(s => s.trim())
        .filter(Boolean);

    const decisions = [];
    const questions = [];
    const tasks = [];
    const discussions = [];

    sentences.forEach(sentence => {

        const text = sentence.toLowerCase();

        // Detect decisions and decision changes
        if (
            /\b(decided|agreed|approved|finalized|confirmed|changed|revised|updated|rescheduled|postponed|cancelled|canceled|rejected)\b/.test(text)
        ) {

            decisions.push(sentence);

        }

        // Detect questions
        else if (
            /\b(question|whether|unclear|pending|why|how)\b/.test(text)
        ) {

            questions.push(sentence);

        }

        // Detect tasks and deadlines
        else if (
            /\b(task|must|should|assigned|complete|prepare|finish|deadline|instead)\b/.test(text)
        ) {

            tasks.push(sentence);

        }

        // Detect general discussions
        else {

            discussions.push(sentence);

        }

    });

    return {

        summary: sentences.slice(0, 2).join(". "),

        decisions: decisions,

        questions: questions,

        tasks: tasks,

        discussions: discussions

    };

}