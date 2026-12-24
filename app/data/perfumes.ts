import { clonePerfumeNotes, type CustomPerfumeNote, type PerfumeNotes, type StoredPerfume } from "./perfume-storage";

export type CatalogPerfume = {
  id: string;
  name: string;
  brand: string;
  concentration: string;
  size: string;
  occasion: string;
  notes: PerfumeNotes;
  imageSrc: string | null;
};

export const commonPerfumeNotes = [
  { id: "citrus", es: "Cítricos", en: "Citrus" },
  { id: "bergamot", es: "Bergamota", en: "Bergamot" },
  { id: "lemon", es: "Limón", en: "Lemon" },
  { id: "blackcurrant", es: "Grosella negra", en: "Black currant" },
  { id: "apple", es: "Manzana", en: "Apple" },
  { id: "pineapple", es: "Piña", en: "Pineapple" },
  { id: "orange", es: "Naranja", en: "Orange" },
  { id: "orange-oil", es: "Aceite de naranja", en: "Orange oil" },
  { id: "blood-orange", es: "Naranja sanguina", en: "Blood orange" },
  { id: "mandarin", es: "Mandarina", en: "Mandarin" },
  { id: "citron", es: "Cidra", en: "Citron" },
  { id: "grapefruit", es: "Toronja", en: "Grapefruit" },
  { id: "lemon-leaf", es: "Hoja de limón", en: "Lemon leaf" },
  { id: "green-leaves", es: "Hojas verdes", en: "Green leaves" },
  { id: "mint", es: "Menta", en: "Mint" },
  { id: "ginger", es: "Jengibre", en: "Ginger" },
  { id: "ginger-oil", es: "Aceite de jengibre", en: "Ginger oil" },
  { id: "pink-pepper", es: "Pimienta rosa", en: "Pink pepper" },
  { id: "clove", es: "Clavo", en: "Clove" },
  { id: "nutmeg", es: "Nuez moscada", en: "Nutmeg" },
  { id: "pepper", es: "Pimienta", en: "Pepper" },
  { id: "coriander", es: "Cilantro", en: "Coriander" },
  { id: "juniper", es: "Enebro", en: "Juniper" },
  { id: "sage", es: "Salvia", en: "Sage" },
  { id: "apricot", es: "Albaricoque", en: "Apricot" },
  { id: "dragon-fruit", es: "Pitahaya", en: "Dragon fruit" },
  { id: "green-apple", es: "Manzana verde", en: "Green apple" },
  { id: "frozen-apple", es: "Manzana helada", en: "Frozen apple" },
  { id: "plum", es: "Ciruela", en: "Plum" },
  { id: "fig-leaf", es: "Hoja de higuera", en: "Fig leaf" },
  { id: "lotus", es: "Loto", en: "Lotus" },
  { id: "mimosa", es: "Mimosa", en: "Mimosa" },
  { id: "melon", es: "Melón", en: "Melon" },
  { id: "star-anise", es: "Anís estrellado", en: "Star anise" },
  { id: "artemisia", es: "Artemisia", en: "Artemisia" },
  { id: "lavender", es: "Lavanda", en: "Lavender" },
  { id: "rose", es: "Rosa", en: "Rose" },
  { id: "jasmine", es: "Jazmín", en: "Jasmine" },
  { id: "geranium", es: "Geranio", en: "Geranium" },
  { id: "ylang-ylang", es: "Ylang-ylang", en: "Ylang-ylang" },
  { id: "basil", es: "Albahaca", en: "Basil" },
  { id: "violet-leaf", es: "Hoja de violeta", en: "Violet leaf" },
  { id: "orange-blossom", es: "Azahar", en: "Orange blossom" },
  { id: "cinnamon", es: "Canela", en: "Cinnamon" },
  { id: "cardamom", es: "Cardamomo", en: "Cardamom" },
  { id: "cognac", es: "Coñac", en: "Cognac" },
  { id: "mahonial", es: "Mahonial", en: "Mahonial" },
  { id: "suede", es: "Ante", en: "Suede" },
  { id: "toffee", es: "Toffee", en: "Toffee" },
  { id: "saffron", es: "Azafrán", en: "Saffron" },
  { id: "caramel", es: "Caramelo", en: "Caramel" },
  { id: "milk", es: "Leche", en: "Milk" },
  { id: "lactonic", es: "Notas lactónicas", en: "Lactonic notes" },
  { id: "davana", es: "Davana", en: "Davana" },
  { id: "vanilla", es: "Vainilla", en: "Vanilla" },
  { id: "tonka-bean", es: "Haba tonka", en: "Tonka bean" },
  { id: "patchouli", es: "Pachulí", en: "Patchouli" },
  { id: "frankincense", es: "Incienso", en: "Frankincense" },
  { id: "incense", es: "Incienso", en: "Incense" },
  { id: "labdanum", es: "Ládano", en: "Labdanum" },
  { id: "oakmoss", es: "Musgo de roble", en: "Oakmoss" },
  { id: "sandalwood", es: "Sándalo", en: "Sandalwood" },
  { id: "cedarwood", es: "Cedro", en: "Cedarwood" },
  { id: "guaiac-wood", es: "Madera de guayaco", en: "Guaiac wood" },
  { id: "cypress", es: "Ciprés", en: "Cypress" },
  { id: "vetiver", es: "Vetiver", en: "Vetiver" },
  { id: "cashmeran", es: "Cashmeran", en: "Cashmeran" },
  { id: "ozonic", es: "Notas ozónicas", en: "Ozonic notes" },
  { id: "dry-amber", es: "Ámbar seco", en: "Dry amber" },
  { id: "ambroxan", es: "Ambroxan", en: "Ambroxan" },
  { id: "ambrofix", es: "Ambrofix", en: "Ambrofix" },
  { id: "akigalawood", es: "Akigalawood", en: "Akigalawood" },
  { id: "capryloyl", es: "Capryloyl", en: "Capryloyl" },
  { id: "white-moss", es: "Musgo blanco", en: "White moss" },
  { id: "woody-notes", es: "Notas amaderadas", en: "Woody notes" },
  { id: "fig", es: "Higo", en: "Fig" },
  { id: "dates", es: "Dátiles", en: "Dates" },
  { id: "ambrette", es: "Ambreta", en: "Ambrette" },
  { id: "amberwood", es: "Madera de ámbar", en: "Amberwood" },
  { id: "birch", es: "Abedul", en: "Birch" },
  { id: "driftwood", es: "Madera a la deriva", en: "Driftwood" },
  { id: "musk", es: "Almizcle", en: "Musk" },
  { id: "amber", es: "Ámbar", en: "Amber" },
  { id: "ambergris", es: "Ámbar gris", en: "Ambergris" },
  { id: "moss", es: "Musgo", en: "Moss" },
  { id: "crystal-moss", es: "Musgo cristalino", en: "Crystal moss" },
  { id: "leather", es: "Cuero", en: "Leather" },
  { id: "marine", es: "Notas marinas", en: "Marine notes" },
  { id: "iced-marine", es: "Acorde marino helado", en: "Iced marine accord" },
  { id: "sailcloth", es: "Acorde de vela", en: "Sailcloth accord" },
] as const;

