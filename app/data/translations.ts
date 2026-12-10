import type { Garment, GarmentCategory, Outfit, OutfitStatus } from "./mock-wardrobe";

export type Language = "es" | "en";

const es = {
  overview: "Resumen",
  wardrobe: "Mi armario",
  outfits: "Combinaciones",
  builder: "Crear combinación",
  privateWardrobe: "Armario personal",
  account: "Cuenta",
  guestUser: "Usuario",
  signOut: "Salir",
  authenticationRequired: "El inicio de sesión no está configurado.",
  overviewEyebrow: "Tu espacio personal",
  overviewTitle: "Tu armario, en orden.",
  buildOutfit: "Crear combinación",
  garments: "Prendas y accesorios",
  savedOutfits: "Combinaciones recomendadas",
  activeOutfits: "Combinaciones activas",
  favorites: "Favoritas",
  recentlyAdded: "Prendas del armario",
  viewAll: "Ver todo",
  readyToWear: "Listas para usar",
  curatedPicks: "Selección personal",
  collection: "Inventario actual",
  wardrobeTitle: "Mi armario",
  addGarment: "Añadir prenda",
  searchGarments: "Buscar nombre, color, categoría, marca…",
  all: "Todas",
  searchOutfits: "Buscar combinaciones",
  allOccasions: "Todas las ocasiones",
  event: "Evento",
  casual: "Casual",
  dinner: "Cena",
  work: "Oficina",
  noGarments: "No se encontraron prendas",
  adjustSearch: "Prueba con otro nombre, color o categoría.",
  cancel: "Cancelar",
  saveGarment: "Guardar prenda",
  saveChanges: "Guardar cambios",
  edit: "Editar",
  delete: "Eliminar",
  editGarment: "Editar prenda",
  editOutfit: "Editar combinación",
  confirmDelete: "¿Eliminar este elemento?",
  confirmDeleteGarment: "Esta prenda se quitará del armario y de las combinaciones que la usan.",
  confirmDeleteOutfit: "Esta combinación se eliminará del armario.",
  confirm: "Sí, eliminar",
  quantity: "Cantidad",
  illustrationColor: "Color de ilustración",
  status: "Estado",
  notesHint: "Añade detalles útiles sobre esta prenda o combinación.",
  selectGarments: "Prendas incluidas",
  noGarmentsSelected: "Selecciona al menos una prenda.",
  persistenceWarning: "No se pudieron guardar los cambios en este navegador.",
  alsoIncludes: "También incluye",
  name: "Nombre",
  category: "Categoría",
  brand: "Marca",
  color: "Color",
  notes: "Notas",
  optional: "Opcional",
  outfit: "Combinación",
  combinations: "Recomendaciones",
  markInactive: "Marcar inactiva",
  markActive: "Marcar activa",
  create: "Crear",
  builderTitle: "Creador de combinaciones",
  reset: "Reiniciar",
  livePreview: "Vista previa",
  untitledOutfit: "Combinación sin nombre",
  draft: "Borrador",
  pieces: "Prendas",
  shirt: "Camisa",
  trousers: "Pantalón",
  jacket: "Chaqueta",
  shoes: "Zapatos",
  belt: "Correa",
  socks: "Medias",
  accessory: "Accesorio",
  occasion: "Ocasión",
  formality: "Formalidad",
  smartCasual: "Smart casual",
  formal: "Formal",
  saveOutfit: "Guardar combinación",
  savedSession: "Combinación guardada en esta sesión",
  chooseGarment: "Selecciona una prenda",
  colorLabel: "Color",
  statusActive: "Activa",
  statusInactive: "Inactiva",
  statusRecommended: "Recomendada",
  available: "Disponible",
  allStatus: "Todas",
  savedCount: "combinaciones guardadas",
  recentCount: "registradas en el armario",
  categoryShirts: "Camisas",
  categoryPants: "Pantalones",
  categoryBlazers: "Blazers",
  categoryJackets: "Chaquetas",
  categoryShoes: "Zapatos",
  categoryBelts: "Correas",
  categoryAccessories: "Accesorios",
  outerwear: "Capa superior",
  watch: "Reloj",
  bracelet: "Pulsera",
  chain: "Cadena",
  rings: "Anillos",
  itemDetails: "Detalles",
  unit: "unidad",
  itemUnits: "unidades",
  viewGarmentDetails: "Ver detalles",
  closeGarmentDetails: "Cerrar detalles",
  outfitDetails: "Ver detalles",
  hideOutfitDetails: "Ocultar detalles",
  outfitDetailTitle: "Detalle de combinación",
  closeDetails: "Cerrar detalles",
  selectedItems: "Prendas de la combinación",
  optionalChain: "Cadena plateada (opcional)",
  recommendedSocks: "Medias recomendadas",
  rank: "Ranking",
  inventoryCount: "en el armario",
  itemType: "tipo de artículo",
  itemTypes: "tipos de artículo",
  noFavorites: "Sin favoritas registradas",
  navyDark: "Azul navy u oscuro",
  mediumDarkGray: "Gris medio u oscuro",
  beigeTaupeLightBrown: "Beige, taupe o marrón claro",
  darkGrayBlack: "Gris oscuro o negro",
  blackSocks: "Negro",
  combinationViews: "Vistas de combinaciones",
  bestCombinations: "Mejores combinaciones",
  allCombinations: "Todas las combinaciones",
  combinationCount: "combinaciones",
  allCombinationsIntro: "Explora las combinaciones posibles registradas para tu armario.",
  searchAllCombinations: "Buscar prenda, color o accesorio",
  filterOuterwear: "Capa superior",
  allOuterwear: "Todas las capas",
  noOuterwear: "Sin capa",
  filterStyle: "Estilo",
  allStyles: "Todos los estilos",
  formalOffice: "Formal / oficina",
  relaxedOffice: "Oficina relajada",
  smartCasualOffice: "Smart casual / oficina",
  sleeves: "Mangas",
  regularSleeves: "Normales",
  rolledSleeves: "Remangadas a antebrazo",
  page: "Página",
  of: "de",
  previousPage: "Anterior",
  nextPage: "Siguiente",
  pagination: "Paginación de combinaciones",
  noCombinations: "No se encontraron combinaciones",
  adjustCombinationSearch: "Cambia la búsqueda o los filtros para ver más resultados.",
  favoriteGarmentsSection: "Prendas favoritas",
  favoriteOutfitsSection: "Combinaciones favoritas",
  emptyFavoritesTitle: "Aún no tienes favoritas",
  emptyFavoritesDescription: "Marca con el corazón las prendas y combinaciones que quieras guardar aquí.",
  addFavorite: "Añadir a favoritas",
  removeFavorite: "Quitar de favoritas",
  favoriteGarmentCount: "prendas",
  favoriteOutfitCount: "combinaciones",
  favoriteGarmentSingular: "prenda",
  favoriteOutfitSingular: "combinación",
  browseWardrobe: "Ver mi armario",
  browseOutfits: "Ver combinaciones",
} as const;

