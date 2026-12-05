// Packing-checklist content for the Boarding Facilities page. Both lists
// (boys and girls) and the dress code rules were supplied by the school.
//
// Each item: { id, label, qty (optional "N×" prefix), note (optional
// subtext), colors (optional swatch list), buyAtSchool (optional flag).

export const BOYS_CHECKLIST = [
  {
    key: "essentials",
    icon: "🎒",
    title: "Essentials",
    items: [
      { id: "b-ess-1", label: "Active NHIS card", note: "Must be valid for the term" },
      { id: "b-ess-2", label: "Suitcase", qty: 1 },
      { id: "b-ess-3", label: "Chop box", qty: 1, note: "Plastic or wooden" },
      { id: "b-ess-4", label: "Portable rechargeable lamp", qty: 1 },
    ],
  },
  {
    key: "bedding",
    icon: "🛏️",
    title: "Bedding",
    items: [
      { id: "b-bed-1", label: "Blanket", qty: 1 },
      {
        id: "b-bed-2",
        label: "Student bed spreads",
        qty: 3,
        note: "1 white, 1 sea blue, 1 brown",
        colors: ["white", "sea blue", "brown"],
      },
      {
        id: "b-bed-3",
        label: "Pillowcases",
        qty: 3,
        note: "1 white, 1 sea blue, 1 brown",
        colors: ["white", "sea blue", "brown"],
      },
      { id: "b-bed-4", label: "Mosquito net", qty: 1 },
      { id: "b-bed-5", label: "Insect repellent" },
    ],
  },
  {
    key: "uniforms",
    icon: "🎓",
    title: "School uniforms",
    items: [
      { id: "b-uni-1", label: "All school uniforms", note: "Including sportswear and school vest", buyAtSchool: true },
      { id: "b-uni-2", label: "House jerseys", qty: 2, buyAtSchool: true },
      { id: "b-uni-3", label: "Plain white Lacoste shirts", qty: 2, note: "For dining and prep" },
      { id: "b-uni-4", label: "Brown khaki trousers", qty: 2 },
      { id: "b-uni-5", label: "Pair of black shorts", qty: 1, note: "For grounds work" },
    ],
  },
  {
    key: "dining",
    icon: "🍽️",
    title: "Dining",
    items: [
      { id: "b-din-1", label: "Set of cutlery", qty: 1 },
      { id: "b-din-2", label: "Plastic dining set", note: "1 cereal bowl, 1 cup, 1 flat plate, 1 deep bowl" },
      { id: "b-din-3", label: "Napkin", qty: 1 },
      { id: "b-din-4", label: "Sponge and soap", note: "For washing the dining set" },
    ],
  },
  {
    key: "church",
    icon: "⛪",
    title: "Church & outdoor wear",
    items: [
      { id: "b-chu-1", label: "Pair of black trousers", qty: 1, note: "For church service" },
      { id: "b-chu-2", label: "White long-sleeved shirt", qty: 1, note: "For church service" },
      { id: "b-chu-3", label: "Pair of leather shoes", qty: 1, note: "Black or brown, for church" },
      { id: "b-chu-4", label: "Belt", qty: 1, note: "Black or brown" },
      { id: "b-chu-5", label: "Umbrella or raincoat" },
      { id: "b-chu-6", label: "Sweater", qty: 1 },
    ],
  },
  {
    key: "toiletries",
    icon: "🧴",
    title: "Toiletries & grooming",
    items: [
      { id: "b-toi-1", label: "Bath towels", qty: 2, note: "Student size" },
      {
        id: "b-toi-2",
        label: "Sponge bag",
        note: "Toilet soap, toilet rolls, tissues, toothpaste and toothbrush, shaving stick, deodorant, body splash, sponge",
      },
      { id: "b-toi-3", label: "Comb and hair brush" },
      { id: "b-toi-4", label: "Shoe polish" },
    ],
  },
  {
    key: "footwear",
    icon: "👞",
    title: "Footwear",
    items: [
      { id: "b-foo-1", label: "Other pairs of school shoes", qty: 2 },
      { id: "b-foo-2", label: "Pair of bathroom sandals", qty: 1 },
    ],
  },
  {
    key: "laundry",
    icon: "🧺",
    title: "Laundry & room care",
    items: [
      { id: "b-lau-1", label: "Laundry buckets", qty: 2 },
      { id: "b-lau-2", label: "Pressing iron", qty: 1 },
      { id: "b-lau-3", label: "Clothes pegs and hangers" },
      { id: "b-lau-4", label: "Scrubbing brush and duster" },
    ],
  },
  {
    key: "underwear",
    icon: "🩲",
    title: "Underwear & nightwear",
    items: [
      { id: "b-und-1", label: "Pair of pyjamas", qty: 1 },
      { id: "b-und-2", label: "Underwear or boxer shorts", qty: 4 },
      {
        id: "b-und-3",
        label: "Pairs of socks",
        qty: 3,
        note: "2 white, 1 black",
        colors: ["white", "white", "black"],
      },
      { id: "b-und-4", label: "White singlets", qty: 3 },
      { id: "b-und-5", label: "Handkerchiefs or face towel" },
    ],
  },
];

