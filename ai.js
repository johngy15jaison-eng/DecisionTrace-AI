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

        if (/\b(decided|agreed|approved|finalized)\b/.test(text)) {
            decisions.push(sentence);
        }

        else if (/\b(task|must|should|assigned|complete|prepare)\b/.test(text)) {
            tasks.push(sentence);
        }

        else if (/\b(question|whether|unclear|pending)\b/.test(text)) {
            questions.push(sentence);
        }

        else {
            discussions.push(sentence);
        }

    });

    return {
        summary: sentences.slice(0, 2).join(". "),
        decisions,
        questions,
        tasks,
        discussions
    };
}