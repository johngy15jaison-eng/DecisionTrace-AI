const STORAGE_KEY = "decisionTraceMeetings";

let meetingMemory = [];

function getMeetings() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);

        if (data) {
            const meetings = JSON.parse(data);

            if (Array.isArray(meetings)) {
                meetingMemory = meetings;
            }
        }
    } catch (error) {
        console.log("Using temporary meeting storage.");
    }

    return meetingMemory;
}

function saveMeeting(title, date, notes, analysis) {

    const meetings = getMeetings();

    const meeting = {
        id: Date.now(),
        title: title,
        date: date,
        notes: notes,
        analysis: analysis
    };

    meetings.unshift(meeting);
    meetingMemory = meetings;

    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(meetings)
        );
    } catch (error) {
        console.log("Local storage unavailable.");
    }

    return meeting;
}