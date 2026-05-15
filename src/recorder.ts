import os from "node:os";
import path from "node:path";
import { cwd, env, stdin, stdout } from "node:process";
import pty from "node-pty";
import type { ReplayEvent, TerminalRecording } from "./types.js";

export interface RecordOptions {
  title?: string;
  shell?: string;
  width?: number;
  height?: number;
}

function defaultShell(): string {
  if (process.platform === "win32") return env.ComSpec ?? "powershell.exe";
  return env.SHELL ?? "/bin/bash";
}

export async function recordSession(options: RecordOptions = {}): Promise<TerminalRecording> {
  const startedAt = Date.now();
  const events: ReplayEvent[] = [];
  const shell = options.shell ?? defaultShell();
  const width = options.width ?? stdout.columns ?? 100;
  const height = options.height ?? stdout.rows ?? 30;

  const terminal = pty.spawn(shell, [], {
    name: "xterm-256color",
    cols: width,
    rows: height,
    cwd: cwd(),
    env
  });

  const onData = (data: Buffer | string) => {
    const chunk = data.toString();
    terminal.write(chunk);
    events.push({ time: Date.now() - startedAt, type: "input", data: chunk });
  };

  if (stdin.isTTY) stdin.setRawMode(true);
  stdin.resume();
  stdin.on("data", onData);

  terminal.onData((data) => {
    stdout.write(data);
    events.push({ time: Date.now() - startedAt, type: "output", data });
  });

  const resizeHandler = () => {
    const cols = stdout.columns ?? width;
    const rows = stdout.rows ?? height;
    terminal.resize(cols, rows);
    events.push({ time: Date.now() - startedAt, type: "resize", data: `${cols}x${rows}` });
  };
  stdout.on("resize", resizeHandler);

  await new Promise<void>((resolve) => {
    terminal.onExit(() => resolve());
  });

  stdin.off("data", onData);
  stdout.off("resize", resizeHandler);
  if (stdin.isTTY) stdin.setRawMode(false);
  stdin.pause();

  return {
    version: 1,
    title: options.title ?? path.basename(cwd()),
    shell: path.basename(shell),
    createdAt: new Date(startedAt).toISOString(),
    width,
    height,
    duration: Date.now() - startedAt,
    events,
    metadata: { platform: os.platform(), release: os.release() }
  };
}
