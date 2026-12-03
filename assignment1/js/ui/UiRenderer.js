/**
 * UiRenderer
 * Only responsible for changing what is shown on the page.
 * It does not call any API.
 */
class UiRenderer {
  constructor() {
    this.resultBox = document.getElementById("result");
    this.messageBox = document.getElementById("message");
    this.matchesBox = document.getElementById("matches");
    this.recentBox = document.getElementById("recent-box");
    this.recentList = document.getElementById("recent-list");
  }

  /* ---------- Messages ---------- */

  showMessage(text, isError) {
    this.messageBox.textContent = text;
    this.messageBox.className = isError ? "message error" : "message";
  }

  hideMessage() {
    this.messageBox.className = "message hidden";
  }

  clearResult() {
    this.resultBox.innerHTML = "";
    this.resultBox.className = "hidden";
    this.matchesBox.innerHTML = "";
    this.matchesBox.className = "hidden";
  }

  /* ---------- Recent searches ---------- */

  renderRecent(names) {
    if (names.length === 0) {
      this.recentBox.className = "chips hidden";
      return;
    }

    this.recentList.innerHTML = names
      .map((name) => '<button type="button" class="chip" data-country="' + this.escapeAttribute(name) + '">' + this.escape(name) + "</button>")
      .join("");
    this.recentBox.className = "chips";
  }

  /* ---------- Matches (when the search returns more than one country) ---------- */

  renderMatches(countries, selectedIndex) {
    if (countries.length < 2) {
      this.matchesBox.innerHTML = "";
      this.matchesBox.className = "hidden";
      return;
    }

    const buttons = countries
      .map((country, index) => {
        const activeClass = index === selectedIndex ? " active" : "";
        return '<button type="button" class="match-btn' + activeClass + '" data-index="' + index + '">' + this.escape(country.commonName) + "</button>";
      })
      .join("");

    this.matchesBox.innerHTML = "<span>Multiple matches:</span>" + buttons;
    this.matchesBox.className = "matches";
  }

  /* ---------- Country ---------- */

  renderCountry(country) {
    const languages = country.languages.join(", ") || "N/A";
    const currencies = country.currencies.join(", ") || "N/A";
    const timezones = this.shortList(country.timezones, 2);

    const mapUrl = this.safeUrl(country.mapUrl);
    const flagUrl = this.safeUrl(country.flagUrl);
    const mapLink = mapUrl
      ? '<a class="map-link" href="' + this.escapeAttribute(mapUrl) + '" target="_blank" rel="noopener">Open in Google Maps</a>'
      : "";

    const html =
      '<section class="card">' +
        '<div class="country-header">' +
          (flagUrl ? '<img src="' + this.escapeAttribute(flagUrl) + '" alt="' + this.escapeAttribute(country.flagAlt) + '">' : '') +
          "<div>" +
            "<h2>" + this.escape(country.commonName) + "</h2>" +
            '<p class="official">' + this.escape(country.officialName) + "</p>" +
            '<span class="badge">' + this.escape(country.region) + "</span>" +
            '<span class="badge">' + this.escape(country.subregion) + "</span>" +
            "<div>" + mapLink + "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<div class="stats">' +
        this.stat(country.capital || "N/A", "Capital") +
        this.stat(country.getFormattedPopulation(), "Population") +
        this.stat(country.getFormattedArea(), "Area") +
        this.stat(country.borders.length, "Neighbors") +
      "</div>" +

      '<section class="card">' +
        "<h3>Details</h3>" +
        '<ul class="info-list">' +
          this.row("Languages", languages) +
          this.row("Currencies", currencies) +
          this.row("Time zones", timezones) +
          this.row("Calling code", country.callingCode || "N/A") +
          this.row("Driving side", this.capitalize(country.drivingSide)) +
        "</ul>" +
      "</section>" +

      '<div id="weather-slot"></div>';

    this.resultBox.innerHTML = html;
    this.resultBox.className = "";
  }

  /* ---------- Weather ---------- */

  renderWeatherLoading() {
    const slot = document.getElementById("weather-slot");
    slot.innerHTML = '<section class="card"><h3>Weather</h3><p>Loading weather...</p></section>';
  }

  /**
   * Draws the weather card. onUnitChange is called with "celsius" or "fahrenheit"
   * when the user clicks one of the unit buttons.
   */
  renderWeather(country, weather, unit, onUnitChange) {
    const slot = document.getElementById("weather-slot");
    const cityName = country.placeName;

    const forecast = weather.days
      .map((day) =>
        '<div class="day">' +
          '<div class="name">' + this.formatDay(day.date) + "</div>" +
          '<div class="icon" title="' + day.description + '">' + day.icon + "</div>" +
          '<div class="range">' + day.max + "° <span class=\"low\">" + day.min + "°</span></div>" +
        "</div>"
      )
      .join("");

    slot.innerHTML =
      '<section class="card">' +
        '<div class="weather-top">' +
          "<h3>Weather in " + this.escape(cityName) + "</h3>" +
          '<div class="unit-toggle">' +
            '<button type="button" data-unit="celsius" class="' + (unit === "celsius" ? "active" : "") + '">°C</button>' +
            '<button type="button" data-unit="fahrenheit" class="' + (unit === "fahrenheit" ? "active" : "") + '">°F</button>' +
          "</div>" +
        "</div>" +
        '<div class="weather-now">' +
          '<span class="icon">' + weather.icon + "</span>" +
          '<span class="temp">' + weather.temperature + weather.tempUnit + "</span>" +
          '<span class="desc">' + weather.description + "</span>" +
        "</div>" +
        '<div class="weather-meta">Humidity ' + weather.humidity + "% &nbsp;|&nbsp; Wind " + weather.windSpeed + " " + weather.windUnit + "</div>" +
        '<div class="forecast">' + forecast + "</div>" +
      "</section>";

    const buttons = slot.querySelectorAll(".unit-toggle button");
    buttons.forEach((button) => {
      button.addEventListener("click", () => onUnitChange(button.dataset.unit));
    });
  }

  renderWeatherError(text) {
    const slot = document.getElementById("weather-slot");
    slot.innerHTML = '<section class="card"><h3>Weather</h3><p>' + this.escape(text) + "</p></section>";
  }

  /* ---------- Helpers ---------- */

  stat(value, label) {
    return '<div class="stat"><div class="value">' + this.escape(String(value)) + '</div><div class="label">' + label + "</div></div>";
  }

  row(label, value) {
    return '<li><span class="label">' + label + '</span><span class="value">' + this.escape(String(value)) + "</span></li>";
  }

  shortList(items, limit) {
    if (items.length === 0) {
      return "N/A";
    }
    const shown = items.slice(0, limit).join(", ");
    return items.length > limit ? shown + " (+" + (items.length - limit) + " more)" : shown;
  }

  formatDay(dateString) {
    const date = new Date(dateString + "T00:00:00");
    return date.toLocaleDateString("en-US", { weekday: "short" });
  }

  capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  safeUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  escapeAttribute(text) {
    return this.escape(text).replaceAll('"', "&quot;").replaceAll("'", "&#39;");
  }

  // Prevents text from the API from being interpreted as HTML
  escape(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}
