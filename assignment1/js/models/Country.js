/**
 * Country
 * Model that holds the data we need from the REST Countries response.
 * It hides the shape of the raw JSON from the rest of the app.
 */
class Country {
  constructor(data) {
    const name = data.name || {};
    const flags = data.flags || {};

    this.commonName = name.common || "Unknown";
    this.officialName = name.official || this.commonName;
    this.capital = Array.isArray(data.capital) && data.capital.length > 0 ? data.capital[0] : null;
    this.region = data.region || "N/A";
    this.subregion = data.subregion || "N/A";
    this.population = data.population || 0;
    this.area = data.area || 0;
    this.flagUrl = flags.svg || flags.png || "";
    this.flagAlt = flags.alt || "Flag of " + this.commonName;
    this.timezones = data.timezones || [];
    this.borders = data.borders || [];
    this.drivingSide = data.car && data.car.side ? data.car.side : "N/A";
    this.mapUrl = data.maps && data.maps.googleMaps ? data.maps.googleMaps : null;

    // languages and currencies are objects in the API, e.g. { ara: "Arabic" }
    this.languages = data.languages ? Object.values(data.languages) : [];
    this.currencies = data.currencies
      ? Object.values(data.currencies).map((c) => c.name + (c.symbol ? " (" + c.symbol + ")" : ""))
      : [];

    // Calling code is split into a root and suffixes, e.g. "+9" and ["62"]
    this.callingCode = null;
    if (data.idd && data.idd.root) {
      const suffixes = data.idd.suffixes || [];
      this.callingCode = data.idd.root + (suffixes.length === 1 ? suffixes[0] : "");
    }

    // Prefer the capital coordinates, fall back to the country coordinates
    const capitalCoords = data.capitalInfo && data.capitalInfo.latlng;
    const coords = capitalCoords && capitalCoords.length === 2 ? capitalCoords : data.latlng;
    this.latitude = coords && coords.length === 2 ? coords[0] : null;
    this.longitude = coords && coords.length === 2 ? coords[1] : null;

    // The place that the weather is shown for (the capital by default)
    this.placeName = capitalCoords && capitalCoords.length === 2 && this.capital
      ? this.capital
      : this.commonName;
  }

  /**
   * Used when the user searched for a city. The weather will be shown for that city
   * instead of the capital.
   */
  useCity(city) {
    this.placeName = city.name;
    this.latitude = city.latitude;
    this.longitude = city.longitude;
  }

  hasCoordinates() {
    return this.latitude !== null && this.longitude !== null;
  }

  getFormattedPopulation() {
    return this.population.toLocaleString("en-US");
  }

  getFormattedArea() {
    return this.area.toLocaleString("en-US") + " km²";
  }
}
