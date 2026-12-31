/**
 * Safe minimal recursive-descent arithmetic evaluator for Smooth-style inline Start Menu calculations.
 * Pure TypeScript with zero `eval` / `Function` usage.
 */
export function evaluateSimpleArithmetic(input: string): number | null {
  const s = input.replace(/\s+/g, "");
  if (!/^[\d.+*/()-]+$/.test(s) || !/[+*/-]/.test(s)) return null;
  let pos = 0;

  const parseExpr = (): number => {
    let left = parseTerm();
    while (pos < s.length && (s[pos] === "+" || s[pos] === "-")) {
      const op = s[pos++];
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (pos < s.length && (s[pos] === "*" || s[pos] === "/")) {
      const op = s[pos++];
      const right = parseFactor();
      if (op === "/" && right === 0) return Number.NaN;
      left = op === "*" ? left * right : left / right;
    }
    return left;
  };

  const parseFactor = (): number => {
    if (s[pos] === "(") {
      pos++;
      const val = parseExpr();
      if (s[pos] !== ")") return Number.NaN;
      pos++;
      return val;
    }
    if (s[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    const start = pos;
    while (pos < s.length && /[\d.]/.test(s[pos])) pos++;
    if (start === pos) return Number.NaN;
    return Number(s.slice(start, pos));
  };

  const res = parseExpr();
  if (pos !== s.length || !Number.isFinite(res)) return null;
  return Number.isInteger(res) ? res : Number(res.toFixed(4));
}
