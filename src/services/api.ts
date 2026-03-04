import axios from 'axios';

// GitHub API
export class GithubService {
    async getUserInfo(username: string) {
        try {
            const response = await axios.get(`https://api.github.com/users/${username}`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to fetch GitHub info.');
        }
    }
}

// Weather API (Open-Meteo)
export class WeatherService {
    async getWeather(city: string) {
        try {
            // 1. Get coordinates for city
            const geoRes = await axios.get(`https://geocoding-api.open-meteo.com/v1/search`, {
                params: { name: city, count: 1 }
            });

            const results = geoRes.data.results;
            if (!results || results.length === 0) {
                throw new Error(`Location '${city}' not found.`);
            }

            const { latitude, longitude, name, country } = results[0];

            // 2. Get weather for coordinates
            const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
                params: {
                    latitude,
                    longitude,
                    current_weather: true
                }
            });

            return {
                location: `${name}, ${country}`,
                weather: weatherRes.data.current_weather
            };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch weather data.');
        }
    }
}

// Quote API
export class QuoteService {
    async getRandomQuote() {
        try {
            // using official joke api since it's simpler
            const response = await axios.get('https://dummyjson.com/quotes/random');
            return response.data;
        } catch (error: any) {
            throw new Error('Failed to fetch quote.');
        }
    }
}