const en: Record<keyof typeof es, string> = {
  overview: "Overview",
  wardrobe: "My Wardrobe",
  outfits: "Outfits",
  builder: "Outfit Builder",
  privateWardrobe: "Private wardrobe",
  account: "Account",
  guestUser: "Guest user",
  signOut: "Sign out",
  authenticationRequired: "Sign-in is not configured.",
  overviewEyebrow: "Your personal space",
  overviewTitle: "Your wardrobe, organized.",
  buildOutfit: "Build an outfit",
  garments: "Garments and accessories",
  savedOutfits: "Recommended outfits",
  activeOutfits: "Active outfits",
  favorites: "Favorites",
  recentlyAdded: "Wardrobe items",
  viewAll: "View all",
  readyToWear: "Ready to wear",
  curatedPicks: "Curated picks",
  collection: "Current inventory",
  wardrobeTitle: "My Wardrobe",
  addGarment: "Add garment",
  searchGarments: "Search name, color, category, brand…",
  all: "All",
  searchOutfits: "Search outfits",
  allOccasions: "All occasions",
  event: "Event",
  casual: "Casual",
  dinner: "Dinner",
  work: "Office",
  noGarments: "No garments found",
  adjustSearch: "Try another name, color or category.",
  cancel: "Cancel",
  saveGarment: "Save garment",
  saveChanges: "Save changes",
  edit: "Edit",
  delete: "Delete",
  editGarment: "Edit garment",
  editOutfit: "Edit combination",
  confirmDelete: "Delete this item?",
  confirmDeleteGarment: "This garment will be removed from your wardrobe and from combinations that use it.",
  confirmDeleteOutfit: "This combination will be removed from your wardrobe.",
  confirm: "Yes, delete",
  quantity: "Quantity",
  illustrationColor: "Illustration color",
  status: "Status",
  notesHint: "Add useful details about this garment or combination.",
  selectGarments: "Included garments",
  noGarmentsSelected: "Select at least one garment.",
  persistenceWarning: "Changes could not be saved in this browser.",
  alsoIncludes: "Also includes",
  name: "Name",
  category: "Category",
  brand: "Brand",
  color: "Color",
  notes: "Notes",
  optional: "Optional",
  outfit: "Outfit",
  combinations: "Recommendations",
  markInactive: "Mark inactive",
  markActive: "Mark active",
  create: "Create",
  builderTitle: "Outfit Builder",
  reset: "Reset",
  livePreview: "Live preview",
  untitledOutfit: "Untitled outfit",
  draft: "Draft",
  pieces: "Pieces",
  shirt: "Shirt",
  trousers: "Trousers",
  jacket: "Jacket",
  shoes: "Shoes",
  belt: "Belt",
  socks: "Socks",
  accessory: "Accessory",
  occasion: "Occasion",
  formality: "Formality",
  smartCasual: "Smart casual",
  formal: "Formal",
  saveOutfit: "Save outfit",
  savedSession: "Outfit saved for this session",
  chooseGarment: "Choose a garment",
  colorLabel: "Color",
  statusActive: "Active",
  statusInactive: "Inactive",
  statusRecommended: "Recommended",
  available: "Available",
  allStatus: "All",
  savedCount: "saved outfits",
  recentCount: "listed in the workbook",
  categoryShirts: "Shirts",
  categoryPants: "Trousers",
  categoryBlazers: "Blazers",
  categoryJackets: "Jackets",
  categoryShoes: "Shoes",
  categoryBelts: "Belts",
  categoryAccessories: "Accessories",
  outerwear: "Blazer or jacket",
  watch: "Watch",
  bracelet: "Bracelet",
  chain: "Chain",
  rings: "Rings",
  itemDetails: "Details",
  unit: "unit",
  itemUnits: "units",
  viewGarmentDetails: "View details",
  closeGarmentDetails: "Close details",
  outfitDetails: "View details",
  hideOutfitDetails: "Hide details",
  outfitDetailTitle: "Outfit details",
  closeDetails: "Close details",
  selectedItems: "Outfit garments",
  optionalChain: "Silver chain (optional)",
  recommendedSocks: "Recommended socks",
  rank: "Rank",
  inventoryCount: "in wardrobe",
  itemType: "item type",
  itemTypes: "item types",
  noFavorites: "No favorites recorded",
  navyDark: "Navy or dark",
  mediumDarkGray: "Medium or dark gray",
  beigeTaupeLightBrown: "Beige, taupe or light brown",
  darkGrayBlack: "Dark gray or black",
  blackSocks: "Black",
  combinationViews: "Combination views",
  bestCombinations: "Best combinations",
  allCombinations: "All combinations",
  combinationCount: "combinations",
  allCombinationsIntro: "Explore the possible combinations listed for your wardrobe.",
  searchAllCombinations: "Search garment, color or accessory",
  filterOuterwear: "Outerwear",
  allOuterwear: "All outerwear",
  noOuterwear: "No outerwear",
  filterStyle: "Style",
  allStyles: "All styles",
  formalOffice: "Formal office",
  relaxedOffice: "Relaxed office",
  smartCasualOffice: "Smart casual office",
  sleeves: "Sleeves",
  regularSleeves: "Regular",
  rolledSleeves: "Rolled to forearms",
  page: "Page",
  of: "of",
  previousPage: "Previous",
  nextPage: "Next",
  pagination: "Combination pagination",
  noCombinations: "No combinations found",
  adjustCombinationSearch: "Change the search or filters to see more results.",
  favoriteGarmentsSection: "Favorite garments",
  favoriteOutfitsSection: "Favorite outfits",
  emptyFavoritesTitle: "No favorites yet",
  emptyFavoritesDescription: "Tap the heart on garments and outfits to keep them here.",
  addFavorite: "Add to favorites",
  removeFavorite: "Remove from favorites",
  favoriteGarmentCount: "garments",
  favoriteOutfitCount: "outfits",
  favoriteGarmentSingular: "garment",
  favoriteOutfitSingular: "outfit",
  browseWardrobe: "Browse wardrobe",
  browseOutfits: "Browse outfits",
};

