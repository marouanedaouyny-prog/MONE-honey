export interface VarietySpec {
  id: 'wildflower' | 'acacia' | 'buckwheat' | 'manuka' | 'lavender' | 'chestnut';
  name: string;
  eyebrow: string;
  subtitle: string;
  paragraph: string;
  gamma: number;
  multiply: [number, number, number];
  desaturate: number;
  accent: string;
}

export const VARIETIES: readonly VarietySpec[] = [
  {
    id: 'wildflower',
    name: 'Wildflower',
    eyebrow: 'RAW WILDFLOWER',
    subtitle: 'SLOW BY NATURE',
    paragraph:
      "Pure, raw honey, harvested from wildflowers in untouched landscapes. Rich in flavor, full of nature's goodness, and crafted the slow, natural way.",
    gamma: 1.0,
    multiply: [1.0, 1.0, 1.0],
    desaturate: 0.0,
    accent: '#E89A1C',
  },
  {
    id: 'acacia',
    name: 'Acacia',
    eyebrow: 'RAW ACACIA',
    subtitle: 'LIGHT AS MORNING',
    paragraph:
      'Pale, delicate and slow to crystallise. Gathered from acacia blossom in early spring, with a clean floral sweetness that melts into tea and fruit.',
    gamma: 0.62,
    multiply: [1.1, 1.16, 1.32],
    desaturate: 0.12,
    accent: '#F0CD64',
  },
  {
    id: 'buckwheat',
    name: 'Buckwheat',
    eyebrow: 'RAW BUCKWHEAT',
    subtitle: 'DEEP AND MALTY',
    paragraph:
      'Dark, bold and almost savoury. Late-summer buckwheat honey with notes of molasses and toasted grain, made for warm bread, cheese and dark rye.',
    gamma: 1.5,
    multiply: [0.62, 0.4, 0.3],
    desaturate: 0.0,
    accent: '#703610',
  },
  {
    id: 'manuka',
    name: 'Manuka',
    eyebrow: 'RAW MANUKA',
    subtitle: 'VELVET AND MINERAL',
    paragraph:
      'Dense, creamy caramel-amber honey from remote coastal tea-tree scrub. Earthy, herbaceous, and prized for its rich lingering finish.',
    gamma: 1.15,
    multiply: [0.95, 0.72, 0.42],
    desaturate: 0.08,
    accent: '#C97824',
  },
  {
    id: 'lavender',
    name: 'Lavender',
    eyebrow: 'RAW LAVENDER',
    subtitle: 'SUNLIT BLOSSOM',
    paragraph:
      'Fragrant high-plateau nectar with warm apricot clarity and soft floral lift. Slow-extracted in late July for pastry, figs, and evening infusions.',
    gamma: 0.78,
    multiply: [1.06, 0.96, 0.92],
    desaturate: 0.05,
    accent: '#D9A76C',
  },
  {
    id: 'chestnut',
    name: 'Chestnut',
    eyebrow: 'RAW CHESTNUT',
    subtitle: 'WOODLAND COPPER',
    paragraph:
      'Deep russet-copper honey gathered beneath old-growth chestnut canopies. Warmly tannic and aromatic with hints of roasted nut and spiced bark.',
    gamma: 1.35,
    multiply: [0.76, 0.44, 0.28],
    desaturate: 0.0,
    accent: '#96441A',
  },
];

export interface VideoPlacement {
  isPortrait: boolean;
  scale: number;
  width: number;
  height: number;
  left: number;
  top: number;
}

export function computeVideoPlacement(
  viewportWidth: number,
  viewportHeight: number,
  videoWidth = 1920,
  videoHeight = 1080
): VideoPlacement {
  const safeVw = Math.max(1, viewportWidth);
  const safeVh = Math.max(1, viewportHeight);
  const safeVideoW = Math.max(1, videoWidth);
  const safeVideoH = Math.max(1, videoHeight);

  const isPortrait = safeVw / safeVh < 1.1;

  if (isPortrait) {
    const scale = Math.max(safeVw / safeVideoW, (0.6 * safeVh) / safeVideoH);
    const width = safeVideoW * scale;
    const height = safeVideoH * scale;
    const left = safeVw * 0.5 - width * 0.5;
    const top = 0;
    return { isPortrait, scale, width, height, left, top };
  }

  const scale = Math.min(safeVw / safeVideoW, (1.12 * safeVh) / safeVideoH);
  const width = safeVideoW * scale;
  const height = safeVideoH * scale;
  const left = safeVw * 0.275 - width * 0.5;
  const top = (safeVh - height) * 0.5;
  return { isPortrait, scale, width, height, left, top };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function computeHoneyMask(r: number, g: number, b: number): number {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC > 0.0001 ? (maxC - minC) / maxC : 0;
  const satMask = smoothstep(0.2, 0.52, sat);
  const warmthMask = smoothstep(0.0, 0.12, r - b);
  return satMask * warmthMask;
}

export function recolorHoneyPixel(
  r: number,
  g: number,
  b: number,
  variety: VarietySpec
): [number, number, number] {
  const mask = computeHoneyMask(r, g, b);
  if (mask <= 0) return [r, g, b];

  const rr = Math.pow(Math.max(r, 0.0001), variety.gamma) * variety.multiply[0];
  const gg = Math.pow(Math.max(g, 0.0001), variety.gamma) * variety.multiply[1];
  const bb = Math.pow(Math.max(b, 0.0001), variety.gamma) * variety.multiply[2];

  const luma = 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
  const dr = Math.min(1, Math.max(0, rr + (luma - rr) * variety.desaturate));
  const dg = Math.min(1, Math.max(0, gg + (luma - gg) * variety.desaturate));
  const db = Math.min(1, Math.max(0, bb + (luma - bb) * variety.desaturate));

  return [
    r + (dr - r) * mask,
    g + (dg - g) * mask,
    b + (db - b) * mask,
  ];
}

export function stepEase(current: number, target: number, dt: number, rate = 3.2): number {
  const factor = 1 - Math.exp(-rate * Math.min(Math.max(dt, 0), 0.1));
  const next = current + (target - current) * factor;
  return Math.abs(target - next) < 0.0005 ? target : next;
}

export function wrapVarietyIndex(index: number, delta: number, count = VARIETIES.length): number {
  return ((index + delta) % count + count) % count;
}

export function computeScrollProgress(scrollY: number, maxScroll: number): number {
  if (maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / maxScroll));
}
