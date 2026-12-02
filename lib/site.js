// Shared business data. Edit prices and contact details here.

export const CONTACT = {
  company: "Sequoia Enterprises",
  address:
    "#305, Dwaraka Apartment, Thakur Mansion Lane, Somajiguda, Hyderabad, India - 500082",
  phone: "+91 83677 36999",
  phoneHref: "tel:+918367736999",
  email: "ganesh@sequoiaie.com",
};

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/exports", label: "Exports" },
  { href: "/tiles", label: "Tiles" },
  { href: "/interiors", label: "Interiors" },
];

export const inr = (n) =>
  "₹" + Math.round(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const num = (n, d = 0) =>
  Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });

/* ---------------------------------------------------------------- TILES */

// Tile sizes offered. Box coverage is approximate and editable.
export const TILE_SIZES = {
  "2x2": { label: "2 × 2 ft", mm: "600 × 600 mm", ft: 2, sqft: 4, perBox: 4, wastage: 8 },
  "4x4": { label: "4 × 4 ft", mm: "1200 × 1200 mm", ft: 4, sqft: 16, perBox: 2, wastage: 10 },
};

export const TILE_MOQ_SQFT = 2000; // wholesale minimum order
export const LAYING_RATE = 28; // ₹ per sq ft, labour + adhesive (optional)
export const GST_RATE = 0.18;

// Wholesale ₹/sq ft (placeholder rates: update to your current price list).
export const TILES = [
  { id: "carrara", name: "Carrara White", finish: "Glossy marble", price: 62, base: "#f4f6f8", vein: "#9aa6b2" },
  { id: "calacatta", name: "Calacatta Gold", finish: "Polished marble", price: 88, base: "#fbf8f2", vein: "#c9a45c" },
  { id: "sky", name: "Sky Terrazzo", finish: "Matt terrazzo", price: 74, base: "#dcebf6", chips: ["#7fb3d9", "#ffffff", "#2f6f9f", "#b8d6ec"] },
  { id: "ash", name: "Ash Stone", finish: "Rustic matt", price: 49, base: "#c9ccd0", noise: "#8f959c" },
  { id: "oak", name: "Nordic Oak", finish: "Wood-finish", price: 58, base: "#d8bc96", grain: "#a9875c" },
  { id: "ivory", name: "Ivory Satin", finish: "Satin matt", price: 45, base: "#f1ebdf", noise: "#ddd3c2" },
  { id: "nero", name: "Nero Granite", finish: "High gloss", price: 96, base: "#22262b", noise: "#5c636b" },
  { id: "moroccan", name: "Azure Moroccan", finish: "Pattern / designer", price: 110, base: "#f7fbff", ink: "#3a8dc4" },
];

/* ------------------------------------------------------------ INTERIORS */

// Ceiling height by building type (as per brief).
export const BUILDING = {
  hirise: { label: "Hi-rise", ceilingFt: 9 },
  standalone: { label: "Standalone", ceilingFt: 10 },
};

export const CONFIGS = {
  "2bhk": { label: "2 BHK", area: 1100 },
  "3bhk": { label: "3 BHK", area: 1500 },
};

// Turnkey ₹/sq ft of carpet area at a 9 ft ceiling (placeholder rates).
export const STYLES = {
  rental: {
    label: "Rental",
    rate: 850,
    blurb: "Durable, low-maintenance finishes built to last tenant turnover.",
    includes: ["Laminate wardrobes", "Basic modular kitchen", "Emulsion paint", "LED lighting", "Essential fixtures"],
  },
  normal: {
    label: "Normal",
    rate: 1350,
    blurb: "Balanced, family-ready interiors with quality materials.",
    includes: ["BWP ply carcass", "Modular kitchen with hardware", "Gypsum false ceiling (living)", "Premium emulsion", "TV unit & crockery unit"],
  },
  modern: {
    label: "Modern",
    rate: 2100,
    blurb: "Contemporary design with premium finishes and smart details.",
    includes: ["Acrylic / PU finishes", "Profile-handle kitchen", "Full false ceiling + cove light", "Feature walls & panelling", "Loose furniture & decor"],
  },
};

export const COMMERCIAL_FACTOR = 1.12; // fit-out uplift for offices / retail
export const TALL_CEILING_UPLIFT = 0.045; // 10 ft vs 9 ft: more wall, paint & ceiling work

// Share of a turnkey budget, used for the breakdown.
export const INTERIOR_SPLIT = [
  ["Kitchen & storage", 0.3],
  ["Wardrobes & joinery", 0.22],
  ["False ceiling & lighting", 0.14],
  ["Paint & wall finishes", 0.12],
  ["Electrical & plumbing", 0.1],
  ["Furniture & decor", 0.12],
];

/* -------------------------------------------------------------- EXPORTS */

export const EXPORTS = [
  {
    id: "agro",
    title: "Agro Products",
    text: "Rice, pulses, millets, maize and fresh produce sourced from verified Indian farms and graded to export standard.",
    items: ["Basmati & non-basmati rice", "Pulses & lentils", "Millets", "Onion & fresh produce"],
  },
  {
    id: "spices",
    title: "Spices",
    text: "Whole and ground spices with residue-tested, steam-sterilised options for strict import markets.",
    items: ["Turmeric", "Red chilli", "Cumin & coriander", "Black pepper & cardamom"],
  },
  {
    id: "dryfruits",
    title: "Dry Fruits",
    text: "Premium nuts and dried fruit, sorted and vacuum-packed for long sea voyages.",
    items: ["Cashew (W180–W320)", "Almonds", "Raisins", "Dates & figs"],
  },
  {
    id: "pharma",
    title: "Pharmaceutical Products",
    text: "Generic formulations and APIs from WHO-GMP certified manufacturers with full regulatory documentation.",
    items: ["Generic formulations", "APIs & intermediates", "Nutraceuticals", "Medical consumables"],
  },
];