const garmentNames: Record<string, { es: string; en: string }> = {
  "shirt-white": { es: "Camisa blanca", en: "White shirt" },
  "shirt-black": { es: "Camisa negra", en: "Black shirt" },
  "shirt-light-gray": { es: "Camisa gris claro", en: "Light gray shirt" },
  "shirt-dark-gray": { es: "Camisa gris oscuro / Charcoal", en: "Dark gray / charcoal shirt" },
  "shirt-striped": { es: "Camisa gris con rayas blancas finas", en: "Fine white-striped gray shirt" },
  "shirt-navy": { es: "Camisa azul navy", en: "Navy shirt" },
  "shirt-sky": { es: "Camisa celeste / azul pastel", en: "Pastel blue shirt" },
  "shirt-pink": { es: "Camisa rosado pastel", en: "Pastel pink shirt" },
  "shirt-beige": { es: "Camisa beige", en: "Beige shirt" },
  "shirt-burgundy": { es: "Camisa vino / burgundy", en: "Burgundy shirt" },
  "shirt-olive": { es: "Camisa verde oliva", en: "Olive green shirt" },
  "shirt-plaid": { es: "Camisa de cuadros pequeños blanco/gris/negro", en: "Small-check shirt" },
  "pants-black": { es: "Pantalón negro", en: "Black trousers" },
  "pants-dark-gray": { es: "Pantalón gris oscuro", en: "Dark gray trousers" },
  "pants-light-gray": { es: "Pantalón gris claro", en: "Light gray trousers" },
  "pants-navy": { es: "Pantalón azul navy", en: "Navy trousers" },
  "pants-beige-cream": { es: "Pantalón beige / cream", en: "Beige / cream trousers" },
  "blazer-black-zara": { es: "Blazer negro Zara", en: "Black Zara blazer" },
  "jacket-black": { es: "Chaqueta negra", en: "Black jacket" },
  "shoes-mr-jones-black": { es: "Zapatos Mr. Jones negros", en: "Mr. Jones black shoes" },
  "shoes-mr-jones-caramel": { es: "Zapatos Mr. Jones caramelo", en: "Mr. Jones caramel shoes" },
  "belt-black": { es: "Correa negra", en: "Black belt" },
  "belt-brown": { es: "Correa marrón", en: "Brown belt" },
  "watch-apple": { es: "Apple Watch", en: "Apple Watch" },
  "chain-silver": { es: "Cadena plateada", en: "Silver chain" },
  "bracelet-gray-silver": { es: "Pulsera gris/plateada", en: "Gray / silver bracelet" },
  "bracelet-black-beads": { es: "Pulsera negra de cuentas", en: "Black beaded bracelet" },
  "bracelet-brown-stones": { es: "Pulsera de piedras café", en: "Brown stone bracelet" },
  "rings-silver": { es: "Anillos plateados", en: "Silver rings" },
};

