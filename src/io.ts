import { readFile, writeFile } from "node:fs/promises";
import type { TerminalRecording } from "./types.js";

export async function readRecording(path: string): Promise<TerminalRecording> {
  const raw = await readFile(path, "utf8");
  return JSON.parse(raw) as TerminalRecording;
}

export async function writeRecording(path: string, recording: TerminalRecording): Promise<void> {
  await writeFile(path, JSON.stringify(recording, null, 2), "utf8");
}

export function toAsciinema(recording: TerminalRecording): string {
  const header = {
    version: 2,
    width: recording.width,
    height: recording.height,
    timestamp: Math.floor(new Date(recording.createdAt).getTime() / 1000),
    env: { SHELL: recording.shell, TERM: "xterm-256color" }
  };

  return [
    JSON.stringify(header),
    ...recording.events
      .filter((event) => event.type === "output")
      .map((event) => JSON.stringify([event.time / 1000, "o", event.data]))
  ].join("\n");
}
