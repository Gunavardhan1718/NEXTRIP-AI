
// ==========================================
// NEXTRIP AI - MAIN APPLICATION
// ==========================================

const tripForm = document.querySelector("#tripForm");
const tripResult = document.querySelector("#tripResult");
const savedTripsContainer = document.querySelector("#savedTrips");
const savedCount = document.querySelector("#savedCount");

const STORAGE_KEY = "nextrip_saved_trips";

let currentTrip = null;

// Reveal page sections and destination cards as they enter the viewport.
const motionTargets = document.querySelectorAll(
    ".hero, .main-content > section, .destination-card, .auth-card"
);
const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const motionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    motionTargets.forEach(element => {
        const siblings = Array.from(element.parentElement.children)
            .filter(sibling => sibling.matches(".destination-card, .auth-card"));
        const delay = siblings.includes(element)
            ? Math.min(siblings.indexOf(element), 2) * 100
            : 0;

        element.style.setProperty("--motion-delay", `${delay}ms`);
        element.classList.add("motion-reveal");
        motionObserver.observe(element);
    });
}

// ==========================================
// 1. HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatCurrency(amount) {
    return Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function getSavedTrips() {
    try {
        const trips = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(trips) ? trips : [];
    } catch {
        return [];
    }
}

function saveTrips(trips) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

// ==========================================
// 2. DAY 6 - ITINERARY GENERATOR
// ==========================================

function generateItinerary(destination, days, travelType) {

    const activities = {
        Adventure: [
            "Explore a popular trekking or adventure trail",
            "Try a local outdoor adventure activity",
            "Discover scenic viewpoints and hidden spots"
        ],

        Relaxation: [
            "Enjoy a peaceful morning and explore nearby cafes",
            "Visit a beautiful nature spot and relax",
            "Spend time exploring local markets"
        ],

        Family: [
            "Visit popular family-friendly attractions",
            "Explore a local park or entertainment area",
            "Enjoy local food and family activities"
        ],

        Cultural: [
            "Explore historical landmarks and monuments",
            "Visit museums and cultural attractions",
            "Discover local traditions and markets"
        ],

        Romantic: [
            "Enjoy a scenic sunset and a romantic dinner",
            "Explore beautiful photo spots together",
            "Spend a relaxing day discovering local cafes"
        ]
    };

    const selectedActivities =
        activities[travelType] || activities.Adventure;

    const itinerary = [];

    for (let i = 1; i <= days; i++) {

        const activity = selectedActivities[(i - 1) % selectedActivities.length];

        itinerary.push({
            day: i,
            title: `Day ${i} in ${destination}`,
            activities: [
                `Morning: ${activity}`,
                `Afternoon: Explore attractions around ${destination}`,
                `Evening: Enjoy local food and relax`
            ]
        });
    }

    return itinerary;
}

function displayItinerary(itinerary) {

    return `
        <div class="itinerary-section">
            <h3>📅 Your ${itinerary.length}-Day Itinerary</h3>

            <div class="itinerary-list">
                ${itinerary.map(day => `
                    <article class="itinerary-day">
                        <h4>${escapeHTML(day.title)}</h4>

                        <ul>
                            ${day.activities.map(activity => `
                                <li>${escapeHTML(activity)}</li>
                            `).join("")}
                        </ul>
                    </article>
                `).join("")}
            </div>
        </div>
    `;
}

// ==========================================
// 3. DAY 8 - SMART TRAVEL SUGGESTIONS
// ==========================================