const compactGarmentNames: Record<string, { es: string; en: string }> = {
  "shirt-white": { es: "Camisa blanca", en: "White shirt" },
  "shirt-black": { es: "Camisa negra", en: "Black shirt" },
  "shirt-light-gray": { es: "Camisa gris claro", en: "Light gray shirt" },
  "shirt-dark-gray": { es: "Camisa charcoal", en: "Charcoal shirt" },
  "shirt-striped": { es: "Camisa a rayas", en: "Striped shirt" },
  "shirt-navy": { es: "Camisa navy", en: "Navy shirt" },
  "shirt-sky": { es: "Camisa celeste", en: "Light blue shirt" },
  "shirt-pink": { es: "Camisa rosa", en: "Pink shirt" },
  "shirt-beige": { es: "Camisa beige", en: "Beige shirt" },
  "shirt-burgundy": { es: "Camisa vino", en: "Burgundy shirt" },
  "shirt-olive": { es: "Camisa oliva", en: "Olive shirt" },
  "shirt-plaid": { es: "Camisa de cuadros", en: "Plaid shirt" },
  "pants-black": { es: "Pantalón negro", en: "Black trousers" },
  "pants-dark-gray": { es: "Pantalón gris oscuro", en: "Dark gray trousers" },
  "pants-light-gray": { es: "Pantalón gris claro", en: "Light gray trousers" },
  "pants-navy": { es: "Pantalón navy", en: "Navy trousers" },
  "pants-beige-cream": { es: "Pantalón beige", en: "Beige trousers" },
  "blazer-black-zara": { es: "Blazer negro", en: "Black blazer" },
  "jacket-black": { es: "Chaqueta negra", en: "Black jacket" },
  "shoes-mr-jones-black": { es: "Zapatos negros", en: "Black shoes" },
  "shoes-mr-jones-caramel": { es: "Zapatos caramelo", en: "Caramel shoes" },
  "belt-black": { es: "Correa negra", en: "Black belt" },
  "belt-brown": { es: "Correa marrón", en: "Brown belt" },
  "watch-apple": { es: "Apple Watch", en: "Apple Watch" },
  "chain-silver": { es: "Cadena plateada", en: "Silver chain" },
  "bracelet-gray-silver": { es: "Pulsera plateada", en: "Silver bracelet" },
  "bracelet-black-beads": { es: "Pulsera negra", en: "Black bracelet" },
  "bracelet-brown-stones": { es: "Pulsera café", en: "Brown bracelet" },
  "rings-silver": { es: "Anillos plateados", en: "Silver rings" },
};

