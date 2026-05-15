import type { TerminalRecording } from "./types.js";

export function trimRecording(recording: TerminalRecording, from: number, to: number): TerminalRecording {
  const events = recording.events
    .filter((event) => event.time >= from && event.time <= to)
    .map((event) => ({ ...event, time: event.time - from }));
  return { ...recording, duration: Math.max(0, to - from), events };
}

export function mergeRecordings(recordings: TerminalRecording[]): TerminalRecording {
  if (recordings.length === 0) throw new Error("At least one recording is required.");
  let offset = 0;
  const events = recordings.flatMap((recording) => {
    const shifted = recording.events.map((event) => ({ ...event, time: event.time + offset }));
    offset += recording.duration;
    return shifted;
  });
  const first = recordings[0];
  return { ...first, title: recordings.map((item) => item.title).join(" + "), duration: offset, events };
}
