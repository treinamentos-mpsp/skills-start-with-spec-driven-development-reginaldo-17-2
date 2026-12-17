import { formatTemperature } from "../lib/temperature";
import { getWmoDescription, getWmoEmoji } from "../lib/wmo";
import type { WeatherData } from "../types/weather";

interface WeatherCardProps {
  data: WeatherData;
}

export function WeatherCard({ data }: WeatherCardProps) {
  const { location, current, daily } = data;
  const description = getWmoDescription(current.weather_code);

  return (
    <div className="w-full max-w-md space-y-4">
      <section
        className="rounded-xl bg-white p-6 shadow-lg"
        aria-label={`Clima atual para ${location.name}`}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{location.name}</h2>
            <p className="text-sm text-gray-500">
              {location.admin1 ? `${location.admin1}, ` : ""}
              {location.country}
            </p>
          </div>
          <span className="text-5xl" role="img" aria-label={description}>
            {getWmoEmoji(current.weather_code)}
          </span>
        </div>

        <div className="mt-4">
          <p className="text-6xl font-light text-gray-800">
            {formatTemperature(current.temperature_2m, "C")}
          </p>
          <p className="mt-1 text-gray-500">
            Sensação: {formatTemperature(current.apparent_temperature, "C")}
          </p>
          <p className="mt-1 text-gray-600">{description}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600">
          <p>
            <span className="font-medium">Vento:</span>{" "}
            {Math.round(current.wind_speed_10m)} km/h
          </p>
          <p>
            <span className="font-medium">Umidade:</span>{" "}
            {current.relative_humidity_2m}%
          </p>
        </div>
      </section>

      <section
        className="rounded-xl bg-white p-6 shadow-lg"
        aria-label={`Previsão de 7 dias para ${location.name}`}
      >
        <h2 className="text-xl font-bold text-gray-800">Próximos 7 dias</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 text-sm text-gray-600">
          {daily.time.slice(0, 7).map((date, index) => {
            const forecastDescription = getWmoDescription(daily.weather_code[index]);

            return (
              <li
                key={date}
                className="rounded-lg bg-gray-50 p-3"
              >
                <time
                  className="font-medium text-gray-800"
                  dateTime={date}
                >
                  {new Date(`${date}T00:00:00`).toLocaleDateString("pt-BR", {
                    weekday: "short",
                    day: "2-digit",
                    month: "2-digit",
                  })}
                </time>
                <p className="mt-2">
                  Máx: {formatTemperature(daily.temperature_2m_max[index], "C")}
                </p>
                <p>
                  Mín: {formatTemperature(daily.temperature_2m_min[index], "C")}
                </p>
                <p className="mt-1 flex items-center gap-1">
                  <span
                    role="img"
                    aria-label={forecastDescription}
                  >
                    {getWmoEmoji(daily.weather_code[index])}
                  </span>
                  {forecastDescription}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
