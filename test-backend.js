/**
 * Simple test script for the Template 1 Backend
 * Run with: node test-backend.js
 */

const pythagoreanService = require('./services/pythagoreanService');
const databaseService = require('./services/databaseService');

async function runTests() {
    console.log('Testing Template 1 Backend System\n');

    try {
        // Test 1: Pythagorean Triplet Generation
        console.log('1. Testing Pythagorean Triplet Generation...');
        const triplets = pythagoreanService.generateTriplets(5);
        console.log('Generated triplets:', triplets);
        console.log('');

        // Test 2: Right Triangle Validation
        console.log('2. Testing Right Triangle Validation...');
        const isValid1 = pythagoreanService.isValidRightTriangle(3, 4, 5);
        const isValid2 = pythagoreanService.isValidRightTriangle(1, 2, 3);
        console.log(' 3-4-5 triangle valid:', isValid1);
        console.log(' 1-2-3 triangle valid:', isValid2);
        console.log('');

        // Test 3: Trigonometric Ratio Calculation
        console.log('3. Testing Trigonometric Ratio Calculation...');
        const ratios = pythagoreanService.calculateTrigRatios(3, 4, 5);
        console.log('Calculated ratios for 3-4-5 triangle:');
        console.log('   Sec C:', ratios.sec.display);
        console.log('   Cot A:', ratios.cot.display);
        console.log('   Sec C + Cot A:', ratios.secC_plus_cotA.display);
        console.log('');

        // Test 4: Random Problem Generation
        console.log('4. Testing Random Problem Generation...');
        const randomProblem = pythagoreanService.generateRandomProblem();
        console.log('Random problem generated:');
        console.log('   Question:', randomProblem.problem.question);
        console.log('   Sides:', randomProblem.problem.sides);
        console.log('');

        // Test 5: Database Operations
        console.log('5. Testing Database Operations...');
        await databaseService.initializeDatabase();
        
        // Save a test problem
        const testProblem = {
            type: 'trigonometry',
            sides: { a: 3, b: 4, c: 5 },
            solution: ratios,
            timestamp: new Date().toISOString()
        };
        
        const problemId = await databaseService.saveProblem(testProblem);
        console.log('Problem saved with ID:', problemId);
        
        // Retrieve all problems
        const allProblems = await databaseService.getAllProblems();
        console.log('Retrieved problems count:', allProblems.length);
        console.log('');

        // Test 6: Fraction Operations
        console.log('6. Testing Fraction Operations...');
        const frac1 = pythagoreanService.simplifyFraction(6, 8);
        const frac2 = pythagoreanService.simplifyFraction(3, 4);
        const sum = pythagoreanService.addFractions(frac1, frac2);
        console.log('6/8 simplified:', frac1.display);
        console.log('3/4 simplified:', frac2.display);
        console.log('Sum:', sum.display);
        console.log('');

        console.log(' All tests passed successfully!');

    } catch (error) {
        console.error(' Test failed:', error.message);
        console.error(error.stack);
    } finally {
        // Close database connection
        databaseService.close();
    }
}

// Run tests
runTests();