const colors: Record<string, string> = {
  White: "Blanco",
  Black: "Negro",
  "Light gray": "Gris claro",
  "Dark gray": "Gris oscuro",
  "Dark gray / Charcoal": "Gris oscuro / Charcoal",
  "Gray / white stripes": "Gris con rayas blancas",
  Navy: "Azul navy",
  "Pastel blue": "Celeste / azul pastel",
  "Pastel pink": "Rosado pastel",
  Beige: "Beige",
  Burgundy: "Vino / burgundy",
  "Olive green": "Verde oliva",
  "White / gray / black": "Blanco / gris / negro",
  "Beige / cream": "Beige / cream",
  Caramel: "Caramelo",
  Brown: "Marrón",
  "Silver / gray": "Gris/plateado",
  Silver: "Plateado",
  "Gray / silver": "Gris/plateado",
};

const categoryKeys: Record<GarmentCategory, keyof typeof es> = {
  Shirts: "categoryShirts",
  Pants: "categoryPants",
  Blazers: "categoryBlazers",
  Jackets: "categoryJackets",
  Shoes: "categoryShoes",
  Belts: "categoryBelts",
  Accessories: "categoryAccessories",
};

const statusKeys: Record<OutfitStatus, keyof typeof es> = {
  Active: "statusActive",
  Inactive: "statusInactive",
  Draft: "draft",
  Recommended: "statusRecommended",
};

const outfitNames: Record<string, { es: string; en: string }> = {
  "outfit-1": { es: "Oficina formal 01", en: "Formal office 01" },
  "outfit-2": { es: "Oficina formal 02", en: "Formal office 02" },
  "outfit-3": { es: "Oficina smart casual 03", en: "Smart casual office 03" },
  "outfit-4": { es: "Oficina formal 04", en: "Formal office 04" },
  "outfit-5": { es: "Oficina formal 05", en: "Formal office 05" },
  "outfit-6": { es: "Oficina smart casual 06", en: "Smart casual office 06" },
  "outfit-7": { es: "Oficina formal 07", en: "Formal office 07" },
  "outfit-8": { es: "Oficina smart casual 08", en: "Smart casual office 08" },
  "outfit-9": { es: "Oficina formal 09", en: "Formal office 09" },
  "outfit-10": { es: "Oficina smart casual 10", en: "Smart casual office 10" },
  "outfit-11": { es: "Oficina formal 11", en: "Formal office 11" },
  "outfit-12": { es: "Oficina formal 12", en: "Formal office 12" },
};

const noteTranslations: Record<string, string> = {
  "Una sola camisa blanca": "One white shirt only",
  "Camisa negra vigente": "Current black shirt",
  "Nueva incorporación": "Recently added",
  "Con cordones": "Lace-up",
  "Para zapatos negros": "For black shoes",
  "Para zapatos caramelo": "For caramel shoes",
  "Uno en cada mano": "One on each hand",
};

