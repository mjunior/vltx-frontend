declare module 'canvas-confetti' {
  interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    startVelocity?: number;
    scalar?: number;
    ticks?: number;
    gravity?: number;
    zIndex?: number;
    colors?: string[];
    origin?: { x?: number; y?: number };
  }

  type ConfettiFn = (options?: ConfettiOptions) => Promise<null> | null;

  const confetti: ConfettiFn;
  export default confetti;
}
