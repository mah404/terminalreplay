import stripAnsi from "strip-ansi";
import type { TerminalRecording } from "../types.js";

export function snapshotAt(recording: TerminalRecording, timestamp: number): string {
  let content = "";
  for (const event of recording.events) {
    if (event.time > timestamp) break;
    if (event.type === "output") content += event.data;
  }
  return stripAnsi(content);
}

export function visibleLines(content: string, maxLines: number): string[] {
  return content.replace(/\r/g, "").split("\n").slice(-maxLines);
}
