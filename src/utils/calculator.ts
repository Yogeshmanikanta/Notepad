/**
 * Evaluates a mathematical expression string.
 * Supports: +, -, *, /, parentheses, and % (percentage).
 * "1000-10%" means 1000 - (10% of 1000) = 900
 * Returns null for invalid expressions.
 */
export function evaluateExpression(expr: string): number | null {
  if (!expr || !expr.trim()) return null;

  // Clean the input
  let cleaned = expr.trim().replace(/\s+/g, '');

  // Only allow valid characters
  if (!/^[0-9+\-*/.()%]+$/.test(cleaned)) return null;

  // Handle percentage: convert "X-Y%" to "X-(X*Y/100)" and "X+Y%" to "X+(X*Y/100)"
  // Simple percentage at end: "X%" becomes "X/100" if standalone
  cleaned = cleaned.replace(
    /([0-9.]+)([+\-])([0-9.]+)%/g,
    (_match, base, op, pct) => {
      return `${base}${op}(${base}*${pct}/100)`;
    }
  );

  // Standalone percentage: "50%" → 0.5
  cleaned = cleaned.replace(/([0-9.]+)%/g, '($1/100)');

  try {
    // Use Function constructor for safe eval of math expressions
    // We validate the input contains only numbers and operators
    if (!/^[0-9+\-*/.() ]+$/.test(cleaned)) return null;

    const fn = new Function(`"use strict"; return (${cleaned});`);
    const result = fn();

    if (typeof result !== 'number' || !isFinite(result)) return null;
    return Math.round(result * 100) / 100;
  } catch {
    return null;
  }
}
