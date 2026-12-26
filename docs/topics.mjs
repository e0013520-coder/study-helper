// Ready questions for school topics, so practice needs no AI requests.
// Topics follow the Common Core (math) and NGSS (science). The questions are our own, not official ones.
// One line is one question: question | right answer | wrong | wrong | wrong | why
const topic = (grades, subject, code, name, lines) => ({
  grades, subject, code, name,
  questions: lines.trim().split('\n').map(line => {
    const [question, answer, a, b, c, why] = line.split(' | ')
    return { question, answer, wrong: [a, b, c], why }
  }),
})
const MIDDLE = ['6', '7', '8'], HIGH = ['9–12'] // both sets of standards describe high school as one block, and NGSS does the same for grades 6 to 8

export const topics = [
  topic(['6'], 'Math', '6.RP', 'Ratios and rates', `
A recipe uses 2 cups of rice for 5 cups of water. How much water do you need for 6 cups of rice? | 15 cups | 9 cups | 10 cups | 12 cups | 6 is 3 times 2, so you need 3 × 5 = 15 cups of water.
A car goes 180 miles in 3 hours at a steady speed. What is its speed? | 60 miles per hour | 54 miles per hour | 90 miles per hour | 540 miles per hour | Divide the distance by the time: 180 ÷ 3 = 60.
What is 30% of 80? | 24 | 2.4 | 30 | 50 | 30% is 0.3, and 0.3 × 80 = 24.
The ratio of red to blue marbles is 3 to 4. There are 12 red marbles. How many are blue? | 16 | 9 | 13 | 15 | 12 is 4 times 3, so there are 4 × 4 = 16 blue marbles.
4 notebooks cost $10. How much do 10 notebooks cost? | $25 | $16 | $20 | $40 | One notebook costs $10 ÷ 4 = $2.50, so 10 cost $25.
18 is 45% of what number? | 40 | 27 | 63 | 81 | Divide the part by the percent: 18 ÷ 0.45 = 40.`),
  topic(['6'], 'Math', '6.NS', 'The number system', `
What is 3/4 ÷ 1/2? | 1 1/2 | 1/4 | 2/3 | 3/8 | To divide by 1/2, multiply by 2: 3/4 × 2 = 6/4 = 1 1/2.
What is the greatest common factor of 24 and 36? | 12 | 4 | 6 | 72 | 12 divides both 24 and 36, and no larger number does.
What is the least common multiple of 6 and 8? | 24 | 2 | 14 | 48 | 24 is the first number in both lists of multiples: 6, 12, 18, 24 and 8, 16, 24.
Which number is the smallest? | −7 | −2 | 0 | 5 | On a number line −7 is the farthest to the left.
What is the absolute value of −9? | 9 | −9 | 0 | 18 | Absolute value is the distance from zero, and −9 is 9 units away.
In which quadrant is the point (−3, 4)? | Quadrant II | Quadrant I | Quadrant III | Quadrant IV | x is negative and y is positive, so the point is at the top left.`),
  topic(['6'], 'Math', '6.EE', 'Expressions and equations', `
What is the value of 2³ + 5? | 13 | 10 | 11 | 16 | 2³ = 2 × 2 × 2 = 8, and 8 + 5 = 13.
Which expression means “7 less than x”? | x − 7 | 7 − x | 7x | x + 7 | Start with x and take 7 away from it.
Solve x + 9 = 21. | x = 12 | x = 2 | x = 9 | x = 30 | Subtract 9 from both sides: 21 − 9 = 12.
Which expression equals 3(x + 4)? | 3x + 12 | 3x + 4 | 3x + 7 | x + 12 | Multiply both parts inside the brackets by 3.
If x = 5, what is 4x − 3? | 17 | 6 | 8 | 23 | 4 × 5 = 20, and 20 − 3 = 17.
Which value of x makes x > 6 true? | 8 | 0 | 5 | 6 | 8 is greater than 6. The number 6 is not greater than itself.`),
  topic(['6'], 'Math', '6.G', 'Area, surface area and volume', `
What is the area of a triangle with a base of 10 cm and a height of 6 cm? | 30 cm² | 16 cm² | 32 cm² | 60 cm² | Area is half of base times height: 1/2 × 10 × 6 = 30.
What is the volume of a box 4 cm long, 3 cm wide and 1/2 cm high? | 6 cm³ | 7 1/2 cm³ | 12 cm³ | 24 cm³ | Multiply the three sides: 4 × 3 × 1/2 = 6.
How many faces does a rectangular prism have? | 6 | 4 | 8 | 12 | Top, bottom, front, back, left and right.
What is the surface area of a cube with 2 cm sides? | 24 cm² | 8 cm² | 12 cm² | 16 cm² | Each of the 6 faces has an area of 4 cm², and 6 × 4 = 24.
What is the distance between the points (2, 3) and (2, 9)? | 6 | 3 | 7 | 12 | The x values are the same, so subtract the y values: 9 − 3 = 6.
What is the area of a parallelogram with a base of 8 m and a height of 5 m? | 40 m² | 13 m² | 20 m² | 26 m² | Area is base times height: 8 × 5 = 40.`),
  topic(['6'], 'Math', '6.SP', 'Statistics', `
What is the mean of 4, 8 and 9? | 7 | 6 | 8 | 21 | Add the numbers and divide by how many there are: 21 ÷ 3 = 7.
What is the median of 3, 5, 9, 1, 7? | 5 | 6 | 7 | 9 | In order the numbers are 1, 3, 5, 7, 9, and 5 is in the middle.
Which one is a statistical question? | How tall are the students in my class? | How many days are in May? | How tall is my desk? | What is 5 + 7? | A statistical question expects many different answers.
What is the range of 12, 15, 20, 9? | 11 | 8 | 14 | 20 | Subtract the smallest from the largest: 20 − 9 = 11.
Which measure does one very large value change the most? | Mean | Lower quartile | Median | Mode | The mean uses every value, so one huge number pulls it up.
The lower quartile is 10 and the upper quartile is 18. What is the interquartile range? | 8 | 14 | 18 | 28 | Subtract the quartiles: 18 − 10 = 8.`),

  topic(['7'], 'Math', '7.RP', 'Proportions and percents', `
A $40 jacket is 25% off. What is the sale price? | $30 | $10 | $15 | $35 | 25% of $40 is $10, and $40 − $10 = $30.
y is proportional to x, and y = 12 when x = 3. What is k in y = kx? | 4 | 1/4 | 9 | 36 | k is y divided by x: 12 ÷ 3 = 4.
You walk 1/2 mile in 1/4 hour. What is your speed? | 2 miles per hour | 1/8 mile per hour | 1/2 mile per hour | 3/4 mile per hour | 1/2 ÷ 1/4 = 2.
A price goes from $50 to $60. What is the percent increase? | 20% | 10% | 17% | 60% | The price grew by $10, and 10 ÷ 50 = 0.2.
What is the simple interest on $200 at 5% per year for 3 years? | $30 | $10 | $15 | $230 | One year gives 0.05 × 200 = $10, so three years give $30.
Which graph shows a proportional relationship? | A straight line through the origin | A curve through the origin | A horizontal line at y = 2 | A straight line that crosses the y-axis at 3 | y = kx is a straight line, and when x is 0, y is 0 too.`),
  topic(['7'], 'Math', '7.NS', 'Negative numbers and fractions', `
What is −8 + 5? | −3 | −13 | 3 | 13 | Start at −8 and move 5 to the right.
What is −6 − (−4)? | −2 | −10 | 2 | 10 | Subtracting −4 is the same as adding 4: −6 + 4 = −2.
What is (−7) × (−3)? | 21 | −21 | −10 | 10 | The product of two negative numbers is positive.
What is −36 ÷ 9? | −4 | −45 | −27 | 4 | A negative number divided by a positive one is negative.
What is 3/8 as a decimal? | 0.375 | 0.3 | 0.83 | 2.6 | 3 ÷ 8 = 0.375.
The temperature is −4°F and it rises by 10 degrees. What is it now? | 6°F | −14°F | −6°F | 14°F | −4 + 10 = 6.`),
  topic(['7'], 'Math', '7.EE', 'Equations and inequalities', `
Simplify 5x + 3 − 2x. | 3x + 3 | 3x − 3 | 6x | 7x + 3 | Combine the x terms: 5x − 2x = 3x.
Solve 2x + 5 = 17. | x = 6 | x = 8.5 | x = 11 | x = 24 | Subtract 5 to get 2x = 12, then divide by 2.
Solve −3x > 12. | x < −4 | x < 4 | x > −4 | x > 4 | Dividing by a negative number turns the sign around.
Which expression equals 6x + 18? | 6(x + 3) | 2(x + 9) | 3(x + 6) | 6(x + 18) | 6 × x = 6x and 6 × 3 = 18.
A taxi costs $3 plus $2 per mile. A ride cost $15. How many miles was it? | 6 miles | 5 miles | 7.5 miles | 9 miles | Take away the $3, then divide: 12 ÷ 2 = 6.
A price p goes up by 10%. Which expression shows the new price? | 1.1p | 0.1p | 10p | p + 10 | 100% of p plus 10% of p is 110% of p.`),
  topic(['7'], 'Math', '7.G', 'Circles, angles and scale', `
What is the circumference of a circle with a radius of 5 cm? | 10π cm | 2.5π cm | 5π cm | 25π cm | Circumference is 2πr: 2 × π × 5 = 10π.
What is the area of a circle with a diameter of 8 cm? | 16π cm² | 4π cm² | 8π cm² | 64π cm² | The radius is 4 cm, and πr² = 16π.
On a map 1 inch is 20 miles. How far is 3.5 inches? | 70 miles | 17.5 miles | 23.5 miles | 60 miles | 3.5 × 20 = 70.
Two angles are supplementary. One is 65°. What is the other? | 115° | 25° | 65° | 295° | Supplementary angles add up to 180°.
Which three lengths can be the sides of a triangle? | 5, 7, 10 | 1, 4, 5 | 2, 3, 6 | 3, 3, 8 | The two shorter sides together must be longer than the third: 5 + 7 > 10.
Two lines cross. One angle is 40°. What is the angle opposite it? | 40° | 50° | 140° | 320° | Vertical angles are equal.`),
  topic(['7'], 'Math', '7.SP', 'Probability and samples', `
You roll a number cube once. What is the probability of a number greater than 4? | 1/3 | 1/2 | 1/6 | 2/3 | Two of the six numbers work, 5 and 6, and 2/6 = 1/3.
You flip a coin twice. What is the probability of two heads? | 1/4 | 1/2 | 1/3 | 3/4 | One of the four results works: HH, HT, TH, TT.
You want to know the favorite lunch of all students in a school. Which sample is best? | 50 students picked at random from all grades | All players of the basketball team | Your 10 closest friends | The first class to reach the cafeteria | A random sample gives every student the same chance.
What does a probability of 0 mean? | The event is impossible | The event is as likely as not | The event is certain | The event is very likely | Probability goes from 0, impossible, to 1, certain.
A spinner has 4 equal parts, and one is red. About how many times will it land on red in 200 spins? | 50 | 4 | 25 | 100 | 1/4 of 200 is 50.
The probability of rain is 0.3. What is the probability of no rain? | 0.7 | 0.03 | 0.3 | 1.3 | The two probabilities add up to 1.`),

  topic(['8'], 'Math', '8.NS', 'Irrational numbers', `
Which number is irrational? | √2 | −5 | 0.75 | √9 | √2 cannot be written as a fraction. √9 is just 3.
What is 0.333… as a fraction? | 1/3 | 3/10 | 3/100 | 33/100 | 1 ÷ 3 = 0.333… with the 3 repeating forever.
Between which two whole numbers is √50? | 7 and 8 | 5 and 6 | 6 and 7 | 8 and 9 | 7² = 49 and 8² = 64, and 50 is between them.
Which number is closest to π? | 22/7 | 3 | 3.2 | √8 | 22/7 is about 3.143, and π is about 3.142.
Which number is the greatest? | √17 | 3.9 | 4 | π | √17 is a little more than √16 = 4.
Which number is rational? | √16 | √3 | √10 | π | √16 is 4, a whole number.`),
  topic(['8'], 'Math', '8.EE', 'Exponents, slope and linear equations', `
What is 2³ × 2⁴? | 2⁷ | 2¹ | 2¹² | 4⁷ | When the bases are the same, add the exponents: 3 + 4 = 7.
What is 5⁻²? | 1/25 | −25 | −10 | 25 | A negative exponent means one divided by the power: 1/5².
How do you write 45,000 in scientific notation? | 4.5 × 10⁴ | 4.5 × 10³ | 4.5 × 10⁵ | 45 × 10⁴ | The decimal point moves 4 places.
What is the slope of the line through (1, 2) and (3, 8)? | 3 | 1/3 | 2 | 6 | y changes by 6 while x changes by 2, and 6 ÷ 2 = 3.
Solve 3x − 4 = x + 8. | x = 6 | x = 2 | x = 3 | x = 12 | Move the x terms to one side: 2x = 12.
Where do the lines y = x + 1 and y = 3x − 5 cross? | (3, 4) | (2, 3) | (3, 2) | (4, 5) | x + 1 = 3x − 5 gives x = 3, and y = 3 + 1 = 4.`),
  topic(['8'], 'Math', '8.F', 'Functions', `
Which set of points is a function? | (1, 2), (2, 3), (3, 3) | (0, 0), (0, 1), (1, 1) | (1, 2), (1, 3), (2, 4) | (4, 1), (4, 2), (5, 3) | In a function every x has only one y.
What is the slope of y = −2x + 5? | −2 | 2 | 3 | 5 | In y = mx + b the slope is m, the number in front of x.
Where does the line y = 4x + 7 cross the y-axis? | At y = 7 | At y = −7 | At y = 4 | At y = 11 | When x is 0, y is 7.
Which function is not linear? | y = x² | y = 3x | y = 5 | y = x − 4 | The graph of y = x² is a curve, not a straight line.
A tank has 20 gallons and loses 2 gallons every minute. Which function shows the water after x minutes? | y = 20 − 2x | y = 2 − 20x | y = 2x − 20 | y = 20 + 2x | Start with 20 and take away 2 for each minute.
On a graph of distance over time, what does a horizontal part mean? | The person is not moving | The person is going back | The person is moving at top speed | The person is speeding up | Time passes, but the distance stays the same.`),
  topic(['8'], 'Math', '8.G', 'The Pythagorean theorem and transformations', `
The legs of a right triangle are 6 and 8. How long is the hypotenuse? | 10 | 14 | 48 | 100 | 6² + 8² = 36 + 64 = 100, and √100 = 10.
What is the volume of a cylinder with a radius of 3 cm and a height of 4 cm? | 36π cm³ | 12π cm³ | 24π cm³ | 48π cm³ | πr²h = π × 9 × 4 = 36π.
Which transformation can change the size of a figure? | Dilation | Reflection | Rotation | Translation | The other three move or flip a figure but keep its size.
Two angles of a triangle are 50° and 60°. What is the third? | 70° | 80° | 110° | 250° | The angles of a triangle add up to 180°.
The point (2, 5) is reflected over the x-axis. Where is it now? | (2, −5) | (−2, −5) | (−2, 5) | (5, 2) | x stays the same, and y changes its sign.
What is the distance between (0, 0) and (3, 4)? | 5 | 1 | 7 | 25 | √(3² + 4²) = √25 = 5.`),
  topic(['8'], 'Math', '8.SP', 'Scatter plots', `
The points of a scatter plot rise from left to right. What does this show? | A positive association | A negative association | An outlier | No association | When one value grows, the other tends to grow too.
A cafe sells less hot chocolate on warmer days. What association is there between temperature and sales? | Negative | None | Positive | Positive and negative at once | One value goes up while the other goes down.
What do we call a point far away from all the others? | An outlier | A cluster | A median | A slope | An outlier does not fit the pattern of the data.
A line of fit for test scores is y = 5x + 40, where x is hours of study. What score does it predict for 6 hours? | 70 | 46 | 75 | 240 | 5 × 6 + 40 = 70.
A line of fit for test scores is y = 5x + 40, where x is hours of study. What does the 5 mean? | Each extra hour adds about 5 points | 5 students took the test | The best score is 5 points | With no study the score is 5 points | The slope shows how much y changes when x grows by 1.
20 students play a sport, and 8 of them also play an instrument. What percent of these athletes play an instrument? | 40% | 8% | 20% | 80% | 8 ÷ 20 = 0.4.`),

  topic(HIGH, 'Math', 'HSN', 'Complex numbers and roots', `
What is i²? | −1 | 0 | 1 | i | By definition i is the square root of −1.
What is (3 + 2i) + (1 − 5i)? | 4 − 3i | 2 − 3i | 4 − 7i | 4 + 7i | Add the real parts and the imaginary parts separately.
For x ≥ 0, what is x to the power 1/2? | √x | 1/x² | 2x | x/2 | Squaring it gives x, so it is the square root.
What is 8 to the power 2/3? | 4 | 2 | 16/3 | 16 | The cube root of 8 is 2, and 2² = 4.
How fast is 60 miles per hour in feet per second? One mile is 5,280 feet. | 88 | 44 | 60 | 5,280 | 60 × 5,280 ÷ 3,600 = 88.
What is √3 × √12? | 6 | 2√3 | 36 | √15 | √3 × √12 = √36 = 6.`),
  topic(HIGH, 'Math', 'HSA', 'Algebra', `
Factor x² + 5x + 6. | (x + 2)(x + 3) | (x + 1)(x + 6) | (x − 2)(x − 3) | (x + 5)(x + 1) | 2 and 3 add up to 5 and multiply to 6.
What are all the solutions of x² − 9 = 0? | 3 and −3 | 9 and −9 | Only 3 | There are none | Both 3² and (−3)² equal 9.
Expand (x + 4)². | x² + 8x + 16 | x² + 16 | x² + 4x + 16 | x² + 8x + 8 | (x + 4)(x + 4) = x² + 4x + 4x + 16.
How many real solutions does x² + 2x + 5 = 0 have? | None | One | Two | Infinitely many | b² − 4ac = 4 − 20 = −16, and it is negative.
Solve A = 1/2 × b × h for h. | h = 2A/b | h = 2Ab | h = A/(2b) | h = b/(2A) | Multiply both sides by 2, then divide by b.
Solve the system 2x + y = 10 and x − y = 2. | (4, 2) | (2, 6) | (5, 0) | (6, 4) | Add the equations: 3x = 12, so x = 4 and y = 2.`),
  topic(HIGH, 'Math', 'HSF', 'Functions, exponents and logarithms', `
If f(x) = 2x² − 3, what is f(−2)? | 5 | −11 | 1 | 13 | (−2)² = 4, and 2 × 4 − 3 = 5.
What is the domain of f(x) = √(x − 4)? | x ≥ 4 | All real numbers | x > 0 | x ≤ 4 | The number under the root cannot be negative.
$1,000 grows by 5% every year. How much is there after t years? | 1000 × 1.05ᵗ | 1000 + 1.05t | 1000 × 0.05ᵗ | 1000 × 5ᵗ | Each year the amount is multiplied by 1.05.
What is log₁₀ 1000? | 3 | 10 | 30 | 100 | 10³ = 1000.
What is the vertex of y = (x − 3)² + 2? | (3, 2) | (−3, 2) | (2, 3) | (3, −2) | In y = (x − h)² + k the vertex is (h, k).
What is the next term of the geometric sequence 3, 6, 12, 24? | 48 | 27 | 30 | 36 | Each term is 2 times the one before.`),
  topic(HIGH, 'Math', 'HSG', 'Geometry and trigonometry', `
Three sides of one triangle equal three sides of another. Which rule shows they are congruent? | SSS | AAA | ASA | SAS | SSS stands for side, side, side.
In a right triangle, what is the sine of an acute angle? | Opposite ÷ hypotenuse | Adjacent ÷ hypotenuse | Hypotenuse ÷ opposite | Opposite ÷ adjacent | Adjacent ÷ hypotenuse is cosine, and opposite ÷ adjacent is tangent.
What is the center of the circle (x − 2)² + (y + 1)² = 9? | (2, −1) | (−2, 1) | (2, 1) | (9, 0) | In (x − h)² + (y − k)² = r² the center is (h, k).
What is the radius of the circle (x − 5)² + y² = 49? | 7 | 5 | 24.5 | 49 | r² = 49, so r = 7.
A line has a slope of 2. What is the slope of a line perpendicular to it? | −1/2 | −2 | 1/2 | 2 | The slopes of perpendicular lines multiply to −1.
What is the volume of a cone with a radius of 3 cm and a height of 5 cm? | 15π cm³ | 9π cm³ | 30π cm³ | 45π cm³ | 1/3 × π × 9 × 5 = 15π.`),
  topic(HIGH, 'Math', 'HSS', 'Statistics and probability', `
About how much of a normal distribution is within one standard deviation of the mean? | 68% | 50% | 95% | 99.7% | 95% is within two standard deviations, and 99.7% within three.
A and B are independent. P(A) = 0.5 and P(B) = 0.4. What is the probability of both? | 0.2 | 0.1 | 0.45 | 0.9 | For independent events multiply: 0.5 × 0.4 = 0.2.
A bag has 3 red and 2 blue marbles. You take two without putting any back. What is the probability that both are red? | 3/10 | 3/5 | 6/25 | 9/25 | 3/5 × 2/4 = 6/20 = 3/10.
Which correlation coefficient shows the strongest linear relationship? | −0.92 | −0.40 | 0.10 | 0.75 | The closer it is to 1 or −1, the stronger the relationship.
Which kind of study can best show that one thing causes another? | A randomized experiment | A survey by phone | An observational study | An online poll | Random groups make other differences even out.
How many ways are there to choose 2 students out of 5? | 10 | 7 | 20 | 25 | 5 × 4 ÷ 2 = 10, because the order does not matter.`),

  topic(MIDDLE, 'Science', 'MS-PS1', 'Matter and chemical reactions', `
What is the smallest unit of an element that is still that element? | An atom | A cell | A crystal | A proton | Protons are smaller, but on their own they are not a piece of every element.
What is one water molecule made of? | 2 hydrogen atoms and 1 oxygen atom | 1 hydrogen atom and 2 oxygen atoms | 2 hydrogen atoms and 2 oxygen atoms | 3 oxygen atoms | The formula H₂O shows two H and one O.
Which one is a chemical reaction? | Vinegar and baking soda make a gas | Ice melts in a glass | Paper is cut into pieces | Sugar dissolves in tea | A new substance, carbon dioxide, appears.
A reaction happens in a closed container. What happens to the total mass? | It stays the same | It becomes zero | It goes down | It goes up | Atoms are only rearranged. None appear or disappear.
What happens to the particles of a gas when you heat it? | They move faster | They become larger | They move slower | They stop moving | Temperature shows how fast the particles move on average.
In which state do particles stay in place and only vibrate? | Solid | Gas | Liquid | Plasma | That is why a solid keeps its shape.`),
  topic(MIDDLE, 'Science', 'MS-PS2', 'Forces and motion', `
A bat pushes a ball with a force of 100 N. How does the ball push the bat? | With 100 N in the opposite direction | It does not push the bat | With 200 N in the same direction | With 50 N in the opposite direction | Newton's third law: forces come in equal and opposite pairs.
Two equal forces push a resting box from opposite sides. What happens? | The box stays at rest | The box moves left | The box moves right | The box speeds up forever | The forces are balanced, so the motion does not change.
The same force pushes an empty cart and a full cart. Which one speeds up more? | The empty cart | Both speed up the same | Neither one | The full cart | With the same force, less mass means more acceleration.
When does the gravity between two objects get weaker? | When they move farther apart | When they get hotter | When they move closer together | When their mass grows | Gravity depends on mass and distance.
Which pair will repel each other? | Two north poles | A magnet and a piece of wood | A magnet and an iron nail | A north pole and a south pole | Like poles repel, and opposite poles attract.
How can you make an electromagnet stronger? | Add more turns of wire | Remove the iron core | Replace the wire with string | Use a smaller current | More turns, more current and an iron core all make it stronger.`),
  topic(MIDDLE, 'Science', 'MS-PS3', 'Energy', `
What do we call the energy of motion? | Kinetic energy | Chemical energy | Elastic energy | Gravitational potential energy | Anything that moves has kinetic energy.
Where does a roller coaster car have the most gravitational potential energy? | At the top of the highest hill | At the bottom of a hill | Halfway down a hill | On the ground at the end | The higher an object is, the more of this energy it has.
A bike goes twice as fast. How does its kinetic energy change? | It becomes 4 times larger | It becomes 2 times larger | It becomes 2 times smaller | It stays the same | Kinetic energy depends on the square of the speed.
In which direction does heat flow by itself? | From hot objects to cold ones | From cold objects to hot ones | From small objects to large ones | It does not flow | It flows until the temperatures are equal.
Which material keeps a drink hot the longest? | Foam | Aluminum | Copper | Steel | Foam is an insulator. Metals conduct heat well.
You heat different amounts of water by 10°C. Which needs the most energy? | 2 liters | 1 liter | Half a liter | One small cup | More matter needs more energy for the same change in temperature.`),
  topic(MIDDLE, 'Science', 'MS-PS4', 'Waves, sound and light', `
What do we call the height of a wave measured from its resting position? | Amplitude | Frequency | Speed | Wavelength | Wavelength is the distance between two crests.
How does the sound wave change when a sound gets louder? | Its amplitude grows | Its amplitude gets smaller | It stops being a wave | It turns into light | A larger amplitude carries more energy.
What can sound not travel through? | Empty space | Air | Steel | Water | Sound needs matter to travel through.
Light bends when it goes from air into water. What is this called? | Refraction | Absorption | Evaporation | Reflection | Light changes its speed in water, so it changes direction.
Why does a leaf look green? | It reflects green light | It absorbs only green light | It bends green light | It produces green light | We see the light that bounces off an object.
Why are digital signals more reliable than analog ones? | Noise damages them less | They are always louder | They need no energy | They travel faster than light | A digital signal has only a few levels, so it is easy to restore.`),
  topic(MIDDLE, 'Science', 'MS-LS1', 'Cells and body systems', `
In which part of a plant cell does photosynthesis happen? | Chloroplast | Cell membrane | Mitochondrion | Nucleus | Chloroplasts contain chlorophyll, which absorbs light.
What do plants take in to make sugar? | Carbon dioxide and water | Nitrogen and salt | Oxygen and sugar | Oxygen and water | With the energy of light they turn these into sugar and oxygen.
Which order goes from small to large? | Cell, tissue, organ, organ system | Cell, organ, tissue, organ system | Organ, organ system, cell, tissue | Tissue, cell, organ, organ system | Cells form tissues, tissues form organs, and organs form systems.
Which part does a plant cell have that an animal cell does not? | Cell wall | Cell membrane | Cytoplasm | Nucleus | The cell wall is made of cellulose and keeps the cell stiff.
Which body system carries oxygen to the cells? | Circulatory system | Digestive system | Nervous system | Skeletal system | Blood carries oxygen from the lungs to the whole body.
Where in the cell is most of the energy from food released? | Mitochondria | Cell wall | Nucleus | Vacuole | This process is called cellular respiration.`),
  topic(MIDDLE, 'Science', 'MS-LS2', 'Ecosystems', `
Which living thing is a producer? | Grass | A fox | A mushroom | A rabbit | Producers make their own food from sunlight.
Foxes in a field eat mostly rabbits. The rabbits die out. What will most likely happen to the foxes? | Their number will fall | Their number will grow | They will become producers | They will start to eat grass only | They lose their main food.
What do decomposers do in an ecosystem? | Return nutrients to the soil | Hunt the largest animals | Keep sunlight away from plants | Make sugar from sunlight | Bacteria and fungi break down dead plants and animals.
A bee gets nectar from a flower and carries its pollen. What is this relationship? | Mutualism | Competition | Parasitism | Predation | Both the bee and the flower benefit.
What do the arrows in a food web show? | How energy moves | How old the animals are | How large the animals are | Where the animals sleep | An arrow points from the food to the animal that eats it.
Why is a large number of species good for an ecosystem? | It helps the ecosystem recover from changes | It keeps the weather from changing | It makes all animals the same | It removes all the predators | If one species is lost, others can take over its role.`),
  topic(MIDDLE, 'Science', 'MS-LS3', 'Heredity', `
Where are genes found? | On chromosomes | In the cell wall | In the stomach | On the cell membrane | Genes are pieces of DNA, and chromosomes are made of DNA and protein.
How many chromosomes does a person usually get from each parent? | 23 | 2 | 46 | 92 | 23 from each parent make 46 in total.
The parents are Bb and bb. What is the chance that a child is bb? | 50% | 25% | 75% | 100% | Half of the possible pairs are Bb, and half are bb.
What do we call a change in a gene? | A mutation | A migration | A reaction | A respiration | A mutation can be harmful, helpful or have no effect.
One parent has offspring without a partner. What are the offspring like? | Genetically the same as the parent | Half like the parent | Like a different species | Like two parents mixed | All their genes come from one parent.
B is dominant and b is recessive. Which pair shows the recessive trait? | bb | BB | Bb | Both BB and Bb | One B is enough to hide the recessive trait.`),
  topic(MIDDLE, 'Science', 'MS-LS4', 'Evolution and natural selection', `
What do fossils show us? | Life on Earth has changed over time | All species are the same age | Animals have never died out | The Earth has always had people | Older layers contain living things that no longer exist.
Rock layers have not been disturbed. Which fossils are the oldest? | Those in the lowest layer | Those in the middle layer | Those in the top layer | All are the same age | New layers form on top of old ones.
Birds eat beetles. They easily see green ones but not brown ones, and color is inherited. What will most likely happen over many generations? | The share of brown beetles will grow | All beetles will become birds | Every beetle will turn itself brown | The share of green beetles will grow | Brown beetles survive more often and pass on their color.
What does natural selection need in order to work? | Inherited differences between individuals | A wish to change | Identical individuals | People who choose the winners | Without differences there is nothing to select.
A whale flipper and a human arm have similar bones. What does this suggest? | They had a common ancestor | People once lived in the sea | They do the same job | Whales came from people | The same plan was inherited and changed for different uses.
Which one is artificial selection? | A farmer breeds the cows that give the most milk | A flood moves fish to a new lake | Fast rabbits escape from foxes | Thick fur helps bears in the cold | People choose which animals will have young.`),
  topic(MIDDLE, 'Science', 'MS-ESS1', 'Space', `
Why do we have day and night? | The Earth rotates on its axis | The Earth moves away from the Sun | The Moon covers the Sun | The Sun goes around the Earth | One full turn takes about 24 hours.
Why do we have seasons? | The Earth's axis is tilted | The Earth is closer to the Sun in summer | The Moon blocks some sunlight | The Sun gets hotter in July | The tilt changes how directly sunlight reaches each half of the Earth.
What happens during a solar eclipse? | The Moon passes between the Sun and the Earth | The Earth passes between the Sun and the Moon | The Sun passes between the Earth and the Moon | The Sun stops shining | The Moon's shadow falls on a part of the Earth.
What keeps the planets in orbit around the Sun? | Gravity | Air pressure | Friction | Magnetism | The Sun has most of the mass in the solar system.
Which planet is the largest in the solar system? | Jupiter | Earth | Neptune | Saturn | More than 1,000 Earths could fit inside Jupiter.
About how long is it from one full moon to the next? | One month | One day | One week | One year | The phases repeat about every 29.5 days.`),
  topic(MIDDLE, 'Science', 'MS-ESS2', 'Earth, water and weather', `
What helps to move the plates of the Earth? | Slow movement of hot rock in the mantle | Rivers | The light of the Moon | Wind | Heat from inside the Earth keeps the mantle moving.
Water vapor turns into tiny drops and forms clouds. What is this called? | Condensation | Evaporation | Precipitation | Runoff | Rising air cools down, and the vapor becomes liquid.
Which rock forms when magma cools? | Igneous rock | Limestone | Metamorphic rock | Sedimentary rock | Granite and basalt are examples.
What drives the water cycle? | Energy from the Sun and gravity | Earthquakes | Light from the Moon | Ocean fish | The Sun evaporates water, and gravity brings it back down.
How did the Himalayas form? | Two plates collided | A river carried sand there | A volcano erupted once | Two plates moved apart | The crust folded and was pushed up.
Cold air pushes under warm air. What often happens? | The warm air rises and clouds form | The air stops moving | The cold air becomes the Sun's heat | The sky always becomes clear | The rising air cools, and its water vapor condenses.`),
  topic(MIDDLE, 'Science', 'MS-ESS3', 'People and the planet', `
Which energy source is nonrenewable? | Coal | Sunlight | Tides | Wind | Coal takes millions of years to form.
Which gas from burning fuel is the main cause of today's global warming? | Carbon dioxide | Helium | Nitrogen | Oxygen | It keeps heat in the atmosphere.
Where do most earthquakes happen? | Along the edges of plates | In the middle of plates | Only at the poles | Only under deserts | The plates push, pull and slide past each other there.
Which choice causes the least air pollution? | Riding a bike to school | Burning dry leaves | Driving alone in a car | Running a diesel generator | A bike burns no fuel.
What helps scientists warn people about a hurricane days before it comes? | Weather satellites | Compasses | Microscopes | Seismographs | Satellites show where a storm is and how it moves.
What helps to protect soil from erosion? | Planting trees | Cutting down forests | Keeping too many animals in one field | Plowing straight down a steep hill | Roots hold the soil in place.`),

  topic(HIGH, 'Science', 'HS-PS1', 'Chemistry', `
What does the atomic number of an element show? | The number of protons | The number of electron shells | The number of neutrons | The number of protons and neutrons | All atoms of an element have the same number of protons.
Why do sodium and potassium have similar chemical properties? | They have the same number of valence electrons | They have the same density | They have the same mass | They have the same number of neutrons | Both are in group 1 and have one outer electron.
Complete the balanced equation: 2H₂ + O₂ → ? | 2H₂O | 4H₂O | H₂O | H₂O₂ | There are 4 hydrogen and 2 oxygen atoms on both sides.
Which bond forms when electrons move from one atom to another? | Ionic bond | Covalent bond | Hydrogen bond | Metallic bond | The atoms become charged ions that attract each other.
What makes a chemical reaction go faster? | A higher temperature | A lower concentration | Larger pieces of a solid | Taking the catalyst away | Particles collide more often and with more energy.
A solution has a pH of 3. What is it? | Acidic | Basic | Neutral | Pure water | A pH below 7 is acidic.`),
  topic(HIGH, 'Science', 'HS-PS2', 'Physics: forces', `
A 4 kg object accelerates at 3 m/s². What is the net force on it? | 12 N | 0.75 N | 1 N | 7 N | F = ma = 4 × 3 = 12.
What is the momentum of a 2 kg ball moving at 5 m/s? | 10 kg·m/s | 2.5 kg·m/s | 7 kg·m/s | 25 kg·m/s | p = mv = 2 × 5 = 10.
The distance between two planets doubles. What happens to the gravity between them? | It becomes 4 times weaker | It becomes 2 times stronger | It becomes 2 times weaker | It stays the same | Gravity depends on 1 divided by the distance squared.
What do two negative charges do to each other? | They repel | They attract | They disappear | They have no effect | Like charges repel.
A magnet moves inside a coil of wire that is part of a closed circuit. What happens? | A current flows in the wire | The magnet loses its mass | The wire becomes an insulator | Nothing happens | A changing magnetic field creates a voltage.
How does an airbag make a crash less dangerous? | It makes the stop last longer | It adds to the momentum | It makes the person heavier | It makes the stop shorter | The same change in momentum over more time means less force.`),
  topic(HIGH, 'Science', 'HS-LS1', 'Biology: cells and molecules', `
Where in the cell are proteins built? | On ribosomes | In lysosomes | In vacuoles | On the cell wall | Ribosomes join amino acids into a chain.
Which base pairs with adenine in DNA? | Thymine | Cytosine | Guanine | Uracil | A pairs with T, and C pairs with G. Uracil is in RNA.
What does photosynthesis produce? | Glucose and oxygen | Carbon dioxide and water | Glucose and carbon dioxide | Oxygen and water only | It uses carbon dioxide and water.
What do we call the ability to keep stable conditions inside the body? | Homeostasis | Evolution | Mitosis | Osmosis | Body temperature is one example.
What does mitosis produce? | Two genetically identical cells | Four different cells | One larger cell | Two cells with half the chromosomes | Four different cells come from meiosis.
How do enzymes speed up reactions? | They lower the activation energy | They are used up as fuel | They cool the cell down | They raise the activation energy | An enzyme is not used up and can work again.`),
  topic(HIGH, 'Science', 'HS-LS2', 'Biology: ecosystems', `
About how much energy passes from one level of a food chain to the next? | 10% | 50% | 90% | 100% | Most of the energy is used for life or lost as heat.
What is the carrying capacity of an environment? | The largest population it can support | The number of species in it | The size of its largest animal | The weight of its soil | Food, water and space set the limit.
Which organisms turn nitrogen from the air into a form plants can use? | Some bacteria | Birds | Earthworms | Mosses | Many of them live in the roots of beans and peas.
Which gas do living things release during aerobic respiration? | Carbon dioxide | Hydrogen | Nitrogen | Oxygen | They use oxygen to release energy from glucose.
A keystone species disappears. What happens to the ecosystem? | It changes a lot | It gets more keystone species at once | Nothing changes | Only the weather changes | Many other species depend on it.
Which process takes carbon dioxide out of the air? | Photosynthesis | Burning wood | Decay | Respiration | The other three release carbon dioxide.`),
  topic(HIGH, 'Science', 'HS-LS3', 'Biology: genetics', `
What does one codon usually code for? | One amino acid | One chromosome | One gene | One whole protein | A codon is three bases of mRNA.
What does meiosis produce in humans? | Cells with half the chromosomes | Cells with twice the chromosomes | Exact copies of the parent cell | Only skin cells | Eggs and sperm have 23 chromosomes, not 46.
In peas tall T is dominant over short t. The parents are Tt and Tt. What part of the offspring will be short? | 25% | 0% | 50% | 75% | Only tt is short, and that is one pair out of four.
What does crossing over in meiosis do? | Makes new combinations of genes | Doubles the number of genes | Makes all eggs identical | Stops all mutations | Matching chromosomes swap pieces.
Which kind of cell can pass a mutation to a child? | An egg or sperm cell | A muscle cell | A nerve cell | A skin cell | Only these cells form the child.
What do we call making mRNA from DNA? | Transcription | Digestion | Replication | Translation | In translation the mRNA is used to build a protein.`),
  topic(HIGH, 'Science', 'HS-LS4', 'Biology: evolution', `
Which one is the strongest evidence that two species are closely related? | Very similar DNA | The same color | The same habitat | The same size | DNA is inherited, so relatives share more of it.
How do bacteria become resistant to an antibiotic? | Resistant ones survive and multiply | Each one learns to fight the drug | The drug turns into food for all of them | They decide to change their genes | The antibiotic kills the others, so resistant ones are left.
What often leads to a new species? | A group is cut off from the rest for a long time | All members mate with each other | One animal lives longer than usual | The population stays the same | The separated groups collect different changes.
In which population is genetic drift the strongest? | A small one | A large one | A growing one of millions | It is equal in all | In a small group chance changes the genes faster.
What is an adaptation? | An inherited trait that helps to survive and reproduce | A habit learned from friends | An injury from an accident | Any change during one life | Adaptations are passed on through genes.
When is a species most likely to die out? | When its environment changes faster than it can adapt | When it has a lot of food | When it has many different genes | When it lives on several continents | Variety and a wide range help a species to survive.`),
  topic(HIGH, 'Science', 'HS-ESS', 'Earth and space science', `
Where does the energy of the Sun come from? | Fusion of hydrogen into helium | Burning of oxygen | Fission of uranium | Friction with space | Fusion happens in the hot core of the Sun.
What does the redshift of light from distant galaxies show? | The universe is expanding | All galaxies are red | Galaxies are getting colder | The universe is shrinking | The waves are stretched as the space between galaxies grows.
How much of a radioactive sample is left after two half-lives? | 1/4 | 1/2 | 1/8 | None | Half of a half is a quarter.
Where does new ocean crust form? | At mid-ocean ridges | At deep ocean trenches | At river mouths | In the middle of continents | The plates move apart there, and magma rises.
Why does melting sea ice make the Arctic warm faster? | Dark water absorbs more sunlight than ice | Ice produces heat | Water reflects more light than ice | Water blocks the wind | Less ice means that less light is reflected back.
Which one takes in more carbon than it releases? | A growing forest | A car engine | A coal power plant | An erupting volcano | Trees store carbon in their wood.`),
]
