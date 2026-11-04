// Shared helpers for GolfBru social templates: draws a real King David Mowbray hole
// (OpenStreetMap data) as a clean vector illustration, tee at the bottom, green at the top.

const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;

function distance(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Point `metres` back from the green along the hole's line of play. */
function alongPath(path, metresFromEnd) {
  let left = metresFromEnd;
  for (let i = path.length - 1; i > 0; i--) {
    const seg = distance(path[i], path[i - 1]);
    if (left <= seg) {
      const t = left / seg;
      return [path[i][0] + (path[i - 1][0] - path[i][0]) * t, path[i][1] + (path[i - 1][1] - path[i][1]) * t];
    }
    left -= seg;
  }
  return path[0];
}

/**
 * Returns an SVG string of the hole fitted into w×h, plus a projector for extra points.
 * opts: { pad, fairway, green, sand, water, tee, line, bg, zoom (0..1 crop towards green) }
 */
function holeSVG(hole, w, h, opts = {}) {
  const o = Object.assign(
    {
      pad: 60, bg: 'transparent', fairway: '#dcefe2', rough: null, green: '#12a150', greenStroke: '#ffffff',
      sand: '#ead7a6', water: '#cfe3fb', tee: '#d9dcd9', line: 'rgba(10,10,11,0.18)', zoom: 0,
    },
    opts,
  );
  const lat0 = hole.tee[0];
  const toXY = ([la, lo]) => [(lo - hole.tee[1]) * 111320 * Math.cos(rad(lat0)), (la - lat0) * 110540];
  const g = toXY(hole.green.middle);
  const ang = Math.atan2(g[0], g[1]); // rotate so tee->green points up
  const rot = ([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)];
  const P = (ll) => rot(toXY(ll));

  const shapes = [...hole.fairways, hole.green.polygon, hole.path];
  let pts = shapes.flat().map(P);
  if (o.zoom > 0) {
    const gy = P(hole.green.middle)[1];
    pts = pts.filter((p) => p[1] > gy * o.zoom - 40);
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((w - 2 * o.pad) / (maxX - minX), (h - 2 * o.pad) / (maxY - minY));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const px = (ll) => {
    const [x, y] = P(ll);
    return [w / 2 + (x - cx) * s, h / 2 - (y - cy) * s];
  };
  const poly = (ring, fill, stroke = 'none', sw = 0) =>
    `<polygon points="${ring.map((p) => px(p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
  if (o.bg !== 'transparent') svg += `<rect width="${w}" height="${h}" fill="${o.bg}"/>`;
  hole.fairways.forEach((f) => (svg += poly(f, o.fairway)));
  // Skip hazards near the tee: they usually belong to a neighbouring hole.
  hole.hazards
    .filter((z) => distance(z.polygon[0], hole.tee) > 70)
    .forEach((z) => (svg += poly(z.polygon, z.kind === 'water' ? o.water : o.sand)));
  hole.teeBoxes.forEach((t) => (svg += poly(t, o.tee)));
  svg += poly(hole.green.polygon, o.green, o.greenStroke, 3 * Math.max(1, s / 2));
  if (o.line) {
    svg += `<polyline points="${hole.path.map((p) => px(p).join(',')).join(' ')}" fill="none" stroke="${o.line}" stroke-width="${Math.max(2, s * 0.9)}" stroke-dasharray="${s * 4} ${s * 4}" stroke-linecap="round"/>`;
  }
  svg += '</svg>';
  return { svg, px, scale: s };
}

// Easing for the Reels timelines.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3); // ease-out cubic
const between = (t, a, b) => ease((t - a) / (b - a));
const springy = (x) => {
  x = clamp(x);
  return 1 - Math.pow(1 - x, 3) * Math.cos(x * Math.PI * 1.6);
};
