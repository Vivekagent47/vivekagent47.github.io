// Static contour-line pattern. Built once from a fixed seed with integer-only math
// (no Math.random / trig), so server and client produce identical markup for hydration.
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}

const W = 1440;
const STEP = 240;

function band(rand: () => number, top: number, lines: number, gap: number, amp: number) {
  // shared wave per band, small jitter per line -> reads like topographic contours
  const wave = Array.from({ length: W / STEP + 2 }, () => (rand() % (amp * 2)) - amp);
  return Array.from({ length: lines }, (_, i) => {
    let d = "";
    let px = 0;
    let py = 0;
    wave.forEach((w, k) => {
      const x = k * STEP - STEP / 2;
      const y = top + i * gap + w + (rand() % 13) - 6 + ((w * i) >> 4);
      d += k === 0 ? `M${x} ${y}` : `C${px + STEP / 2} ${py} ${x - STEP / 2} ${y} ${x} ${y}`;
      px = x;
      py = y;
    });
    return d;
  });
}

const rand = mulberry32(47);
const paths = [...band(rand, 70, 11, 22, 70), ...band(rand, 640, 8, 26, 90)];

export default function Background() {
  return (
    <svg className="bg" aria-hidden="true" focusable="false" viewBox={`0 0 ${W} 900`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="bg-dots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg-dots)" />
      <g fill="none" stroke="currentColor" strokeWidth="1.25">
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
