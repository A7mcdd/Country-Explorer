# Country Explorer

## Student

| Name | Student ID |
|------|------------|
| Ahmad Nimer | 1240443 |

## Description
Country Explorer is a small web app. The user types a country or a city name and the app shows:

- The flag, official name, region, capital, population, area, languages, currencies, time zones and more
- A link to the country on Google Maps
- The current weather in the capital city and a 5 day forecast (with a °C / °F switch)
- Quick buttons for popular countries and a list of recent searches

The scenario is a traveler who wants to learn the basics about a country and check the weather there before a trip.

## APIs Used
The app uses a public REST Countries v3.1 instance and two Open-Meteo endpoints. No API key is required.

| API | Endpoint | Method | Used for |
|-----|----------|--------|----------|
| [REST Countries](https://restcountries.conventus.de) | `https://restcountries.conventus.de/v3.1/name/{name}` | GET | Country information |
| [Open-Meteo](https://open-meteo.com) | `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=..` | GET | Current weather and forecast |
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | `https://geocoding-api.open-meteo.com/v1/search?name=..` | GET | Finding a city by name |

Country searches use the capital coordinates when available. City searches use Open-Meteo Geocoding coordinates and load country details by country code. Both flows then request weather for the selected location.

## Project Structure
```
assignment1/
├── index.html
├── style.css
├── README.md
└── js/
    ├── api/
    │   ├── CountryApi.js    # calls REST Countries
    │   ├── GeocodingApi.js  # finds cities (Open-Meteo geocoding)
    │   └── WeatherApi.js    # calls Open-Meteo
    ├── models/
    │   └── Country.js       # country data model
    ├── storage/
    │   └── HistoryStore.js  # saves recent searches (localStorage)
    ├── ui/
    │   └── UiRenderer.js    # updates the page
    └── app.js               # App class, connects everything
```

## How to Run
No libraries or build tools are needed. Only an internet connection and a browser.

1. Clone the repository.
2. Open the `assignment1` folder.
3. Open `index.html` in a browser (double-click it).
4. Type a country name and press **Search**.

Optional: run a local server instead, for example `python -m http.server 8000` inside `assignment1`, then open `http://localhost:8000`.

## Technologies
HTML, CSS, JavaScript (Fetch API, ES6 classes)
