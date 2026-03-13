const API_URL = 'http://localhost:3000/api/cars';
const LOGIN_URL = 'http://localhost:3000/api/admin/login';

// Elements
const adminLoginOverlay = document.getElementById('adminLoginOverlay');
const adminDashboard = document.getElementById('adminDashboard');
const adminLoginForm = document.getElementById('adminLoginForm');
const loginError = document.getElementById('loginError');

const adminModal = document.getElementById('adminModal');
const adminCarForm = document.getElementById('adminCarForm');
const adminModalTitle = document.getElementById('adminModalTitle');
const adminCarTableBody = document.getElementById('adminCarTableBody');

// --- Authentication Logic ---

// Check if already logged in on page load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('nova_admin_token');
    if (token) {
        showDashboard();
        fetchCars();
    } else {
        showLogin();
    }
});

// Handle Login
adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    try {
        const response = await fetch(LOGIN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.token) {
            localStorage.setItem('nova_admin_token', data.token);
            loginError.classList.add('hidden');
            showDashboard();
            fetchCars();
        } else {
            loginError.innerText = data.error || 'Invalid credentials';
            loginError.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Login error:', error);
        loginError.innerText = 'Server connection failed';
        loginError.classList.remove('hidden');
    }
});

function adminLogout() {
    localStorage.removeItem('nova_admin_token');
    showLogin();
}

function showLogin() {
    adminLoginOverlay.classList.remove('hidden');
    adminDashboard.classList.add('hidden');
    adminLoginForm.reset();
    loginError.classList.add('hidden');
}

function showDashboard() {
    adminLoginOverlay.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
}

// Helper to get auth headers
function getAuthHeaders() {
    const token = localStorage.getItem('nova_admin_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}


// --- API Interaction Logic ---

// Fetch and display cars (Public endpoint, no token needed for GET)
async function fetchCars() {
    try {
        const response = await fetch(API_URL);
        const cars = await response.json();
        renderTable(cars);
    } catch (error) {
        console.error('Error fetching cars:', error);
        alert('Failed to load fleet data. Server error.');
    }
}

// Render the table
function renderTable(cars) {
    adminCarTableBody.innerHTML = '';
    cars.forEach(car => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${car.image}" alt="${car.name}"></td>
            <td><strong>${car.name}</strong></td>
            <td>${car.specs}</td>
            <td>₹${car.price.toLocaleString()}</td>
            <td>${car.trips || '0 trips'}</td>
            <td>${car.rating || 'New'}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editCar('${car.id}')">Modify</button>
                <button class="action-btn delete-btn" onclick="deleteCar('${car.id}')">Decommission</button>
            </td>
        `;
        adminCarTableBody.appendChild(tr);
    });
}

// Open Modal for Add
function openAdminModal() {
    adminModal.style.display = 'flex';
    adminModalTitle.innerText = 'Register New Vehicle';
    adminCarForm.reset();
    document.getElementById('carId').value = ''; // clear id for new
}

// Close Modal
function closeAdminModal() {
    adminModal.style.display = 'none';
}

// Open Modal for Edit (GET is public)
async function editCar(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const car = await response.json();
        
        document.getElementById('carId').value = car.id;
        document.getElementById('carName').value = car.name;
        document.getElementById('carSpecs').value = car.specs;
        document.getElementById('carPrice').value = car.price;
        document.getElementById('carImage').value = car.image;
        
        adminModalTitle.innerText = 'Modify Vehicle Configuration';
        adminModal.style.display = 'flex';
    } catch (error) {
        console.error('Error fetching car details:', error);
    }
}

// Delete Car (Protected)
async function deleteCar(id) {
    if(confirm('Warning: Are you sure you wish to permanently remove this vehicle from the fleet?')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders() // Pass token
            });
            
            if(response.ok) {
                fetchCars();
            } else if (response.status === 401 || response.status === 403) {
                alert('Session expired or unauthorized. Please log in again.');
                adminLogout();
            } else {
                alert('Command failed. Vehicle could not be removed.');
            }
        } catch (error) {
            console.error('Error deleting car:', error);
        }
    }
}

// Handle Form Submit (Add / Edit) - (Protected)
adminCarForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('carId').value;
    const carData = {
        name: document.getElementById('carName').value,
        specs: document.getElementById('carSpecs').value,
        price: Number(document.getElementById('carPrice').value),
        image: document.getElementById('carImage').value || 'hero-car.jpg'
    };

    try {
        let response;
        if(id) {
            // Update
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: getAuthHeaders(), // Pass token
                body: JSON.stringify(carData)
            });
        } else {
            // Add New
            response = await fetch(API_URL, {
                method: 'POST',
                headers: getAuthHeaders(), // Pass token
                body: JSON.stringify(carData)
            });
        }

        if(response.ok) {
            closeAdminModal();
            fetchCars();
        } else if (response.status === 401 || response.status === 403) {
            alert('Session expired or unauthorized. Please log in again.');
            adminLogout();
        } else {
            alert('Command failed. Details could not be saved.');
        }
    } catch (error) {
        console.error('Error saving car:', error);
    }
});
