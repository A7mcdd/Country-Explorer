/**
 * App
 * Connects the form, the API classes, the history store and the UI renderer.
 */
class App {
  constructor() {
    this.countryApi = new CountryApi();
    this.weatherApi = new WeatherApi();
    this.geocodingApi = new GeocodingApi();
    this.history = new HistoryStore();
    this.ui = new UiRenderer();

    this.form = document.getElementById("search-form");
    this.input = document.getElementById("country-input");

    this.countries = [];       // results of the last search
    this.selectedIndex = 0;    // which result is displayed
    this.unit = "celsius";     // current temperature unit
    this.searchId = 0;
    this.weatherRequestId = 0;         // used to ignore old responses
  }

  init() {
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.search(this.input.value);
    });

    // Quick buttons (popular and recent countries)
    document.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (chip && chip.dataset.country) {
        this.input.value = chip.dataset.country;
        this.search(chip.dataset.country);
      }
    });

    // Buttons for choosing between several matches
    document.getElementById("matches").addEventListener("click", (event) => {
      const button = event.target.closest(".match-btn");
      if (button) {
        this.selectCountry(Number(button.dataset.index));
      }
    });

    document.getElementById("clear-recent").addEventListener("click", () => {
      this.history.clear();
      this.ui.renderRecent([]);
    });

    this.ui.renderRecent(this.history.getAll());
  }

  async search(rawName) {
    const name = rawName.trim();
    if (name === "") {
      return;
    }

    const currentSearch = ++this.searchId;
    this.ui.clearResult();
    this.ui.showMessage("Searching...", false);

    try {
      const countries = await this.findCountries(name);

      // A newer search was started, ignore this response
      if (currentSearch !== this.searchId) {
        return;
      }

      this.countries = countries;
      this.ui.hideMessage();
      this.selectCountry(0);
    } catch (error) {
      if (currentSearch === this.searchId) {
        this.ui.showMessage(error.message, true);
      }
    }
  }

  /**
   * First tries to find a country with this name.
   * If there is none, tries to find a city and loads the country of that city.
   */
  async findCountries(name) {
    try {
      return await this.countryApi.searchByName(name);
    } catch (error) {
      if (!error.notFound) {
        throw error;
      }
    }

    const city = await this.geocodingApi.searchCity(name);
    if (!city) {
      throw this.countryApi.notFoundError(name);
    }

    const country = await this.countryApi.getByCode(city.countryCode);
    country.useCity(city);
    country.searchName = name;
    return [country];
  }

  selectCountry(index) {
    this.selectedIndex = index;
    const country = this.countries[index];

    this.history.add(country.searchName || country.commonName);
    this.ui.renderRecent(this.history.getAll());

    this.ui.renderMatches(this.countries, index);
    this.ui.renderCountry(country);
    this.loadWeather(country);
  }

  async loadWeather(country) {
    const requestId = ++this.weatherRequestId;
    if (!country.hasCoordinates()) {
      this.ui.renderWeatherError("No coordinates available for this country.");
      return;
    }

    const currentSearch = this.searchId;
    this.ui.renderWeatherLoading();

    try {
      const weather = await this.weatherApi.getWeather(country.latitude, country.longitude, this.unit);

      // The user searched for or selected something else in the meantime
      if (currentSearch !== this.searchId || requestId !== this.weatherRequestId) {
        return;
      }

      this.ui.renderWeather(country, weather, this.unit, (newUnit) => {
        this.unit = newUnit;
        this.loadWeather(country);
      });
    } catch (error) {
      if (currentSearch === this.searchId && requestId === this.weatherRequestId) {
        this.ui.renderWeatherError("Could not load the weather right now. Please try again.");
      }
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const app = new App();
  app.init();
});
