import type { TerminalTheme } from "../types.js";
import { visibleLines } from "./frameState.js";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderSvgFrame(content: string, theme: TerminalTheme, width: number, height: number): string {
  const padding = 28;
  const header = 42;
  const lineHeight = 22;
  const maxLines = Math.floor((height - header - padding) / lineHeight);
  const lines = visibleLines(content, maxLines);
  const bg = theme.background;

  const text = lines.map((line, index) =>
    `<text x="${padding}" y="${header + 28 + index * lineHeight}" fill="${theme.foreground}">${escapeXml(line)}</text>`
  ).join("");

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" rx="18" fill="${bg}" />
    <circle cx="28" cy="24" r="6" fill="#ff5f57"/>
    <circle cx="48" cy="24" r="6" fill="#febc2e"/>
    <circle cx="68" cy="24" r="6" fill="#28c840"/>
    <rect x="90" y="16" width="${width - 118}" height="16" rx="8" fill="${theme.accent}" opacity="0.12"/>
    <g font-family="Consolas, Menlo, monospace" font-size="17">${text}</g>
  </svg>`;
}
