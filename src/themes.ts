import type { TerminalTheme } from "./types.js";

const basePalette = [
  "#000000", "#ff5555", "#50fa7b", "#f1fa8c",
  "#6272a4", "#ff79c6", "#8be9fd", "#f8f8f2"
];

export const themes: Record<string, TerminalTheme> = {
  cyberpunk: {
    name: "cyberpunk",
    background: "#090b16",
    foreground: "#d9e0ff",
    cursor: "#7cf7ff",
    accent: "#9d7bff",
    palette: basePalette
  },
  dracula: {
    name: "dracula",
    background: "#282a36",
    foreground: "#f8f8f2",
    cursor: "#f8f8f2",
    accent: "#bd93f9",
    palette: basePalette
  },
  nord: {
    name: "nord",
    background: "#2e3440",
    foreground: "#d8dee9",
    cursor: "#88c0d0",
    accent: "#81a1c1",
    palette: ["#3b4252", "#bf616a", "#a3be8c", "#ebcb8b", "#81a1c1", "#b48ead", "#88c0d0", "#e5e9f0"]
  },
  matrix: {
    name: "matrix",
    background: "#020805",
    foreground: "#9effa8",
    cursor: "#00ff6a",
    accent: "#00ff6a",
    palette: ["#001100", "#00cc44", "#33ff77", "#88ff99", "#00aa33", "#00ff66", "#66ff99", "#ccffdd"]
  },
  "github-dark": {
    name: "github-dark",
    background: "#0d1117",
    foreground: "#c9d1d9",
    cursor: "#58a6ff",
    accent: "#58a6ff",
    palette: ["#484f58", "#ff7b72", "#7ee787", "#d2a8ff", "#79c0ff", "#ffa657", "#a5d6ff", "#f0f6fc"]
  },
  "hacker-green": {
    name: "hacker-green",
    background: "#031009",
    foreground: "#8cff9b",
    cursor: "#39ff14",
    accent: "#39ff14",
    palette: ["#031009", "#39ff14", "#8cff9b", "#c5ffcf", "#1dff73", "#8aff80", "#a7ffbc", "#e4ffe9"]
  }
};

export function getTheme(name = "cyberpunk"): TerminalTheme {
  return themes[name] ?? themes.cyberpunk;
}