export const GIRLS_CHECKLIST = [
  {
    key: "essentials",
    icon: "🎒",
    title: "Essentials",
    items: [
      { id: "g-ess-1", label: "Active NHIS card", note: "National Health Insurance" },
      { id: "g-ess-2", label: "Suitcase" },
      { id: "g-ess-3", label: "Chop box" },
      { id: "g-ess-4", label: "Portable rechargeable lamp" },
      { id: "g-ess-5", label: "Bible or Quran" },
      { id: "g-ess-6", label: "Water bottle" },
      { id: "g-ess-7", label: "Provisions", note: "Based on your child's needs" },
    ],
  },
  {
    key: "bedding",
    icon: "🛏️",
    title: "Bedding",
    items: [
      { id: "g-bed-1", label: "Coloured bedsheet", qty: 1 },
      {
        id: "g-bed-2",
        label: "Bedsheets",
        qty: 2,
        note: "1 blue, 1 white",
        colors: ["blue", "white"],
      },
      { id: "g-bed-3", label: "Pillowcases", qty: 2 },
      { id: "g-bed-4", label: "Cover cloths" },
      { id: "g-bed-5", label: "White lace", note: "For covering items" },
    ],
  },
  {
    key: "clothing",
    icon: "👚",
    title: "Clothing",
    items: [
      { id: "g-clo-1", label: "Favourite tops", qty: 3, note: "For the boarding house" },
      {
        id: "g-clo-2",
        label: "Favourite skirts or trousers",
        qty: 3,
        note: "For the boarding house. See the dress code below",
      },
      { id: "g-clo-3", label: "Jogging suits", qty: 2 },
      { id: "g-clo-4", label: "Nightgown or nightwear" },
      {
        id: "g-clo-5",
        label: "Check",
        note: "Yellow, pink and green",
        colors: ["yellow", "pink", "green"],
      },
      { id: "g-clo-6", label: "Socks" },
      { id: "g-clo-7", label: "Sweater" },
      { id: "g-clo-8", label: "Raincoat or umbrella" },
    ],
  },
  {
    key: "dining",
    icon: "🍽️",
    title: "Dining",
    items: [
      { id: "g-din-1", label: "Bowls", qty: 2, note: "Soup dishes" },
      { id: "g-din-2", label: "Plastic plates", qty: 2 },
      { id: "g-din-3", label: "Cutlery set", qty: 1 },
    ],
  },
  {
    key: "church",
    icon: "⛪",
    title: "Church wear",
    items: [
      { id: "g-chu-1", label: "White shirts", qty: 2, note: "For church" },
      { id: "g-chu-2", label: "Black skirts", qty: 2 },
      { id: "g-chu-3", label: "Pairs of flats or heels", qty: 2, note: "For church" },
    ],
  },
  {
    key: "toiletries",
    icon: "🧴",
    title: "Toiletries & health",
    items: [
      { id: "g-toi-1", label: "Towels", qty: 2 },
      { id: "g-toi-2", label: "Toothbrush and toothpaste" },
      { id: "g-toi-3", label: "Hairbrush or comb" },
      { id: "g-toi-4", label: "Toilet roll and tissue" },
      { id: "g-toi-5", label: "Soap dish" },
      { id: "g-toi-6", label: "Small first aid kit", qty: 1 },
    ],
  },
  {
    key: "footwear",
    icon: "👞",
    title: "Footwear",
    items: [
      { id: "g-foo-1", label: "Pairs of school shoes", qty: 2 },
      { id: "g-foo-2", label: "Sneakers", note: "For sports" },
      { id: "g-foo-3", label: "Pairs of sandals", qty: 2 },
      { id: "g-foo-4", label: "Pair of flip-flops", qty: 1, note: "For the bathroom" },
      { id: "g-foo-5", label: "Pair of slippers (Atiaa)", qty: 1 },
    ],
  },
  {
    key: "laundry",
    icon: "🧺",
    title: "Laundry & room care",
    items: [
      { id: "g-lau-1", label: "Plastic buckets", qty: 2 },
      { id: "g-lau-2", label: "Pail", qty: 1 },
      { id: "g-lau-3", label: "Bags for drying clothes" },
      { id: "g-lau-4", label: "Electric iron", qty: 1 },
      { id: "g-lau-5", label: "Sewing kit", qty: 1 },
    ],
  },
];

export const CHECKLISTS = { boys: BOYS_CHECKLIST, girls: GIRLS_CHECKLIST };

// Per-gender hero/toast/dress-code content that isn't part of the item grid.
export const CHECKLIST_META = {
  boys: {
    secondBadge: "Uniforms",
    dressCode: null,
  },
  girls: {
    secondBadge: "Dress code",
    dressCode: {
      eyebrow: "Boarding House Dress Code",
      heading: "What she can wear after class",
      sub: "Please check that her own clothes follow these rules before packing.",
      rules: [
        { ok: true, title: "Skirts below the knee", body: "All skirts must fall below the knee." },
        {
          ok: true,
          title: "Straight dresses are fine",
          body: "Instead of skirts, as long as they're below the knee.",
        },
        { ok: true, title: "Comfortable trousers", body: "Trousers must not be too tight." },
        {
          ok: false,
          title: "No ripped or fashion jeans",
          body: "Torn, distressed or “crazy” jeans are not allowed.",
        },
      ],
    },
  },
};

export const COLOR_SWATCH = {
  white: "#ffffff",
  "sea blue": "#2f6fb0",
  blue: "#1f6fb2",
  brown: "#7a4a2a",
  black: "#15171a",
  yellow: "#e8c547",
  pink: "#d98aa8",
  green: "#179636",
};
