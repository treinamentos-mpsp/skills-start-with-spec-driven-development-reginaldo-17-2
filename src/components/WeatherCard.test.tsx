import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { WeatherData } from "../types/weather";
import { WeatherCard } from "./WeatherCard";

const weather: WeatherData = {
  location: {
    id: 1,
    name: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    country: "Brasil",
    country_code: "BR",
    admin1: "São Paulo",
  },
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
    ],
    temperature_2m_max: [29, 30, 31, 28, 27, 26, 25],
    temperature_2m_min: [19, 20, 21, 18, 17, 16, 15],
    weather_code: [0, 1, 2, 3, 45, 61, 95],
  },
};

describe("WeatherCard", () => {
  it("CA2.1-CA2.4: apresenta os dados observáveis do clima atual", () => {
    render(<WeatherCard data={weather} />);

    const card = screen.getByRole("region", {
      name: "Clima atual para São Paulo",
    });
    expect(card).toHaveTextContent("24°C");
    expect(card).toHaveTextContent("Sensação: 25°C");
    expect(card).toHaveTextContent("Principalmente limpo");
    expect(card).toHaveTextContent("Vento: 10 km/h");
    expect(card).toHaveTextContent("Umidade: 62%");
  });

  it("CA5.1: apresenta exatamente sete dias com suas datas", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const entries = within(forecast).getAllByRole("listitem");

    expect(entries).toHaveLength(7);
    expect(within(forecast).getAllByRole("time").map((date) =>
      date.getAttribute("dateTime"),
    )).toEqual(weather.daily.time);
  });

  it("CA5.2: apresenta máxima e mínima em Celsius para cada dia", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const entries = within(forecast).getAllByRole("listitem");

    weather.daily.time.forEach((_, index) => {
      expect(entries[index]).toHaveTextContent(
        `Máx: ${weather.daily.temperature_2m_max[index]}°C`,
      );
      expect(entries[index]).toHaveTextContent(
        `Mín: ${weather.daily.temperature_2m_min[index]}°C`,
      );
    });
  });

  it("CA5.3: apresenta descrição e representação visual da condição WMO diária", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const descriptions = [
      "Céu limpo",
      "Principalmente limpo",
      "Parcialmente nublado",
      "Encoberto",
      "Névoa",
      "Chuva fraca",
      "Tempestade",
    ];
    const conditionIcons = within(forecast).getAllByRole("img");
    const entries = within(forecast).getAllByRole("listitem");

    expect(conditionIcons.map((condition) => condition.getAttribute("aria-label")))
      .toEqual(descriptions);
    entries.forEach((entry, index) =>
      expect(entry).toHaveTextContent(descriptions[index]),
    );
  });
});
