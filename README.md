# Country Explorer

Country Explorer is a web app for looking up countries and cities and checking current weather and a five-day forecast.

## Student

| Name | Student ID |
|---|---|
| Ahmad Nimer | 1240443 |

## App Preview

![Country Explorer application](assignment1/screenshots/country-explorer.png)

## Features

- Search for a country or city by name.
- View country details such as its flag, capital, region, population, languages, and currencies.
- Check current weather and a five-day forecast.
- Switch between Celsius and Fahrenheit.
- Reopen recent searches.

## How It Works

1. When you search for a country, the app retrieves its details from REST Countries. It uses the capital's coordinates for the weather request when they are available.
2. If there is no country match, the app searches for the city using Open-Meteo Geocoding. It uses the city result's country code to load country details and its coordinates to request local weather.
3. Open-Meteo Forecast returns the current conditions and five-day forecast for the selected coordinates.

## APIs Used

| API | Method | Endpoint | Purpose |
|---|---|---|---|
| REST Countries | `GET` | `https://restcountries.conventus.de/v3.1/name/{name}` | Find countries by name |
| REST Countries | `GET` | `https://restcountries.conventus.de/v3.1/alpha/{code}` | Retrieve country details by code |
| Open-Meteo Geocoding | `GET` | `https://geocoding-api.open-meteo.com/v1/search` | Find a city's coordinates and country code |
| Open-Meteo Forecast | `GET` | `https://api.open-meteo.com/v1/forecast` | Retrieve current weather and a five-day forecast |

## How to Run

1. Clone the repository or download and extract its ZIP file.
2. Open `assignment1/index.html` in a browser with an internet connection.
3. Search for `Japan` to test country search or `Tokyo` to test city search.

The app uses HTML, CSS, and JavaScript with the Fetch API. No API key or build step is required.

## API Testing

| Postman request | Screenshot | Sample JSON response |
|---|---|---|
| Country details for Japan | [Screenshot](assignment1/screenshots/images/1-country-japan.png) | [JSON](assignment1/postman/1-country-japan.json) |
| Weather for Tokyo | [Screenshot](assignment1/screenshots/images/2-tokyo-weather.png) | [JSON](assignment1/postman/2-tokyo-weather.json) |
| City lookup for Tokyo | [Screenshot](assignment1/screenshots/images/3-tokyo-geocoding.png) | [JSON](assignment1/postman/3-tokyo-geocoding.json) |

The JSON files are saved Postman responses for reference. The app fetches fresh data from the APIs when a search is made.