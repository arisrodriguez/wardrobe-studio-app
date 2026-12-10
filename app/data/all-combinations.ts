import workbook from "./all-combinations.json";
import { garments, type Outfit } from "./mock-wardrobe";

type WorkbookRow = [string, string, string, string, string, string, string, string, string, string, string, string];

export type AllCombination = Outfit & {
  outerwearId: string | null;
  sleeves: string;
  style: string;
};

const garmentIds: Record<string, Record<string, string>> = {
  outerwear: {
    "Blazer negro Zara": "blazer-black-zara",
    "Chaqueta negra": "jacket-black",
  },
  shirts: {
    Blanca: "shirt-white",
    Negra: "shirt-black",
    "Gris claro": "shirt-light-gray",
    "Gris oscuro / Charcoal (nueva)": "shirt-dark-gray",
    "Gris con rayas blancas finas": "shirt-striped",
    "Azul navy": "shirt-navy",
    "Celeste pastel": "shirt-sky",
    "Rosado pastel": "shirt-pink",
    Beige: "shirt-beige",
    "Vino / burgundy": "shirt-burgundy",
    "Verde oliva (nueva)": "shirt-olive",
    "Cuadros pequeños blanco/gris/negro": "shirt-plaid",
  },
  trousers: {
    Negro: "pants-black",
    "Gris oscuro": "pants-dark-gray",
    "Gris claro": "pants-light-gray",
    "Azul navy": "pants-navy",
    "Beige / cream (nuevo)": "pants-beige-cream",
  },
  belts: {
    Negra: "belt-black",
    Marrón: "belt-brown",
  },
  shoes: {
    "Mr. Jones negro": "shoes-mr-jones-black",
    "Mr. Jones caramelo": "shoes-mr-jones-caramel",
  },
  watches: { "Apple Watch": "watch-apple" },
  chains: { "Plateada (opcional)": "chain-silver" },
  rings: { "2 plateados, uno en cada mano": "rings-silver" },
  bracelets: {
    "Gris/plateada": "bracelet-gray-silver",
    "Negra de cuentas": "bracelet-black-beads",
    "Piedras café": "bracelet-brown-stones",
  },
};

const socksByName: Record<string, string> = {
  "Azul navy u oscuro": "Navy or dark",
  "Beige, taupe o marrón claro": "Beige, taupe or light brown",
  "Gris medio u oscuro": "Medium or dark gray",
  "Gris oscuro o negro": "Dark gray or black",
  Negro: "Black",
};

const formalityByStyle: Record<string, Outfit["formality"]> = {
  "Formal / oficina": "Formal",
  "Oficina relajada": "Casual",
  "Smart casual / oficina": "Smart casual",
};

function isWorkbookRow(value: unknown): value is WorkbookRow {
  return Array.isArray(value) && value.length === 12 && value.every((cell) => typeof cell === "string");
}

function getGarmentId(name: string, ids: Record<string, string>) {
  const id = ids[name];
  if (!id) throw new Error(`Unknown garment in all-combinations workbook: "${name}"`);
  if (!garments.some((garment) => garment.id === id)) throw new Error(`Missing garment "${id}" from the wardrobe inventory`);
  return id;
}

const expectedColumns = ["Capa superior", "Camisa", "Pantalón", "Correa", "Zapatos", "Medias recomendadas", "Reloj", "Cadena", "Anillos", "Pulsera recomendada", "Mangas", "Estilo"];
if (JSON.stringify(workbook.columns) !== JSON.stringify(expectedColumns)) throw new Error("Unexpected columns in all-combinations workbook data");

const rawRows: unknown[] = workbook.rows;
const rows: WorkbookRow[] = rawRows.filter(isWorkbookRow);
if (rows.length !== rawRows.length) throw new Error("Invalid row in all-combinations workbook data");

export const allCombinations: AllCombination[] = rows.map((row, index) => {
  const [outerwear, shirt, trousers, belt, shoes, socks, watch, chain, rings, bracelet, sleeves, style] = row;
  const outerwearId = outerwear === "Sin capa" ? null : getGarmentId(outerwear, garmentIds.outerwear);
  const socksRecommendation = socksByName[socks];
  const formality = formalityByStyle[style];
  if (!socksRecommendation) throw new Error(`Unknown socks recommendation in workbook: "${socks}"`);
  if (!formality) throw new Error(`Unknown combination style in workbook: "${style}"`);
  if (chain !== "Plateada (opcional)") throw new Error(`Unknown optional chain in workbook: "${chain}"`);

  return {
    id: `all-${String(index + 1).padStart(3, "0")}`,
    name: `All combination ${index + 1}`,
    occasion: "Work",
    formality,
    status: "Recommended",
    favorite: false,
    outerwearId,
    garmentIds: [
      ...(outerwearId ? [outerwearId] : []),
      getGarmentId(shirt, garmentIds.shirts),
      getGarmentId(trousers, garmentIds.trousers),
      getGarmentId(belt, garmentIds.belts),
      getGarmentId(shoes, garmentIds.shoes),
      getGarmentId(watch, garmentIds.watches),
      getGarmentId(rings, garmentIds.rings),
      getGarmentId(bracelet, garmentIds.bracelets),
    ],
    optionalGarmentIds: chain === "Plateada (opcional)" ? [getGarmentId(chain, garmentIds.chains)] : [],
    socksRecommendation,
    sleeves,
    style,
    notes: style,
  };
});

