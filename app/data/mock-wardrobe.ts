export type GarmentCategory =
  | "Shirts"
  | "Pants"
  | "Blazers"
  | "Jackets"
  | "Shoes"
  | "Belts"
  | "Accessories";

export type Garment = {
  id: string;
  name: string;
  category: GarmentCategory;
  color: string;
  tone: string;
  quantity: number;
  brand?: string;
  itemType?: string;
  notes?: string;
  status: "Available" | "Archived";
};

export type OutfitStatus = "Active" | "Inactive" | "Draft" | "Recommended";

export type Outfit = {
  id: string;
  name: string;
  occasion: string;
  formality: "Casual" | "Smart casual" | "Formal";
  status: OutfitStatus;
  favorite: boolean;
  garmentIds: string[];
  optionalGarmentIds: string[];
  socksRecommendation: string;
  notes: string;
};

export const garments: Garment[] = [
  { id: "shirt-white", name: "White shirt", category: "Shirts", color: "White", tone: "#edeae2", quantity: 1, notes: "Una sola camisa blanca", status: "Available" },
  { id: "shirt-black", name: "Black shirt", category: "Shirts", color: "Black", tone: "#292929", quantity: 1, notes: "Camisa negra vigente", status: "Available" },
  { id: "shirt-light-gray", name: "Light gray shirt", category: "Shirts", color: "Light gray", tone: "#c5c6c3", quantity: 1, status: "Available" },
  { id: "shirt-dark-gray", name: "Dark gray / charcoal shirt", category: "Shirts", color: "Dark gray / Charcoal", tone: "#686a6b", quantity: 1, notes: "Nueva incorporación", status: "Available" },
  { id: "shirt-striped", name: "Fine white-striped gray shirt", category: "Shirts", color: "Gray / white stripes", tone: "#c6c9c8", quantity: 1, status: "Available" },
  { id: "shirt-navy", name: "Navy shirt", category: "Shirts", color: "Navy", tone: "#354153", quantity: 1, status: "Available" },
  { id: "shirt-sky", name: "Pastel blue shirt", category: "Shirts", color: "Pastel blue", tone: "#b8d0dc", quantity: 1, status: "Available" },
  { id: "shirt-pink", name: "Pastel pink shirt", category: "Shirts", color: "Pastel pink", tone: "#dbb7b8", quantity: 1, status: "Available" },
  { id: "shirt-beige", name: "Beige shirt", category: "Shirts", color: "Beige", tone: "#c7b89e", quantity: 1, status: "Available" },
  { id: "shirt-burgundy", name: "Burgundy shirt", category: "Shirts", color: "Burgundy", tone: "#7b4b50", quantity: 1, status: "Available" },
  { id: "shirt-olive", name: "Olive green shirt", category: "Shirts", color: "Olive green", tone: "#777866", quantity: 1, notes: "Nueva incorporación", status: "Available" },
  { id: "shirt-plaid", name: "Small-check shirt", category: "Shirts", color: "White / gray / black", tone: "#d8d6cf", quantity: 1, status: "Available" },
  { id: "pants-black", name: "Black trousers", category: "Pants", color: "Black", tone: "#343536", quantity: 3, status: "Available" },
  { id: "pants-dark-gray", name: "Dark gray trousers", category: "Pants", color: "Dark gray", tone: "#55575a", quantity: 1, status: "Available" },
  { id: "pants-light-gray", name: "Light gray trousers", category: "Pants", color: "Light gray", tone: "#a9aaa8", quantity: 1, status: "Available" },
  { id: "pants-navy", name: "Navy trousers", category: "Pants", color: "Navy", tone: "#303a48", quantity: 1, status: "Available" },
  { id: "pants-beige-cream", name: "Beige / cream trousers", category: "Pants", color: "Beige / cream", tone: "#d1c5ae", quantity: 1, notes: "Nueva incorporación", status: "Available" },
  { id: "blazer-black-zara", name: "Black Zara blazer", category: "Blazers", color: "Black", tone: "#303133", quantity: 1, brand: "Zara", itemType: "Blazer", status: "Available" },
  { id: "jacket-black", name: "Black jacket", category: "Jackets", color: "Black", tone: "#454647", quantity: 1, itemType: "Chaqueta", status: "Available" },
  { id: "shoes-mr-jones-black", name: "Mr. Jones black shoes", category: "Shoes", color: "Black", tone: "#292929", quantity: 1, notes: "Con cordones", status: "Available" },
  { id: "shoes-mr-jones-caramel", name: "Mr. Jones caramel shoes", category: "Shoes", color: "Caramel", tone: "#9a6844", quantity: 1, notes: "Con cordones", status: "Available" },
  { id: "belt-black", name: "Black belt", category: "Belts", color: "Black", tone: "#343434", quantity: 1, notes: "Para zapatos negros", status: "Available" },
  { id: "belt-brown", name: "Brown belt", category: "Belts", color: "Brown", tone: "#76543d", quantity: 1, notes: "Para zapatos caramelo", status: "Available" },
  { id: "watch-apple", name: "Apple Watch", category: "Accessories", color: "Silver / gray", tone: "#aaaead", quantity: 1, itemType: "Watch", status: "Available" },
  { id: "chain-silver", name: "Silver chain", category: "Accessories", color: "Silver", tone: "#bec1be", quantity: 1, itemType: "Chain", status: "Available" },
  { id: "bracelet-gray-silver", name: "Gray / silver bracelet", category: "Accessories", color: "Gray / silver", tone: "#999e9b", quantity: 1, itemType: "Bracelet", status: "Available" },
  { id: "bracelet-black-beads", name: "Black beaded bracelet", category: "Accessories", color: "Black", tone: "#303030", quantity: 1, itemType: "Bracelet", status: "Available" },
  { id: "bracelet-brown-stones", name: "Brown stone bracelet", category: "Accessories", color: "Brown", tone: "#806550", quantity: 1, itemType: "Bracelet", status: "Available" },
  { id: "rings-silver", name: "Silver rings", category: "Accessories", color: "Silver", tone: "#aaaead", quantity: 2, itemType: "Rings", notes: "Uno en cada mano", status: "Available" },
];

