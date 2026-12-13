
// Get today's date
const today = new Date();

// Format date
const formattedDate = today.toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric"
});

// Display date on Dashboard
const dateElement = document.getElementById("today");

dateElement.textContent = "Today: " + formattedDate;
