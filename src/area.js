// Pure area maths. No React Native imports, so it can be tested on its own.

export const SQ_FT_PER_SQ_M = 10.763910416709722; // (1 / 0.3048)^2

// Nepali hill units: 1 ropani = 16 aana, 1 aana = 4 paisa, 1 paisa = 4 daam.
const SQ_FT_PER_DAAM = 21.390625; // 5476 / 256
// Nepali terai units: 1 bigha = 20 kattha, 1 kattha = 20 dhur.
const SQ_FT_PER_DHUR = 182.25; // 72900 / 400

/** Turns what the user typed into a number, or NaN. Accepts "," as the decimal mark. */
export function parseSide(text) {
  const cleaned = String(text ?? '').trim().replace(',', '.');
  if (cleaned === '' || !/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return NaN;
  return Number(cleaned);
}

/**
 * Joins a feet box and an inches box into one length in decimal feet, as text that
 * triangleArea() accepts. Either box may be left empty; feet may be a decimal on its own.
 * Returns '' when both are empty and 'invalid' when either box is not a number.
 */
export function combineFeetInches(feetText, inchText) {
  const feet = String(feetText ?? '').trim();
  const inches = String(inchText ?? '').trim();
  if (feet === '' && inches === '') return '';
  const f = feet === '' ? 0 : parseSide(feet);
  const i = inches === '' ? 0 : parseSide(inches);
  if (Number.isNaN(f) || Number.isNaN(i)) return 'invalid';
  return String(f + i / 12);
}

/** Short label for a feet-and-inches length as typed: 12′6″, 12.5′ or 6″. */
export function feetInchesLabel(feetText, inchText) {
  const feet = String(feetText ?? '').trim();
  const inches = String(inchText ?? '').trim();
  if (inches === '') return feet;
  return (feet === '' ? '' : `${feet}′`) + `${inches}″`;
}

/**
 * Area of one triangle from its three side lengths (Heron's formula).
 * Returns { status: 'empty' | 'invalid' | 'ok', area }.
 * 'empty' = not all three sides filled in yet; 'invalid' = the sides cannot form a triangle.
 */
export function triangleArea(aText, bText, cText) {
  const texts = [aText, bText, cText].map((t) => String(t ?? '').trim());
  if (texts.some((t) => t === '')) return { status: 'empty', area: 0 };

  const [a, b, c] = texts.map(parseSide);
  if (![a, b, c].every((n) => Number.isFinite(n) && n > 0)) return { status: 'invalid', area: 0 };
  if (a + b <= c || a + c <= b || b + c <= a) return { status: 'invalid', area: 0 };

  const s = (a + b + c) / 2;
  return { status: 'ok', area: Math.sqrt(s * (s - a) * (s - b) * (s - c)) };
}

/** Sums the valid triangles. `triangles` is a list of { a, b, c } strings. */
export function totalArea(triangles) {
  let total = 0;
  let counted = 0;
  let invalid = 0;
  for (const t of triangles) {
    const r = triangleArea(t.a, t.b, t.c);
    if (r.status === 'ok') {
      total += r.area;
      counted += 1;
    } else if (r.status === 'invalid') {
      invalid += 1;
    }
  }
  return { total, counted, invalid };
}

/** Splits `value` into whole parts by the given sizes; the last part keeps the fraction. */
function breakdown(value, sizes) {
  const parts = [];
  let rest = value;
  sizes.forEach((size, i) => {
    if (i === sizes.length - 1) {
      parts.push(rest);
    } else {
      // The tiny epsilon stops e.g. 15.9999999 aana showing instead of 1 ropani.
      const whole = Math.floor(rest / size + 1e-9);
      parts.push(whole);
      rest = Math.max(0, rest - whole * size);
    }
  });
  return parts;
}

/**
 * Converts an area in the square of the input unit ('ft' or 'm') to every unit shown in the app.
 */
export function convertArea(area, unit) {
  const sqFt = unit === 'm' ? area * SQ_FT_PER_SQ_M : area;
  const sqM = unit === 'm' ? area : area / SQ_FT_PER_SQ_M;

  const [ropani, aana, paisa, daam] = breakdown(sqFt / SQ_FT_PER_DAAM, [256, 16, 4, 1]);
  const [bigha, kattha, dhur] = breakdown(sqFt / SQ_FT_PER_DHUR, [400, 20, 1]);

  return { sqFt, sqM, ropani, aana, paisa, daam, bigha, kattha, dhur };
}