const socksKeys: Record<string, keyof typeof es> = {
  "Navy or dark": "navyDark",
  "Medium or dark gray": "mediumDarkGray",
  "Beige, taupe or light brown": "beigeTaupeLightBrown",
  "Dark gray or black": "darkGrayBlack",
  Black: "blackSocks",
};

export function translate(language: Language, key: keyof typeof es) {
  return (language === "es" ? es : en)[key];
}

export function quantityLabel(quantity: number, language: Language) {
  const unitKey = quantity === 1 ? "unit" : "itemUnits";
  return `${quantity} ${translate(language, unitKey)}`;
}

export function itemTypeCountLabel(count: number, language: Language) {
  const key = count === 1 ? "itemType" : "itemTypes";
  return `${count} ${translate(language, key)}`;
}

export function garmentName(garment: Garment, language: Language) {
  const translated = garmentNames[garment.id];
  return translated && garment.name === translated.en ? translated[language] : garment.name;
}

export function garmentShortName(garment: Garment, language: Language) {
  const translated = compactGarmentNames[garment.id];
  const originalName = garmentNames[garment.id];
  return translated && originalName && garment.name === originalName.en
    ? translated[language]
    : garmentName(garment, language);
}

export function garmentColor(garment: Garment, language: Language) {
  return language === "es" ? colors[garment.color] ?? garment.color : garment.color;
}

export function garmentNote(garment: Garment, language: Language) {
  if (!garment.notes || language === "es") return garment.notes;
  return noteTranslations[garment.notes] ?? garment.notes;
}

export function itemTypeName(itemType: string | undefined, language: Language) {
  if (!itemType) return undefined;
  if (language === "en") return itemType;
  const types: Record<string, string> = {
    Watch: "Reloj",
    Chain: "Cadena",
    Bracelet: "Pulsera",
    Rings: "Anillos",
    Blazer: "Blazer",
    Chaqueta: "Chaqueta",
  };
  return types[itemType] ?? itemType;
}

export function categoryName(category: GarmentCategory, language: Language) {
  return translate(language, categoryKeys[category]);
}

export function outfitName(outfit: Outfit, language: Language) {
  if (outfit.id.startsWith("all-")) return `${translate(language, "outfit")} ${outfit.id.slice(4)}`;
  const translated = outfitNames[outfit.id];
  return translated && outfit.name === translated.en ? translated[language] : outfit.name;
}

export function combinationStyle(style: string, language: Language) {
  const keys: Record<string, keyof typeof es> = {
    "Formal / oficina": "formalOffice",
    "Oficina relajada": "relaxedOffice",
    "Smart casual / oficina": "smartCasualOffice",
  };
  const key = keys[style];
  return key ? translate(language, key) : style;
}

export function sleevesName(sleeves: string, language: Language) {
  const key = sleeves === "Normales" ? "regularSleeves" : sleeves === "Remangadas a antebrazo" ? "rolledSleeves" : undefined;
  return key ? translate(language, key) : sleeves;
}

export function occasionName(occasion: string, language: Language) {
  if (language === "en") return occasion === "Work" ? "Office" : occasion;
  const occasionKeys: Record<string, keyof typeof es> = { Event: "event", Casual: "casual", Dinner: "dinner", Work: "work" };
  return occasionKeys[occasion] ? translate(language, occasionKeys[occasion]) : occasion;
}

export function formalityName(formality: Outfit["formality"], language: Language) {
  if (formality === "Casual") return translate(language, "casual");
  if (formality === "Formal") return translate(language, "formal");
  return translate(language, "smartCasual");
}

export function statusName(status: OutfitStatus, language: Language) {
  return translate(language, statusKeys[status]);
}

export function outfitNote(outfit: Outfit, language: Language) {
  if (language === "es") return outfit.notes;
  const rank = outfit.notes.match(/\d+/)?.[0];
  return rank ? `Rank ${rank} · Best combinations` : outfit.notes;
}

export function socksName(outfit: Outfit, language: Language) {
  const key = socksKeys[outfit.socksRecommendation];
  return key ? translate(language, key) : outfit.socksRecommendation;
}
