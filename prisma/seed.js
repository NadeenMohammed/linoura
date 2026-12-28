import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const IMG = {
  heroMain: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=85',
  heroSecond: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85',
  living: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
  sofa: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
  sofaAlt: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80',
  loungeChair: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
  chairAlt: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=1200&q=80',
  table: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1200&q=80',
  sideTable: 'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1200&q=80',
  lighting: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
  pendant: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80',
  lampAlt: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=1200&q=80',
  rug: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=1200&q=80',
  rugAlt: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
  decor: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=1200&q=80',
  vase: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=80',
  outdoor: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  office: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
  audio: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1200&q=80',
  mirror: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80',
  editorial: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80',
  trade: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80',
};

const CATEGORY_TREE = [
  {
    name: 'Furniture',
    slug: 'furniture',
    description: 'Sculptural seating, travertine tables, and architectural cabinetry crafted for enduring interiors.',
    imageUrl: IMG.sofa,
    bannerUrl: IMG.heroSecond,
    isFeatured: true,
    sortOrder: 1,
    children: [
      { name: 'Lounge Chairs', slug: 'lounge-chairs', sortOrder: 1 },
      { name: 'Coffee Tables', slug: 'coffee-tables', sortOrder: 2 },
      { name: 'Side Tables', slug: 'side-tables', sortOrder: 3 },
      { name: 'Sectionals', slug: 'sectionals', sortOrder: 4 },
      { name: 'Cabinets', slug: 'cabinets', sortOrder: 5 },
      { name: 'Benches', slug: 'benches', sortOrder: 6 },
      { name: 'Stools', slug: 'stools', sortOrder: 7 },
      { name: 'Poufs', slug: 'poufs', sortOrder: 8 },
      { name: 'Sofas', slug: 'sofas', sortOrder: 9 },
    ],
  },
  {
    name: 'Lighting',
    slug: 'lighting',
    description: 'Poetic luminaires balancing warm diffused glow with minimalist Nordic silhouettes.',
    imageUrl: IMG.lighting,
    bannerUrl: IMG.pendant,
    isFeatured: true,
    sortOrder: 2,
    children: [
      { name: 'Wall Sconces', slug: 'wall-sconces', sortOrder: 1 },
      { name: 'Floor Lamps', slug: 'floor-lamps', sortOrder: 2 },
      { name: 'Table Lamps', slug: 'table-lamps', sortOrder: 3 },
      { name: 'Chandeliers', slug: 'chandeliers', sortOrder: 4 },
      { name: 'Pendants', slug: 'pendants', sortOrder: 5 },
    ],
  },
  {
    name: 'Rugs',
    slug: 'rugs',
    description: 'Hand-knotted wool, linen, and bamboo silk rugs that anchor quiet luxury rooms.',
    imageUrl: IMG.rug,
    bannerUrl: IMG.rugAlt,
    isFeatured: true,
    sortOrder: 3,
    children: [
      { name: 'Area Rugs', slug: 'area-rugs', sortOrder: 1 },
      { name: 'Throws', slug: 'throws', sortOrder: 2 },
      { name: 'Tapestries', slug: 'tapestries', sortOrder: 3 },
    ],
  },
  {
    name: 'Decor',
    slug: 'decor',
    description: 'Tactile ceramic vessels, sculptural objects, mirrors, and refined finishing touches.',
    imageUrl: IMG.decor,
    bannerUrl: IMG.vase,
    isFeatured: true,
    sortOrder: 4,
    children: [
      { name: 'Bowls', slug: 'bowls', sortOrder: 1 },
      { name: 'Vases', slug: 'vases', sortOrder: 2 },
      { name: 'Objects', slug: 'objects', sortOrder: 3 },
      { name: 'Planters', slug: 'planters', sortOrder: 4 },
      { name: 'Candle Holders', slug: 'candle-holders', sortOrder: 5 },
      { name: 'Pillows', slug: 'pillows', sortOrder: 6 },
      { name: 'Pedestals', slug: 'pedestals', sortOrder: 7 },
      { name: 'Mirrors', slug: 'mirrors', sortOrder: 8 },
      { name: 'Hangers', slug: 'hangers', sortOrder: 9 },
    ],
  },
  {
    name: 'Outdoor',
    slug: 'outdoor',
    description: 'Architectural teak, powder-coated aluminum, and weather-resistant lounge essentials.',
    imageUrl: IMG.outdoor,
    bannerUrl: IMG.outdoor,
    isFeatured: true,
    sortOrder: 5,
    children: [
      { name: 'Outdoor Lounge Chairs', slug: 'outdoor-lounge-chairs', sortOrder: 1 },
      { name: 'Counter Stools', slug: 'counter-stools', sortOrder: 2 },
      { name: 'Bar Stools', slug: 'bar-stools', sortOrder: 3 },
      { name: 'Swivel Chairs', slug: 'swivel-chairs', sortOrder: 4 },
      { name: 'Outdoor Sofas', slug: 'outdoor-sofas', sortOrder: 5 },
    ],
  },
  {
    name: 'Electronics & Sound',
    slug: 'electronics-sound',
    description: 'Design-led acoustic instruments, transparent speakers, and bespoke audio systems.',
    imageUrl: IMG.audio,
    bannerUrl: IMG.audio,
    isFeatured: true,
    sortOrder: 6,
    children: [
      { name: 'Turntables & Record Players', slug: 'turntables-record-players', sortOrder: 1 },
      { name: 'Triphonic Audio', slug: 'triphonic-audio', sortOrder: 2 },
      { name: 'Limited Edition', slug: 'limited-edition-audio', sortOrder: 3 },
      { name: 'Hi-Fi Systems', slug: 'hi-fi-systems', sortOrder: 4 },
      { name: 'Multi Rooms', slug: 'multi-rooms', sortOrder: 5 },
      { name: 'Speakers', slug: 'speakers', sortOrder: 6 },
    ],
  },
  {
    name: 'Office',
    slug: 'office',
    description: 'Calm, elevated workspace furniture and task lighting designed for modern studios.',
    imageUrl: IMG.office,
    bannerUrl: IMG.office,
    isFeatured: true,
    sortOrder: 7,
    children: [
      { name: 'Office Table Lamps', slug: 'office-table-lamps', sortOrder: 1 },
      { name: 'Office Pendants', slug: 'office-pendants', sortOrder: 2 },
      { name: 'Shelves', slug: 'shelves', sortOrder: 3 },
      { name: 'Chairs', slug: 'office-chairs', sortOrder: 4 },
      { name: 'Desks', slug: 'desks', sortOrder: 5 },
    ],
  },
];