export function normalizePerfumeNoteLabel(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function findCommonPerfumeNoteByLabel(label: string) {
  const normalized = normalizePerfumeNoteLabel(label);
  if (!normalized) return undefined;
  return commonPerfumeNotes.find((note) =>
    normalizePerfumeNoteLabel(note.id) === normalized ||
    normalizePerfumeNoteLabel(note.es) === normalized ||
    normalizePerfumeNoteLabel(note.en) === normalized,
  );
}

export function perfumeNoteLabel(
  noteId: string,
  language: "es" | "en",
  customNotes: readonly CustomPerfumeNote[] = [],
) {
  const commonNote = commonPerfumeNotes.find((note) => note.id === noteId);
  if (commonNote) return commonNote[language];
  return customNotes.find((note) => note.id === noteId)?.label ?? noteId;
}

export function sortPerfumeNotes(
  noteIds: readonly string[],
  language: "es" | "en",
  customNotes: readonly CustomPerfumeNote[] = [],
) {
  const labels = new Map<string, string>(
    commonPerfumeNotes.map((note) => [note.id, note[language]]),
  );
  customNotes.forEach((note) => labels.set(note.id, note.label));
  return [...noteIds].sort((left, right) =>
    (labels.get(left) ?? left).localeCompare(
      labels.get(right) ?? right,
      language,
    ),
  );
}

export function getSortedPerfumeNoteOptions(
  language: "es" | "en",
  customNotes: readonly CustomPerfumeNote[] = [],
) {
  return [
    ...commonPerfumeNotes.map((note) => ({ id: note.id, label: note[language], isCustom: false })),
    ...customNotes.map((note) => ({ id: note.id, label: note.label, isCustom: true })),
  ].sort((left, right) => left.label.localeCompare(right.label, language));
}

export function getSortedCommonPerfumeNotes(language: "es" | "en") {
  return [...commonPerfumeNotes].sort((left, right) =>
    left[language].localeCompare(right[language], language),
  );
}

export const commonPerfumeOccasions = [
  { value: "Everyday", es: "Uso diario", en: "Everyday" },
  { value: "Daytime", es: "Día", en: "Daytime" },
  { value: "Evening", es: "Noche", en: "Evening" },
  { value: "Office", es: "Oficina", en: "Office" },
  { value: "Casual", es: "Casual", en: "Casual" },
  { value: "Date night", es: "Cita", en: "Date night" },
  { value: "Formal events", es: "Eventos formales", en: "Formal events" },
  { value: "Special occasions", es: "Ocasiones especiales", en: "Special occasions" },
] as const;

export function perfumeOccasionLabel(occasion: string, language: "es" | "en") {
  return commonPerfumeOccasions.find((option) => option.value === occasion)?.[language] ?? occasion;
}

export const commonConcentrations = [
  { value: "Eau de Parfum", es: "Eau de Parfum", en: "Eau de Parfum" },
  { value: "Eau de Toilette", es: "Eau de Toilette", en: "Eau de Toilette" },
  { value: "Parfum", es: "Parfum", en: "Parfum" },
  {
    value: "Extrait de Parfum",
    es: "Extrait de Parfum",
    en: "Extrait de Parfum",
  },
  { value: "Eau de Cologne", es: "Eau de Cologne", en: "Eau de Cologne" },
  { value: "Eau Fraîche", es: "Eau Fraîche", en: "Eau Fraîche" },
  { value: "Body Mist", es: "Bruma perfumada", en: "Body mist" },
] as const;

export const ownedPerfumes: CatalogPerfume[] = [
  {
    id: "rare-reef",
    name: "Rare Reef",
    brand: "Afnan",
    concentration: "Extrait de Parfum",
    size: "100 ml",
    occasion: "Everyday",
    notes: {
      top: ["blackcurrant", "orange", "citron", "mint", "coriander", "grapefruit"],
      middle: ["apricot", "basil", "rose", "violet-leaf"],
      base: ["fig", "dates", "ambrette", "amberwood"],
    },
    imageSrc: "/perfumes/afnan-rare-reef-bottle.webp",
  },
  {
    id: "club-de-nuit-intense-man",
    name: "Club de Nuit Intense Man",
    brand: "Armaf",
    concentration: "Eau de Toilette",
    size: "105 ml",
    occasion: "Evening",
    notes: {
      top: ["apple", "bergamot", "blackcurrant", "pineapple", "lemon"],
      middle: ["rose", "birch", "jasmine"],
      base: ["musk", "ambergris", "patchouli", "vanilla"],
    },
    imageSrc: "/perfumes/armaf-club-de-nuit-intense-bottle.webp",
  },
  {
    id: "ocean-breeze",
    name: "Ocean Breeze",
    brand: "",
    concentration: "Eau de Parfum",
    size: "100 ml",
    occasion: "Everyday",
    notes: {
      top: ["citrus"],
      middle: ["marine"],
      base: ["musk"],
    },
    imageSrc: "/perfumes/ocean-breeze-bottle.webp",
  },
];

export const wishlistPerfumes: CatalogPerfume[] = [
  {
    id: "supremacy-not-only-intense",
    name: "Supremacy Not Only Intense",
    brand: "Afnan",
    concentration: "Extrait de Parfum",
    size: "150 ml",
    occasion: "Formal events",
    notes: {
      top: ["bergamot", "apple", "blackcurrant"],
      middle: ["lavender", "patchouli", "oakmoss"],
      base: ["saffron", "musk", "ambergris"],
    },
    imageSrc: "/perfumes/afnan-supremacy-not-only-intense.webp",
  },
  {
    id: "hawas-ice",
    name: "Hawas Ice",
    brand: "Rasasi",
    concentration: "Eau de Parfum",
    size: "100 ml",
    occasion: "Everyday",
    notes: {
      top: ["frozen-apple", "bergamot", "lemon", "star-anise"],
      middle: ["orange-blossom", "iced-marine", "plum", "cardamom"],
      base: ["crystal-moss", "driftwood", "amber", "musk"],
    },
    imageSrc: "/perfumes/rasasi-hawas-ice-for-him.webp",
  },
  {
    id: "odyssey-mega",
    name: "Odyssey Mega",
    brand: "Armaf",
    concentration: "Eau de Parfum",
    size: "200 ml",
    occasion: "Daytime",
    notes: {
      top: ["ginger", "bergamot", "orange", "lemon", "mint"],
      middle: ["pineapple", "sage", "juniper", "geranium"],
      base: ["musk", "cedarwood", "vetiver", "tonka-bean"],
    },
    imageSrc: "/perfumes/armaf-odissey-mega.webp",
  },
  {
    id: "9-pm-night-out",
    name: "9 PM Night Out",
    brand: "Afnan",
    concentration: "Extrait de Parfum",
    size: "100 ml",
    occasion: "Evening",
    notes: {
      top: ["dragon-fruit", "bergamot", "cognac", "lavender", "apple"],
      middle: ["cardamom", "mahonial", "suede", "toffee", "cedarwood"],
      base: ["tonka-bean", "akigalawood", "ambrofix", "patchouli"],
    },
    imageSrc: "/perfumes/afnan-9-pm-night-out.webp",
  },
  {
    id: "rome-extradose",
    name: "Rome Extradose",
    brand: "Bharara",
    concentration: "Eau de Parfum",
    size: "100 ml",
    occasion: "Evening",
    notes: {
      top: ["bergamot", "lemon"],
      middle: ["fig-leaf", "white-moss", "jasmine", "green-apple"],
      base: ["capryloyl", "guaiac-wood", "sandalwood", "ambergris"],
    },
    imageSrc: "/perfumes/bharara-rome-extradose.webp",
  },
  {
    id: "dunescape",
    name: "Dunescape",
    brand: "Armaf",
    concentration: "Eau de Parfum",
    size: "100 ml",
    occasion: "Daytime",
    notes: {
      top: ["lemon", "mandarin", "bergamot", "blood-orange", "ginger-oil", "juniper", "sage"],
      middle: ["cashmeran", "ozonic", "geranium", "rose", "apple"],
      base: ["dry-amber", "musk", "sandalwood"],
    },
    imageSrc: "/perfumes/armaf-dunescape.webp",
  },
  {
    id: "odyssey-aqua",
    name: "Odyssey Aqua",
    brand: "Armaf",
    concentration: "Eau de Parfum",
    size: "200 ml",
    occasion: "Daytime",
    notes: {
      top: ["grapefruit", "orange", "artemisia"],
      middle: ["lavender", "mint"],
      base: ["cypress", "patchouli", "ambroxan"],
    },
    imageSrc: "/perfumes/armaf-odissey-aqua.webp",
  },
  {
    id: "nautica-voyage",
    name: "Nautica Voyage",
    brand: "Nautica",
    concentration: "Eau de Toilette",
    size: "100 ml",
    occasion: "Everyday",
    notes: {
      top: ["green-leaves", "apple"],
      middle: ["lotus", "mimosa", "sailcloth"],
      base: ["cedarwood", "marine", "amber", "musk"],
    },
    imageSrc: "/perfumes/nautica-voyage.webp",
  },
  {
    id: "eter-arabian-sky",
    name: "Eter Arabian Sky",
    brand: "Armaf",
    concentration: "Eau de Parfum",
    size: "100 ml",
    occasion: "Formal events",
    notes: {
      top: ["pepper", "lemon", "orange-oil", "bergamot", "grapefruit", "pineapple"],
      middle: ["lavender", "geranium", "ylang-ylang", "caramel"],
      base: ["patchouli", "vetiver", "cedarwood", "musk", "leather", "amber"],
    },
    imageSrc: "/perfumes/armaf-eter-arabian-sky.webp",
  },
  {
    id: "rayhaan-tiger",
    name: "Rayhaan Tiger",
    brand: "Rayhaan",
    concentration: "Eau de Parfum",
    size: "100 ml",
    occasion: "Date night",
    notes: {
      top: ["nutmeg", "clove", "lemon"],
      middle: ["rose", "davana", "milk", "lactonic"],
      base: ["labdanum", "patchouli", "frankincense", "amber"],
    },
    imageSrc: "/perfumes/rayhaan-tiger.webp",
  },
  {
    id: "club-de-nuit-iconic",
    name: "Club de Nuit Iconic",
    brand: "Armaf",
    concentration: "Eau de Parfum",
    size: "200 ml",
    occasion: "Special occasions",
    notes: {
      top: ["grapefruit", "lemon", "mint", "pink-pepper", "coriander"],
      middle: ["ginger", "nutmeg", "jasmine", "melon"],
      base: ["incense", "amber", "cedarwood", "sandalwood", "patchouli", "labdanum", "woody-notes"],
    },
    imageSrc: "/perfumes/armaf-club-de-nuit-iconic.webp",
  },
];

export const seededPerfumes: StoredPerfume[] = [
  ...ownedPerfumes.map(({ imageSrc, ...perfume }) => ({
    ...perfume,
    notes: clonePerfumeNotes(perfume.notes),
    image: imageSrc,
    list: "owned" as const,
  })),
  ...wishlistPerfumes.map(({ imageSrc, ...perfume }) => ({
    ...perfume,
    notes: clonePerfumeNotes(perfume.notes),
    image: imageSrc,
    list: "wishlist" as const,
  })),
];
