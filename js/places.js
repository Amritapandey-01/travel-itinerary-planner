// places.js - suggested Goa places for the activity form.
// Picking one fills in the Title and Location fields. Used by trip.html and package.html.

const SUGGESTED_PLACES = [
  {
    group: "Forts",
    places: [
      { name: "Fort Aguada", location: "Fort Aguada, Candolim, Goa" },
      { name: "Reis Magos Fort", location: "Reis Magos Fort, Verem, Goa" },
      { name: "Chapora Fort", location: "Chapora Fort, Vagator, Goa" },
      { name: "Cabo de Rama Fort", location: "Cabo de Rama Fort, Goa" }
    ]
  },
  {
    group: "Beaches",
    places: [
      { name: "Calangute Beach", location: "Calangute Beach, Goa" },
      { name: "Baga Beach", location: "Baga Beach, Goa" },
      { name: "Anjuna Beach", location: "Anjuna Beach, Goa" },
      { name: "Palolem Beach", location: "Palolem Beach, Canacona, Goa" }
    ]
  },
  {
    group: "Churches and temples",
    places: [
      { name: "Basilica of Bom Jesus", location: "Basilica of Bom Jesus, Old Goa" },
      { name: "Se Cathedral", location: "Se Cathedral, Old Goa" },
      { name: "Mangueshi Temple", location: "Mangueshi Temple, Priol, Goa" }
    ]
  },
  {
    group: "Markets and nature",
    places: [
      { name: "Anjuna Flea Market", location: "Anjuna Flea Market, Anjuna, Goa" },
      { name: "Mapusa Market", location: "Mapusa Market, Mapusa, Goa" },
      { name: "Dudhsagar Falls", location: "Dudhsagar Falls, Goa" }
    ]
  }
];

// Find a place by its name, searching every group
function findPlaceByName(name) {
  for (const group of SUGGESTED_PLACES) {
    const place = group.places.find(item => item.name === name);
    if (place) {
      return place;
    }
  }
  return null;
}

// Build the dropdown and connect it to the form, if this page has one
document.addEventListener("DOMContentLoaded", () => {
  const picker = document.getElementById("place-picker");
  if (!picker) {
    return; // this page has no activity form
  }

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose a suggested Goa place (optional)";
  picker.appendChild(placeholder);

  SUGGESTED_PLACES.forEach(group => {
    // optgroup puts a heading above each group of options
    const optgroup = document.createElement("optgroup");
    optgroup.label = group.group;

    group.places.forEach(place => {
      const option = document.createElement("option");
      option.value = place.name;
      option.textContent = place.name;
      optgroup.appendChild(option);
    });

    picker.appendChild(optgroup);
  });

  // When a place is chosen, copy it into the Title and Location fields
  picker.addEventListener("change", () => {
    const place = findPlaceByName(picker.value);
    if (!place) {
      return;
    }
    document.getElementById("activity-title").value = place.name;
    document.getElementById("activity-location").value = place.location;
    picker.value = ""; // reset the dropdown so the same place can be picked again
  });
});