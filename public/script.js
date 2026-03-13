// Modal Elements
const authModal = document.getElementById("authModal");
const bookingModal = document.getElementById("bookingModal");

// Auth Form Elements
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const authTabs = document.querySelectorAll("#authModal .tab");
const authTitle = document.getElementById("authTitle");

// Booking Elements
const carNameInput = document.getElementById("carName");
const carNameDisplay = document.getElementById("carNameDisplay");

// --- Auth Modal Logic ---
function openModal() {
    authModal.style.display = "flex";
    showLogin(); // Default to login view
}

function closeModal() {
    authModal.style.display = "none";
}

function showLogin() {
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
    authTabs[0].classList.add("active");
    authTabs[1].classList.remove("active");
    authTitle.innerText = "Login";
}

function showSignup() {
    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
    authTabs[1].classList.add("active");
    authTabs[0].classList.remove("active");
    authTitle.innerText = "Sign Up";
}

// --- Booking Modal Logic ---
function openBooking(carName) {
    if (!bookingModal) return;
    bookingModal.style.display = "flex";

    // Set both the hidden input and the visible display H3
    if (carNameInput) carNameInput.value = carName;
    if (carNameDisplay) carNameDisplay.innerText = carName;
}

function closeBooking() {
    if (!bookingModal) return;
    bookingModal.style.display = "none";
}

// --- Global Event Listeners ---
// Close modals when clicking outside of the modal content
window.onclick = function (e) {
    if (e.target === authModal) {
        closeModal();
    }
    if (e.target === bookingModal) {
        closeBooking();
    }
};

// Handle widget tabs visual toggle (Rent a Car vs Airport)
document.addEventListener('DOMContentLoaded', () => {
    const widgetTabs = document.querySelectorAll('.widget-tab');
    widgetTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active from all
        });
    });
});

// --- Dynamic Car Fetching ---
const API_URL = 'http://localhost:3000/api/cars';
const carGrid = document.getElementById('carGrid');

async function fetchAndRenderCars() {
    if (!carGrid) return; // Only run on pages with the car grid
    
    try {
        const response = await fetch(API_URL);
        const cars = await response.json();
        
        carGrid.innerHTML = '';
        
        cars.forEach((car, index) => {
            const badgeHtml = index === 0 ? `<div class="badge">Bestseller</div>` : '';
            
            const carCard = document.createElement('div');
            carCard.className = 'car-card';
            carCard.innerHTML = `
                ${badgeHtml}
                <img class="car-img" src="${car.image}" alt="${car.name}">
                <div class="car-info">
                    <h3>${car.name}</h3>
                    <p class="specs">${car.specs}</p>
                    <div class="rating">${car.rating || 'New'} (${car.trips || '0 trips'})</div>
                    <div class="price-row">
                        <div class="price">
                            <span class="currency">₹</span>${car.price.toLocaleString()} <span class="per">/ day</span>
                        </div>
                        <button class="book-btn" onclick="openBooking('${car.name}')">Book</button>
                    </div>
                </div>
            `;
            carGrid.appendChild(carCard);
        });
    } catch (error) {
        console.error('Error fetching cars:', error);
        carGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">Could not load cars. Please ensure the backend server is running.</p>';
    }
}

// Load cars when DOM is ready
document.addEventListener('DOMContentLoaded', fetchAndRenderCars);
