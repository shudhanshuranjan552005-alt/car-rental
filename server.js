const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'cars.json');
const SECRET_KEY = 'novarides_super_secret_key_123'; // In production, use environment variables

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read data
const readData = () => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading data:", err);
        return [];
    }
};

// Helper to write data
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error("Error writing data:", err);
        return false;
    }
};

// --- Authentication Middleware ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token.' });
        req.user = user;
        next();
    });
};

// --- API Endpoints ---

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    // Hardcoded credentials for demonstration
    if (username === 'admin' && password === 'admin123') {
        const token = jwt.sign({ username: username, role: 'admin' }, SECRET_KEY, { expiresIn: '2h' });
        res.json({ token: token, message: 'Login successful' });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// Get all cars (Public)
// Get all cars (Public)
app.get('/api/cars', (req, res) => {
    const cars = readData();
    res.json(cars);
});

// Get a single car by ID
app.get('/api/cars/:id', (req, res) => {
    const cars = readData();
    const car = cars.find(c => c.id === req.params.id);
    if (car) {
        res.json(car);
    } else {
        res.status(404).json({ error: 'Car not found' });
    }
});

// Add a new car (Protected)
app.post('/api/cars', authenticateToken, (req, res) => {
    const cars = readData();
    const newCar = {
        id: Date.now().toString(),
        name: req.body.name,
        specs: req.body.specs,
        price: req.body.price,
        rating: req.body.rating || "New",
        trips: req.body.trips || "0 trips",
        image: req.body.image || "hero-car.jpg" // default image if not provided
    };
    cars.push(newCar);
    
    if (writeData(cars)) {
        res.status(201).json(newCar);
    } else {
        res.status(500).json({ error: 'Failed to save car' });
    }
});

// Update an existing car (Protected)
app.put('/api/cars/:id', authenticateToken, (req, res) => {
    const cars = readData();
    const index = cars.findIndex(c => c.id === req.params.id);
    
    if (index !== -1) {
        cars[index] = { ...cars[index], ...req.body, id: cars[index].id };
        if (writeData(cars)) {
            res.json(cars[index]);
        } else {
            res.status(500).json({ error: 'Failed to update car' });
        }
    } else {
        res.status(404).json({ error: 'Car not found' });
    }
});

// Delete a car (Protected)
app.delete('/api/cars/:id', authenticateToken, (req, res) => {
    const cars = readData();
    const filteredCars = cars.filter(c => c.id !== req.params.id);
    
    if (cars.length !== filteredCars.length) {
        if (writeData(filteredCars)) {
            res.json({ message: 'Car deleted successfully' });
        } else {
            res.status(500).json({ error: 'Failed to delete car' });
        }
    } else {
        res.status(404).json({ error: 'Car not found' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