const BRANDS = [
  { name: 'Anonima Castelli', slug: 'anonima-castelli', origin: 'Italy', isFeatured: true, sortOrder: 1, description: 'Iconic Italian design house celebrated for architectural seating and timeless postwar engineering.' },
  { name: 'Cappelen Dimyr', slug: 'cappelen-dimyr', origin: 'Sweden', isFeatured: true, sortOrder: 2, description: 'Handcrafted woven rugs and tapestries steeped in Scandinavian craft and raw natural wool.' },
  { name: 'Massimo Copenhagen', slug: 'massimo-copenhagen', origin: 'Denmark', isFeatured: true, sortOrder: 3, description: 'Contemporary Danish rugs balancing understated luxury, sustainability, and rich tactile depth.' },
  { name: 'Mobel Copenhagen', slug: 'mobel-copenhagen', origin: 'Denmark', isFeatured: true, sortOrder: 4, description: 'Refined Nordic furniture studio crafting serene silhouettes for residential and hospitality spaces.' },
  { name: 'Owl', slug: 'owl', origin: 'France', isFeatured: true, sortOrder: 5, description: 'Sculptural objects, monolithic seating, and poetic lighting informed by Brutalist serenity.' },
  { name: 'Transparent Speaker', slug: 'transparent-speaker', origin: 'Sweden', isFeatured: true, sortOrder: 6, description: 'Modular acoustic art pieces engineered in Stockholm from tempered glass and brushed aluminum.' },
  { name: 'Project213A', slug: 'project213a', origin: 'Portugal', isFeatured: true, sortOrder: 7, description: 'Playful yet refined collectible furniture and decor handcrafted by European master artisans.' },
  { name: 'Simon & Marcel', slug: 'simon-marcel', origin: 'France', isFeatured: true, sortOrder: 8, description: 'Bespoke natural stone, solid oak, and linen pieces shaped with quiet French architectural rigor.' },
];