function generateSuggestions(destination, travelType, budget, days, travelers) {

    const suggestions = [];

    if (budget / travelers / days < 1500) {
        suggestions.push(
            "Consider budget-friendly accommodation and local transport."
        );
    } else {
        suggestions.push(
            "You may have room in your budget for a comfortable stay or special experiences."
        );
    }

    const typeSuggestions = {
        Adventure: "Pack comfortable shoes and suitable outdoor clothing.",
        Relaxation: "Keep your schedule flexible and leave time to unwind.",
        Family: "Plan activities that are suitable for everyone in your group.",
        Cultural: "Explore local heritage sites and try traditional cuisine.",
        Romantic: "Consider adding a scenic evening or special dining experience."
    };

    suggestions.push(
        typeSuggestions[travelType] || typeSuggestions.Adventure
    );

    suggestions.push(
        `Research local transport and popular attractions in ${destination} before departure.`
    );

    if (days >= 5) {
        suggestions.push(
            "Your trip is long enough to consider exploring nearby destinations."
        );
    }

    return suggestions;
}

function displaySuggestions(suggestions) {

    return `
        <div class="suggestions-section">
            <h3>✨ Smart Travel Suggestions</h3>

            <ul>
                ${suggestions.map(item => `
                    <li>${escapeHTML(item)}</li>
                `).join("")}
            </ul>
        </div>
    `;
}

// ==========================================
// 4. GENERATE TRIP
// ==========================================

tripForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const destination = document.querySelector("#destination").value.trim();
    const origin = document.querySelector("#origin").value.trim();
    const days = Number(document.querySelector("#days").value);
    const travelers = Number(document.querySelector("#travelers").value);
    const travelType = document.querySelector("#travelType").value;
    const budget = Number(document.querySelector("#budget").value);

    if (
        !destination ||
        !origin ||
        !Number.isInteger(days) ||
        days < 1 ||
        days > 30 ||
        !Number.isInteger(travelers) ||
        travelers < 1 ||
        travelers > 20 ||
        !Number.isFinite(budget) ||
        budget <= 0
    ) {
        tripResult.textContent = "Please enter valid trip details.";
        return;
    }

    const dailyBudget = budget / (days * travelers);

    // Generate itinerary and suggestions
    const itinerary = generateItinerary(
        destination,
        days,
        travelType
    );

    const suggestions = generateSuggestions(
        destination,
        travelType,
        budget,
        days,
        travelers
    );

    // Store current trip in memory
    currentTrip = {
        id: Date.now().toString(),
        destination,
        origin,
        days,
        travelers,
        travelType,
        budget,
        dailyBudget,
        itinerary,
        suggestions
    };

    // Display trip preview
    tripResult.innerHTML = `
        <div class="trip-preview">

            <h3>✨ Your Trip Preview</h3>

            <div class="trip-summary">
                <p><strong>From:</strong> ${escapeHTML(origin)}</p>
                <p><strong>Destination:</strong> ${escapeHTML(destination)}</p>
                <p><strong>Duration:</strong> ${days} days</p>
                <p><strong>Travelers:</strong> ${travelers}</p>
                <p><strong>Travel Type:</strong> ${escapeHTML(travelType)}</p>
                <p><strong>Total Budget:</strong> ₹${formatCurrency(budget)}</p>
                <p><strong>Daily Budget Per Person:</strong>
                    ₹${formatCurrency(dailyBudget)}
                </p>
            </div>

            ${displayItinerary(itinerary)}

            ${displaySuggestions(suggestions)}

            <button type="button" id="saveTripBtn" class="primary-btn">
                ♥ Save This Trip
            </button>

        </div>
    `;

    tripResult.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// ==========================================
// 5. DAY 7 - SAVE TRIPS
// ==========================================

tripResult.addEventListener("click", function(event) {

    if (event.target.id !== "saveTripBtn" || !currentTrip) {
        return;
    }

    const trips = getSavedTrips();

    // Avoid saving the same generated trip twice
    if (trips.some(trip => trip.id === currentTrip.id)) {
        event.target.textContent = "✓ Already Saved";
        return;
    }

    trips.push(currentTrip);
    saveTrips(trips);

    event.target.textContent = "✓ Trip Saved";

    renderSavedTrips();
    displayUpcomingTrips(trips);
});

// ==========================================
// 6. DISPLAY SAVED TRIPS
// ==========================================

