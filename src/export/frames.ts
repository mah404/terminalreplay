import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { readRecording } from "../io.js";
import { getTheme } from "../themes.js";
import { snapshotAt } from "../render/frameState.js";
import { renderSvgFrame } from "../render/svg.js";

export async function exportFrames(input: string, outputDir: string, fps = 24, width = 1280, height = 720, themeName?: string): Promise<number> {
  const recording = await readRecording(input);
  const theme = getTheme(themeName);
  const total = Math.max(1, Math.ceil((recording.duration / 1000) * fps));
  await mkdir(outputDir, { recursive: true });

  for (let index = 0; index < total; index += 1) {
    const at = Math.min(recording.duration, (index / fps) * 1000);
    const snapshot = snapshotAt(recording, at);
    const svg = renderSvgFrame(snapshot, theme, width, height);
    const target = path.join(outputDir, `${String(index).padStart(6, "0")}.png`);
    await sharp(Buffer.from(svg)).png().toFile(target);
  }

  return total;
}
