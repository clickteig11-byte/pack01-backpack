export interface Hotspot {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  x: number; // percentage on knolling stage
  y: number; // percentage on knolling stage
  addonPrice?: number;
  included: boolean;
  gearImage: string;
}

export interface SpecCategory {
  id: string;
  label: string;
  metrics: {
    code: string;
    value: string;
    label: string;
    detail: string;
  }[];
}

export interface Review {
  id: string;
  author: string;
  role: string;
  location: string;
  category: 'PHOTOGRAPHY' | 'COMMUTE' | 'TRAVEL';
  rating: number;
  date: string;
  quote: string;
  loadout: string;
}

export interface AddonItem {
  id: string;
  name: string;
  spec: string;
  price: number;
  image: string;
}

export interface Colorway {
  id: 'olive' | 'obsidian' | 'sandstone';
  name: string;
  hex: string;
  tag: string;
  image: string;
}

export const HOTSPOTS: Hotspot[] = [
  {
    id: 'laptop-sleeve',
    code: '01',
    title: '16-Inch Laptop Sleeve',
    subtitle: 'Suspended False-Bottom Protection',
    description:
      'Elevated 2.5cm off the base floor with dual-density EVA foam and brushed tricot lining. An elastic magnetic retention strap locks 14" to 16" workstations flush against your spine.',
    specs: ['Fits up to 16" MacBook Pro', '2.5cm drop-zone suspension', 'Quick-grab side zip access'],
    x: 49,
    y: 28,
    included: true,
    gearImage: '/assets/gear-laptop.png',
  },
  {
    id: 'camera-cube',
    code: '02',
    title: 'Magnetic Camera Cube',
    subtitle: 'Fidlock-Anchored Padded Divider',
    description:
      'Snap-in compression-molded EVA cube that locks directly to internal Hypalon rails. Holds a rangefinder or mirrorless body plus two primes without shifting during transit.',
    specs: ['Fidlock V-Buckle rail mount', 'Removable origami dividers', 'Water-resistant ripstop shell'],
    x: 84,
    y: 17,
    addonPrice: 45,
    included: false,
    gearImage: '/assets/gear-camera-cube.png',
  },
  {
    id: 'bottle-pocket',
    code: '03',
    title: 'Insulated Bottle Pocket',
    subtitle: 'Flush Gusseted Thermal Sleeve',
    description:
      'Disappears flat against the 1680D Cordura side wall when empty and expands cleanly to lock a 32oz insulated flask. Lined with closed-cell thermal foil to stop condensation.',
    specs: ['Fits up to 32oz / 1L flasks', 'Closed-cell thermal barrier', 'Drainage grommet at base'],
    x: 13,
    y: 49,
    included: true,
    gearImage: '/assets/gear-bottle.png',
  },
  {
    id: 'tech-pouch',
    code: '04',
    title: 'Quick-Access Tech Pouch',
    subtitle: 'Modular Clamshell Organizer',
    description:
      'Stand-alone ballistic nylon pouch with accordion mesh, elastic cable loops, and magnetic SD card slip. Docks inside the front admin bay or detaches for your desk.',
    specs: ['840D ballistic ripstop', 'YKK AquaGuard #5 zip', 'Accordion + mesh pockets'],
    x: 13,
    y: 77,
    addonPrice: 35,
    included: false,
    gearImage: '/assets/gear-tech-pouch.png',
  },
];

