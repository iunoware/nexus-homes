export type PropertyStatus = "Available" | "Sold" | "Under development";
export type PropertyFacing = "East" | "West" | "North" | "South";
export type PropertyCategory = "Residential" | "Commercial" | "Agricultural";
export type SortOption = "default" | "price" | "size";

export interface NearbyPlace {
  name: string;
  distance: string;
}

export interface Property {
  id: string;
  name: string;
  location: string;
  address: string;
  category: PropertyCategory;
  status: PropertyStatus;
  facing: PropertyFacing;
  sqft: number;
  dimensions: string;
  priceLakhs: number;
  road: string;
  image: string;
  gallery: string[];
  legal: string[];
  amenities: string[];
  nearby: NearbyPlace[];
  description: string;
  // Optional: displayed in the story showcase when provided
  builtUpSqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  features?: string[];
}

export interface Scene {
  /** Set for real listings: shows a "View details" button */
  id?: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  text: string;
  facts: [string, string][];
}

export const COMPANY_NAME = "Nexus Homes";

// Replace with verified Nexus Homes WhatsApp contact number before production launch
export const WHATSAPP_NUMBER = "910000000000";

// Unsplash ids start with "photo-"; other names are Wikimedia Commons files
export const PROPERTY_PHOTOS: readonly [string, string][] = [
  // 0-6: layout plots
  ["photo-1773299567657-a4bf83503ce5", "Layout plots and roads in rural India"],
  ["photo-1747854805840-9be7d5e360e6", "New development plots marked out"],
  ["photo-1774697443203-0f54409d1613", "Residential area with houses and vacant plots"],
  ["photo-1777268209440-296c2bb6facf", "Vacant plot beside a street"],
  ["photo-1782332317959-287a6cc4613a", "Neighbourhood plots along a road"],
  ["photo-1764222233275-87dc016c11dc", "Development with buildings and roads"],
  ["photo-1773215023063-e662ea91a69c", "New housing development site"],
  // 7: farmland
  ["Paddy Fields Thanjavur.jpg", "Fields in Thanjavur district"],
  // 8-9: villas
  ["photo-1613490493576-7fde63acd811", "Modern villa with pool"],
  ["photo-1512917774080-9991f1c4c750", "Villa with swimming pool"],
  // 10-11: additional farmland views
  ["Rice Paddy Fields in Tamil Nadu.jpg", "Green farmland in Tamil Nadu"],
  ["Field at Uthirameroor Kancheepuram district tamil nadu.jpg", "Open field in Kancheepuram district"],
];

