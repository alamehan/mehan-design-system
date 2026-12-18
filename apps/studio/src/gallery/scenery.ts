/**
 * Card backdrops, derived from the active mood's accent. Each demo rotates the
 * accent hue by its own offset, so neighbouring cards read as distinct scenes
 * while every mood keeps them in harmony. Browsers without CSS relative colour
 * fall back to a fixed hue (the accent of the default mood plus the offset).
 */
const FALLBACK_ACCENT_HUE = 264;

const supportsRelativeColor =
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('color', 'oklch(from red l c h)')
    : false;

function tone(lightness: number, chroma: number, offset: number): string {
  return supportsRelativeColor
    ? `oklch(from var(--color-accent) ${lightness} ${chroma} calc(h + ${offset}))`
    : `oklch(${lightness} ${chroma} ${(FALLBACK_ACCENT_HUE + offset + 360) % 360})`;
}

/** A soft pastel scene; `offset` rotates the accent hue in degrees. */
export function pastelScenery(offset: number): {light: string; dark: string} {
  return {
    light: `radial-gradient(120% 100% at 0% 0%, ${tone(0.96, 0.03, offset)}, transparent 60%), linear-gradient(140deg, ${tone(0.92, 0.05, offset)}, ${tone(0.85, 0.08, offset)})`,
    dark: `radial-gradient(120% 100% at 0% 0%, ${tone(0.36, 0.06, offset)}, transparent 60%), linear-gradient(140deg, ${tone(0.3, 0.055, offset)}, ${tone(0.22, 0.045, offset)})`,
  };
}

/** A night scene that keeps the same backdrop in both colour modes. */
export function nightScenery(offset: number): {light: string; dark: string} {
  const value = `linear-gradient(160deg, ${tone(0.25, 0.045, offset)}, ${tone(0.16, 0.03, offset)})`;
  return {light: value, dark: value};
}
