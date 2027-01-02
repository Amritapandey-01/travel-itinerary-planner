# Travel Itinerary Planner

A web app for planning trips, built as a TYIT project with HTML, CSS, JavaScript, and browser localStorage.

**Live demo:** https://amritapandey-01.github.io/travel-itinerary-planner/

## Overview

The app has two roles. Tourists plan their own trips day by day and can copy itineraries that guides publish. Guides create a profile and tour packages with day-by-day activities, then publish them for tourists to use.

## Features

### Both roles
- Sign up and log in, choosing a role (Tourist or Guide)
- Each role can open only its own pages
- Data is saved in the browser and survives a refresh
- Logout

### Tourist
- Create trips with a name, destination, start date, and end date
- Add, edit, and delete activities with day, time, location, cost, and notes
- Day-by-day view with a subtotal for each day and a total budget
- Suggested Goa places picker that fills in an activity's title and location
- Open any activity in Google Maps
- Print or save the itinerary as a PDF
- Browse published guide itineraries and copy one into your trips

### Guide
- Dashboard showing the number of packages, published packages, and drafts
- Profile with name, city, languages, and contact details
- Create tour packages with a duration and a price per person
- Build each package's itinerary with the same activity tools
- Publish or unpublish packages, so only published packages are visible to tourists
- Price summary comparing the price per person with the activity costs


## Technologies

- **Front end:** HTML5, CSS3, and JavaScript, hosted on GitHub Pages
- **Back end:** Node.js and Express, with JSON Web Tokens for login and bcrypt for password hashing
- **Database:** MongoDB Atlas, accessed through Mongoose
- **Security:** route ownership checks, rate limiting on login and signup, and helmet for HTTP headers
- **Hosting:** the API runs on Render, and the database runs on MongoDB Atlas
## Project structure

```
travel-itinerary-planner/
├── index.html        login and signup
├── tourist.html      tourist dashboard
├── browse.html       browse guide itineraries
├── trip.html         one trip's itinerary
├── guide.html        guide dashboard
├── packages.html     guide's package list
├── package.html      one package's itinerary
├── css/style.css
├── js/
│   ├── storage.js    all localStorage reads and writes
│   ├── auth.js       login and signup
│   ├── guard.js      role-based page protection
│   ├── tourist.js
│   ├── browse.js
│   ├── trip.js
│   ├── guide.js
│   ├── packages.js
│   ├── package.js
│   └── places.js     suggested Goa places
├── screenshots/
└── README.md
```

## How to run

**Option 1: Live site.** Open https://amritapandey-01.github.io/travel-itinerary-planner/. The first request can take about 50 seconds while the free server wakes up.

**Option 2: Run locally.**

1. Clone the repo and open it in VS Code.
2. Run `cd backend` and `npm install`.
3. Create `backend/.env` with:

## Screenshots

![Login](screenshots/login.png)
![Tourist dashboard](screenshots/tourist-trips.png)
![Trip itinerary](screenshots/trip-itinerary.png)
![Print preview](screenshots/print-preview.png)
![Browse guide itineraries](screenshots/browse.png)
![Guide dashboard](screenshots/guide-dashboard.png)
![Package itinerary](screenshots/package-itinerary.png)

## Limitations

- The free hosting service sleeps after 15 minutes without traffic, so the first request is slow.
- Rate limits apply per internet address, so many users on one network share a limit.
- Login tokens are stored in the browser's localStorage. A production app would use secure cookies.
- No real booking or payment. Those need supplier APIs and a payment gateway.
- Google Maps links open a search only. The project doesn't use a Maps API key.

## Future scope

- A backend with a database for real accounts and shared data
- Real booking through supplier APIs, with a payment gateway in test mode
- Weather and currency information for each destination
- Drag-and-drop reordering of activities

## Author

Amrita Pandey, TYIT, Mulund College of Commerce, 2026-27