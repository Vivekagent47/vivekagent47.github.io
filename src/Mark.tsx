// A small generated signature: wobbly contour rings, like a topographic map.
// Integer-only math from a fixed seed (no Math.random / trig), so the server-rendered
// markup and the client hydration are byte-identical across JS engines.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}

// 12 directions around a circle, scaled by 1000 (cos/sin of multiples of 30°).
const DIRS = [
  [1000, 0], [866, 500], [500, 866], [0, 1000], [-500, 866], [-866, 500],
  [-1000, 0], [-866, -500], [-500, -866], [0, -1000], [500, -866], [866, -500],
];

const rand = mulberry32(47);
const bias = DIRS.map(() => (rand() % 9) - 4); // shared per direction so rings nest

const rings = [6, 11, 16, 21, 26, 31].map((r) => {
  const pts = DIRS.map(([dx, dy], i) => {
    const rr = r + ((bias[i] * r) >> 4) + (rand() % 3) - 1;
    return [Math.round(40 + (dx * rr) / 1000), Math.round(40 + (dy * rr) / 1000)];
  });
  const mid = (a: number[], b: number[]) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  let d = `M${mid(pts[11], pts[0])}`;
  pts.forEach((p, i) => (d += `Q${p[0]} ${p[1]} ${mid(p, pts[(i + 1) % 12])}`));
  return d + "Z";
});

export default function Mark() {
  return (
    <svg className="mark" viewBox="0 0 80 80" width="80" height="80" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        {rings.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
