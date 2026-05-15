#!/usr/bin/env node
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { exportGif } from "./export/gif.js";
import { exportHtml } from "./export/html.js";
import { exportVideo } from "./export/video.js";
import { readRecording, toAsciinema, writeRecording } from "./io.js";
import { recordSession } from "./recorder.js";
import { replayRecording } from "./replay.js";
import { themes } from "./themes.js";
import { mergeRecordings, trimRecording } from "./transform.js";
import { writeFile } from "node:fs/promises";

const program = new Command();
program.name("terminalreplay").description("Screen recording for developers — but terminal-native.").version("1.0.0");

program.command("record")
  .option("-o, --output <file>", "recording output", "session.tr")
  .option("-t, --title <title>", "recording title")
  .option("-s, --shell <shell>", "shell executable")
  .action(async (options) => {
    console.log(chalk.magenta("●") + " recording started — exit the shell to finish");
    const recording = await recordSession(options);
    await writeRecording(options.output, recording);
    console.log(chalk.green(`\nSaved ${options.output}`));
  });

program.command("replay")
  .argument("<file>")
  .option("--speed <speed>", "playback speed", "1")
  .option("--cinematic", "enable subtle typing animation")
  .action(async (file, options) => replayRecording(await readRecording(file), {
    speed: Number(options.speed),
    cinematic: options.cinematic
  }));

program.command("export")
  .argument("<file>")
  .option("--html", "export standalone HTML")
  .option("--gif", "export animated GIF")
  .option("--video", "export MP4 video")
  .option("--frames", "export PNG frame sequence")
  .option("-o, --output <path>", "output path")
  .option("--theme <theme>", "theme name", "cyberpunk")
  .option("--fps <fps>", "frames per second", "24")
  .option("--music <file>", "optional background music for video")
  .action(async (file, options) => {
    const spinner = ora("Rendering export").start();
    const fps = Number(options.fps);
    if (options.html) await exportHtml(file, options.output ?? "replay.html", options.theme);
    else if (options.gif) await exportGif(file, options.output ?? "replay.gif", fps, 960, 540, options.theme);
    else if (options.video) await exportVideo(file, options.output ?? "replay.mp4", fps, 1280, 720, options.theme, options.music);
    else throw new Error("Choose one of --html, --gif, or --video.");
    spinner.succeed("Export complete");
  });

program.command("themes").action(() => {
  console.log(chalk.bold("Available themes"));
  for (const name of Object.keys(themes)) console.log(`  ${chalk.hex(themes[name].accent)("■")} ${name}`);
});

program.command("convert")
  .argument("<file>")
  .option("-o, --output <file>", "asciinema output", "session.cast")
  .action(async (file, options) => writeFile(options.output, toAsciinema(await readRecording(file)), "utf8"));

program.command("trim")
  .argument("<file>")
  .requiredOption("--from <ms>", "start time in milliseconds")
  .requiredOption("--to <ms>", "end time in milliseconds")
  .option("-o, --output <file>", "output file", "trimmed.tr")
  .action(async (file, options) => {
    const recording = trimRecording(await readRecording(file), Number(options.from), Number(options.to));
    await writeRecording(options.output, recording);
  });

program.command("merge")
  .argument("<files...>")
  .option("-o, --output <file>", "output file", "merged.tr")
  .action(async (files, options) => {
    const recordings = await Promise.all(files.map((file: string) => readRecording(file)));
    await writeRecording(options.output, mergeRecordings(recordings));
  });

program.parseAsync();
