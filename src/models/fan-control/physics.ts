/** Illustrative model only; seconds, rpm, radians and dimensionless duty. */
export const PWM_HZ = 25000;
export const TIMER_HZ = 1000000;
export const EPS_TIME = 1e-12;
export const RAD_PER_RPM_SECOND = 2 * Math.PI / 60;

export function finite(...values: number[]): void {
  if (!values.every(Number.isFinite)) throw new RangeError('Non-finite model value');
}

export function dutyClamp(v: number): number {
  finite(v);
  return Math.max(0, Math.min(1, v));
}

export interface PlantPoint { readonly n: number; readonly theta: number }
export interface PlantParameters { readonly K: number; readonly tau: number }

export function plantTarget(K: number, u: number, d: number): number {
  finite(K, u, d);
  if (K <= 0 || u < 0 || u > 1 || d < 0) throw new RangeError('Invalid plant input');
  return Math.max(0, K * u - d);
}

/** Analytic ZOH. expm1 avoids subtracting nearly equal exponentials. */
export function advancePlant(p: PlantPoint, N: number, tau: number, h: number): PlantPoint {
  finite(p.n, p.theta, N, tau, h);
  if (p.n < 0 || N < 0 || tau <= 0 || h < 0) throw new RangeError('Invalid ZOH interval');
  const q = h / tau;
  const gain = -Math.expm1(-q);
  // Integrate n = n0 + (N-n0)*(1-exp(-h/tau)).
  // For tiny q use the Taylor expansion of q+expm1(-q), not cancellation.
  const integratedGain = q < 1e-3
    ? h * q * (0.5 + q * (-1/6 + q * (1/24 + q * (-1/120 + q/720))))
    : h - tau * gain;
  const n = p.n + (N - p.n) * gain;
  const theta = p.theta + RAD_PER_RPM_SECOND * (p.n * h + (N - p.n) * integratedGain);
  finite(n, theta);
  return {n, theta};
}

export type ControlMode = 'open' | 'P' | 'PI';
export interface ControlStep {
  readonly e: number | null;
  readonly P: number;
  readonly I: number;
  readonly v: number;
  readonly u: number;
  readonly nextI: number;
  readonly saturation: 'none' | 'low' | 'high';
  readonly integrationHeld: boolean;
}

/** I is the completed previous interval's integral, never the updated one. */
export function controllerStep(mode: ControlMode, bias: number, kp: number, ki: number,
  Ta: number, e: number | null, I: number, antiWindup: boolean): ControlStep {
  finite(bias, kp, ki, Ta, I);
  if (e !== null) finite(e);
  if (bias < 0 || bias > 1 || kp < 0 || ki < 0 || Ta <= 0) throw new RangeError('Invalid controller');
  if (mode !== 'PI') I = 0;
  if (mode !== 'open' && e === null) throw new RangeError('Ideal controller requires feedback');
  const P = mode === 'open' ? 0 : kp * (e ?? 0);
  const v = bias + P + I;
  const u = dutyClamp(v);
  const integrationHeld = mode === 'PI' && antiWindup &&
    ((v >= 1 && (e ?? 0) > 0) || (v <= 0 && (e ?? 0) < 0));
  const nextI = mode === 'PI' && !integrationHeld ? I + ki * Ta * (e ?? 0) : I;
  finite(P, nextI);
  return {e, P, I, v, u, nextI, saturation: v > 1 ? 'high' : v < 0 ? 'low' : 'none', integrationHeld};
}

/** Linear local, ideal-feedback references, not valid for clipping or Tacho feedback. */
export function discretePoles(K: number, tau: number, Ta: number, kp: number, ki: number) {
  finite(K, tau, Ta, kp, ki);
  if (K <= 0 || tau <= 0 || Ta <= 0 || kp < 0 || ki < 0) throw new RangeError('Invalid pole parameters');
  const a = Math.exp(-Ta / tau);
  const b = -K * Math.expm1(-Ta / tau);
  const z = a - b * kp;
  const trace = z + 1;
  const determinant = z + b * ki * Ta;
  const discriminant = trace * trace - 4 * determinant;
  const real = discriminant >= 0 ? Math.sqrt(discriminant) / 2 : 0;
  const imag = discriminant < 0 ? Math.sqrt(-discriminant) / 2 : 0;
  const pi = [{re: trace/2 + real, im: imag}, {re: trace/2 - real, im: -imag}];
  const pGainLimit = (1 + a) / b;
  finite(a, b, z, trace, determinant, discriminant, pGainLimit);
  return {a, b, z, trace, determinant, pi, pGainLimit};
}
