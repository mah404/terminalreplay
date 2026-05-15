import path from "node:path";
import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";
import { exportFrames } from "./frames.js";

export async function exportVideo(input: string, output: string, fps = 24, width = 1280, height = 720, theme?: string, music?: string): Promise<void> {
  const temp = path.join(path.dirname(output), `.terminalreplay-video-${Date.now()}`);
  await exportFrames(input, temp, fps, width, height, theme);
  const args = ["-y", "-framerate", String(fps), "-i", path.join(temp, "%06d.png")];
  if (music) args.push("-i", music, "-shortest");
  args.push("-c:v", "libx264", "-pix_fmt", "yuv420p", output);

  await new Promise<void>((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: "inherit" });
    proc.on("error", reject);
    proc.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited with code ${code}`)));
  });
  await rm(temp, { recursive: true, force: true });
}