export const outfits: Outfit[] = [
  { id: "outfit-1", name: "Formal office 01", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-white", "pants-navy", "belt-black", "shoes-mr-jones-black", "watch-apple", "rings-silver", "bracelet-gray-silver"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Navy or dark", notes: "Ranking 1 — Mejores combinaciones" },
  { id: "outfit-2", name: "Formal office 02", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-sky", "pants-light-gray", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Medium or dark gray", notes: "Ranking 2 — Mejores combinaciones" },
  { id: "outfit-3", name: "Smart casual office 03", occasion: "Work", formality: "Smart casual", status: "Recommended", favorite: false, garmentIds: ["jacket-black", "shirt-olive", "pants-beige-cream", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Beige, taupe or light brown", notes: "Ranking 3 — Mejores combinaciones" },
  { id: "outfit-4", name: "Formal office 04", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-dark-gray", "pants-light-gray", "belt-black", "shoes-mr-jones-black", "watch-apple", "rings-silver", "bracelet-black-beads"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Medium or dark gray", notes: "Ranking 4 — Mejores combinaciones" },
  { id: "outfit-5", name: "Formal office 05", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-burgundy", "pants-dark-gray", "belt-black", "shoes-mr-jones-black", "watch-apple", "rings-silver", "bracelet-black-beads"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Dark gray or black", notes: "Ranking 5 — Mejores combinaciones" },
  { id: "outfit-6", name: "Smart casual office 06", occasion: "Work", formality: "Smart casual", status: "Recommended", favorite: false, garmentIds: ["jacket-black", "shirt-beige", "pants-navy", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Navy or dark", notes: "Ranking 6 — Mejores combinaciones" },
  { id: "outfit-7", name: "Formal office 07", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-black", "pants-light-gray", "belt-black", "shoes-mr-jones-black", "watch-apple", "rings-silver", "bracelet-black-beads"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Medium or dark gray", notes: "Ranking 7 — Mejores combinaciones" },
  { id: "outfit-8", name: "Smart casual office 08", occasion: "Work", formality: "Smart casual", status: "Recommended", favorite: false, garmentIds: ["jacket-black", "shirt-olive", "pants-light-gray", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Medium or dark gray", notes: "Ranking 8 — Mejores combinaciones" },
  { id: "outfit-9", name: "Formal office 09", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-white", "pants-beige-cream", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Beige, taupe or light brown", notes: "Ranking 9 — Mejores combinaciones" },
  { id: "outfit-10", name: "Smart casual office 10", occasion: "Work", formality: "Smart casual", status: "Recommended", favorite: false, garmentIds: ["jacket-black", "shirt-striped", "pants-dark-gray", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Dark gray or black", notes: "Ranking 10 — Mejores combinaciones" },
  { id: "outfit-11", name: "Formal office 11", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-pink", "pants-dark-gray", "belt-brown", "shoes-mr-jones-caramel", "watch-apple", "rings-silver", "bracelet-brown-stones"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Dark gray or black", notes: "Ranking 11 — Mejores combinaciones" },
  { id: "outfit-12", name: "Formal office 12", occasion: "Work", formality: "Formal", status: "Recommended", favorite: false, garmentIds: ["blazer-black-zara", "shirt-navy", "pants-beige-cream", "belt-black", "shoes-mr-jones-black", "watch-apple", "rings-silver", "bracelet-black-beads"], optionalGarmentIds: ["chain-silver"], socksRecommendation: "Beige, taupe or light brown", notes: "Ranking 12 — Mejores combinaciones" },
];
