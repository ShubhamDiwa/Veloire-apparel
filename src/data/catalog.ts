export type ProductCategory = 'footwear' | 'apparel';
export type ModelGeometryType = 'sneaker' | 'boot' | 'jacket' | 'hoodie';

export interface Colorway {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  soleOrTrim: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  modelType: ModelGeometryType;
  price: number;
  badge?: string;
  image: string;
  description: string;
  specs: string[];
  sizes: string[];
  colorways: Colorway[];
}

export const HERO_COLORWAYS: Colorway[] = [
  {
    id: 'electric-cobalt',
    name: 'Electric Cobalt',
    primary: '#162454',
    secondary: '#263f8c',
    accent: '#22d3ee',
    soleOrTrim: '#0b1026',
  },
  {
    id: 'ultraviolet-haze',
    name: 'Ultraviolet Haze',
    primary: '#2d164a',
    secondary: '#4c247a',
    accent: '#e879f9',
    soleOrTrim: '#140a24',
  },
  {
    id: 'solaris-coral',
    name: 'Solaris Coral',
    primary: '#3d1522',
    secondary: '#692035',
    accent: '#fb7185',
    soleOrTrim: '#1a090f',
  },
  {
    id: 'aurora-emerald',
    name: 'Aurora Emerald',
    primary: '#0f2e2b',
    secondary: '#1b4f48',
    accent: '#34d399',
    soleOrTrim: '#071715',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'apex-01',
    sku: 'VL-FW-001',
    name: 'APEX-01 CARBON',
    subtitle: 'Sculptural Knit & Forged Carbon Runner',
    category: 'footwear',
    modelType: 'sneaker',
    price: 680,
    badge: 'SPATIAL 3D',
    image: '/images/sneaker-apex.jpg',
    description:
      'Engineered with a single-piece ballistic knit upper, dual-density nitrogen-infused midsole pods, and a full-length forged carbon propulsion plate.',
    specs: ['Forged Carbon Shank', 'Nitrogen Cushion Pods', '360° Ballistic Knit'],
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorways: [HERO_COLORWAYS[0], HERO_COLORWAYS[1], HERO_COLORWAYS[2], HERO_COLORWAYS[3]],
  },
  {
    id: 'vortex-shell',
    sku: 'VL-AP-004',
    name: 'VORTEX 3L SHELL',
    subtitle: 'Architectural Asymmetric Storm Parka',
    category: 'apparel',
    modelType: 'jacket',
    price: 1240,
    badge: 'DROP 04',
    image: '/images/jacket-vortex.jpg',
    description:
      'Cut from Japanese 3-layer waterproof membrane with laser-welded seam taping, articulated storm collar, and magnetic Fidlock® hardware.',
    specs: ['3L Waterproof 28K', 'Laser-Welded Seams', 'Fidlock® Hardware'],
    sizes: ['S', 'M', 'L', 'XL'],
    colorways: [HERO_COLORWAYS[0], HERO_COLORWAYS[2], HERO_COLORWAYS[1], HERO_COLORWAYS[3]],
  },
  {
    id: 'lunar-x-boot',
    sku: 'VL-FW-002',
    name: 'LUNAR-X HIGH',
    subtitle: 'Translucent TPU Architectural Boot',
    category: 'footwear',
    modelType: 'boot',
    price: 890,
    badge: 'LIMITED',
    image: '/images/sneaker-lunar.jpg',
    description:
      'High-cut architectural silhouette pairing Italian full-grain chalk leather with a frosted TPU exoskeleton cage and brushed titanium speed-lace hooks.',
    specs: ['Italian Full-Grain', 'Frosted TPU Cage', 'Vibram® Megagrip'],
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colorways: [HERO_COLORWAYS[1], HERO_COLORWAYS[0], HERO_COLORWAYS[3], HERO_COLORWAYS[2]],
  },
  {
    id: 'monolith-hoodie',
    sku: 'VL-AP-007',
    name: 'MONOLITH 480G HOODIE',
    subtitle: 'Boxy Architectural Heavyweight Fleece',
    category: 'apparel',
    modelType: 'hoodie',
    price: 540,
    badge: 'BESTSELLER',
    image: '/images/hoodie-monolith.jpg',
    description:
      'Structured 480GSM organic loopwheel cotton engineered to hold a sculptural boxy drape, finished with dropped shoulders and a woven luminous spec tag.',
    specs: ['480GSM Loopwheel', 'Double-Layer Hood', 'Dropped Shoulder'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorways: [HERO_COLORWAYS[3], HERO_COLORWAYS[0], HERO_COLORWAYS[1], HERO_COLORWAYS[2]],
  },
  {
    id: 'kinetic-runner-02',
    sku: 'VL-FW-009',
    name: 'KINETIC PULSE V2',
    subtitle: 'Electric Cobalt & Iridescent Mesh Low',
    category: 'footwear',
    modelType: 'sneaker',
    price: 620,
    badge: 'CHROMATIC',
    image: '/images/sneaker-pulse.jpg',
    description:
      'Ultra-lightweight track-inspired luxury trainer featuring open-cell electric cobalt mesh, iridescent silver piping, and responsive heel bevel geometry.',
    specs: ['240g Featherweight', 'Iridescent Mesh', 'Dual-Zone Sole'],
    sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colorways: [HERO_COLORWAYS[0], HERO_COLORWAYS[1], HERO_COLORWAYS[3], HERO_COLORWAYS[2]],
  },
  {
    id: 'atelier-anorak',
    sku: 'VL-AP-011',
    name: 'ATELIER TECH ANORAK',
    subtitle: 'Midnight & Solaris Coral Modular Shell',
    category: 'apparel',
    modelType: 'jacket',
    price: 960,
    badge: 'NEW',
    image: '/images/anorak-atelier.jpg',
    description:
      'Modular water-repellent ripstop shell with sunset coral seam-tape accents, concealed chest utility pockets, and internal sling strap.',
    specs: ['Cordura® Ripstop', 'Coral Seam Tape', 'DWR Finish'],
    sizes: ['S', 'M', 'L', 'XL'],
    colorways: [HERO_COLORWAYS[2], HERO_COLORWAYS[0], HERO_COLORWAYS[1], HERO_COLORWAYS[3]],
  },
];
