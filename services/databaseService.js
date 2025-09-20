const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class DatabaseService {
    constructor() {
        this.db = null;
        this.dbPath = path.join(__dirname, '..', 'trigonometry_solver.db');
    }

    /**
     * Initialize the database
     */
    initializeDatabase() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err.message);
                    reject(err);
                } else {
                    console.log('Connected to SQLite database');
                    this.createTables().then(resolve).catch(reject);
                }
            });
        });
    }

    /**
     * Create necessary tables
     */
    createTables() {
        return new Promise((resolve, reject) => {
            const createProblemsTable = `
                CREATE TABLE IF NOT EXISTS problems (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    type TEXT NOT NULL,
                    sides TEXT NOT NULL,
                    solution TEXT NOT NULL,
                    timestamp TEXT NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `;

            const createTripletsTable = `
                CREATE TABLE IF NOT EXISTS triplets (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    a INTEGER NOT NULL,
                    b INTEGER NOT NULL,
                    c INTEGER NOT NULL,
                    type TEXT NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `;

            this.db.run(createProblemsTable, (err) => {
                if (err) {
                    console.error('Error creating problems table:', err.message);
                    reject(err);
                } else {
                    console.log('Problems table created/verified');
                }
            });

            this.db.run(createTripletsTable, (err) => {
                if (err) {
                    console.error('Error creating triplets table:', err.message);
                    reject(err);
                } else {
                    console.log('Triplets table created/verified');
                    resolve();
                }
            });
        });
    }

    /**
     * Save a problem and its solution
     * @param {Object} problemData - Problem data to save
     */
    saveProblem(problemData) {
        return new Promise((resolve, reject) => {
            const { type, sides, solution, timestamp } = problemData;
            
            const sql = `
                INSERT INTO problems (type, sides, solution, timestamp)
                VALUES (?, ?, ?, ?)
            `;

            this.db.run(sql, [
                type,
                JSON.stringify(sides),
                JSON.stringify(solution),
                timestamp
            ], function(err) {
                if (err) {
                    console.error('Error saving problem:', err.message);
                    reject(err);
                } else {
                    console.log(`Problem saved with ID: ${this.lastID}`);
                    resolve(this.lastID);
                }
            });
        });
    }

    /**
     * Get all problems
     * @returns {Array} Array of problems
     */
    getAllProblems() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT id, type, sides, solution, timestamp, created_at
                FROM problems
                ORDER BY created_at DESC
            `;

            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    console.error('Error fetching problems:', err.message);
                    reject(err);
                } else {
                    const problems = rows.map(row => ({
                        id: row.id,
                        type: row.type,
                        sides: JSON.parse(row.sides),
                        solution: JSON.parse(row.solution),
                        timestamp: row.timestamp,
                        created_at: row.created_at
                    }));
                    resolve(problems);
                }
            });
        });
    }

    /**
     * Get a problem by ID
     * @param {number} id - Problem ID
     * @returns {Object} Problem data
     */
    getProblemById(id) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT id, type, sides, solution, timestamp, created_at
                FROM problems
                WHERE id = ?
            `;

            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    console.error('Error fetching problem:', err.message);
                    reject(err);
                } else if (row) {
                    resolve({
                        id: row.id,
                        type: row.type,
                        sides: JSON.parse(row.sides),
                        solution: JSON.parse(row.solution),
                        timestamp: row.timestamp,
                        created_at: row.created_at
                    });
                } else {
                    resolve(null);
                }
            });
        });
    }

    /**
     * Save a Pythagorean triplet
     * @param {Object} tripletData - Triplet data to save
     */
    saveTriplet(tripletData) {
        return new Promise((resolve, reject) => {
            const { a, b, c, type } = tripletData;
            
            const sql = `
                INSERT INTO triplets (a, b, c, type)
                VALUES (?, ?, ?, ?)
            `;

            this.db.run(sql, [a, b, c, type], function(err) {
                if (err) {
                    console.error('Error saving triplet:', err.message);
                    reject(err);
                } else {
                    console.log(`Triplet saved with ID: ${this.lastID}`);
                    resolve(this.lastID);
                }
            });
        });
    }

    /**
     * Get all triplets
     * @returns {Array} Array of triplets
     */
    getAllTriplets() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT id, a, b, c, type, created_at
                FROM triplets
                ORDER BY created_at DESC
            `;

            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    console.error('Error fetching triplets:', err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    /**
     * Close the database connection
     */
    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('Database connection closed');
                }
            });
        }
    }
}

module.exports = new DatabaseService();

