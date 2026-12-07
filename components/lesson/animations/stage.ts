/**
 * Keyframes that show an element only between two points of a looping cycle, given in percent.
 * Use it for animations told in stages (first this appears, then that). Pair it with an
 * `animation: <name> <cycle>s infinite` rule; with reduced motion the element keeps its own
 * opacity, so give elements that belong only to an early stage opacity="0".
 */
export function stage(name: string, from: number, to = 96): string {
  const fadeIn = Math.min(from + 3, to);
  const fadeOut = Math.min(to + 3, 100);
  return `@keyframes ${name} { 0%, ${from}% { opacity: 0; } ${fadeIn}%, ${to}% { opacity: 1; } ${fadeOut}%, 100% { opacity: 0; } }`;
}
