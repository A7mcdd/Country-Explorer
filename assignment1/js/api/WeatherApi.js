class WeatherApi {
  async getWeather(latitude, longitude, unit) {
    const params = new URLSearchParams({
      latitude,
      longitude,
      current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      forecast_days: 5,
      timezone: "auto",
      temperature_unit: unit
    });
    const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
    if (!response.ok) {
      throw new Error("Weather service error (status " + response.status + ").");
    }
    const {current, current_units: units, daily} = await response.json();
    return {
      ...this.describe(current.weather_code),
      temperature: this.round(current.temperature_2m),
      tempUnit: units.temperature_2m,
      humidity: this.round(current.relative_humidity_2m),
      windSpeed: this.round(current.wind_speed_10m),
      windUnit: units.wind_speed_10m,
      days: daily.time.map((date, i) => ({
        date,
        ...this.describe(daily.weather_code[i]),
        max: this.round(daily.temperature_2m_max[i]),
        min: this.round(daily.temperature_2m_min[i])
      }))
    };
  }

  round(value) {
    return Number.isFinite(value) ? Math.round(value) : "—";
  }

  describe(code) {
    if (code === 0) return {icon: "☀️", description: "Clear sky"};
    if (code === 1 || code === 2) return {icon: "🌤️", description: "Partly cloudy"};
    if (code === 3) return {icon: "☁️", description: "Overcast"};
    if ([45, 48].includes(code)) return {icon: "🌫️", description: "Fog"};
    if ([51, 53, 55, 56, 57].includes(code)) return {icon: "🌦️", description: "Drizzle"};
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return {icon: "🌧️", description: "Rain"};
    if ([71, 73, 75, 77, 85, 86].includes(code)) return {icon: "❄️", description: "Snow"};
    if ([95, 96, 99].includes(code)) return {icon: "⛈️", description: "Thunderstorm"};
    return {icon: "—", description: "Conditions unavailable"};
  }
}
