import { expect, test } from "@playwright/test";

const routes = ["/", "/wardrobe", "/perfumes", "/outfits", "/all-combinations", "/builder", "/favorites"];

for (const route of routes) {
  test(`renders ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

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
  const perfumeSearch = page.getByRole("searchbox", { name: "Buscar perfume, marca o nota…" });
  const collectionSection = page.locator(".perfume-section").nth(0);
  const wishlistSection = page.locator(".perfume-section").nth(1);
  await perfumeSearch.fill("ambar");
  await expect(collectionSection.getByRole("heading", { name: "Rare Reef", exact: true })).toBeVisible();
  await expect(wishlistSection.getByRole("heading", { name: "Supremacy Not Only Intense", exact: true })).toBeVisible();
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
  await expect(oceanBreeze.locator("img")).toHaveAttribute("src", "/perfumes/ocean-breeze-bottle.webp");
  await expect(hawasIce.locator("img")).toHaveAttribute("src", "/perfumes/rasasi-hawas-ice-for-him.webp");
  await expect(supremacy.locator("img")).toHaveAttribute("loading", "eager");
  await expect(rareReef.locator("img")).toHaveAttribute("src", "/perfumes/afnan-rare-reef-bottle.webp");
  await expect(rareReef.locator(".perfume-tag")).toHaveText([
    "Albahaca",
    "Albaricoque",
    "Ambreta",
    "Cidra",
    "Cilantro",
    "Dátiles",
    "Grosella negra",
    "Higo",
    "Hoja de violeta",
    "Madera de ámbar",
    "Menta",
    "Naranja",
    "Rosa",
    "Toronja",
  ]);
  await expect(clubDeNuit).toContainText("Bergamota");
  await expect(supremacy).toContainText("Grosella negra");
  await expect(hawasIce).toContainText("Anís estrellado");

  await page.getByRole("button", { name: "Añadir perfume" }).click();
  const form = page.getByRole("dialog");
  await expect(form.getByPlaceholder("Ej.: Afnan 9PM")).toBeVisible();
  await expect(form.getByText("Selecciona las notas que aparecen en la fragancia.")).toBeVisible();
  await expect(form.locator(".perfume-note-option span").first()).toHaveText("Abedul");
  await expect(form.locator(".perfume-note-option span").nth(1)).toHaveText("Aceite de naranja");
  await expect(form.getByRole("option", { name: "Eau de Parfum" })).toBeAttached();
  await expect(form.getByRole("option", { name: "Eau de Toilette" })).toBeAttached();
  await form.getByLabel("Nombre del perfume").fill("Perfume de prueba");
  await form.getByLabel("Marca").fill("Marca de prueba");
  await form.getByLabel("Concentración").selectOption("other");
  await form.getByLabel("Especifica la concentración").fill("Parfum Intense");
  await form.getByLabel("Tamaño").fill("50 ml");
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
  await form.getByLabel("Vainilla").check();
  await form.getByRole("button", { name: "Guardar perfume" }).click();

  const uploaded = page.locator(".perfume-card").filter({ hasText: "Perfume de prueba" });
  await expect(uploaded).toContainText("Bergamota");
  await expect(uploaded).toContainText("Vainilla");
  await expect(uploaded).toContainText("Parfum Intense");
  await expect(page.locator(".perfume-count-badge").first()).toHaveText("4");
  await page.reload();
  await expect(uploaded).toContainText("Marca de prueba");
  const uploadedImageSrc = await uploaded.locator("img").getAttribute("src");
  await uploaded.getByRole("button", { name: "Editar: Perfume de prueba" }).click();
  const editForm = page.getByRole("dialog");
  await editForm.getByLabel("Marca").fill("Marca actualizada");
  await editForm.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(uploaded).toContainText("Marca actualizada");
  await expect(uploaded.locator("img")).toHaveAttribute("src", uploadedImageSrc ?? "");
  await page.reload();
  await expect(uploaded).toContainText("Marca actualizada");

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
  await expect(favoritePerfume.locator(".perfume-tag")).toHaveText([
    "Abedul",
    "Almizcle",
    "Ámbar gris",
    "Bergamota",
    "Grosella negra",
    "Jazmín",
    "Limón",
    "Manzana",
    "Pachulí",
    "Piña",
    "Rosa",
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
