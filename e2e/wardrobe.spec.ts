import { expect, test } from "@playwright/test";

const routes = ["/", "/wardrobe", "/outfits", "/all-combinations", "/builder", "/favorites"];

for (const route of routes) {
  test(`renders ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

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
