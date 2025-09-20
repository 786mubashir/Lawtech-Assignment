const math = require('mathjs');

class PythagoreanService {
    constructor() {
        this.commonTriplets = [
            [3, 4, 5],
            [5, 12, 13],
            [7, 24, 25],
            [8, 15, 17],
            [9, 40, 41],
            [11, 60, 61],
            [12, 35, 37],
            [13, 84, 85],
            [16, 63, 65],
            [20, 21, 29]
        ];
    }

    /**
     * Generate Pythagorean triplets
     * @param {number} count - Number of triplets to generate
     * @returns {Array} Array of triplets
     */
    generateTriplets(count = 10) {
        const triplets = [];
        
        // Add common triplets first
        for (let i = 0; i < Math.min(count, this.commonTriplets.length); i++) {
            triplets.push({
                a: this.commonTriplets[i][0],
                b: this.commonTriplets[i][1],
                c: this.commonTriplets[i][2],
                type: 'common'
            });
        }

        // Generate additional triplets if needed
        if (count > this.commonTriplets.length) {
            let m = 2;
            while (triplets.length < count) {
                for (let n = 1; n < m; n++) {
                    if (triplets.length >= count) break;
                    
                    const a = m * m - n * n;
                    const b = 2 * m * n;
                    const c = m * m + n * n;
                    
                    if (a > 0 && b > 0 && c > 0) {
                        triplets.push({
                            a: a,
                            b: b,
                            c: c,
                            type: 'generated'
                        });
                    }
                }
                m++;
            }
        }

        return triplets.slice(0, count);
    }

    /**
     * Check if three sides form a valid right triangle
     * @param {number} a - Side a
     * @param {number} b - Side b
     * @param {number} c - Side c (hypotenuse)
     * @returns {boolean} True if valid right triangle
     */
    isValidRightTriangle(a, b, c) {
        const sides = [a, b, c].sort((x, y) => x - y);
        const [side1, side2, hypotenuse] = sides;
        
        return Math.abs((side1 * side1 + side2 * side2) - (hypotenuse * hypotenuse)) < 0.0001;
    }

    /**
     * Calculate trigonometric ratios for a right triangle
     * @param {number} a - Side a (perpendicular)
     * @param {number} b - Side b (base)
     * @param {number} c - Side c (hypotenuse)
     * @returns {Object} Trigonometric ratios
     */
    calculateTrigRatios(a, b, c) {
        // Ensure c is the hypotenuse
        const sides = [a, b, c].sort((x, y) => x - y);
        const [perpendicular, base, hypotenuse] = sides;
        
        // Determine which side is which based on the original input
        let perp, bas, hyp;
        if (c === Math.max(a, b, c)) {
            hyp = c;
            perp = a;
            bas = b;
        } else if (b === Math.max(a, b, c)) {
            hyp = b;
            perp = a;
            bas = c;
        } else {
            hyp = a;
            perp = b;
            bas = c;
        }

        const ratios = {
            // Basic ratios
            sin: this.simplifyFraction(perp, hyp),
            cos: this.simplifyFraction(bas, hyp),
            tan: this.simplifyFraction(perp, bas),
            
            // Reciprocal ratios
            sec: this.simplifyFraction(hyp, bas),
            csc: this.simplifyFraction(hyp, perp),
            cot: this.simplifyFraction(bas, perp),
            
            // Combined calculation (Sec C + Cot A)
            secC_plus_cotA: this.addFractions(
                this.simplifyFraction(hyp, bas),
                this.simplifyFraction(bas, perp)
            ),
            
            // Triangle sides
            sides: {
                perpendicular: perp,
                base: bas,
                hypotenuse: hyp
            },
            
            // Verification
            verification: {
                pythagorean: this.verifyPythagorean(perp, bas, hyp),
                difference: hyp - bas,
                difference_squared: (hyp * hyp) - (bas * bas),
                perpendicular_squared: perp * perp
            }
        };

        return ratios;
    }

    /**
     * Simplify a fraction to its lowest terms
     * @param {number} numerator
     * @param {number} denominator
     * @returns {Object} Simplified fraction
     */
    simplifyFraction(numerator, denominator) {
        const gcd = this.gcd(numerator, denominator);
        return {
            numerator: numerator / gcd,
            denominator: denominator / gcd,
            decimal: numerator / denominator,
            display: `${numerator / gcd}/${denominator / gcd}`
        };
    }

    /**
     * Add two fractions
     * @param {Object} frac1 - First fraction
     * @param {Object} frac2 - Second fraction
     * @returns {Object} Sum of fractions
     */
    addFractions(frac1, frac2) {
        const lcm = this.lcm(frac1.denominator, frac2.denominator);
        const newNum1 = frac1.numerator * (lcm / frac1.denominator);
        const newNum2 = frac2.numerator * (lcm / frac2.denominator);
        const sumNum = newNum1 + newNum2;
        
        return this.simplifyFraction(sumNum, lcm);
    }

    /**
     * Calculate Greatest Common Divisor
     * @param {number} a
     * @param {number} b
     * @returns {number} GCD
     */
    gcd(a, b) {
        return b === 0 ? a : this.gcd(b, a % b);
    }

    /**
     * Calculate Least Common Multiple
     * @param {number} a
     * @param {number} b
     * @returns {number} LCM
     */
    lcm(a, b) {
        return (a * b) / this.gcd(a, b);
    }

    /**
     * Verify Pythagorean theorem
     * @param {number} a
     * @param {number} b
     * @param {number} c
     * @returns {boolean}
     */
    verifyPythagorean(a, b, c) {
        return Math.abs((a * a + b * b) - (c * c)) < 0.0001;
    }

    /**
     * Generate a random trigonometry problem
     * @returns {Object} Random problem with solution
     */
    generateRandomProblem() {
        const triplets = this.generateTriplets(5);
        const randomTriplet = triplets[Math.floor(Math.random() * triplets.length)];
        const { a, b, c } = randomTriplet;
        
        const solution = this.calculateTrigRatios(a, b, c);
        
        return {
            problem: {
                sides: { a, b, c },
                question: `Find (Sec C + Cot A) for a right triangle with sides ${a}, ${b}, ${c}`
            },
            solution: solution
        };
    }
}

module.exports = new PythagoreanService();

