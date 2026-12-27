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

- HTML5 and CSS3 (Flexbox, Grid, and print styles)
- JavaScript (arrow functions, template literals, and array methods such as `filter`, `map`, `reduce`, and `sort`)
- localStorage for saving data
- Web Crypto API (SHA-256) for hashing passwords
- Git and GitHub for version control, and GitHub Pages for hosting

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

Option 1: Open the live demo link above.

Option 2: Run it on your computer.

1. Clone the repo: `git clone https://github.com/Amritapandey-01/travel-itinerary-planner.git`
2. Open the folder in VS Code.
3. Install the **Live Server** extension by Ritwick Dey.
4. Right-click `index.html` and choose **Open with Live Server**.

Accounts and trips are stored in the browser you use, so they don't carry over between browsers or between the live site and your computer.

## Screenshots

![Login](screenshots/login.png)
![Tourist dashboard](screenshots/tourist-trips.png)
![Trip itinerary](screenshots/trip-itinerary.png)
![Print preview](screenshots/print-preview.png)
![Browse guide itineraries](screenshots/browse.png)
![Guide dashboard](screenshots/guide-dashboard.png)
![Package itinerary](screenshots/package-itinerary.png)

## Limitations

- Passwords are hashed in the browser. A real application stores and checks passwords on a server.
- Route guards control which pages open, but anyone who edits browser storage can get around them.
- There is no real booking, payment, or live flight or hotel data. Those need a backend and paid supplier APIs.
- Google Maps links open a search only. The project doesn't use a Maps API key.

## Future scope

- A backend with a database for real accounts and shared data
- Real booking through supplier APIs, with a payment gateway in test mode
- Weather and currency information for each destination
- Drag-and-drop reordering of activities

## Author

Amrita Pandey, TYIT, Mulund College of Commerce, 2026-27