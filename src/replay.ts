import { stdin, stdout } from "node:process";
import stripAnsi from "strip-ansi";
import terminalKit from "terminal-kit";
import type { TerminalRecording } from "./types.js";

export interface ReplayOptions {
  speed?: number;
  cinematic?: boolean;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function tokenizeTerminalOutput(data: string): string[] {
  const tokens: string[] = [];
  const controlSequence =
    /(?:\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)|\u001b\[[0-?]*[ -/]*[@-~]|\u001b[@-_])/g;
  let lastIndex = 0;

  for (const match of data.matchAll(controlSequence)) {
    const index = match.index ?? 0;
    if (index > lastIndex) tokens.push(...Array.from(data.slice(lastIndex, index)));
    tokens.push(match[0]);
    lastIndex = index + match[0].length;
  }

  if (lastIndex < data.length) tokens.push(...Array.from(data.slice(lastIndex)));
  return tokens;
}

function isControlToken(token: string): boolean {
  return token.startsWith("\u001b");
}

export async function replayRecording(recording: TerminalRecording, options: ReplayOptions = {}): Promise<void> {
  const { terminal } = terminalKit;
  let speed = options.speed ?? 1;
  let paused = false;
  let cursor = 0;
  let seekOffset = 0;
  let quit = false;

  const controls = (chunk: Buffer) => {
    const key = chunk.toString();
    if (key === " ") paused = !paused;
    if (key === "+") speed = Math.min(4, speed + 0.25);
    if (key === "-") speed = Math.max(0.25, speed - 0.25);
    if (key === "\u001b[D") seekOffset = Math.max(-5000, seekOffset - 1000);
    if (key === "\u001b[C") seekOffset = Math.min(5000, seekOffset + 1000);
    if (key === "q" || key === "\u0003") quit = true;
  };

  if (stdin.isTTY) {
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", controls);
  }

  terminal.clear();
  terminal.bold.magenta(`terminalreplay · ${recording.title}\n`);
  terminal.dim("space pause/play · ←/→ seek · +/- speed · q quit\n\n");

  while (cursor < recording.events.length && !quit) {
    if (paused) {
      await sleep(30);
      continue;
    }

    const current = recording.events[cursor];
    const previous = cursor === 0 ? 0 : recording.events[cursor - 1].time;
    const wait = Math.max(0, current.time - previous + seekOffset) / speed;
    seekOffset = 0;
    await sleep(wait);

    if (current.type === "output") {
      if (options.cinematic) {
        for (const token of tokenizeTerminalOutput(current.data)) {
          stdout.write(token);
          if (!isControlToken(token)) {
            await sleep(token === "\n" ? 8 : 2 / speed);
          }
        }
      } else {
        stdout.write(current.data);
      }
    }
    cursor += 1;
  }

  if (stdin.isTTY) {
    stdin.off("data", controls);
    stdin.setRawMode(false);
    stdin.pause();
  }

  stdout.write(`\n\n${stripAnsi("Replay complete.")}\n`);
}
