import { expect, test, type Page } from "@playwright/test";

const CAPTURAS = process.env.CAPTURAS; // carpeta opcional para guardar capturas de cada pantalla

async function captura(page: Page, nombre: string) {
  if (CAPTURAS) await page.screenshot({ path: `${CAPTURAS}/${nombre}.png`, fullPage: true });
}

async function seguir(page: Page) {
  await page.getByRole("button", { name: "Seguir" }).click();
}

test("una familia completa el flujo en el celular, de la portada a la vista previa", async ({ page }) => {
  const inicio = Date.now();
  await page.goto("/");
  await captura(page, "01-portada");
  await page.getByRole("link", { name: "Personalizar el cuento" }).click();

  await expect(page.getByRole("heading", { name: "Elige el libro" })).toBeVisible();
  await captura(page, "02-libros");
  await page.getByRole("link", { name: "Elegir este libro" }).click();

  // Consentimiento: el botón está desactivado hasta aceptar.
  const empezar = page.getByRole("button", { name: "Empezar" });
  await expect(empezar).toBeDisabled();
  await page.getByRole("checkbox").check();
  await captura(page, "03-consentimiento");
  await empezar.click();

  // 1. Narradora. Primero intenta seguir sin datos: aparecen los errores.
  await seguir(page);
  await expect(page.getByRole("alert").filter({ hasText: "Revisa" })).toContainText("Falta el nombre de quien narra");
  await page.getByLabel("Nombre de quien narra").fill("Sofía");
  await page.getByLabel("Edad").fill("8");
  await page.getByText("Niña", { exact: true }).click();
  await captura(page, "04-narrador");
  await seguir(page);

  // 2. Una hermana melliza.
  await page.getByRole("button", { name: "+ Agregar un niño o niña" }).click();
  await page.getByLabel("Nombre", { exact: true }).fill("Amanda");
  await page.getByLabel("¿Cómo le dicen en la casa? (opcional)").fill("Mandy");
  await page.getByLabel("Edad").fill("8");
  await page.getByText("Niña", { exact: true }).click();
  await page.getByText("Son mellizos (o gemelos) con quien narra").click();
  await page.getByText("construir cosas").click();
  await captura(page, "05-ninos");
  await seguir(page);

  // 3. Fortalezas de la narradora.
  await expect(page.getByRole("heading", { name: "¿En qué es bueno Sofía?" })).toBeVisible();
  await page.getByText("mapas e historia").click();
  await seguir(page);

  // 4. Mascota: un perro macho.
  await page.getByText("Perro", { exact: true }).click();
  await page.getByLabel("Nombre", { exact: true }).fill("Rocky");
  await page.getByText("Macho", { exact: true }).click();
  await page.getByText("Café", { exact: true }).click();
  await captura(page, "06-mascota");
  await seguir(page);

  // 5. Adulto.
  await page.getByText("Abuela", { exact: true }).click();
  await expect(page.getByLabel("¿Cómo le dicen los niños?")).toHaveValue("Abu");
  await captura(page, "07-adulto");
  await seguir(page);

  // 6. Frase.
  await page.getByRole("button", { name: "Ni tanto ni tan calvo" }).click();
  await seguir(page);

  // 7. Avatares.
  await expect(page.getByRole("heading", { name: "Arma los avatares" })).toBeVisible();
  await page.getByText("Crespo").first().click();
  await page.getByText("Con anteojos").first().click();
  await captura(page, "08-avatares");
  await seguir(page);

  // Vista previa: texto personalizado y concordante.
  await expect(page.getByRole("heading", { name: "Vista previa" })).toBeVisible();
  const texto = page.getByRole("region", { name: "Página 2: Una página del cuento" });
  await expect(texto).toContainText("estábamos aburridos"); // Luciano completa el grupo como primo
  await expect(texto).toContainText("Rocky estaba sentado justo encima de mi mapa");
  await expect(texto).toContainText("Mi abuela apareció desde la cocina");
  await expect(texto).toContainText("Ni tanto ni tan calvo.");
  await expect(page.getByText(/\{\{|\}\}/)).toHaveCount(0);
  await expect(page.getByText(/partes? que la autora todavía está escribiendo/)).toBeVisible(); // perro y primo de relleno
  await captura(page, "09-vista-previa");

  // Editar desde la vista previa vuelve a la vista previa.
  await page.getByRole("link", { name: /Frase:/ }).click();
  await page.getByLabel("La frase (opcional)").fill("Al tiro");
  await page.getByRole("button", { name: "Guardar y volver" }).click();
  await expect(page.getByRole("region", { name: "Página 2: Una página del cuento" })).toContainText("Al tiro.");

  // Descarga: el libro aún tiene partes sin escribir, así que el PDF normal está bloqueado.
  await page.getByRole("link", { name: "Seguir a la descarga" }).click();
  await expect(page.getByRole("button", { name: "Descargar PDF" })).toBeDisabled();
  await captura(page, "10-descarga");

  // La autora puede bajar la versión de revisión con ?revision=1.
  await page.goto("/crear/descarga?revision=1");
  const [descarga] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Descargar versión de revisión" }).click(),
  ]);
  expect(descarga.suggestedFilename()).toBe("chispa-imperio-gatas-revision.pdf");
  if (CAPTURAS) await descarga.saveAs(`${CAPTURAS}/libro-revision.pdf`);

  expect(Date.now() - inicio).toBeLessThan(10 * 60 * 1000);
});

test("la API no genera un libro incompleto ni acepta datos inválidos", async ({ request }) => {
  expect((await request.post("/api/pdf", { data: "no es json", headers: { "Content-Type": "application/json" } })).status()).toBe(400);
  expect((await request.post("/api/pdf", { data: { version: 1, libro: "otro" } })).status()).toBe(400);
  expect((await request.post("/api/pdf", { data: { version: 1, libro: "imperio-gatas" } })).status()).toBe(400);
});

test("Mis datos: borrar todo con confirmación", async ({ page }) => {
  await page.goto("/crear/consentimiento");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Empezar" }).click();
  await page.getByLabel("Nombre de quien narra").fill("Tomás");
  await page.getByRole("link", { name: "Mis datos" }).click();
  await expect(page.getByText("Tomás")).toBeVisible();

  await page.getByRole("button", { name: "Borrar todo" }).click();
  await page.getByRole("button", { name: "Sí, borrar todo" }).click();
  await expect(page.getByRole("status")).toContainText("Borramos todos los datos");
  expect(await page.evaluate(() => window.localStorage.length)).toBe(0);
});

test("el formulario no pide fotos ni datos fuera del modelo", async ({ page }) => {
  await page.goto("/crear/consentimiento");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Empezar" }).click();
  for (const paso of ["narrador", "ninos", "fortalezas", "mascota", "adulto", "frase"]) {
    await page.goto(`/crear/familia/${paso}`);
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await expect(page.getByLabel(/apellido|colegio|dirección|nacimiento|correo/i)).toHaveCount(0);
  }
});