function renderSavedTrips() {

    const trips = getSavedTrips();

    savedCount.textContent =
        `${trips.length} ${trips.length === 1 ? "trip" : "trips"}`;

    if (trips.length === 0) {
        savedTripsContainer.innerHTML = `
            <p class="empty-state">
                No saved trips yet. Create your first trip!
            </p>
        `;
        return;
    }

    savedTripsContainer.innerHTML = trips.map(trip => `

        <article class="saved-trip-card">

            <div>
                <span class="section-label">SAVED DESTINATION</span>
                <h3>${escapeHTML(trip.destination)}</h3>

                <p>From: ${escapeHTML(trip.origin)}</p>
                <p>${trip.days} days · ${trip.travelers} travelers</p>
                <p>${escapeHTML(trip.travelType)}</p>

                <strong>₹${formatCurrency(trip.budget)}</strong>
            </div>

            <button
                type="button"
                class="delete-trip-btn"
                data-trip-id="${escapeHTML(trip.id)}"
                aria-label="Delete trip to ${escapeHTML(trip.destination)}">
                Delete
            </button>

        </article>

    `).join("");
}

// ==========================================
// 7. DELETE SAVED TRIPS
// ==========================================

savedTripsContainer.addEventListener("click", function(event) {

    const deleteButton = event.target.closest(".delete-trip-btn");

    if (!deleteButton) return;

    const tripId = deleteButton.dataset.tripId;

    const updatedTrips = getSavedTrips().filter(
        trip => trip.id !== tripId
    );

    saveTrips(updatedTrips);
    renderSavedTrips();
    displayUpcomingTrips(updatedTrips);
});

// ==========================================
// 8. INITIALIZE APP
// ==========================================

renderSavedTrips();

// ===================================
// NEXTRIP AI UPCOMING TRIPS SIDEBAR
// ===================================

const upcomingImages = {
    goa: "assets/images/goa.jpg",
    manali: "assets/images/manali.jpg",
    jaipur: "assets/images/jaipur.jpg"
};

function getDestinationImage(destination) {

    const place = destination.toLowerCase().trim();

    if (place.includes("goa")) {
        return upcomingImages.goa;
    }

    if (place.includes("manali")) {
        return upcomingImages.manali;
    }

    if (place.includes("jaipur")) {
        return upcomingImages.jaipur;
    }

    return "assets/images/goa.jpg";
}

function displayUpcomingTrips(trips) {

    const container =
        document.getElementById("upcomingTripsList");

    const count =
        document.getElementById("upcomingCount");

    if (!container || !count) return;

    // Only show future or today's trips
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = trips.filter(trip => {
        if (!trip.date) return true;

        const date = new Date(trip.date + "T00:00:00");

        return !isNaN(date.getTime()) && date >= today;
    });

    count.textContent = upcoming.length;

    if (upcoming.length === 0) {
        container.innerHTML = `
            <p class="empty-upcoming">
                No upcoming trips yet.
            </p>
        `;
        return;
    }

    container.innerHTML = upcoming.map(trip => {

        const image = getDestinationImage(trip.destination);

        return `
            <div class="upcoming-trip-card">

                <img src="${image}"
                     alt="${escapeHTML(trip.destination)}">

                <div class="upcoming-trip-details">

                    <h4>${escapeHTML(trip.destination)}</h4>

                    <p>📅 ${escapeHTML(trip.date || "Date not set")}</p>

                    <p>₹${Number(trip.budget || 0).toLocaleString("en-IN")}</p>

                </div>

            </div>
        `;

    }).join("");
}

// ===================================
// PAGE INTERACTIONS
// ===================================

const startPlanningBtn = document.querySelector("#startPlanningBtn");
const destinationInput = document.querySelector("#destination");

if (startPlanningBtn) {
    startPlanningBtn.addEventListener("click", () => {
        document.querySelector("#planner").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        setTimeout(() => destinationInput?.focus(), 500);
    });
}

