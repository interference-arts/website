/**
 * Build-time generator for the hero illustration.
 *
 * Two signals: a steady carrier (a slow sine) and a burst of interference
 * (fast, irregular oscillation under a bell-shaped envelope). Each drawn
 * strand is their sum, the combined waveform. Several strands with small
 * phase offsets give the layered, jammed look. Deterministic, so every
 * build produces the same SVG.
 */

export interface SignalOptions {
  width?: number;
  height?: number;
  strands?: number;
  step?: number;
  seed?: number;
}

export interface Strand {
  d: string;
  opacity: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;

export function generateSignal(options: SignalOptions = {}) {
  const width = options.width ?? 1000;
  const height = options.height ?? 280;
  const strands = options.strands ?? 6;
  const step = options.step ?? 2.5;
  const rand = mulberry32(options.seed ?? 2027);

  const mid = height / 2;
  const carrierAmp = height * 0.18;
  const burstAmp = height * 0.36;
  const carrierWavelength = width / 6.4;
  const centre = width / 2;
  const spread = width * 0.24;

  const result: Strand[] = [];

  for (let s = 0; s < strands; s++) {
    const phase = s * 0.42;
    const burstPhaseA = rand() * TAU;
    const burstPhaseB = rand() * TAU;
    const burstPhaseC = rand() * TAU;
    const wobble = 0.85 + rand() * 0.3;
    const points: string[] = [];

    for (let x = 0; x <= width + 0.001; x += step) {
      const t = x / width;
      // Signal A: steady carrier.
      const carrier = Math.sin((TAU * x) / carrierWavelength + phase) * carrierAmp;
      // Signal B: interference burst, strongest at the centre.
      const envelope = Math.exp(-(((x - centre) / spread) ** 2));
      const burst =
        envelope *
        burstAmp *
        wobble *
        (0.55 * Math.sin(TAU * x * 0.034 + burstPhaseA) +
          0.3 * Math.sin(TAU * x * 0.057 + burstPhaseB) +
          0.15 * Math.sin(TAU * x * 0.091 + burstPhaseC + t * 3));
      // The carrier is partly masked where the burst is strongest.
      const y = mid + carrier * (1 - envelope * 0.35) + burst;
      const xr = Math.round(x * 10) / 10;
      const yr = Math.round(y * 10) / 10;
      points.push(`${points.length === 0 ? 'M' : 'L'}${xr} ${yr}`);
    }

    result.push({
      d: points.join(''),
      opacity: s % 3 === 0 ? 0.95 : s % 3 === 1 ? 0.5 : 0.72,
    });
  }

  return { width, height, strands: result };
}
