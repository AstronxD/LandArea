// Works out where to draw each triangle. Pure maths, no React Native imports.
//
// Side lengths alone do not say how the triangles sit next to each other, so the layout
// uses one rule: a new triangle is joined to an open edge of the figure that has the same
// length as one of its sides (that is the shared diagonal when a plot is split into
// triangles). A triangle with no matching side is drawn on its own, to the right.

import { parseSide, triangleArea } from './area.js';

const MATCH_TOLERANCE = 0.005; // sides within 0.5% count as the same length

const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

/** Which side of the line p->q the point r is on: > 0 left, < 0 right. */
const sideOf = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);

/**
 * Third corner of a triangle on base p->q, at distance `fromP` from p and `fromQ` from q.
 * `sign` picks which side of the base it lands on. Returns null if the lengths do not close.
 */
function thirdCorner(p, q, fromP, fromQ, sign) {
  const d = dist(p, q);
  if (d === 0) return null;
  const along = (d * d + fromP * fromP - fromQ * fromQ) / (2 * d);
  const heightSq = fromP * fromP - along * along;
  if (heightSq <= 0) return null;
  const height = Math.sqrt(heightSq);
  const ux = (q[0] - p[0]) / d;
  const uy = (q[1] - p[1]) / d;
  return [p[0] + ux * along - sign * uy * height, p[1] + uy * along + sign * ux * height];
}

/**
 * Lays the valid triangles out in a shared coordinate space (y pointing up).
 * `triangles` is a list of { id, a, b, c, place?, labels? }: a, b, c are side lengths as text,
 * and `labels` (optional, three strings) replaces them as the text printed on each side.
 * Returns { shapes: [{ id, number, points, lengths, joined, option, options }], width, height }.
 * `points` is three [x, y] corners.
 * `number` is the 1-based position in the input list, so labels match the cards.
 * `lengths[i]` is the text typed for the edge from points[i] to points[i + 1]. For a joined
 * shape, edge 0 is the one it shares with the figure.
 * `options` is how many positions the triangle could take and `option` (1-based) is the one
 * in use; the triangle's `place` field (a whole number, default 0) chooses between them.
 */
export function layoutTriangles(triangles) {
  const groups = []; // each: { shapes: [], openEdges: [] }

  triangles.forEach((t, index) => {
    if (triangleArea(t.a, t.b, t.c).status !== 'ok') return;
    const texts = [t.a, t.b, t.c].map((text) => String(text).trim());
    const sides = texts.map(parseSide);
    const labels = t.labels ?? texts; // what to print on each side

    // Every way this triangle can join the figure: each open edge of a matching length
    // (newest first), each of its sides that matches, and both mirror images.
    const candidates = [];
    const seen = new Set();
    for (let g = groups.length - 1; g >= 0; g--) {
      const edges = groups[g].openEdges;
      for (let e = edges.length - 1; e >= 0; e--) {
        const edge = edges[e];
        const len = dist(edge.p, edge.q);
        // Grow away from the triangle that owns this edge.
        const sign = sideOf(edge.p, edge.q, edge.inside) > 0 ? -1 : 1;
        for (let s = 0; s < 3; s++) {
          if (Math.abs(sides[s] - len) > MATCH_TOLERANCE * len) continue;
          for (const [toQ, toP] of [[(s + 1) % 3, (s + 2) % 3], [(s + 2) % 3, (s + 1) % 3]]) {
            const r = thirdCorner(edge.p, edge.q, sides[toP], sides[toQ], sign);
            if (!r) continue;
            const key = `${g}:${e}:${(r[0] / len).toFixed(4)}:${(r[1] / len).toFixed(4)}`;
            if (seen.has(key)) continue;
            seen.add(key);
            candidates.push({ g, e, r, lengths: [labels[s], labels[toQ], labels[toP]] });
          }
        }
      }
    }
    // The last option is always to stand apart (it is the only one when nothing matches).
    candidates.push(null);

    const choice = (((Number(t.place) || 0) % candidates.length) + candidates.length) % candidates.length;
    const picked = candidates[choice];
    const shape = { id: t.id, number: index + 1, option: choice + 1, options: candidates.length };

    if (picked) {
      const edges = groups[picked.g].openEdges;
      const edge = edges[picked.e];
      shape.points = [edge.p, edge.q, picked.r];
      shape.lengths = picked.lengths;
      shape.joined = true;
      edges.splice(picked.e, 1);
      edges.push(
        { p: edge.p, q: picked.r, inside: edge.q },
        { p: picked.r, q: edge.q, inside: edge.p }
      );
      groups[picked.g].shapes.push(shape);
    } else {
      // Start a new group: side A flat along the bottom, then B, then C going round.
      const p = [0, 0];
      const q = [sides[0], 0];
      const r = thirdCorner(p, q, sides[2], sides[1], 1);
      if (!r) return;
      shape.points = [p, q, r];
      shape.lengths = labels;
      shape.joined = false;
      groups.push({
        shapes: [shape],
        openEdges: [
          { p, q, inside: r },
          { p: q, q: r, inside: p },
          { p: r, q: p, inside: q },
        ],
      });
    }
  });

  if (groups.length === 0) return { shapes: [], width: 0, height: 0 };

  // Measure each group, then put the groups side by side, bottoms aligned.
  const boxes = groups.map((group) => {
    const xs = group.shapes.flatMap((s) => s.points.map((pt) => pt[0]));
    const ys = group.shapes.flatMap((s) => s.points.map((pt) => pt[1]));
    return {
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
    };
  });
  const gap = 0.12 * Math.max(...boxes.map((b) => Math.max(b.width, b.height)));

  const shapes = [];
  let cursor = 0;
  groups.forEach((group, g) => {
    const box = boxes[g];
    for (const s of group.shapes) {
      shapes.push({
        ...s,
        points: s.points.map((pt) => [pt[0] - box.minX + cursor, pt[1] - box.minY]),
      });
    }
    cursor += box.width + gap;
  });

  return {
    shapes: shapes.sort((x, y) => x.number - y.number),
    width: cursor - gap,
    height: Math.max(...boxes.map((b) => b.height)),
  };
}
