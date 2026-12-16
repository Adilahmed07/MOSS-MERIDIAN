export const PRODUCT_CATEGORIES = [
  'All',
  'Glass Terrariums',
  'Miniature Forests',
  'Moss Gardens',
  'DIY Botanical Kits',
  'Designer Plant Accessories',
];

export const PRODUCTS = [
  {
    id: 'MM-GT-001',
    name: 'The Meridian Dome',
    category: 'Glass Terrariums',
    collection: 'glasshouse',
    price: 4850,
    availability: 'In Stock',
    isNew: false,
    isBestseller: true,
    popularity: 98,
    createdAt: '2026-10-12',
    shortDescription:
      'Hand-blown borosilicate bell jar on turned dark walnut, cradling pillow moss and crimson-veined nerve leaf.',
    description:
      'Our signature closed ecosystem. The Meridian Dome balances steady internal condensation with delicate Fittonia albivenis, velvety Leucobryum cushion moss, and dark river slate anchored in activated charcoal and organic pine bark. Designed to thrive on indirect morning light with minimal seasonal misting.',
    dimensions: '24 cm H × 18 cm Ø',
    specs: {
      vessel: 'Mouth-blown borosilicate glass dome on oiled walnut base',
      flora: 'Leucobryum glaucum, Fittonia albivenis, Hypnum moss',
      substrate: 'River pebble drainage, horticultural charcoal, volcanic grit, humus',
      light: 'Bright indirect daylight (no harsh afternoon sun)',
      watering: 'Self-cycling; mist lightly once every 6–8 weeks',
      careLevel: 'Effortless',
    },
    images: [
      '/images/prod-01.jpg',
      '/images/detail-dew-macro.jpg',
      '/images/hero-terrarium.jpg',
    ],
    fallbackImage: '/images/hero-terrarium.jpg',
    deliveryNote:
      'Hand-delivered in custom shock-absorbent botanical crating within 3–5 business days across India.',
    reviews: [
      {
        id: 'rev-101',
        author: 'Ananya Deshmukh',
        city: 'Bengaluru',
        rating: 5,
        date: '2026-11-04',
        comment:
          'The glass clarity and walnut finish feel like an architectural object. Three months in and the moss looks even deeper green.',
      },
      {
        id: 'rev-102',
        author: 'Rohan Malhotra',
        city: 'Mumbai',
        rating: 5,
        date: '2026-10-19',
        comment:
          'Arrived safely packed with zero disturbance to the stones. Truly brings calm to my study desk.',
      },
    ],
  },
  {
    id: 'MM-GT-002',
    name: 'Solstice Apothecary Flask',
    category: 'Glass Terrariums',
    collection: 'gifts-from-nature',
    price: 3650,
    availability: 'In Stock',
    isNew: true,
    isBestseller: true,
    popularity: 92,
    createdAt: '2026-12-01',
    shortDescription:
      'Slender cork-sealed laboratory silhouette layered with maidenhair fern, creeping fig, and mineral strata.',
    description:
      'Inspired by Victorian botanical specimen flasks, Solstice frames visible geologic strata beneath a humid woodland micro-canopy. Its tapered natural Portuguese cork stopper regulates moisture exchange for months without intervention.',
    dimensions: '29 cm H × 14 cm Ø',
    specs: {
      vessel: 'Recycled laboratory glass flask with natural Portuguese cork',
      flora: 'Adiantum raddianum (Maidenhair), Ficus pumila, sheet moss',
      substrate: 'Basalt grit, activated bamboo charcoal, aged leaf mould',
      light: 'Soft filtered indoor daylight',
      watering: 'Self-sustaining; open cork for 10 mins if heavy fogging persists',
      careLevel: 'Effortless',
    },
    images: [
      '/images/prod-02.jpg',
      '/images/detail-substrate.jpg',
      '/images/col-gifts-nature.jpg',
    ],
    fallbackImage: '/images/col-gifts-nature.jpg',
    deliveryNote:
      'Ships upright in double-walled linen-cushioned botanical packaging with printed care folio.',
    reviews: [
      {
        id: 'rev-201',
        author: 'Meera Krishnan',
        city: 'Chennai',
        rating: 5,
        date: '2026-12-06',
        comment:
          'Gifted this for a close friend’s housewarming—the mineral layers inside the glass look sculptural in morning light.',
      },
    ],
  },
  {
    id: 'MM-GT-003',
    name: 'Wardian Brass Conservatory',
    category: 'Glass Terrariums',
    collection: 'glasshouse',
    price: 8900,
    availability: 'Limited Edition',
    isNew: true,
    isBestseller: false,
    popularity: 90,
    createdAt: '2026-11-28',
    shortDescription:
      'Architectural soldered brass-and-glass house sheltering jewel orchids with luminous gold-veined foliage.',
    description:
      'A contemporary homage to Nathaniel Bagshaw Ward’s 1829 plant cases. Hand-patinated solid brass framing encloses rare Macodes petola jewel orchids whose dark velvety leaves shimmer under gentle light.',
    dimensions: '32 cm H × 22 cm W × 22 cm D',
    specs: {
      vessel: 'Hand-soldered raw brass frame with beveled clear glass panes',
      flora: 'Macodes petola (Jewel Orchid), Selaginella uncinata, pillow moss',
      substrate: 'Coarse pumice, sphagnum moss, orchid bark, charcoal',
      light: 'Low to medium indirect light (ideal for shaded interiors)',
      watering: 'Mist gently every 10–14 days through hinged roof pane',
      careLevel: 'Moderate',
    },
    images: [
      '/images/prod-03.jpg',
      '/images/col-glasshouse.jpg',
      '/images/detail-dew-macro.jpg',
    ],
    fallbackImage: '/images/col-glasshouse.jpg',
    deliveryNote:
      'White-glove dispatch with modular plant protection insert. Leaves and orchids settled before transit.',
    reviews: [
      {
        id: 'rev-301',
        author: 'Siddharth Kapoor',
        city: 'New Delhi',
        rating: 5,
        date: '2026-12-03',
        comment:
          'The brass patina develops such a quiet warmth over time. An extraordinary centrepiece for our dining console.',
      },
    ],
  },
  {
    id: 'MM-MF-004',
    name: 'Kyoto Cloud Canopy',
    category: 'Miniature Forests',
    collection: 'miniature-forest',
    price: 7400,
    availability: 'In Stock',
    isNew: false,
    isBestseller: true,
    popularity: 96,
    createdAt: '2026-10-05',
    shortDescription:
      'Open-top glass globe anchoring an aged Ficus microcarpa bonsai above rolling moss ridges and driftwood.',
    description:
      'Designed as a living diorama of a coastal woodland ridge. A sculptural miniature Ficus microcarpa spreads above hand-contoured moss hills and weathered riverbank driftwood, inviting quiet daily observation.',
    dimensions: '28 cm H × 26 cm Ø',
    specs: {
      vessel: 'Wide optical-grade blown glass globe (open aperture)',
      flora: 'Ficus microcarpa bonsai, Leucobryum moss, miniature fern',
      substrate: 'Akadama bonsai clay, pumice, lava rock, charcoal',
      light: 'Bright indirect light (4–6 hours daily)',
      watering: 'Water base moss lightly every 5–7 days; mist canopy twice weekly',
      careLevel: 'Moderate',
    },
    images: [
      '/images/prod-04.jpg',
      '/images/col-miniature-forest.jpg',
      '/images/lifestyle-sanctuary.jpg',
    ],
    fallbackImage: '/images/col-miniature-forest.jpg',
    deliveryNote:
      'Dispatched in reinforced timber-framed carton with soil stabilization collar.',
    reviews: [
      {
        id: 'rev-401',
        author: 'Kabir Sethi',
        city: 'Pune',
        rating: 5,
        date: '2026-11-18',
        comment:
          'Every time I look at the tiny bonsai silhouette against morning light, it feels like a walk in the hills.',
      },
    ],
  },
  {
    id: 'MM-MF-005',
    name: 'Whispering Pines Amphora',
    category: 'Miniature Forests',
    collection: 'miniature-forest',
    price: 6200,
    availability: 'In Stock',
    isNew: true,
    isBestseller: false,
    popularity: 85,
    createdAt: '2026-11-22',
    shortDescription:
      'Fluted glass amphora framing Podocarpus pine needles, golden sheet moss, and weathered mountain stone.',
    description:
      'Subtle vertical flutes along the clear glass vessel refract daylight across an alpine-inspired miniature landscape. Podocarpus macrophyllus brings crisp needle texture over undulating moss banks.',
    dimensions: '31 cm H × 19 cm Ø',
    specs: {
      vessel: 'Fluted hand-blown clear glass amphora',
      flora: 'Podocarpus macrophyllus, Hypnum sheet moss, creeping thyme',
      substrate: 'Granite grit, aged pine bark, charcoal, sandy loam',
      light: 'Bright filtered light near east or north window',
      watering: 'Lightly soak substrate every 7–10 days',
      careLevel: 'Moderate',
    },
    images: [
      '/images/prod-05.jpg',
      '/images/detail-substrate.jpg',
      '/images/col-miniature-forest.jpg',
    ],
    fallbackImage: '/images/col-miniature-forest.jpg',
    deliveryNote:
      'Packed with biodegradable wood-wool cushioning; includes botanical care booklet.',
    reviews: [
      {
        id: 'rev-501',
        author: 'Nandini Rao',
        city: 'Hyderabad',
        rating: 5,
        date: '2026-12-01',
        comment:
          'The fluted glass catches afternoon shadows beautifully. Looks effortlessly serene.',
      },
    ],
  },
  {
    id: 'MM-MF-006',
    name: 'Highland Mist Cylinder',
    category: 'Miniature Forests',
    collection: 'miniature-forest',
    price: 9450,
    availability: 'Made to Order',
    isNew: false,
    isBestseller: false,
    popularity: 88,
    createdAt: '2026-09-28',
    shortDescription:
      'Monumental covered glass cylinder housing feathery parlour palm, asparagus fern, and misty basalt cliffs.',
    description:
      'Our tallest living forest vessel. Built for architectural niches and quiet reading corners, the Highland Mist Cylinder sustains a layered tropical-temperate understory beneath a removable clear glass lid.',
    dimensions: '42 cm H × 20 cm Ø',
    specs: {
      vessel: 'Architectural borosilicate cylinder with precision glass lid',
      flora: 'Chamaedorea elegans, Asparagus plumosus, Peperomia, moss carpet',
      substrate: 'Expanded clay LECA, horticultural charcoal, rainforest humus',
      light: 'Medium indirect daylight',
      watering: 'Minimal; mist interior every 4–5 weeks',
      careLevel: 'Effortless',
    },
    images: [
      '/images/prod-06.jpg',
      '/images/detail-dew-macro.jpg',
      '/images/lifestyle-sanctuary.jpg',
    ],
    fallbackImage: '/images/lifestyle-sanctuary.jpg',
    deliveryNote:
      'Assembled to order in our studio within 3 days; delivered upright in custom crate.',
    reviews: [
      {
        id: 'rev-601',
        author: 'Vikramaditya Sen',
        city: 'Kolkata',
        rating: 5,
        date: '2026-10-30',
        comment:
          'Commands the whole room without ever feeling loud. The layering of ferns inside is pure poetry.',
      },
    ],
  },
  {
    id: 'MM-MG-007',
    name: 'Kuroki Stone & Pillow Moss Basin',
    category: 'Moss Gardens',
    collection: 'moss-stone',
    price: 4100,
    availability: 'In Stock',
    isNew: true,
    isBestseller: true,
    popularity: 94,
    createdAt: '2026-12-04',
    shortDescription:
      'Matte charcoal ceramic basin with low glass wind-collar cradling sculpted basalt and emerald cushion moss.',
    description:
      'Rooted in Japanese suiseki stone appreciation and wabi-sabi restraint. Three hand-selected Kuroki basalt stones emerge from velvety pillow moss inside a matte charcoal stoneware dish ringed by low optical glass.',
    dimensions: '14 cm H × 27 cm Ø',
    specs: {
      vessel: 'Wheel-thrown matte stoneware dish with detachable glass rim',
      flora: 'Leucobryum glaucum (Pillow Moss), miniature clubmoss',
      substrate: 'Fine volcanic scoria, crushed charcoal, peat-free moss bed',
      light: 'Cool, shaded indirect light',
      watering: 'Mist moss domes generously 2–3 times weekly with rainwater or RO water',
      careLevel: 'Easy',
    },
    images: [
      '/images/prod-07.jpg',
      '/images/col-moss-stone.jpg',
      '/images/detail-dew-macro.jpg',
    ],
    fallbackImage: '/images/col-moss-stone.jpg',
    deliveryNote:
      'Ships with moss hydration wrap and misting pipette for immediate revival on arrival.',
    reviews: [
      {
        id: 'rev-701',
        author: 'Ira Kulkarni',
        city: 'Ahmedabad',
        rating: 5,
        date: '2026-12-09',
        comment:
          'Sitting on our coffee table, it looks like a tiny misty mountainside. Misting it has become my favorite morning ritual.',
      },
    ],
  },
  {
    id: 'MM-MG-008',
    name: 'Emerald Valley Pebble Bowl',
    category: 'Moss Gardens',
    collection: 'moss-stone',
    price: 3450,
    availability: 'In Stock',
    isNew: false,
    isBestseller: false,
    popularity: 83,
    createdAt: '2026-10-20',
    shortDescription:
      'Wide clear glass bowl sculpting three moss mounds bisected by a calm river path of white quartz sand.',
    description:
      'A meditative tabletop landscape. Soft domed mounds of lush emerald moss border a curving dry stream of fine alabaster sand and polished river stones.',
    dimensions: '13 cm H × 24 cm Ø',
    specs: {
      vessel: 'Hand-finished shallow clear glass bowl',
      flora: 'Cushion moss, star moss, dwarf Mondo tufts',
      substrate: 'River gravel, charcoal filter layer, silica sand, forest soil',
      light: 'Soft indoor light away from heat vents',
      watering: 'Mist every 2–3 days using distilled or filtered water',
      careLevel: 'Easy',
    },
    images: [
      '/images/prod-08.jpg',
      '/images/col-moss-stone.jpg',
      '/images/detail-substrate.jpg',
    ],
    fallbackImage: '/images/col-moss-stone.jpg',
    deliveryNote:
      'Sand stream is packed in a separate linen pouch for crisp final pouring at home.',
    reviews: [
      {
        id: 'rev-801',
        author: 'Tara Menon',
        city: 'Kochi',
        rating: 5,
        date: '2026-11-12',
        comment:
          'Pouring the white sand path myself took two minutes and made the piece feel deeply personal.',
      },
    ],
  },
  {
    id: 'MM-MG-009',
    name: 'Dewdrop Hanging Orb',
    category: 'Moss Gardens',
    collection: 'gifts-from-nature',
    price: 2450,
    availability: 'In Stock',
    isNew: true,
    isBestseller: false,
    popularity: 86,
    createdAt: '2026-11-30',
    shortDescription:
      'Suspended teardrop glass orb cradling silvery Tillandsia, soft moss, and quartz pebbles on aged brass wire.',
    description:
      'Designed to float gracefully beside sunlit windows. Dewdrop pairs low-maintenance Tillandsia ionantha with forest moss and crushed quartz inside a featherlight blown glass orb.',
    dimensions: '18 cm H × 13 cm Ø (with 60 cm brass suspension)',
    specs: {
      vessel: 'Mouth-blown teardrop orb with solid brass hanging filament',
      flora: 'Tillandsia ionantha, preserved & living sheet moss',
      substrate: 'Tumbled river quartz & bark chips',
      light: 'Bright indirect light',
      watering: 'Mist twice weekly; soak air plant for 15 mins fortnightly',
      careLevel: 'Effortless',
    },
    images: [
      '/images/prod-09.jpg',
      '/images/col-gifts-nature.jpg',
      '/images/detail-dew-macro.jpg',
    ],
    fallbackImage: '/images/col-gifts-nature.jpg',
    deliveryNote:
      'Includes ceiling brass hook and cotton suspension cord option.',
    reviews: [
      {
        id: 'rev-901',
        author: 'Devika Nair',
        city: 'Jaipur',
        rating: 5,
        date: '2026-12-07',
        comment:
          'Catches the morning sun beside my studio window like a drop of forest dew.',
      },
    ],
  },
  {
    id: 'MM-DK-010',
    name: "The Architect's Ecosystem Kit",
    category: 'DIY Botanical Kits',
    collection: 'build-your-own',
    price: 3850,
    availability: 'In Stock',
    isNew: false,
    isBestseller: true,
    popularity: 95,
    createdAt: '2026-10-14',
    shortDescription:
      'Complete glass vessel, pre-measured substrate pouches, live cushion moss, and brass tweezers for slow crafting.',
    description:
      'Built for unhurried weekend creation. Every mineral stratum is portioned in unbleached linen pouches alongside vibrant nursery-grown moss, Fittonia cuttings, and precision brass tweezers.',
    dimensions: 'Vessel: 22 cm H × 16 cm Ø (Boxed studio kit)',
    specs: {
      vessel: 'Wide-mouth corked borosilicate apothecary jar included',
      flora: 'Fresh cushion moss tray, Fittonia & fern starter plugs',
      substrate: '4 linen-pouched strata: gravel, charcoal, bark, organic mix',
      light: 'Indirect daylight once assembled',
      watering: 'Guided misting schedule in enclosed folio',
      careLevel: 'Guided Beginner',
    },
    images: [
      '/images/prod-10.jpg',
      '/images/col-diy-ecosystem.jpg',
      '/images/about-atelier.jpg',
    ],
    fallbackImage: '/images/col-diy-ecosystem.jpg',
    deliveryNote:
      'Live moss & starter plants packed in breathable moisture sleeves; build within 5 days of arrival.',
    reviews: [
      {
        id: 'rev-1001',
        author: 'Arjun Verma',
        city: 'Chandigarh',
        rating: 5,
        date: '2026-11-21',
        comment:
          'The tactile quality of the linen pouches and clear guide made building it with my daughter unforgettable.',
      },
    ],
  },
  {
    id: 'MM-DK-011',
    name: 'Botanical Apothecary Starter Set',
    category: 'DIY Botanical Kits',
    collection: 'gifts-from-nature',
    price: 2250,
    availability: 'In Stock',
    isNew: true,
    isBestseller: false,
    popularity: 84,
    createdAt: '2026-11-26',
    shortDescription:
      'Compact corked glass flask DIY set with LECA clay, activated charcoal, moss tuft, and linen field notes.',
    description:
      'An approachable introduction to closed terrarium ecology. Thoughtfully scaled for bedside tables, bookshelves, and thoughtful botanical gifting.',
    dimensions: 'Vessel: 17 cm H × 11 cm Ø',
    specs: {
      vessel: 'Clear apothecary bottle with natural cork stopper',
      flora: 'Living Leucobryum moss tuft & trailing Ficus stem',
      substrate: 'Expanded clay pebbles, charcoal, fine terrarium loam',
      light: 'Soft indoor light',
      watering: 'Self-sustaining after initial misting',
      careLevel: 'Guided Beginner',
    },
    images: [
      '/images/prod-11.jpg',
      '/images/col-diy-ecosystem.jpg',
      '/images/col-gifts-nature.jpg',
    ],
    fallbackImage: '/images/col-diy-ecosystem.jpg',
    deliveryNote:
      'Presented in signature unbleached rigid gift box ready for gifting.',
    reviews: [
      {
        id: 'rev-1101',
        author: 'Neha Chawla',
        city: 'Gurugram',
        rating: 4,
        date: '2026-12-02',
        comment:
          'Beautiful presentation and super clean materials. Zero mess on the dining table.',
      },
    ],
  },
  {
    id: 'MM-DK-012',
    name: 'Miniature Forest Atelier Box',
    category: 'DIY Botanical Kits',
    collection: 'build-your-own',
    price: 5600,
    availability: 'In Stock',
    isNew: false,
    isBestseller: false,
    popularity: 89,
    createdAt: '2026-10-29',
    shortDescription:
      'Slatted oak studio crate housing glass dome, sculpted driftwood, bonsai mix, sphagnum, and nursery fern.',
    description:
      'Our flagship DIY woodland experience. Presented in a reusable slatted oak crate, it equips makers with sculpted driftwood, dual moss species, young fern & ficus specimens, and studio-grade tools.',
    dimensions: 'Crate: 36 × 28 × 24 cm | Dome: 24 cm H',
    specs: {
      vessel: '24 cm clear glass dome & slate base tray',
      flora: 'Young Ficus microcarpa, fern, sphagnum & cushion moss',
      substrate: 'Volcanic scoria, charcoal, bonsai soil, river pebbles',
      light: 'Bright indirect light',
      watering: 'Weekly misting after establishment',
      careLevel: 'Intermediate Craft',
    },
    images: [
      '/images/prod-12.jpg',
      '/images/about-atelier.jpg',
      '/images/col-diy-ecosystem.jpg',
    ],
    fallbackImage: '/images/col-diy-ecosystem.jpg',
    deliveryNote:
      'Dispatched via express botanical courier to guarantee specimen freshness.',
    reviews: [
      {
        id: 'rev-1201',
        author: 'Pranav Joshi',
        city: 'Bengaluru',
        rating: 5,
        date: '2026-11-25',
        comment:
          'Feels like opening a miniature architect’s workshop. The driftwood piece included was genuinely sculptural.',
      },
    ],
  },
  {
    id: 'MM-DA-013',
    name: 'Long-Spout Copper & Brass Watering Vessel',
    category: 'Designer Plant Accessories',
    collection: 'glasshouse',
    price: 1850,
    availability: 'In Stock',
    isNew: false,
    isBestseller: true,
    popularity: 93,
    createdAt: '2026-09-18',
    shortDescription:
      'Hand-spun aged copper and brass watering vessel with slender gooseneck spout for pinpoint moss hydration.',
    description:
      'Crafted from spun copper-brass that develops a quiet natural patina, our precision watering vessel delivers a controlled, gentle stream straight to root zones and moss cushions without disturbing delicate mineral strata.',
    dimensions: '15.5 cm H × 28 cm W (400 ml capacity)',
    specs: {
      vessel: 'Hand-spun aged copper-brass body with curved gooseneck spout',
      flora: 'Suitable for all moss gardens, bonsai, orchids & closed flasks',
      substrate: 'Use with filtered, rainwater, or distilled water',
      light: 'N/A — Care Object',
      watering: 'Precision narrow spout prevents soil disturbance',
      careLevel: 'Heirloom Object',
    },
    images: [
      '/images/prod-13.jpg',
      '/images/col-glasshouse.jpg',
      '/images/about-atelier.jpg',
    ],
    fallbackImage: '/images/col-glasshouse.jpg',
    deliveryNote:
      'Arrives in cotton dust sleeve and embossed ivory keepsake box.',
    reviews: [
      {
        id: 'rev-1301',
        author: 'Sana Merchant',
        city: 'Mumbai',
        rating: 5,
        date: '2026-11-14',
        comment:
          'Weighty in the hand and leaves a genuine mist rather than heavy droplets. I keep it permanently on display.',
      },
    ],
  },
  {
    id: 'MM-DA-014',
    name: 'Atelier Long-Reach Tool Trio',
    category: 'Designer Plant Accessories',
    collection: 'build-your-own',
    price: 2650,
    availability: 'In Stock',
    isNew: true,
    isBestseller: false,
    popularity: 82,
    createdAt: '2026-12-03',
    shortDescription:
      'Matte-black angled tweezers, curved pruning shears, and walnut-brass soil tamper in waxed canvas roll.',
    description:
      'Designed specifically for narrow-necked apothecary flasks and dense moss scaping. Three balanced instruments allow effortless pruning, stone placement, and substrate tamping without bruising leaves.',
    dimensions: 'Tools: 27 cm L | Canvas Roll: 30 × 16 cm',
    specs: {
      vessel: '304 stainless steel (matte black PVD) & walnut-brass tamper',
      flora: 'Ideal for closed flasks, Wardian cases, and bonsai care',
      substrate: 'Precision tamping & stone placement',
      light: 'N/A — Studio Tool Set',
      watering: 'Wipe dry after misted vessel pruning',
      careLevel: 'Studio Standard',
    },
    images: [
      '/images/prod-14.jpg',
      '/images/about-atelier.jpg',
      '/images/col-diy-ecosystem.jpg',
    ],
    fallbackImage: '/images/col-diy-ecosystem.jpg',
    deliveryNote:
      'Ships in olive-charcoal waxed canvas wrap tied with cotton cord.',
    reviews: [
      {
        id: 'rev-1401',
        author: 'Rishi Chatterjee',
        city: 'Delhi NCR',
        rating: 5,
        date: '2026-12-10',
        comment:
          'Makes maintaining my tall flasks completely effortless. The curved shears are razor-accurate.',
      },
    ],
  },
];

export function getProductById(id) {
  return PRODUCTS.find((item) => item.id.toLowerCase() === String(id).toLowerCase());
}

export function getRelatedProducts(product, limit = 3) {
  if (!product) return PRODUCTS.slice(0, limit);
  const sameCategory = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const others = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}
