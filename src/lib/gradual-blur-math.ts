export function blurIntensity(
  progress: number,
  divCount: number,
  strength: number,
  exponential: boolean,
): number {
  if (exponential) return Math.pow(2, progress * 4) * 0.0625 * strength
  return 0.0625 * (progress * divCount + 1) * strength
}

export function roundedMaskPercent(value: number): number {
  return Math.round(value * 10) / 10
}
