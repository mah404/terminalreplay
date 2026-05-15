import path from "node:path";
import sharp from "sharp";
import gifenc from "gifenc";
import { rm, writeFile } from "node:fs/promises";
import { exportFrames } from "./frames.js";

export async function exportGif(input: string, output: string, fps = 18, width = 960, height = 540, theme?: string): Promise<void> {
  const temp = path.join(path.dirname(output), `.terminalreplay-gif-${Date.now()}`);
  const total = await exportFrames(input, temp, fps, width, height, theme);
  const { GIFEncoder, quantize, applyPalette } = gifenc;
  const encoder = GIFEncoder();

  for (let index = 0; index < total; index += 1) {
    const frame = path.join(temp, `${String(index).padStart(6, "0")}.png`);
    const { data, info } = await sharp(frame).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const palette = quantize(data, 256);
    const indexed = applyPalette(data, palette);
    encoder.writeFrame(indexed, info.width, info.height, { palette, delay: Math.round(1000 / fps) });
  }

  encoder.finish();
  await writeFile(output, Buffer.from(encoder.bytes()));
  await rm(temp, { recursive: true, force: true });
}
