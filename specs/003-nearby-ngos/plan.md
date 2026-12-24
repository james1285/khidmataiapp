# Implementation Plan: Real NGOs Near Me

- **Data**: replace the demo hubs in src/data.js with sourced NGOs. Sorting reuses the existing distance function.
- **Location**: browser geolocation in src/location.js, only after a tap. No outside service is called.
- **Screens**: src/NearMe.jsx for the list; src/PlacePicker.jsx is shared with the donor's pickup step.
- **Matching**: nearest NGO with room. The invented "accepts these diets" data was removed.

## Constitution Check

Food safety unchanged. Honest: sources, demo labels and "call first" are shown. Works offline by choosing an area.