export const getPropertyPhotoUrl = (index: number, width = 1280): string => {
  const [name] = PROPERTY_PHOTOS[index];
  return name.startsWith("photo-")
    ? `https://images.unsplash.com/${name}?auto=format&fit=crop&w=${width}&q=80`
    : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=${width}`;
};

export const WIKIMEDIA_CREDITS = PROPERTY_PHOTOS.filter(
  ([name]) => !name.startsWith("photo-"),
).map(([file]) => file);

// Showcase photos for the hero and story section
export const SHOWCASE_MEDIA = PROPERTY_PHOTOS.slice(0, 10).map(([, alt], index) => ({
  src: getPropertyPhotoUrl(index, 1920),
  alt,
}));

// Hero scrolling photo wall rows and speeds (seconds per loop)
export const HERO_WALL_ROWS: readonly number[][] = [
  [0, 1, 8, 2, 3, 4],
  [5, 6, 9, 7, 0, 2],
  [3, 8, 4, 1, 9, 5],
];

export const HERO_WALL_SPEEDS: readonly number[] = [22, 30, 26];

export const PROPERTY_STATUSES: readonly PropertyStatus[] = [
  "Available",
  "Under development",
  "Sold",
];

export const PROPERTY_FACINGS: readonly PropertyFacing[] = [
  "East",
  "West",
  "North",
  "South",
];

export const PROPERTY_CATEGORIES: readonly PropertyCategory[] = [
  "Residential",
  "Commercial",
  "Agricultural",
];

// Mock listing data kept isolated for straightforward database/API replacement
export const PROPERTIES: Property[] = [
  {
    id: "P-001",
    name: "Green Valley Layout, Plot 12",
    location: "Area name, Madurai",
    address: "Full address, Madurai, Tamil Nadu",
    category: "Residential",
    status: "Available",
    facing: "East",
    sqft: 1200,
    dimensions: "30 × 40 ft",
    priceLakhs: 28,
    road: "30 ft road · Main road connectivity",
    image: getPropertyPhotoUrl(0),
    gallery: [
      getPropertyPhotoUrl(0),
      getPropertyPhotoUrl(1),
      getPropertyPhotoUrl(2),
      getPropertyPhotoUrl(3),
    ],
    legal: ["Patta", "EC", "DTCP Approved", "RERA"],
    amenities: ["Schools", "Colleges", "Hospitals", "Transport", "Shopping"],
    nearby: [
      { name: "Schools", distance: "0.8 km" },
      { name: "Colleges", distance: "2.0 km" },
      { name: "Hospitals", distance: "1.5 km" },
      { name: "Bus stops", distance: "0.5 km" },
      { name: "Shopping centres", distance: "1.2 km" },
    ],
    description:
      "Corner-ready residential plot in a gated layout with well-planned roads, drainage facilities, street lights and convenient access to nearby infrastructure.",
  },
  {
    id: "P-002",
    name: "Highway Square, Commercial Plot 03",
    location: "Area name, Madurai",
    address: "Main Road, Madurai, Tamil Nadu",
    category: "Commercial",
    status: "Under development",
    facing: "South",
    sqft: 2400,
    dimensions: "40 × 60 ft",
    priceLakhs: 85,
    road: "60 ft main road frontage",
    image: getPropertyPhotoUrl(6),
    gallery: [
      getPropertyPhotoUrl(6),
      getPropertyPhotoUrl(5),
      getPropertyPhotoUrl(4),
      getPropertyPhotoUrl(1),
    ],
    legal: ["Patta", "EC", "Commercial Approval"],
    amenities: ["Markets", "Banks", "Hospitals", "Transport", "Shopping"],
    nearby: [
      { name: "Schools", distance: "1.5 km" },
      { name: "Colleges", distance: "2.5 km" },
      { name: "Hospitals", distance: "1.0 km" },
      { name: "Bus stops", distance: "0.2 km" },
      { name: "Shopping centres", distance: "0.3 km" },
    ],
    description:
      "A strategically located commercial plot with main-road frontage, suitable for showrooms, clinics, retail outlets and office developments.",
  },
  {
    id: "P-003",
    name: "Palm Fields, Farmland 07",
    location: "Area name, Madurai district",
    address: "Village Road, Madurai District, Tamil Nadu",
    category: "Agricultural",
    status: "Available",
    facing: "North",
    sqft: 43560,
    dimensions: "1 acre",
    priceLakhs: 42,
    road: "20 ft village road",
    image: getPropertyPhotoUrl(7),
    gallery: [
      getPropertyPhotoUrl(7),
      getPropertyPhotoUrl(10),
      getPropertyPhotoUrl(11),
      getPropertyPhotoUrl(0),
    ],
    legal: ["Patta", "EC", "Clear Title"],
    amenities: ["Borewell", "Canal", "Highway", "Transport"],
    nearby: [
      { name: "Schools", distance: "3.0 km" },
      { name: "Colleges", distance: "5.0 km" },
      { name: "Hospitals", distance: "4.0 km" },
      { name: "Bus stops", distance: "1.0 km" },
      { name: "Shopping centres", distance: "3.5 km" },
    ],
    description:
      "Fertile one-acre farmland with water access, open surroundings and an all-weather approach road. Suitable for agricultural development.",
  },
];

export const getRatePerSqft = (property: Property): number =>
  Math.round((property.priceLakhs * 100000) / property.sqft);

export const formatPriceLakhs = (lakhs: number): string => `₹ ${lakhs} Lakhs`;

export const mapTypeParamToCategory = (
  typeParam: string | null,
): PropertyCategory | "All" => {
  switch (typeParam?.toLowerCase()) {
    case "plots":
    case "residential":
      return "Residential";
    case "commercial":
      return "Commercial";
    case "farm-plots":
    case "agricultural":
      return "Agricultural";
    default:
      return "All";
  }
};

export const STATUS_BADGE_STYLES: Record<PropertyStatus, string> = {
  Available: "bg-gold text-navy",
  "Under development": "bg-royal-blue text-white",
  Sold: "bg-white/95 text-muted",
};

const buildPropertyScene = (property: Property): Scene => ({
  id: property.id,
  image: property.image.replace(/w=\d+/, "w=2000"),
  alt: property.name,
  kicker: `${property.category} · ${property.status}`,
  title: property.name,
  text: property.description,
  facts: (
    [
      ["Price", formatPriceLakhs(property.priceLakhs)],
      ["Land area", `${property.sqft.toLocaleString("en-IN")} sq.ft`],
      [
        "Built-up",
        property.builtUpSqft
          ? `${property.builtUpSqft.toLocaleString("en-IN")} sq.ft`
          : "",
      ],
      ["Bedrooms", property.bedrooms ? String(property.bedrooms) : ""],
      ["Bathrooms", property.bathrooms ? String(property.bathrooms) : ""],
      ["Facing", property.facing],
      ["Location", property.location],
      ["Road", property.road],
      ["Documents", property.legal.join(", ")],
    ] as [string, string][]
  ).filter(([, value]) => value),
});

// Expanding story scenes: land plots, villas, and featured listings
export const SHOWCASE_SCENES: Scene[] = [
  {
    image: SHOWCASE_MEDIA[0].src,
    alt: SHOWCASE_MEDIA[0].alt,
    kicker: "Layout plots",
    title: "Land ready for your plans.",
    text: "Marked plots with road access, ready for the home you have in mind.",
    facts: [],
  },
  buildPropertyScene(PROPERTIES[0]),
  {
    image: SHOWCASE_MEDIA[8].src,
    alt: SHOWCASE_MEDIA[8].alt,
    kicker: "Villas",
    title: "Build the life you picture.",
    text: "Thoughtful planning and architecture that welcomes you home.",
    facts: [],
  },
  buildPropertyScene(PROPERTIES[2]),
  buildPropertyScene(PROPERTIES[1]),
];

export const getWhatsAppUrl = (message?: string): string =>
  message
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;
