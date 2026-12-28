const STORAGE_KEY = "nextrip_saved_trips";
const savedTripsContainer = document.querySelector("#savedTrips");
const savedCount = document.querySelector("#savedCount");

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

function renderSavedTrips() {
    const trips = getSavedTrips();

    savedCount.textContent =
        `${trips.length} ${trips.length === 1 ? "trip" : "trips"}`;

    if (trips.length === 0) {
        savedTripsContainer.innerHTML = `
            <div class="empty-state trips-empty">
                <span class="empty-trip-icon" aria-hidden="true">✈</span>
                <h3>Your next adventure starts here</h3>
                <p>You haven't saved any trips yet. Create a trip and save it to see it here.</p>
                <a href="index.html#planner" class="primary-btn">
                    Create your first trip <span aria-hidden="true">→</span>
                </a>
            </div>
        `;
        return;
    }

    savedTripsContainer.innerHTML = trips.map(trip => `
        <article class="saved-trip-card trip-library-card">
            <div class="trip-library-details">
                <div class="trip-library-heading">
                    <span class="trip-card-icon" aria-hidden="true">✈</span>
                    <div>
                        <span class="section-label">SAVED DESTINATION</span>
                        <h3>${escapeHTML(trip.destination)}</h3>
                    </div>
                </div>
                <div class="trip-library-meta">
                    <p><span>Starting from</span><strong>${escapeHTML(trip.origin)}</strong></p>
                    <p><span>Duration</span><strong>${escapeHTML(trip.days)} days</strong></p>
                    <p><span>Travelers</span><strong>${escapeHTML(trip.travelers)}</strong></p>
                    <p><span>Travel style</span><strong>${escapeHTML(trip.travelType)}</strong></p>
                </div>
            </div>
            <div class="trip-library-footer">
                <p><span>Total budget</span><strong>₹${formatCurrency(trip.budget)}</strong></p>
                <button
                    type="button"
                    class="delete-trip-btn"
                    data-trip-id="${escapeHTML(trip.id)}"
                    aria-label="Delete trip to ${escapeHTML(trip.destination)}">
                    Remove trip
                </button>
            </div>
        </article>
    `).join("");
}

savedTripsContainer.addEventListener("click", event => {
    const deleteButton = event.target.closest(".delete-trip-btn");

    if (!deleteButton) return;

    const updatedTrips = getSavedTrips().filter(
        trip => String(trip.id) !== deleteButton.dataset.tripId
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTrips));
    renderSavedTrips();
});

renderSavedTrips();
