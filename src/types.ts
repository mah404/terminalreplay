export type ReplayEventType = "input" | "output" | "resize";

export interface ReplayEvent {
  time: number;
  type: ReplayEventType;
  data: string;
}

export interface TerminalTheme {
  name: string;
  background: string;
  foreground: string;
  cursor: string;
  accent: string;
  palette: string[];
}

export interface TerminalRecording {
  version: 1;
  title: string;
  shell: string;
  createdAt: string;
  width: number;
  height: number;
  duration: number;
  events: ReplayEvent[];
  metadata?: Record<string, string>;
}

export interface ExportOptions {
  input: string;
  output?: string;
  theme?: string;
  fps?: number;
  width?: number;
  height?: number;
  transparent?: boolean;
  music?: string;
}
