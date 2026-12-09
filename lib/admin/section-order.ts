/** Compare section codes the way a book numbers them: 7.2 before 7.10, "7.1a" after "7.1". */
export function compareSectionCodes(a: string, b: string): number {
  const pa = a.split(/[.\s-]+/);
  const pb = b.split(/[.\s-]+/);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? "";
    const y = pb[i] ?? "";
    const c = x.localeCompare(y, "en", { numeric: true, sensitivity: "base" });
    if (c !== 0) return c;
  }
  return 0;
}

/** True when the sections, in their current order, are not in number order. */
export function sectionsOutOfOrder(codes: string[]): boolean {
  return codes.some((code, i) => i > 0 && compareSectionCodes(codes[i - 1], code) > 0);
}
