/**
 * GeocodingApi
 * Finds a city by name using the Open-Meteo geocoding service.
 * Root resource:  https://geocoding-api.open-meteo.com/v1
 * Resource path:  /search
 * HTTP method:    GET
 * Query params:   name, count, language, format
 */
class GeocodingApi {
  constructor() {
    this.baseUrl = "https://geocoding-api.open-meteo.com/v1";
  }

  /**
   * Returns { name, region, countryCode, latitude, longitude } for the best match,
   * or null if no city was found.
   */
  async searchCity(name) {
    const params = new URLSearchParams({
      name: name,
      count: 1,
      language: "en",
      format: "json"
    });
    const url = this.baseUrl + "/search?" + params.toString();

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("City search service error (status " + response.status + ").");
    }

    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      return null;
    }

    const city = data.results[0];
    return {
      name: city.name,
      region: city.admin1 || "",
      countryCode: city.country_code,
      latitude: city.latitude,
      longitude: city.longitude
    };
  }
}