document.querySelectorAll(".explore-btn").forEach(button => {
    button.addEventListener("click", () => {
        const card = button.closest(".destination-card");
        const destination = card?.querySelector("h3")?.textContent.trim();

        if (destination && destinationInput) {
            destinationInput.value = destination;
            document.querySelector("#planner").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
            setTimeout(() => destinationInput.focus(), 500);
        }
    });
});
d
const FAVORITES_KEY = "nextrip_favorites";

function getFavorites() {
    try {
        const favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY));
        return Array.isArray(favorites) ? favorites : [];
    } catch {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function updateFavoriteButton(button, isFavorite, destination) {
    button.textContent = isFavorite ? "♥" : "♡";
    button.setAttribute("aria-pressed", String(isFavorite));
    button.setAttribute(
        "aria-label",
        `${isFavorite ? "Remove" : "Add"} ${destination} ${isFavorite ? "from" : "to"} favorites`
    );
}

document.querySelectorAll(".favorite-btn").forEach(button => {
    const card = button.closest(".destination-card");
    const destination = card?.querySelector("h3")?.textContent.trim();

    if (!destination) return;

    let favorites = getFavorites();
    updateFavoriteButton(button, favorites.includes(destination), destination);

    button.addEventListener("click", () => {
        favorites = getFavorites();
        const isFavorite = favorites.includes(destination);

        favorites = isFavorite
            ? favorites.filter(place => place !== destination)
            : [...favorites, destination];

        saveFavorites(favorites);
        updateFavoriteButton(button, !isFavorite, destination);
    });
});

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelector(".nav-link.active")?.classList.remove("active");
        link.classList.add("active");
    });
});

// Keep saved trips visible in the upcoming section.
displayUpcomingTrips(getSavedTrips());

// ===================================
// LOCAL ACCOUNT STATE
// ===================================

const ACCOUNT_KEY = "nextrip_account";
const SESSION_KEY = "nextrip_session";
const signupForm = document.querySelector("#signupForm");
const loginForm = document.querySelector("#loginForm");
const loggedOut = document.querySelector("#loggedOut");
const loggedIn = document.querySelector("#loggedIn");
const authMessage = document.querySelector("#authMessage");

function showSession(account) {
    if (!account) {
        loggedOut.hidden = false;
        loggedIn.hidden = true;
        return;
    }

    loggedOut.hidden = true;
    loggedIn.hidden = false;
    document.querySelector("#userName").textContent = account.name;
    document.querySelector("#userEmail").textContent = account.email;
}

function readAccount() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    } catch {
        return null;
    }
}

const activeEmail = localStorage.getItem(SESSION_KEY);
showSession(activeEmail ? readAccount() : null);

if (signupForm) {
    signupForm.addEventListener("submit", event => {
        event.preventDefault();

        const account = {
            name: document.querySelector("#signupName").value.trim(),
            email: document.querySelector("#signupEmail").value.trim().toLowerCase(),
            password: document.querySelector("#signupPassword").value
        };

        if (!account.name || account.password.length < 6) return;

        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
        localStorage.setItem(SESSION_KEY, account.email);
        authMessage.textContent = "Account created successfully.";
        showSession(account);
        signupForm.reset();
    });
}

if (loginForm) {
    loginForm.addEventListener("submit", event => {
        event.preventDefault();

        const email = document.querySelector("#loginEmail").value.trim().toLowerCase();
        const password = document.querySelector("#loginPassword").value;
        const account = readAccount();

        if (!account || account.email !== email || account.password !== password) {
            authMessage.textContent = "The email or password is incorrect.";
            return;
        }

        localStorage.setItem(SESSION_KEY, email);
        authMessage.textContent = "Welcome back.";
        showSession(account);
        loginForm.reset();
    });
}

document.querySelector("#logoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    authMessage.textContent = "You have been logged out.";
    showSession(null);
});
