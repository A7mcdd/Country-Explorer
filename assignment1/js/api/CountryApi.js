/**
 * CountryApi
 * Talks to the REST Countries service.
 * Root resource:  https://restcountries.conventus.de/v3.1
 * Resource path:  /name/{name}
 * HTTP method:    GET
 */
class CountryApi {
  constructor() {
    this.baseUrl = "https://restcountries.conventus.de/v3.1";
    this.maxResults = 6;
  }

  /**
   * Searches countries by name and returns a list of Country objects.
   * The best match (exact name) is placed first.
   * Throws an Error with a readable message if the request fails.
   */
  async searchByName(name) {
    const url = this.baseUrl + "/name/" + encodeURIComponent(name);

    const response = await fetch(url);

    if (response.status === 404) {
      throw this.notFoundError(name);
    }
    if (!response.ok) {
      throw new Error("Country service error (status " + response.status + ").");
    }

    const data = await response.json();

    // The API normally returns an array, but we make sure we always work with one
    const list = Array.isArray(data) ? data : [data];
    const valid = list.filter((item) => item && item.name && item.name.common);

    if (valid.length === 0) {
      throw this.notFoundError(name);
    }

    return this.sortByBestMatch(valid, name)
      .slice(0, this.maxResults)
      .map((item) => new Country(item));
  }

  /**
   * Gets one country by its 2 letter code (e.g. JO). Resource path: /alpha/{code}
   */
  async getByCode(code) {
    const response = await fetch(this.baseUrl + "/alpha/" + encodeURIComponent(code));
    if (!response.ok) {
      throw new Error("Country service error (status " + response.status + ").");
    }
    const data = await response.json();
    const item = Array.isArray(data) ? data[0] : data;
    return new Country(item);
  }

  notFoundError(name) {
    const error = new Error('Nothing found for "' + name + '". Check the spelling and try again.');
    error.notFound = true;
    return error;
  }

  // Exact matches first, then the countries with the biggest population
  sortByBestMatch(list, name) {
    const typed = name.trim().toLowerCase();
    return list.slice().sort((a, b) => {
      const aExact = a.name.common.toLowerCase() === typed ? 1 : 0;
      const bExact = b.name.common.toLowerCase() === typed ? 1 : 0;
      if (aExact !== bExact) {
        return bExact - aExact;
      }
      return (b.population || 0) - (a.population || 0);
    });
  }
}