const COLLECTIONS = [
  { name: 'Quiet Minimalism', slug: 'quiet-minimalism', description: 'Tonal bouclé, brushed oak, and serene architectural silhouettes.', imageUrl: IMG.heroMain, isFeatured: true, sortOrder: 1 },
  { name: 'Travertine & Stone', slug: 'travertine-stone', description: 'Honed natural stone tables, plinths, and sculptural vessels.', imageUrl: IMG.table, isFeatured: true, sortOrder: 2 },
  { name: 'Warm Glow Lighting', slug: 'warm-glow-lighting', description: 'Alabaster, frosted glass, and patinated brass illumination.', imageUrl: IMG.lighting, isFeatured: true, sortOrder: 3 },
  { name: 'Artisanal Textiles', slug: 'artisanal-textiles', description: 'Hand-knotted wool rugs, linen throws, and tactile tapestries.', imageUrl: IMG.rug, isFeatured: true, sortOrder: 4 },
];

const SEED_PRODUCTS = [
  {
    name: 'Vespera Modular Bouclé Sofa',
    slug: 'vespera-modular-boucle-sofa',
    sku: 'SLN-SOF-001',
    brandSlug: 'mobel-copenhagen',
    categories: ['furniture', 'sofas', 'sectionals'],
    collections: ['quiet-minimalism'],
    price: 18500,
    compareAtPrice: 21000,
    material: 'Belgian Wool Bouclé, Kiln-Dried Solid Oak',
    dimensions: 'W 310 × D 104 × H 72 cm (Seat H 41 cm)',
    weight: '98 kg',
    shortDesc: 'Deep, low-slung modular sofa upholstered in tactile warm-ivory Belgian bouclé.',
    description: 'Designed around unhurried living, the Vespera Modular Sofa pairs generous architectural proportions with cloud-like feather-wrapped cushions. Its solid oak plinth remains subtly recessed for a floating silhouette.',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    stock: 6,
    images: [IMG.sofa, IMG.sofaAlt, IMG.living],
    variants: [
      { sku: 'SLN-SOF-001-IVR', color: 'Warm Ivory', colorHex: '#f2ede4', size: '310 cm (3-Seater)', price: 18500, stock: 4 },
      { sku: 'SLN-SOF-001-SND', color: 'Natural Sand', colorHex: '#cbbba3', size: '310 cm (3-Seater)', price: 18500, stock: 2 },
      { sku: 'SLN-SOF-001-CHR', color: 'Charcoal', colorHex: '#3c3a37', size: '360 cm (L-Shape)', price: 24900, stock: 2 },
    ],
  },
  {
    name: 'Aurelia Curved Lounge Chair',
    slug: 'aurelia-curved-lounge-chair',
    sku: 'SLN-CHR-002',
    brandSlug: 'simon-marcel',
    categories: ['furniture', 'lounge-chairs'],
    collections: ['quiet-minimalism'],
    price: 7850,
    material: 'Natural Linen, Brushed Ash Frame',
    dimensions: 'W 78 × D 82 × H 74 cm',
    weight: '22 kg',
    shortDesc: 'An enveloping armchair with a gently sculpted backrest and tapered solid ash legs.',
    description: 'The Aurelia Lounge Chair distills French modernism into calm organic curves. Hand-upholstered in heavy-weight stone-washed linen over multi-density comfort foam.',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    stock: 11,
    images: [IMG.loungeChair, IMG.chairAlt],
    variants: [
      { sku: 'SLN-CHR-002-OAT', color: 'Oatmeal', colorHex: '#dfd5c5', size: 'Standard', price: 7850, stock: 7 },
      { sku: 'SLN-CHR-002-TPE', color: 'Warm Taupe', colorHex: '#9e9284', size: 'Standard', price: 7850, stock: 4 },
    ],
  },
  {
    name: 'Monolith Travertine Coffee Table',
    slug: 'monolith-travertine-coffee-table',
    sku: 'SLN-TBL-003',
    brandSlug: 'project213a',
    categories: ['furniture', 'coffee-tables'],
    collections: ['travertine-stone'],
    price: 11200,
    material: 'Honed Italian Roman Travertine',
    dimensions: 'L 140 × W 80 × H 34 cm',
    weight: '84 kg',
    shortDesc: 'Architectural low coffee table carved from solid open-pore Roman travertine slabs.',
    description: 'Each Monolith Coffee Table celebrates the quiet veining and organic porosity of Italian travertine. Sealed with a matte invisible protectant to preserve its raw mineral touch.',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    stock: 5,
    images: [IMG.table, IMG.sideTable],
    variants: [
      { sku: 'SLN-TBL-003-BEG', color: 'Beige Travertine', colorHex: '#d8cbb8', size: '140 × 80 cm', price: 11200, stock: 3 },
      { sku: 'SLN-TBL-003-LRG', color: 'Beige Travertine', colorHex: '#d8cbb8', size: '160 × 90 cm', price: 13800, stock: 2 },
    ],
  },
  {
    name: 'Sora Alabaster Pendant Light',
    slug: 'sora-alabaster-pendant-light',
    sku: 'SLN-LGT-004',
    brandSlug: 'owl',
    categories: ['lighting', 'pendants', 'chandeliers'],
    collections: ['warm-glow-lighting'],
    price: 4650,
    material: 'Hand-Carved Spanish Alabaster, Aged Brass',
    dimensions: 'Ø 42 × H 28 cm (Cord 200 cm)',
    weight: '9.5 kg',
    shortDesc: 'Translucent alabaster dome suspending warm, atmospheric radiance above dining tables.',
    description: 'Carved from a single block of veined Spanish alabaster, the Sora Pendant emits a soft golden glow that shifts with natural daylight. Fitted with dimmable warm-white LED hardware.',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    stock: 14,
    images: [IMG.pendant, IMG.lighting],
    variants: [
      { sku: 'SLN-LGT-004-BRS', color: 'Aged Brass', colorHex: '#b39557', size: 'Ø 42 cm', price: 4650, stock: 9 },
      { sku: 'SLN-LGT-004-BLK', color: 'Matte Black', colorHex: '#1f1e1d', size: 'Ø 55 cm', price: 6200, stock: 5 },
    ],
  },
  {
    name: 'Lumen Sculptural Table Lamp',
    slug: 'lumen-sculptural-table-lamp',
    sku: 'SLN-LGT-005',
    brandSlug: 'owl',
    categories: ['lighting', 'table-lamps', 'office', 'office-table-lamps'],
    collections: ['warm-glow-lighting'],
    price: 2950,
    material: 'Opal Mouth-Blown Glass, Brushed Bronze',
    dimensions: 'Ø 28 × H 44 cm',
    weight: '4.2 kg',
    shortDesc: 'Poetic bedside and console lamp uniting smoked bronze and opal glass.',
    description: 'Balancing minimal geometry with tactile warmth, the Lumen Table Lamp anchors credenzas, desks, and nightstands with glare-free ambient illumination.',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    stock: 18,
    images: [IMG.lighting, IMG.lampAlt],
    variants: [
      { sku: 'SLN-LGT-005-BRZ', color: 'Brushed Bronze', colorHex: '#7e6a50', size: 'Standard', price: 2950, stock: 12 },
      { sku: 'SLN-LGT-005-IVR', color: 'Warm Ivory', colorHex: '#f4f0e8', size: 'Standard', price: 2950, stock: 6 },
    ],
  },
  {
    name: 'Atelier No. 4 Hand-Knotted Wool Rug',
    slug: 'atelier-no-4-hand-knotted-wool-rug',
    sku: 'SLN-RUG-006',
    brandSlug: 'cappelen-dimyr',
    categories: ['rugs', 'area-rugs'],
    collections: ['artisanal-textiles'],
    price: 9400,
    compareAtPrice: 10800,
    material: '100% Unbleached New Zealand Wool',
    dimensions: '200 × 300 cm',
    weight: '18 kg',
    shortDesc: 'Heirloom-grade hand-knotted wool rug woven with subtle tonal striping and fringe.',
    description: 'Crafted by master weavers using undyed wool, Atelier No. 4 brings serene acoustic warmth and organic texture to contemporary living and bedroom spaces.',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    stock: 9,
    images: [IMG.rug, IMG.rugAlt],
    variants: [
      { sku: 'SLN-RUG-006-200', color: 'Natural Cream', colorHex: '#eae3d5', size: '200 × 300 cm', price: 9400, stock: 5 },
      { sku: 'SLN-RUG-006-250', color: 'Natural Cream', colorHex: '#eae3d5', size: '250 × 350 cm', price: 13200, stock: 3 },
      { sku: 'SLN-RUG-006-300', color: 'Sand Grey', colorHex: '#bfb6a8', size: '300 × 400 cm', price: 17500, stock: 1 },
    ],
  },
  {
    name: 'Bamboo Silk Quiet Field Rug',
    slug: 'bamboo-silk-quiet-field-rug',
    sku: 'SLN-RUG-007',
    brandSlug: 'massimo-copenhagen',
    categories: ['rugs', 'area-rugs'],
    collections: ['artisanal-textiles'],
    price: 7600,
    material: 'Hand-Loomed Bamboo Silk & Cotton Backing',
    dimensions: '170 × 240 cm',
    weight: '14 kg',
    shortDesc: 'Luminous, velvet-soft hand-loomed bamboo silk rug in understated mineral tones.',
    description: 'Subtly reflecting natural sunlight throughout the day, Massimo Copenhagen’s signature bamboo silk rug adds effortless sheen and calm cohesion.',
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    stock: 10,
    images: [IMG.rugAlt, IMG.rug],
    variants: [
      { sku: 'SLN-RUG-007-STN', color: 'Warm Stone', colorHex: '#c7c0b4', size: '170 × 240 cm', price: 7600, stock: 6 },
      { sku: 'SLN-RUG-007-CHR', color: 'Charcoal Mist', colorHex: '#5c5855', size: '200 × 300 cm', price: 10800, stock: 4 },
    ],
  },
  {
    name: 'Kanso Stoneware Vessel Trio',
    slug: 'kanso-stoneware-vessel-trio',
    sku: 'SLN-DEC-008',
    brandSlug: 'project213a',
    categories: ['decor', 'vases', 'objects'],
    collections: ['travertine-stone'],
    price: 1650,
    material: 'Raw Unglazed Stoneware Ceramic',
    dimensions: 'H 24 / 32 / 40 cm',
    weight: '5.4 kg',
    shortDesc: 'Three wheel-thrown architectural vessels finished in tactile chalk and sand glazes.',
    description: 'Designed as standalone sculptural objects or paired with dried olive branches, the Kanso Vessel Trio brings organic asymmetry to consoles and shelving.',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    stock: 22,
    images: [IMG.vase, IMG.decor],
    variants: [
      { sku: 'SLN-DEC-008-CHK', color: 'Chalk White', colorHex: '#ece8df', size: 'Set of 3', price: 1650, stock: 14 },
      { sku: 'SLN-DEC-008-SND', color: 'Desert Sand', colorHex: '#cbb59c', size: 'Set of 3', price: 1650, stock: 8 },
    ],
  },
  {
    name: 'Arcadia Arched Floor Mirror',
    slug: 'arcadia-arched-floor-mirror',
    sku: 'SLN-DEC-009',
    brandSlug: 'simon-marcel',
    categories: ['decor', 'mirrors'],
    collections: ['quiet-minimalism'],
    price: 5400,
    material: 'Smoked Solid Oak, Ultra-Clear Glass',
    dimensions: 'W 95 × H 205 × D 4 cm',
    weight: '38 kg',
    shortDesc: 'Full-length architectural arched mirror framed in slim hand-finished oak.',
    description: 'Expands daylight and frames spatial depth with serene precision. Engineered for safe leaning or concealed wall mounting.',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    stock: 7,
    images: [IMG.mirror, IMG.decor],
    variants: [
      { sku: 'SLN-DEC-009-OAK', color: 'Natural Oak', colorHex: '#b99368', size: '95 × 205 cm', price: 5400, stock: 4 },
      { sku: 'SLN-DEC-009-BLK', color: 'Ebonized Oak', colorHex: '#232220', size: '95 × 205 cm', price: 5600, stock: 3 },
    ],
  },
  {
    name: 'Transparent Acoustic Speaker Large',
    slug: 'transparent-acoustic-speaker-large',
    sku: 'SLN-AUD-010',
    brandSlug: 'transparent-speaker',
    categories: ['electronics-sound', 'speakers', 'hi-fi-systems'],
    collections: ['quiet-minimalism'],
    price: 4950,
    material: 'Tempered Glass, Bead-Blasted Aluminum',
    dimensions: 'W 43 × H 33 × D 12 cm',
    weight: '11 kg',
    shortDesc: 'Iconic modular glass speaker delivering studio-calibrated sound and timeless form.',
    description: 'Engineered in Stockholm to be upgraded and cherished for decades. Features Bluetooth 5.0, line-in, and True Wireless pairing for multi-room warmth.',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    stock: 8,
    images: [IMG.audio],
    variants: [
      { sku: 'SLN-AUD-010-BLK', color: 'Matte Black Trim', colorHex: '#1b1a19', size: 'Large', price: 4950, stock: 5 },
      { sku: 'SLN-AUD-010-WHT', color: 'Pure White Trim', colorHex: '#f5f4f0', size: 'Large', price: 4950, stock: 3 },
    ],
  },
  {
    name: 'Plia Architectural Folding Chair',
    slug: 'plia-architectural-folding-chair',
    sku: 'SLN-OFF-011',
    brandSlug: 'anonima-castelli',
    categories: ['office', 'office-chairs', 'furniture', 'lounge-chairs'],
    collections: ['quiet-minimalism'],
    price: 2450,
    material: 'Polished Steel Frame, Smoked Cellidor Seat',
    dimensions: 'W 47 × D 50 × H 75 cm',
    weight: '5.5 kg',
    shortDesc: 'Celebrated Italian design icon reimagined for contemporary studios and dining rooms.',
    description: 'Recognized globally for its ingenious three-disc hinge, the Plia chair folds completely flat while offering remarkable everyday ergonomics.',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    stock: 15,
    images: [IMG.chairAlt, IMG.office],
    variants: [
      { sku: 'SLN-OFF-011-SMK', color: 'Smoked Amber', colorHex: '#a38968', size: 'Standard', price: 2450, stock: 9 },
      { sku: 'SLN-OFF-011-CLR', color: 'Crystal Clear', colorHex: '#dcdcd8', size: 'Standard', price: 2450, stock: 6 },
    ],
  },
  {
    name: 'Solstice Teak Outdoor Lounge Chair',
    slug: 'solstice-teak-outdoor-lounge-chair',
    sku: 'SLN-OUT-012',
    brandSlug: 'mobel-copenhagen',
    categories: ['outdoor', 'outdoor-lounge-chairs'],
    collections: ['quiet-minimalism'],
    price: 6800,
    material: 'Grade-A Plantation Teak, Sunbrella Bouclé',
    dimensions: 'W 84 × D 86 × H 70 cm',
    weight: '26 kg',
    shortDesc: 'Weather-engineered architectural lounge chair crafted for terraces and courtyard villas.',
    description: 'Constructed from sustainably harvested teak that ages into a silvery patina, paired with UV-resistant, water-repellent neutral outdoor cushions.',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    stock: 9,
    images: [IMG.outdoor, IMG.loungeChair],
    variants: [
      { sku: 'SLN-OUT-012-SND', color: 'Natural Sand', colorHex: '#cbbba3', size: 'Standard', price: 6800, stock: 9 },
    ],
  },
];

