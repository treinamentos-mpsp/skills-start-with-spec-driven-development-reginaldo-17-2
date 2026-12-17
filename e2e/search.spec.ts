import { type Page, expect, test } from "@playwright/test";

const location = {
  id: 1,
  name: "São Paulo",
  latitude: -23.55,
  longitude: -46.63,
  country: "Brasil",
  country_code: "BR",
  admin1: "São Paulo",
};

test.beforeEach(async ({ page }) => {
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ json: { results: [location] } }),
  );
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({
      json: {
        current: {
          temperature_2m: 24,
          apparent_temperature: 25,
          weather_code: 1,
          wind_speed_10m: 10,
          relative_humidity_2m: 62,
        },
        daily: {
          time: [
            "2025-01-01",
            "2025-01-02",
            "2025-01-03",
            "2025-01-04",
            "2025-01-05",
            "2025-01-06",
            "2025-01-07",
          ],
          temperature_2m_max: [31, 29, 27, 25, 23, 21, 19],
          temperature_2m_min: [22, 20, 18, 16, 14, 12, 10],
          weather_code: [0, 1, 2, 3, 45, 51, 61],
        },
      },
    }),
  );
  await page.goto("/");
});

async function searchAndSelectCity(page: Page) {
  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page
    .getByRole("button", { name: "Selecionar São Paulo, Brasil" })
    .click();
}

test("baseline: busca uma cidade e apresenta o clima atual", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const card = page.getByLabel("Clima atual para São Paulo");
  await expect(card).toBeVisible();
  await expect(card).toContainText("24°C");
  await expect(card).toContainText("Principalmente limpo");
  await expect(card).toContainText("Vento: 10 km/h");
  await expect(card).toContainText("Umidade: 62%");
});

test("CA5.1-CA5.3: apresenta a previsão de sete dias após selecionar a cidade", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const forecast = page.getByLabel("Previsão de 7 dias para São Paulo");
  const days = forecast.getByRole("listitem");
  const expectedDays = [
    { date: "2025-01-01", max: "31°C", min: "22°C", condition: "Céu limpo" },
    {
      date: "2025-01-02",
      max: "29°C",
      min: "20°C",
      condition: "Principalmente limpo",
    },
    {
      date: "2025-01-03",
      max: "27°C",
      min: "18°C",
      condition: "Parcialmente nublado",
    },
    { date: "2025-01-04", max: "25°C", min: "16°C", condition: "Encoberto" },
    { date: "2025-01-05", max: "23°C", min: "14°C", condition: "Névoa" },
    {
      date: "2025-01-06",
      max: "21°C",
      min: "12°C",
      condition: "Chuvisco leve",
    },
    { date: "2025-01-07", max: "19°C", min: "10°C", condition: "Chuva fraca" },
  ];

  await expect(forecast).toBeVisible();
  await expect(days).toHaveCount(7);

  for (const [index, day] of expectedDays.entries()) {
    const entry = days.nth(index);
    await expect(entry.locator("time")).toHaveAttribute("datetime", day.date);
    await expect(entry).toContainText(`Máx: ${day.max}`);
    await expect(entry).toContainText(`Mín: ${day.min}`);
    await expect(entry.getByRole("img", { name: day.condition })).toBeVisible();
    await expect(entry).toContainText(day.condition);
  }
});

test("CA1.4: apresenta erro quando a busca de cidades falha", async ({
  page,
}) => {
  await page.unroute("**/v1/search?**");
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ status: 500 }),
  );

  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Erro ao buscar localização: 500",
  );
});

test("CA2.5: apresenta loading enquanto consulta o clima", async ({ page }) => {
  await page.unroute("**/v1/forecast?**");
  let releaseForecast: () => void = () => {};
  const forecastRelease = new Promise<void>((resolve) => {
    releaseForecast = resolve;
  });
  await page.route("**/v1/forecast?**", async (route) => {
    await forecastRelease;
    await route.fulfill({
      json: {
        current: {
          temperature_2m: 24,
          apparent_temperature: 25,
          weather_code: 1,
          wind_speed_10m: 10,
          relative_humidity_2m: 62,
        },
      },
    });
  });

  const selection = searchAndSelectCity(page);
  await expect(page.getByText("Carregando clima...")).toBeVisible();
  releaseForecast();
  await selection;
  await expect(page.getByLabel("Clima atual para São Paulo")).toBeVisible();
});

test("CA2.6: apresenta erro quando a consulta do clima falha", async ({
  page,
}) => {
  await page.unroute("**/v1/forecast?**");
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ status: 503 }),
  );

  await searchAndSelectCity(page);

  await expect(page.getByRole("alert")).toHaveText("Erro ao buscar clima: 503");
});
