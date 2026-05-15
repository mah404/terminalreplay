declare module "gifenc" {
  function GIFEncoder(): {
    writeFrame(
      indexed: Uint8Array,
      width: number,
      height: number,
      options: { palette: number[]; delay?: number }
    ): void;
    finish(): void;
    bytes(): Uint8Array;
  };
  function quantize(data: Buffer | Uint8Array, maxColors: number): number[];
  function applyPalette(data: Buffer | Uint8Array, palette: number[]): Uint8Array;
  const gifenc: {
    GIFEncoder: typeof GIFEncoder;
    quantize: typeof quantize;
    applyPalette: typeof applyPalette;
  };
  export default gifenc;
}

declare module "terminal-kit" {
  const terminalKit: {
    terminal: {
    clear(): void;
    bold: { magenta(message: string): void };
    dim(message: string): void;
    };
  };
  export default terminalKit;
}
