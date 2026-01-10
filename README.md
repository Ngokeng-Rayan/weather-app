# Weather App

## Overview

This is a weather application built as a Frontend Mentor challenge. The app provides real-time weather information using the OpenWeatherMap API, featuring current conditions, hourly forecasts, and 7-day forecasts with a beautiful, responsive interface.

### The challenge

Users should be able to:

- Search for weather information by entering a location in the search bar
- View current weather conditions including temperature, weather icon, and location details
- See additional weather metrics like "feels like" temperature, humidity percentage, wind speed, and precipitation amounts
- Browse a 7-day weather forecast with daily high/low temperatures and weather icons
- View an hourly forecast showing temperature changes throughout the day
- Switch between different days of the week using the day selector in the hourly forecast section
- Toggle between Imperial and Metric measurement units via the units dropdown
- Switch between specific temperature units (Celsius and Fahrenheit) and measurement units for wind speed (km/h and mph) and precipitation (millimeters and inches)
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- Access recent search history when clicking on the search bar
- Get weather data based on their current location on initial load

### Links

- Solution URL: [GitHub Repository](https://github.com/Ngokeng-Rayan/weather-app)
- Live Site URL: [Weather App on Vercel](https://weather-app-mu-ten-40.vercel.app/)

## My process

### Built with

- Semantic HTML5 markup
- CSS custom properties
- Flexbox
- CSS Grid
- Vanilla JavaScript
- OpenWeatherMap API
- Geolocation API
- LocalStorage for search history
- Mobile-first responsive design

### Key Features

- **Geolocation**: Automatically detects user's location on first load
- **Search History**: Stores and displays the last 4 searched cities
- **Unit Conversion**: Seamless switching between Imperial and Metric units
- **Loading States**: Skeleton screens for better UX during data fetching
- **Error Handling**: User-friendly error messages for API failures and invalid searches
- **Responsive Design**: Optimized for mobile (375px) and desktop (1440px) screens
- **Accessibility**: Keyboard navigation and focus states for all interactive elements

### What I learned

This project helped me strengthen my skills in:

- Working with external APIs and handling asynchronous data
- Implementing localStorage for persistent user data
- Creating skeleton loading states for better perceived performance
- Building responsive layouts with CSS Grid and Flexbox
- Managing multiple UI states (loading, error, success, no results)
- Implementing search history with dropdown functionality

### Continued development

Future improvements could include:

- Adding weather alerts and warnings
- Implementing weather maps integration
- Adding more detailed weather information (UV index, air quality, etc.)
- Supporting multiple language options
- Adding weather comparison between cities
- Implementing dark/light theme toggle

## Author

- GitHub - [Ngokeng-Rayan](https://github.com/Ngokeng-Rayan)
- Frontend Mentor - [@Ngokeng-Rayan](https://www.frontendmentor.io/profile/Ngokeng-Rayan)

## Acknowledgments

- Design by [Frontend Mentor](https://www.frontendmentor.io)
- Weather data provided by [OpenWeatherMap API](https://openweathermap.org/api)
- Icons and assets from the Frontend Mentor design files
