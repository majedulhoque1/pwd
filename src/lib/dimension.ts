/** Parse a dimension token into a decimal value.
 *  Feet-inch notation -> decimal feet:  15'-5" -> 15.4167, 10' -> 10, 10" -> 0.8333, 7'-0" -> 7
 *  The '-' in F'-I" is a SEPARATOR, not a minus sign.
 *  A plain number (metric metres or decimal) is returned unchanged: "10.008" -> 10.008
 *  Applied ONLY to dimension columns (never to the label column, which may contain " marks). */
export function parseDimension(token: string | number | null | undefined): number {
  if (token == null) return 0;
  if (typeof token === "number") return token;
  const s = token.trim();
  if (s === "") return 0;
  if (/^-?\d*\.?\d+$/.test(s)) return parseFloat(s);   // plain decimal (metric)
  let feet = 0, inches = 0;
  const fm = s.match(/(\d*\.?\d+)\s*'/);               // digits before ' (no sign)
  if (fm) feet = parseFloat(fm[1]);
  const im = s.match(/(\d*\.?\d+)\s*"/);               // digits before " (no sign; ignores '-' separator)
  if (im) inches = parseFloat(im[1]);
  return feet + inches / 12;
}
