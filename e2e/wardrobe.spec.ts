import { expect, test } from "@playwright/test";

const routes = ["/", "/wardrobe", "/perfumes", "/outfits", "/all-combinations", "/builder", "/favorites"];

for (const route of routes) {
  test(`renders ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

test("uses compact action labels for primary buttons on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });

  const checkAction = async (route: string, shortLabel: string) => {
    await page.goto(route);
    const action = page.locator(".page-heading .primary-button");
    await expect(action).toBeVisible();
    await expect(action.locator(".button-label-short")).toHaveText(shortLabel);
    await expect(action.locator(".button-label-short")).toBeVisible();
    await expect(action.locator(".button-label-full")).toBeHidden();
    await expect(action.locator("svg")).toBeVisible();
    const box = await action.boundingBox();
    expect(box).not.toBeNull();
    if (box) expect(box.x + box.width).toBeLessThanOrEqual(360);
  };

  await checkAction("/", "Crear");
  await checkAction("/wardrobe", "Añadir");
  await checkAction("/perfumes", "Añadir");
});

test("shows the account menu and keeps sign-out unavailable without authentication", async ({ page }) => {
  await page.goto("/");

  const accountMenu = page.locator(".desktop-header .user-menu");
  await accountMenu.locator(".user-menu-trigger").click();

  const signOut = accountMenu.getByRole("button", { name: "Salir" });
  await expect(signOut).toBeVisible();
  await expect(signOut).toBeDisabled();
  await expect(accountMenu.locator(".user-menu-note")).toBeVisible();
});

test("creates, edits, persists, and deletes a garment", async ({ page }) => {
  const name = "Prenda de prueba";

  await page.goto("/wardrobe");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Añadir prenda" }).click();

  const form = page.getByRole("dialog");
  await form.getByLabel("Nombre").fill(name);
  await form.getByLabel("Color", { exact: true }).fill("Azul");
  await form.getByRole("button", { name: "Guardar prenda" }).click();

  const garment = page.locator(".garment-card").filter({ hasText: name });
  await expect(garment).toBeVisible();
  await garment.getByRole("button", { name: `Editar: ${name}` }).click();

  const editForm = page.getByRole("dialog");
  await editForm.getByLabel("Color", { exact: true }).fill("Azul marino");
  await editForm.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(garment).toContainText("Azul marino");

  await page.reload();
  await expect(garment).toContainText("Azul marino");

  await garment.getByRole("button", { name: `Eliminar: ${name}` }).click();
  const confirmation = page.getByRole("alertdialog");
  await confirmation.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(garment).toHaveCount(0);
});

test("shows the perfume collection and wishlist, and persists an uploaded perfume", async ({ page }) => {
  await page.goto("/perfumes");

  const navigation = page.locator(".nav-list .nav-item");
  await expect(navigation).toHaveText([
    "Resumen",
    "Mi armario",
    "Perfumes",
    "Combinaciones",
    "Crear combinación",
    "Favoritos",
  ]);
  await expect(page.getByRole("heading", { name: "Rare Reef", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rare Reef -1", exact: true })).toHaveCount(0);
  await expect(page.locator(".perfume-section").first().locator(".perfume-card").first()).toContainText("Rare Reef");
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("3");
  await expect(page.getByRole("heading", { name: "Lista de deseos" })).toBeVisible();
  await expect(page.locator(".perfume-card").filter({ hasText: "Supremacy Not Only Intense" })).toBeVisible();
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("11");
  const perfumeSearch = page.getByRole("searchbox", { name: "Buscar perfume, marca, nota u ocasión…" });
  const collectionSection = page.locator(".perfume-section").nth(0);
  const wishlistSection = page.locator(".perfume-section").nth(1);
  await perfumeSearch.fill("ambar");
  await expect(collectionSection.getByRole("heading", { name: "Rare Reef", exact: true })).toBeVisible();
  await expect(wishlistSection.getByRole("heading", { name: "Supremacy Not Only Intense", exact: true })).toBeVisible();
  await perfumeSearch.fill("formal");
  await expect(collectionSection.getByRole("heading", { name: "No se encontraron perfumes" })).toBeVisible();
  await expect(wishlistSection.getByRole("heading", { name: "Supremacy Not Only Intense", exact: true })).toBeVisible();
  await expect(wishlistSection.getByRole("heading", { name: "Eter Arabian Sky", exact: true })).toBeVisible();
  await perfumeSearch.fill("perfume-no-existente");
  await expect(collectionSection.getByRole("heading", { name: "No se encontraron perfumes" })).toBeVisible();
  await expect(wishlistSection.getByRole("heading", { name: "No se encontraron perfumes" })).toBeVisible();
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("0");
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("0");
  await perfumeSearch.fill("");
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("3");
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("11");
  const wishlistImages: Record<string, string> = {
    "Odyssey Mega": "/perfumes/armaf-odissey-mega.webp",
    "9 PM Night Out": "/perfumes/afnan-9-pm-night-out.webp",
    "Rome Extradose": "/perfumes/bharara-rome-extradose.webp",
    Dunescape: "/perfumes/armaf-dunescape.webp",
    "Odyssey Aqua": "/perfumes/armaf-odissey-aqua.webp",
    "Nautica Voyage": "/perfumes/nautica-voyage.webp",
    "Eter Arabian Sky": "/perfumes/armaf-eter-arabian-sky.webp",
    "Rayhaan Tiger": "/perfumes/rayhaan-tiger.webp",
    "Club de Nuit Iconic": "/perfumes/armaf-club-de-nuit-iconic.webp",
  };
  for (const [name, imageSrc] of Object.entries(wishlistImages)) {
    const perfume = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name, exact: true }) });
    await expect(perfume).toBeVisible();
    await expect(perfume.locator("img")).toHaveAttribute("src", imageSrc);
  }
  const nightOut = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "9 PM Night Out", exact: true }) });
  await expect(nightOut).toContainText("Extrait de Parfum · 100 ml");
  await expect(nightOut).toContainText("Pitahaya");
  await expect(nightOut).toContainText("Mahonial");
  await expect(nightOut).toContainText("Akigalawood");
  const oceanBreeze = page.locator(".perfume-card").filter({ hasText: "Ocean Breeze" });
  const hawasIce = page.locator(".perfume-card").filter({ hasText: "Hawas Ice" });
  const clubDeNuit = page.locator(".perfume-card").filter({ hasText: "Club de Nuit Intense Man" });
  const rareReef = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "Rare Reef", exact: true }) });
  const supremacy = page.locator(".perfume-card").filter({ hasText: "Supremacy Not Only Intense" });
  await expect(clubDeNuit.locator(".perfume-occasion")).toContainText("Noche");
  await expect(rareReef.locator(".perfume-occasion")).toContainText("Uso diario");
  await expect(nightOut.locator(".perfume-occasion")).toContainText("Noche");
  await expect(supremacy.locator(".perfume-occasion")).toContainText("Eventos formales");
  await expect(hawasIce.locator(".perfume-occasion")).toContainText("Uso diario");
  await expect(oceanBreeze.locator("img")).toHaveAttribute("src", "/perfumes/ocean-breeze-bottle.webp");
  await expect(hawasIce.locator("img")).toHaveAttribute("src", "/perfumes/rasasi-hawas-ice-for-him.webp");
  await expect(supremacy.locator("img")).toHaveAttribute("loading", "eager");
  await expect(rareReef.locator("img")).toHaveAttribute("src", "/perfumes/afnan-rare-reef-bottle.webp");
  await expect(rareReef.locator(".perfume-note-layer")).toHaveText([
    "Notas de salida",
    "Notas de corazón",
    "Notas de fondo",
  ]);
  await expect(rareReef.locator(".perfume-note-group").nth(0).locator(".perfume-tag")).toHaveText([
    "Cidra",
    "Cilantro",
    "Grosella negra",
    "Menta",
    "Naranja",
    "Toronja",
  ]);
  await expect(rareReef.locator(".perfume-note-group").nth(1).locator(".perfume-tag")).toHaveText([
    "Albahaca",
    "Albaricoque",
    "Hoja de violeta",
    "Rosa",
  ]);
  await expect(rareReef.locator(".perfume-note-group").nth(2).locator(".perfume-tag")).toHaveText([
    "Ambreta",
    "Dátiles",
    "Higo",
    "Madera de ámbar",
  ]);
  await expect(clubDeNuit).toContainText("Bergamota");
  await expect(supremacy).toContainText("Grosella negra");
  await expect(hawasIce).toContainText("Anís estrellado");

  await page.getByRole("button", { name: "Añadir perfume" }).click();
  const form = page.getByRole("dialog");
  await expect(form.getByPlaceholder("Ej.: Afnan 9PM")).toBeVisible();
  await expect(form.getByText("Selecciona las notas de salida, corazón y fondo.")).toBeVisible();
  await expect(form.locator(".perfume-note-option span").first()).toHaveText("Abedul");
  await expect(form.locator(".perfume-note-option span").nth(1)).toHaveText("Aceite de jengibre");
  await expect(form.getByRole("option", { name: "Eau de Parfum" })).toBeAttached();
  await expect(form.getByRole("option", { name: "Eau de Toilette" })).toBeAttached();
  const occasionSelect = form.getByLabel("Ocasión de uso");
  await expect(occasionSelect).toBeVisible();
  await expect(occasionSelect.getByRole("option", { name: "Noche" })).toBeAttached();
  await expect(occasionSelect.getByRole("option", { name: "Otra" })).toBeAttached();
  await form.getByLabel("Nombre del perfume").fill("Perfume de prueba");
  await form.getByLabel("Marca").fill("Marca de prueba");
  await form.getByLabel("Concentración").selectOption("other");
  await form.getByLabel("Especifica la concentración").fill("Parfum Intense");
  await form.getByLabel("Tamaño").fill("50 ml");
  await form.getByLabel("Ocasión de uso").selectOption("other");
  await form.getByLabel("Especifica la ocasión").fill("Tardes de verano");
  const imageInput = form.getByLabel("Imagen del perfume");
  await imageInput.setInputFiles({
    name: "test-perfume.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#58624d"/></svg>'),
  });
  await expect(form.getByText("test-perfume.svg")).toBeVisible();
  await form.getByRole("button", { name: "Quitar imagen" }).click();
  await expect(imageInput).toHaveValue("");
  await imageInput.setInputFiles({
    name: "test-perfume.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#58624d"/></svg>'),
  });
  await form.getByLabel("Bergamota").check();
  await form.getByRole("tab", { name: "Notas de corazón" }).click();
  await form.getByLabel("Rosa", { exact: true }).check();
  await form.getByRole("tab", { name: "Notas de fondo" }).click();
  await form.getByLabel("Vainilla").check();
  await form.getByRole("button", { name: "Guardar perfume" }).click();

  const uploaded = page.locator(".perfume-card").filter({ hasText: "Perfume de prueba" });
  await expect(uploaded.locator(".perfume-note-group").nth(0)).toContainText("Notas de salida");
  await expect(uploaded.locator(".perfume-note-group").nth(0)).toContainText("Bergamota");
  await expect(uploaded.locator(".perfume-note-group").nth(1)).toContainText("Notas de corazón");
  await expect(uploaded.locator(".perfume-note-group").nth(1)).toContainText("Rosa");
  await expect(uploaded.locator(".perfume-note-group").nth(2)).toContainText("Notas de fondo");
  await expect(uploaded.locator(".perfume-note-group").nth(2)).toContainText("Vainilla");
  await expect(uploaded).toContainText("Parfum Intense");
  await expect(uploaded.locator(".perfume-occasion")).toContainText("Tardes de verano");
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("4");
  await page.reload();
  await expect(uploaded).toContainText("Marca de prueba");
  await expect(uploaded.locator(".perfume-occasion")).toContainText("Tardes de verano");
  const uploadedImageSrc = await uploaded.locator("img").getAttribute("src");
  await uploaded.getByRole("button", { name: "Editar: Perfume de prueba" }).click();
  const editForm = page.getByRole("dialog");
  await expect(editForm.getByLabel("Ocasión de uso").first()).toHaveValue("other");
  await expect(editForm.getByLabel("Especifica la ocasión")).toHaveValue("Tardes de verano");
  await editForm.getByLabel("Marca").fill("Marca actualizada");
  await editForm.getByLabel("Ocasión de uso").first().selectOption("Date night");
  await expect(editForm.getByLabel("Especifica la ocasión")).toHaveCount(0);
  await editForm.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(uploaded).toContainText("Marca actualizada");
  await expect(uploaded.locator(".perfume-occasion")).toContainText("Cita");
  await expect(uploaded.locator("img")).toHaveAttribute("src", uploadedImageSrc ?? "");
  await page.reload();
  await expect(uploaded).toContainText("Marca actualizada");
  await expect(uploaded.locator(".perfume-occasion")).toContainText("Cita");

  await uploaded.getByRole("button", { name: "Eliminar perfume: Perfume de prueba" }).click();
  const deleteConfirmation = page.getByRole("alertdialog");
  await deleteConfirmation.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(uploaded).toHaveCount(0);

  await page.getByRole("button", { name: "Añadir perfume" }).click();
  const noImageForm = page.getByRole("dialog");
  await noImageForm.getByLabel("Nombre del perfume").fill("Perfume sin imagen");
  await noImageForm.getByLabel("Concentración").selectOption("Eau de Parfum");
  await noImageForm.getByRole("button", { name: "Guardar perfume" }).click();
  const noImagePerfume = page.locator(".perfume-card").filter({ hasText: "Perfume sin imagen" });
  await expect(noImagePerfume.locator(".perfume-image-placeholder")).toContainText("Sin foto");
  await page.reload();
  await expect(noImagePerfume).toBeVisible();
  await noImagePerfume.getByRole("button", { name: "Eliminar perfume: Perfume sin imagen" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(noImagePerfume).toHaveCount(0);

  await hawasIce.getByRole("button", { name: "Editar: Hawas Ice" }).click();
  const wishlistEditForm = page.getByRole("dialog");
  await wishlistEditForm.getByLabel("Marca").fill("Rasasi actualizado");
  await wishlistEditForm.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(hawasIce).toContainText("Rasasi actualizado");
  await page.reload();
  await expect(hawasIce).toContainText("Rasasi actualizado");
  await hawasIce.getByRole("button", { name: "Eliminar perfume: Hawas Ice" }).click();
  const wishlistConfirmation = page.getByRole("alertdialog");
  await wishlistConfirmation.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("10");
  await page.reload();
  await expect(hawasIce).toHaveCount(0);
});

test("adds, reuses, searches, and persists a custom perfume note", async ({ page }) => {
  await page.goto("/perfumes");
  await page.getByRole("button", { name: "Añadir perfume" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Nombre del perfume").fill("Perfume nota personalizada");
  await form.getByLabel("Concentración").selectOption("Eau de Parfum");

  const customNoteInput = form.getByLabel("Nota personalizada");
  await customNoteInput.fill("Nota de prueba");
  await form.getByRole("button", { name: "Añadir nota" }).click();
  const customOption = form.locator(".perfume-note-option").filter({ hasText: "Nota de prueba" });
  await expect(customOption.locator("input")).toBeChecked();

  await customNoteInput.fill("  nota   de prueba ");
  await form.getByRole("button", { name: "Añadir nota" }).click();
  await expect(form.getByRole("alert")).toContainText("Esa nota ya está añadida.");

  await form.getByRole("button", { name: "Guardar perfume" }).click();
  const card = page.locator(".perfume-card").filter({ hasText: "Perfume nota personalizada" });
  await expect(card.locator(".perfume-note-group").nth(0)).toContainText("Nota de prueba");
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("4");

  await page.reload();
  await expect(card.locator(".perfume-note-group").nth(0)).toContainText("Nota de prueba");

  const perfumeSearch = page.getByRole("searchbox", { name: "Buscar perfume, marca, nota u ocasión…" });
  await perfumeSearch.fill("nota de prueba");
  await expect(page.locator(".perfume-card").filter({ hasText: "Perfume nota personalizada" })).toBeVisible();
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("1");
  await perfumeSearch.fill("");

  await card.getByRole("button", { name: "Editar: Perfume nota personalizada" }).click();
  const editForm = page.getByRole("dialog");
  await expect(editForm.locator(".perfume-note-option").filter({ hasText: "Nota de prueba" }).locator("input")).toBeChecked();
  await editForm.getByRole("tab", { name: "Notas de corazón" }).click();
  await editForm.getByLabel("Nota personalizada").fill("rosa");
  await editForm.getByRole("button", { name: "Añadir nota" }).click();
  await expect(editForm.getByLabel("Rosa", { exact: true })).toBeChecked();
  await editForm.getByRole("button", { name: "Cancelar" }).click();

  await card.getByRole("button", { name: "Eliminar perfume: Perfume nota personalizada" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(card).toHaveCount(0);
});

test("uses official fragrance notes for each layer", async ({ page }) => {
  await page.goto("/perfumes");
  const card = (name: string) =>
    page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name, exact: true }) });
  const tags = (name: string, layer: number) =>
    card(name).locator(".perfume-note-group").nth(layer).locator(".perfume-tag");

  await expect(tags("Hawas Ice", 0)).toHaveText(["Anís estrellado", "Bergamota", "Limón", "Manzana helada"]);
  await expect(tags("Hawas Ice", 1)).toHaveText(["Acorde marino helado", "Azahar", "Cardamomo", "Ciruela"]);
  await expect(tags("Hawas Ice", 2)).toHaveText(["Almizcle", "Ámbar", "Madera a la deriva", "Musgo cristalino"]);

  await expect(tags("Odyssey Mega", 0)).toHaveText(["Bergamota", "Jengibre", "Limón", "Menta", "Naranja"]);
  await expect(tags("Odyssey Mega", 1)).toHaveText(["Enebro", "Geranio", "Piña", "Salvia"]);

  await expect(tags("9 PM Night Out", 0)).toHaveText(["Bergamota", "Coñac", "Lavanda", "Manzana", "Pitahaya"]);
  await expect(tags("9 PM Night Out", 1)).toHaveText(["Ante", "Cardamomo", "Cedro", "Mahonial", "Toffee"]);
  await expect(tags("9 PM Night Out", 2)).toHaveText(["Akigalawood", "Ambrofix", "Haba tonka", "Pachulí"]);

  await expect(tags("Rome Extradose", 0)).toHaveText(["Bergamota", "Limón"]);
  await expect(tags("Rome Extradose", 1)).toHaveText(["Hoja de higuera", "Jazmín", "Manzana verde", "Musgo blanco"]);
  await expect(tags("Rome Extradose", 2)).toHaveText(["Ámbar gris", "Capryloyl", "Madera de guayaco", "Sándalo"]);

  await expect(tags("Dunescape", 0)).toHaveText([
    "Aceite de jengibre",
    "Bergamota",
    "Enebro",
    "Limón",
    "Mandarina",
    "Naranja sanguina",
    "Salvia",
  ]);
  await expect(tags("Odyssey Aqua", 0)).toHaveText(["Artemisia", "Naranja", "Toronja"]);
  await expect(tags("Odyssey Aqua", 2)).toHaveText(["Ambroxan", "Ciprés", "Pachulí"]);
  await expect(tags("Nautica Voyage", 1)).toHaveText(["Acorde de vela", "Loto", "Mimosa"]);
  await expect(tags("Eter Arabian Sky", 0)).toHaveText(["Aceite de naranja", "Bergamota", "Limón", "Pimienta", "Piña", "Toronja"]);
  await expect(tags("Eter Arabian Sky", 1)).toHaveText(["Caramelo", "Geranio", "Lavanda", "Ylang-ylang"]);
  await expect(tags("Club de Nuit Iconic", 0)).toHaveText(["Cilantro", "Limón", "Menta", "Pimienta rosa", "Toronja"]);
  await expect(tags("Club de Nuit Iconic", 1)).toHaveText(["Jazmín", "Jengibre", "Melón", "Nuez moscada"]);
  await expect(tags("Club de Nuit Iconic", 2)).toHaveText([
    "Ámbar",
    "Cedro",
    "Incienso",
    "Ládano",
    "Notas amaderadas",
    "Pachulí",
    "Sándalo",
  ]);
});

test("moves a wishlist perfume to the collection and persists the change", async ({ page }) => {
  await page.goto("/perfumes");
  const collectionSection = page.locator(".perfume-section").nth(0);
  const wishlistSection = page.locator(".perfume-section").nth(1);
  const perfume = wishlistSection.locator(".perfume-card").filter({ hasText: "Supremacy Not Only Intense" });

  await expect(page.locator(".perfume-count-badge").first()).toHaveText("3");
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("11");
  await perfume.getByRole("button", { name: "Pasar a mis perfumes: Supremacy Not Only Intense" }).click();

  await expect(wishlistSection.locator(".perfume-card").filter({ hasText: "Supremacy Not Only Intense" })).toHaveCount(0);
  await expect(collectionSection.locator(".perfume-card").filter({ hasText: "Supremacy Not Only Intense" })).toBeVisible();
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("4");
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("10");
  await expect(collectionSection.getByRole("button", { name: "Pasar a mis perfumes: Supremacy Not Only Intense" })).toHaveCount(0);

  await page.reload();
  await expect(collectionSection.locator(".perfume-card").filter({ hasText: "Supremacy Not Only Intense" })).toBeVisible();
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("4");
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("10");
});

test("favorites perfumes from their cards and shows perfume counts in the overview", async ({ page }) => {
  await page.goto("/perfumes");
  const perfume = page.locator(".perfume-card").filter({ hasText: "Club de Nuit Intense Man" });
  const addFavorite = perfume.getByRole("button", { name: "Añadir a favoritos: Club de Nuit Intense Man" });
  await addFavorite.click();
  await expect(perfume.getByRole("button", { name: "Quitar de favoritos: Club de Nuit Intense Man" })).toHaveAttribute("aria-pressed", "true");

  const navigation = page.locator(".nav-list");
  await navigation.getByRole("link", { name: "Favoritos" }).click();
  const perfumeFavoritesSection = page.locator(".favorites-section").filter({ has: page.getByRole("heading", { name: "Perfumes favoritos" }) });
  await expect(perfumeFavoritesSection.getByRole("heading", { name: "Perfumes favoritos" })).toBeVisible();
  await expect(perfumeFavoritesSection.locator(".perfume-count-badge")).toHaveText("1");
  const favoritePerfume = perfumeFavoritesSection.locator(".perfume-card").filter({ hasText: "Club de Nuit Intense Man" });
  await expect(favoritePerfume).toContainText("Bergamota");
  await expect(favoritePerfume.locator(".perfume-occasion")).toContainText("Noche");
  await expect(favoritePerfume.locator(".perfume-note-group").nth(0).locator(".perfume-tag")).toHaveText([
    "Bergamota",
    "Grosella negra",
    "Limón",
    "Manzana",
    "Piña",
  ]);
  await expect(favoritePerfume.locator(".perfume-note-group").nth(1).locator(".perfume-tag")).toHaveText([
    "Abedul",
    "Jazmín",
    "Rosa",
  ]);
  await expect(favoritePerfume.locator(".perfume-note-group").nth(2).locator(".perfume-tag")).toHaveText([
    "Almizcle",
    "Ámbar gris",
    "Pachulí",
    "Vainilla",
  ]);
  await favoritePerfume.getByRole("button", { name: "Quitar de favoritos: Club de Nuit Intense Man" }).click();
  await expect(page.getByRole("heading", { name: "Aún no tienes favoritos" })).toBeVisible();

  await navigation.getByRole("link", { name: "Perfumes" }).click();
  const wishlistedPerfume = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "9 PM Night Out", exact: true }) });
  await wishlistedPerfume.getByRole("button", { name: "Añadir a favoritos: 9 PM Night Out" }).click();
  await navigation.getByRole("link", { name: "Favoritos" }).click();
  const favoritePerfumes = page.locator(".favorites-section").filter({ has: page.getByRole("heading", { name: "Perfumes favoritos" }) });
  await expect(favoritePerfumes.locator(".perfume-count-badge")).toHaveText("1");
  const favoriteNightOut = favoritePerfumes.locator(".perfume-card").filter({ hasText: "9 PM Night Out" });
  await expect(favoriteNightOut.locator("img")).toHaveAttribute("src", "/perfumes/afnan-9-pm-night-out.webp");
  await favoriteNightOut.getByRole("button", { name: "Quitar de favoritos: 9 PM Night Out" }).click();
  await expect(page.getByRole("heading", { name: "Aún no tienes favoritos" })).toBeVisible();

  await navigation.getByRole("link", { name: "Resumen" }).click();
  const perfumeSummary = page.locator('a.stat-card[href="/perfumes"]');
  await expect(perfumeSummary).toContainText("3 en colección");
  await expect(perfumeSummary).toContainText("11 en lista de deseos");
});

test("migrates Rare Reef and new wishlist items without restoring removed perfumes", async ({ page }) => {
  await page.goto("/wardrobe");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("wardrobe-studio-perfumes", 2);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("perfumes", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction(["perfumes", "settings"], "readwrite");
      transaction.objectStore("perfumes").put({
        id: "rare-reef-1",
        name: "Rare Reef -1",
        brand: "Afnan",
        concentration: "Extrait de Parfum",
        size: "100 ml",
        notes: ["blackcurrant"],
        image: "/perfumes/afnan-rare-reef-bottle.webp",
        list: "wishlist",
      });
      transaction.objectStore("perfumes").put({
        id: "odyssey-mega",
        name: "Odyssey Mega",
        brand: "Armaf",
        concentration: "Eau de Parfum",
        size: "200 ml",
        notes: [],
        image: null,
        list: "wishlist",
      });
      transaction.objectStore("settings").put(true, "catalog-seeded");
      transaction.objectStore("settings").put(2, "catalog-seed-version");
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
    };
    request.onerror = () => reject(request.error);
  }));
  await page.goto("/perfumes");

  const collection = page.locator(".perfume-section").first();
  await expect(collection.getByRole("heading", { name: "Rare Reef", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rare Reef -1", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Club de Nuit Intense Man", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "9 PM Night Out", exact: true })).toBeVisible();
  await expect(page.locator(".perfume-section").nth(1).locator(".perfume-card").first()).toContainText("Odyssey Mega");
  await expect(page.locator(".perfume-card").filter({ hasText: "Odyssey Mega" }).locator("img")).toHaveAttribute("src", "/perfumes/armaf-odissey-mega.webp");
  await expect(collection.locator(".perfume-count-badge")).toHaveText("1");
  await expect(page.locator(".perfume-count-badge").nth(1)).toHaveText("9");
});

test("restores Rare Reef to the collection for an existing catalog", async ({ page }) => {
  await page.goto("/wardrobe");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("wardrobe-studio-perfumes", 2);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("perfumes", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction("settings", "readwrite");
      transaction.objectStore("settings").put(true, "catalog-seeded");
      transaction.objectStore("settings").put(3, "catalog-seed-version");
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
    };
    request.onerror = () => reject(request.error);
  }));
  await page.goto("/perfumes");

  const collection = page.locator(".perfume-section").first();
  const rareReef = collection.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "Rare Reef", exact: true }) });
  await expect(rareReef).toBeVisible();
  await expect(rareReef.getByText("Afnan")).toBeVisible();
  await expect(collection.locator(".perfume-count-badge")).toHaveText("1");
  await expect(page.getByRole("heading", { name: "Club de Nuit Intense Man", exact: true })).toHaveCount(0);
});

test("refreshes stored notes and occasions from catalog version 7", async ({ page }) => {
  await page.goto("/wardrobe");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("wardrobe-studio-perfumes", 2);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("perfumes", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction(["perfumes", "settings"], "readwrite");
      transaction.objectStore("perfumes").put({
        id: "9-pm-night-out",
        name: "9 PM Night Out",
        brand: "Afnan",
        concentration: "Extrait de Parfum",
        size: "100 ml",
        notes: {
          top: ["dragon-fruit", "bergamot", "cognac"],
          middle: ["lavender", "apple", "cardamom", "mahonial"],
          base: ["suede", "toffee", "cedarwood", "tonka-bean", "akigalawood", "ambrofix", "patchouli"],
        },
        image: "/perfumes/afnan-9-pm-night-out.webp",
        list: "wishlist",
      });
      transaction.objectStore("settings").put(true, "catalog-seeded");
      transaction.objectStore("settings").put(7, "catalog-seed-version");
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
    };
    request.onerror = () => reject(request.error);
  }));
  await page.goto("/perfumes");

  const card = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "9 PM Night Out", exact: true }) });
  await expect(card.locator(".perfume-note-group").nth(0).locator(".perfume-tag")).toHaveText([
    "Bergamota",
    "Coñac",
    "Lavanda",
    "Manzana",
    "Pitahaya",
  ]);
  await expect(card.locator(".perfume-note-group").nth(1).locator(".perfume-tag")).toHaveText([
    "Ante",
    "Cardamomo",
    "Cedro",
    "Mahonial",
    "Toffee",
  ]);
  await expect(card.locator(".perfume-note-group").nth(2).locator(".perfume-tag")).toHaveText([
    "Akigalawood",
    "Ambrofix",
    "Haba tonka",
    "Pachulí",
  ]);
  await expect(card.locator(".perfume-occasion")).toContainText("Noche");
});

test("replaces stored occasion labels from catalog version 9", async ({ page }) => {
  await page.goto("/wardrobe");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("wardrobe-studio-perfumes", 2);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("perfumes", { keyPath: "id" });
      request.result.createObjectStore("settings");
    };
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction(["perfumes", "settings"], "readwrite");
      transaction.objectStore("perfumes").put({
        id: "9-pm-night-out",
        name: "9 PM Night Out",
        brand: "Afnan",
        concentration: "Extrait de Parfum",
        size: "100 ml",
        occasion: "Noche · Ocasiones especiales",
        notes: {
          top: ["bergamot", "cognac", "lavender", "apple", "dragon-fruit"],
          middle: ["cardamom", "mahonial", "suede", "toffee", "cedarwood"],
          base: ["tonka-bean", "akigalawood", "ambrofix", "patchouli"],
        },
        image: "/perfumes/afnan-9-pm-night-out.webp",
        list: "wishlist",
      });
      transaction.objectStore("settings").put(true, "catalog-seeded");
      transaction.objectStore("settings").put(9, "catalog-seed-version");
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
    };
    request.onerror = () => reject(request.error);
  }));
  await page.goto("/perfumes");

  const card = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "9 PM Night Out", exact: true }) });
  await expect(card.locator(".perfume-occasion")).toContainText("Noche");
  await card.getByRole("button", { name: "Editar: 9 PM Night Out" }).click();
  const editForm = page.getByRole("dialog");
  await expect(editForm.getByLabel("Ocasión de uso")).toHaveValue("Evening");
});

test("opens the perfume detail as a popover and closes it without blocking card actions", async ({ page }) => {
  await page.goto("/perfumes");
  const card = page.locator(".perfume-card").filter({ has: page.getByRole("heading", { name: "9 PM Night Out", exact: true }) });
  const trigger = card.locator(".perfume-photo-trigger");
  const detail = page.locator("#perfume-detail-9-pm-night-out");

  await expect(trigger).toHaveAttribute("popovertarget", "perfume-detail-9-pm-night-out");
  await expect(detail).toHaveAttribute("popover", "auto");

  await trigger.click();
  await expect(detail).toBeVisible();
  await expect(detail.locator("img")).toBeVisible();
  await expect(detail).toContainText("9 PM Night Out");
  await expect(detail).toContainText("Afnan");
  await expect(detail).toContainText("Noche");
  await expect(detail.locator(".perfume-tag").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(detail).toBeHidden();

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(detail).toBeVisible();
  await page.mouse.click(8, 8);
  await expect(detail).toBeHidden();

  await trigger.click();
  await expect(detail).toBeVisible();
  await detail.getByRole("button", { name: "Cerrar detalles" }).click();
  await expect(detail).toBeHidden();

  await card.getByRole("button", { name: "Añadir a favoritos: 9 PM Night Out" }).click();
  await expect(detail).toBeHidden();
  await expect(card.getByRole("button", { name: "Quitar de favoritos: 9 PM Night Out" })).toHaveAttribute("aria-pressed", "true");

  await card.getByRole("button", { name: "Editar: 9 PM Night Out" }).click();
  await expect(detail).toBeHidden();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
});