export const SPEC_CATEGORIES: SpecCategory[] = [
  {
    id: 'shell',
    label: 'SHELL & WEATHERPROOFING',
    metrics: [
      {
        code: 'MAT-01',
        value: '1680D',
        label: 'Cordura® Ballistic Nylon',
        detail: 'High-tenacity filament yarn with triple-coat PU backing and C0 DWR finish.',
      },
      {
        code: 'ZIP-02',
        value: 'YKK®',
        label: 'AquaGuard® #8 & #5',
        detail: 'Urethane-coated reverse-coil zippers with anodized aluminum pulls.',
      },
      {
        code: 'HYD-03',
        value: 'IPX4',
        label: 'Storm-Sealed Seams',
        detail: 'Bound internal seams and storm-flap top hood shed heavy downpours.',
      },
      {
        code: 'LIN-04',
        value: '210D',
        label: 'Ripstop Grid Liner',
        detail: 'High-visibility charcoal ripstop interior for instant low-light gear spotting.',
      },
    ],
  },
  {
    id: 'architecture',
    label: 'INTERNAL ARCHITECTURE',
    metrics: [
      {
        code: 'VOL-01',
        value: '24L',
        label: 'Full Clamshell Volume',
        detail: '180° lay-flat main opening engineered for modular knolling and rapid packing.',
      },
      {
        code: 'DIM-02',
        value: '48×31',
        label: 'CM Carry-On Profile',
        detail: '48 × 31 × 17 cm footprint clears under-seat personal item gauges worldwide.',
      },
      {
        code: 'WGT-03',
        value: '1.18 KG',
        label: 'Dry Chassis Weight',
        detail: 'Zero-bloat structural frame sheet keeps weight low without sacrificing rigidity.',
      },
      {
        code: 'MOD-04',
        value: '6 PTS',
        label: 'Hypalon Lash Matrix',
        detail: 'Laser-cut anchor points for camera cubes, pouches, and tripod straps.',
      },
    ],
  },
  {
    id: 'ergonomics',
    label: 'HARNESS & LOAD TRANSFER',
    metrics: [
      {
        code: 'HRN-01',
        value: 'DUAL',
        label: 'Density Shoulder Straps',
        detail: 'Contoured S-curve straps distribute 12kg+ loads evenly across the trapezius.',
      },
      {
        code: 'BCK-02',
        value: '3D',
        label: 'Air-Channel Back Panel',
        detail: 'Compression-molded EVA channels maintain airflow on humid commutes.',
      },
      {
        code: 'MAG-03',
        value: 'FIDLOCK',
        label: 'Magnetic Sternum Strap',
        detail: 'One-handed V-Buckle snaps shut automatically and slides on a micro-rail.',
      },
      {
        code: 'PAS-04',
        value: 'LUGGAGE',
        label: 'Horizontal Pass-Through',
        detail: 'Reinforced ballistic webbing sleeve locks upright onto roller handles.',
      },
    ],
  },
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'MARCUS V.',
    role: 'Industrial Photographer',
    location: 'Portland, OR',
    category: 'PHOTOGRAPHY',
    rating: 5,
    date: 'NOV 2026',
    quote:
      'Carried a Leica M11, 16-inch MacBook Pro, and 32oz flask through two weeks of coastal rain in Oregon. Bone dry inside, and the clamshell lay-flat makes hotel packing effortless.',
    loadout: 'Olive Drab 24L + Camera Cube',
  },
  {
    id: 'rev-2',
    author: 'ELENA K.',
    role: 'Staff Product Designer',
    location: 'Brooklyn, NY',
    category: 'COMMUTE',
    rating: 5,
    date: 'OCT 2026',
    quote:
      'The suspended laptop sleeve is the first one I actually trust without a secondary sleeve. Even loaded with a charger brick and headphones, the weight disappears on my shoulders.',
    loadout: 'Olive Drab 24L + Tech Pouch',
  },
  {
    id: 'rev-3',
    author: 'KENJI T.',
    role: 'Audio Engineer',
    location: 'Tokyo, JP',
    category: 'TRAVEL',
    rating: 5,
    date: 'DEC 2026',
    quote:
      'Fits cleanly under regional jet seats while swallowing a full studio field kit. Zero dangling straps, zero noisy velcro, and the 1680D Cordura still looks brand new after 40 flights.',
    loadout: 'Obsidian Black 24L + Full Modular Kit',
  },
];

export const COLORWAYS: Colorway[] = [
  {
    id: 'olive',
    name: 'OLIVE DRAB',
    hex: '#4A523B',
    tag: 'SIGNATURE',
    image: '/assets/pack-olive.png',
  },
  {
    id: 'obsidian',
    name: 'OBSIDIAN BLACK',
    hex: '#18181A',
    tag: 'STEALTH',
    image: '/assets/pack-obsidian.png',
  },
  {
    id: 'sandstone',
    name: 'SANDSTONE',
    hex: '#9E9689',
    tag: 'LIMITED',
    image: '/assets/pack-sandstone.png',
  },
];

export const ADDONS: AddonItem[] = [
  {
    id: 'camera-cube',
    name: 'Magnetic Camera Cube',
    spec: 'Fidlock Rail Mount • EVA',
    price: 45,
    image: '/assets/gear-camera-cube.png',
  },
  {
    id: 'tech-pouch',
    name: 'Quick-Access Tech Pouch',
    spec: '840D Ballistic • YKK Zip',
    price: 35,
    image: '/assets/gear-tech-pouch.png',
  },
  {
    id: 'bottle-32',
    name: '32oz Matte Insulated Flask',
    spec: 'Double-Wall Steel',
    price: 28,
    image: '/assets/gear-bottle.png',
  },
];
