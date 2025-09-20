const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const pythagoreanService = require('./services/pythagoreanService');
const databaseService = require('./services/databaseService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Initialize database
databaseService.initializeDatabase();

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'temp1.html'));
});

// API Routes
app.get('/api/pythagorean-triplets', (req, res) => {
    try {
        const triplets = pythagoreanService.generateTriplets(10);
        res.json({
            success: true,
            data: triplets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.post('/api/calculate-trig-ratios', (req, res) => {
    try {
        const { a, b, c } = req.body;
        
        if (!a || !b || !c) {
            return res.status(400).json({
                success: false,
                error: 'Missing triangle sides (a, b, c)'
            });
        }

        // Validate if it's a valid right triangle
        if (!pythagoreanService.isValidRightTriangle(a, b, c)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid right triangle sides'
            });
        }

        const ratios = pythagoreanService.calculateTrigRatios(a, b, c);
        
        // Save to database
        databaseService.saveProblem({
            type: 'trigonometry',
            sides: { a, b, c },
            solution: ratios,
            timestamp: new Date().toISOString()
        });

        res.json({
            success: true,
            data: ratios
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/problems', (req, res) => {
    try {
        const problems = databaseService.getAllProblems();
        res.json({
            success: true,
            data: problems
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/random-problem', (req, res) => {
    try {
        const problem = pythagoreanService.generateRandomProblem();
        res.json({
            success: true,
            data: problem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Something went wrong!'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Template 1 available at http://localhost:${PORT}`);
});