async function main() {
  console.log('Seeding SOLENNE database...');

  // 1. Admin User
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@linoura.com').toLowerCase();
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';
  const adminHash = await bcrypt.hash(adminPass, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      role: 'SUPER_ADMIN',
      admin: {
        create: {
          name: process.env.SEED_ADMIN_NAME || 'Linoura Administrator',
          title: 'Creative Director & Admin',
        },
      },
    },
  });

  // 2. Website Settings
  const existingSettings = await prisma.websiteSettings.findFirst();
  if (!existingSettings) {
    await prisma.websiteSettings.create({
      data: {
        storeName: 'LINOURA',
        logoUrl: '/linoura-logo.png',
        tagline: 'Contemporary Furniture & Living',
        announcementText: 'LINOURA PROFESSIONAL PROGRAM SIGN UP HERE',
        announcementActive: true,
        currency: 'AED',
        taxRate: 5.0,
        freeShippingMin: 5000.0,
        flatShippingFee: 150.0,
        contactEmail: 'support@linoura.com',
        contactPhone: '+971 50 407 7314',
        address: 'Bin Dasmal Building, 86-0, Al Qouz Industrial First, Dubai.',
        socialInstagram: 'https://instagram.com',
        socialPinterest: 'https://pinterest.com',
        socialFacebook: 'https://facebook.com',
        socialLinkedin: 'https://linkedin.com',
        seoTitle: 'LINOURA — Luxury Furniture, Lighting & Home Decor UAE',
        seoDescription: 'Curated Scandinavian-inspired furniture, architectural lighting, hand-knotted rugs, and sculptural home objects delivered across the UAE.',
        aboutContent:
          'Founded in Dubai Design District, SOLENNE curates enduring furniture, lighting, textiles, and collectible objects from Europe’s most thoughtful design houses. We believe calm, tactile interiors transform how we live—every piece is chosen for material honesty, quiet proportions, and lasting craftsmanship.',
        faqContent: [
          { q: 'Do you offer white-glove delivery across the UAE?', a: 'Yes. Orders above AED 5,000 receive complimentary white-glove delivery and assembly across Dubai, Abu Dhabi, and Sharjah.' },
          { q: 'How can interior designers apply for the Trade Program?', a: 'Visit our Trade Program page to register your studio. Approved designers receive exclusive trade pricing, sample boxes, and dedicated project coordination.' },
          { q: 'What is the lead time for bespoke furniture orders?', a: 'In-stock pieces dispatch within 3–5 business days. Made-to-order European items typically arrive within 6–10 weeks.' },
          { q: 'Can I return or exchange an item?', a: 'Unused, non-bespoke items may be returned within 14 days of delivery in their original packaging.' },
        ],
      },
    });
  }

  // 3. Categories & Subcategories
  const categoryMap = new Map();
  for (const cat of CATEGORY_TREE) {
    const parent = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { imageUrl: cat.imageUrl, bannerUrl: cat.bannerUrl, isFeatured: cat.isFeatured, sortOrder: cat.sortOrder },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        bannerUrl: cat.bannerUrl,
        isFeatured: cat.isFeatured,
        sortOrder: cat.sortOrder,
        showInNav: true,
      },
    });
    categoryMap.set(parent.slug, parent);

    for (const child of cat.children || []) {
      const sub = await prisma.category.upsert({
        where: { slug: child.slug },
        update: { parentId: parent.id, sortOrder: child.sortOrder },
        create: {
          name: child.name,
          slug: child.slug,
          parentId: parent.id,
          sortOrder: child.sortOrder,
          showInNav: true,
        },
      });
      categoryMap.set(sub.slug, sub);
    }
  }

  // 4. Brands
  const brandMap = new Map();
  for (const b of BRANDS) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { isFeatured: b.isFeatured, sortOrder: b.sortOrder },
      create: b,
    });
    brandMap.set(brand.slug, brand);
  }

  // 5. Collections
  const collectionMap = new Map();
  for (const c of COLLECTIONS) {
    const col = await prisma.collection.upsert({
      where: { slug: c.slug },
      update: { imageUrl: c.imageUrl, isFeatured: c.isFeatured },
      create: c,
    });
    collectionMap.set(col.slug, col);
  }

  // 6. Banners (Hero, Editorial, Trade, Instagram)
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.createMany({
      data: [
        {
          placement: 'hero',
          title: 'Calm Forms for Contemporary Living',
          subtitle: 'Curated European furniture, sculptural lighting, and hand-knotted textiles delivered across the Emirates.',
          ctaLabel: 'Explore Collection',
          ctaUrl: '/collections/all',
          imageUrl: IMG.heroMain,
          sortOrder: 1,
        },
        {
          placement: 'editorial',
          title: 'Material Honesty in Every Silhouette',
          subtitle: 'Open-pore Roman travertine, unbleached New Zealand wool, and oiled solid oak come together in quiet harmony.',
          ctaLabel: 'Discover Travertine & Stone',
          ctaUrl: '/collections/all?collection=travertine-stone',
          imageUrl: IMG.editorial,
          sortOrder: 1,
        },
        {
          placement: 'trade',
          title: 'Interior Designer & Trade Program',
          subtitle: 'Tailored pricing, swatch libraries, and white-glove project logistics for architects, designers, and developers across the GCC.',
          ctaLabel: 'Apply for Trade Access',
          ctaUrl: '/trade-program',
          imageUrl: IMG.trade,
          sortOrder: 1,
        },
        { placement: 'instagram', title: '@solenne.living', imageUrl: IMG.living, ctaUrl: '/collections/all', sortOrder: 1 },
        { placement: 'instagram', title: '@solenne.living', imageUrl: IMG.loungeChair, ctaUrl: '/collections/furniture', sortOrder: 2 },
        { placement: 'instagram', title: '@solenne.living', imageUrl: IMG.decor, ctaUrl: '/collections/decor', sortOrder: 3 },
        { placement: 'instagram', title: '@solenne.living', imageUrl: IMG.pendant, ctaUrl: '/collections/lighting', sortOrder: 4 },
        { placement: 'instagram', title: '@solenne.living', imageUrl: IMG.rug, ctaUrl: '/collections/rugs', sortOrder: 5 },
        { placement: 'instagram', title: '@solenne.living', imageUrl: IMG.table, ctaUrl: '/collections/furniture', sortOrder: 6 },
      ],
    });
  }

  // 7. Products
  for (const p of SEED_PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) continue;

    const brand = brandMap.get(p.brandSlug);
    const created = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        brandId: brand?.id || null,
        shortDesc: p.shortDesc,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice || null,
        material: p.material,
        dimensions: p.dimensions,
        weight: p.weight,
        stock: p.stock,
        isAvailable: true,
        status: 'PUBLISHED',
        isFeatured: Boolean(p.isFeatured),
        isBestSeller: Boolean(p.isBestSeller),
        isNewArrival: Boolean(p.isNewArrival),
        specifications: {
          Material: p.material,
          Dimensions: p.dimensions,
          Weight: p.weight,
          Origin: brand?.origin || 'Europe',
          Care: 'Wipe gently with a dry or slightly damp soft cloth.',
        },
        images: {
          create: p.images.map((url, idx) => ({
            url,
            altText: p.name,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
        },
        variants: {
          create: p.variants.map((v) => ({
            sku: v.sku,
            title: [v.color, v.size].filter(Boolean).join(' / '),
            color: v.color,
            colorHex: v.colorHex,
            size: v.size,
            price: v.price,
            stock: v.stock,
            isAvailable: true,
          })),
        },
      },
    });

    for (const cSlug of p.categories) {
      const cat = categoryMap.get(cSlug);
      if (cat) {
        await prisma.productCategory.upsert({
          where: { productId_categoryId: { productId: created.id, categoryId: cat.id } },
          update: {},
          create: { productId: created.id, categoryId: cat.id },
        });
      }
    }

    for (const colSlug of p.collections || []) {
      const col = collectionMap.get(colSlug);
      if (col) {
        await prisma.productCollection.upsert({
          where: { productId_collectionId: { productId: created.id, collectionId: col.id } },
          update: {},
          create: { productId: created.id, collectionId: col.id },
        });
      }
    }
  }

  // 8. Coupons
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: '10% off your first SOLENNE order',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderValue: 2000,
      isActive: true,
    },
  });
  await prisma.coupon.upsert({
    where: { code: 'TRADE15' },
    update: {},
    create: {
      code: 'TRADE15',
      description: '15% interior designer trade privilege',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      isActive: true,
    },
  });

  console.log('Seed complete! Admin login:', adminEmail, '/ password:', adminPass);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
