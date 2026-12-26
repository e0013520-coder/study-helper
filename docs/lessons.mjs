// Short lessons for the topics in topics.mjs, found by the topic code.
// One line is one step: explanation | question | right answer | wrong | wrong | why
const lesson = lines => lines.trim().split('\n').map(line => {
  const [text, question, answer, a, b, why] = line.split(' | ')
  return { text, question, answer, wrong: [a, b], why }
})

export const lessons = {
  '6.RP': lesson(`
A ratio compares two amounts. If a class has 2 cats and 3 dogs, the ratio of cats to dogs is 2 to 3. Order matters: dogs to cats is 3 to 2. | A box has 5 pens and 4 pencils. What is the ratio of pencils to pens? | 4 to 5 | 5 to 4 | 4 to 9 | Pencils are named first, so their number goes first.
Multiply both parts of a ratio by the same number, and you get an equal ratio. 2 to 3 is the same as 4 to 6 and 20 to 30. | Which ratio is equal to 3 to 5? | 9 to 15 | 5 to 7 | 6 to 8 | 3 × 3 = 9 and 5 × 3 = 15. Adding the same number to both parts does not work.
A percent is a part out of 100. 25% means 25 out of 100, or 0.25. To find 25% of 60, multiply: 0.25 × 60 = 15. | What is 10% of 70? | 7 | 10 | 60 | 0.1 × 70 = 7.`),
  '6.NS': lesson(`
To divide by a fraction, flip it and multiply. 2 ÷ 1/3 asks how many thirds fit into 2. The answer is 2 × 3 = 6. | What is 4 ÷ 1/2? | 8 | 2 | 4 1/2 | Flip 1/2 to get 2, then 4 × 2 = 8.
Negative numbers are to the left of zero on a number line. The farther left a number is, the smaller it is, so −10 is less than −3. | Which is colder, −12°C or −5°C? | −12°C | −5°C | They are the same | −12 is farther to the left of zero.
A point (x, y) tells you where to go from the center. x is right or left, and y is up or down. For (2, −3) go 2 right and 3 down. | How do you get to the point (−4, 1)? | 4 left and 1 up | 4 right and 1 down | 1 left and 4 up | A negative x means left, and a positive y means up.`),
  '6.EE': lesson(`
An exponent shows how many times a number is used as a factor. 5² = 5 × 5 = 25. It is not 5 × 2. | What is 3²? | 9 | 5 | 6 | 3 × 3 = 9.
A letter stands for a number you do not know yet. “3 more than n” is n + 3, and “3 times n” is 3n. | How do you write “n divided by 4”? | n/4 | 4n | n − 4 | A fraction bar means division.
An equation is like a balance. Do the same thing to both sides to leave x alone. For x + 5 = 12, subtract 5 from both sides, and x = 7. | What do you do first to solve 4x = 20? | Divide both sides by 4 | Add 4 to both sides | Subtract 4 from both sides | x is multiplied by 4, so do the opposite. Then x = 5.`),
  '6.G': lesson(`
The area of a rectangle is length times width. Cut it along the diagonal, and you get two equal triangles. That is why the area of a triangle is half of base times height. | A rectangle has an area of 20 cm². It is cut along the diagonal. What is the area of one triangle? | 10 cm² | 20 cm² | 40 cm² | Each triangle is half of the rectangle.
Volume shows how many small cubes fit inside a box. Multiply length, width and height. The answer is in cubic units, like cm³. | What is the volume of a box that is 5 cm by 2 cm by 3 cm? | 30 cm³ | 10 cm³ | 31 cm² | 5 × 2 × 3 = 30.
Surface area is the area of all the faces together. Think of the paper you need to wrap a box. A cube has 6 equal faces. | One face of a cube has an area of 9 cm². What is the surface area of the cube? | 54 cm² | 27 cm² | 36 cm² | 6 × 9 = 54.`),
  '6.SP': lesson(`
The mean is what everyone gets if you share equally. Add all the numbers and divide by how many there are. For 2, 4 and 6 it is 12 ÷ 3 = 4. | What is the mean of 5 and 9? | 7 | 5 | 14 | 14 ÷ 2 = 7.
The median is the middle number. Put the numbers in order first. In 2, 5, 8 it is 5. With an even count, take the mean of the two in the middle. | What is the median of 8, 1, 4? | 4 | 1 | 8 | In order they are 1, 4, 8.
The range shows how spread out the data is. Subtract the smallest number from the largest. | Scores are 60, 75 and 90. What is the range? | 30 | 75 | 90 | 90 − 60 = 30.`),

  '7.RP': lesson(`
A unit rate tells you how much for one. If 3 apples cost $6, one apple costs $6 ÷ 3 = $2. | 5 tickets cost $40. What does one ticket cost? | $8 | $35 | $200 | 40 ÷ 5 = 8.
Two amounts are proportional if y is always the same number times x. That number is k in y = kx. If 1 kg costs $3, then y = 3x. | A worker earns $12 for each hour. Which equation shows the pay y for x hours? | y = 12x | y = x + 12 | y = x/12 | Each hour adds 12, so multiply.
For a percent change, divide the change by the old amount. A price goes from $20 to $25. The change is 5, and 5 ÷ 20 = 0.25, or 25%. | A price goes from $10 to $13. What is the percent increase? | 30% | 3% | 13% | 3 ÷ 10 = 0.3.`),
  '7.NS': lesson(`
To add a negative number, move left on the number line. 5 + (−7) starts at 5 and goes 7 steps left, to −2. | What is 3 + (−4)? | −1 | −7 | 7 | Three steps left bring you to 0, and one more to −1.
Subtracting a negative number is the same as adding. If someone takes away your debt of $5, you are $5 richer: 2 − (−5) = 7. | What is 4 − (−3)? | 7 | 1 | −7 | 4 − (−3) = 4 + 3.
Multiply or divide two numbers with the same sign, and the answer is positive. With different signs it is negative. | What is −6 × 2? | −12 | 12 | −4 | The signs are different, so the answer is negative.`),
  '7.EE': lesson(`
Like terms have the same letter with the same exponent, so you can add them. 2x + 5x = 7x. You cannot join 2x and 5, because one is with x and the other is not. | What is 4x + x + 2? | 5x + 2 | 7x | 6x + 1 | x means 1x, so 4x + x = 5x. The 2 stays alone.
For an equation with two steps, first remove the number that is added, then divide. For 3x + 1 = 10, subtract 1 to get 3x = 9, so x = 3. | What is the first step for 5x − 2 = 18? | Add 2 to both sides | Divide both sides by 2 | Subtract 2 from both sides | The opposite of −2 is +2. Then 5x = 20 and x = 4.
You solve an inequality like an equation, with one special rule. If you multiply or divide by a negative number, turn the sign around. | What happens when you divide both sides of −2x < 8 by −2? | You get x > −4 | You get x < −4 | You get x > 4 | 8 ÷ (−2) = −4, and < becomes >.`),
  '7.G': lesson(`
The radius goes from the center of a circle to its edge. The diameter goes all the way across, so it is 2 radii. | The diameter of a circle is 14 cm. What is the radius? | 7 cm | 14 cm | 28 cm | Half of 14 is 7.
The distance around a circle is 2πr. The area inside is πr². Think of it this way: area is in square units, so r is squared. | What is the area of a circle with a radius of 3 cm? | 9π cm² | 6π cm² | 3π cm² | π × 3² = 9π. The distance around it is 6π cm.
Angles on a straight line add up to 180°. Angles in a square corner add up to 90°. | Two angles form a straight line. One is 100°. What is the other? | 80° | 100° | 260° | 180 − 100 = 80.`),
  '7.SP': lesson(`
Probability is the number of results you want divided by all possible results, if all are equally likely. It is never less than 0 or more than 1. | A bag has 2 red and 3 blue balls. What is the probability of taking a red one? | 2/5 | 2/3 | 1/2 | 2 of the 5 balls are red.
For two events, list all the results. For two coins they are HH, HT, TH and TT. | You flip two coins. What is the probability of exactly one head? | 1/2 | 1/4 | 3/4 | HT and TH work, and that is 2 of 4.
You cannot ask everyone, so you ask a sample. A sample is fair when every person has the same chance to be in it. | Why is it a bad idea to ask only swimmers about the best sport? | They will probably choose swimming | They are too young | There are too many of them | The sample does not represent all people.`),

  '8.NS': lesson(`
A rational number can be written as a fraction of two integers, and the bottom one is not 0. Its decimal ends, like 0.5, or repeats, like 0.666… | Which decimal shows a rational number? | 0.121212… with 12 repeating | 3.14159… that never repeats | 1.41421… that never repeats | A repeating decimal can always be written as a fraction.
An irrational number has a decimal that never ends and never repeats. The square root of a whole number is irrational, unless that number is a perfect square like 4, 9 or 16. | Which number is irrational? | √5 | √4 | √25 | 5 is not a perfect square. √4 = 2 and √25 = 5.
To place a root on a number line, find the perfect squares around it. 20 is between 16 and 25, so √20 is between 4 and 5. | √30 is between which two whole numbers? | 5 and 6 | 4 and 5 | 29 and 31 | 5² = 25 and 6² = 36.`),
  '8.EE': lesson(`
When you multiply powers of the same number, add the exponents: 2² × 2³ = 2⁵. When you divide, subtract them: 2⁵ ÷ 2² = 2³. | What is 7⁶ ÷ 7²? | 7⁴ | 7³ | 1⁴ | 6 − 2 = 4, and the base stays 7.
Scientific notation is a number that is at least 1 but less than 10, times a power of 10. 3,000 is 3 × 10³. For small numbers the exponent is negative: 0.02 is 2 × 10⁻². | What is 6 × 10² as a usual number? | 600 | 60 | 6,000 | 10² = 100, and 6 × 100 = 600.
Slope shows how steep a line is. Divide how much y changes by how much x changes. | A line goes up 4 when x grows by 2. What is the slope? | 2 | 4 | 8 | 4 ÷ 2 = 2.`),
  '8.F': lesson(`
A function is like a machine. Put in x, and you get exactly one y. Two different x values may give the same y, but one x may not give two. | The machine gives 5 for x = 2, and later 9 for x = 2. Is it a function? | No | Yes | Only for even numbers | One x has two different answers.
In y = mx + b the number b is the start, where x is 0. The number m shows how much y changes at each step. | You have $10 and save $3 every week. What is b? | 10 | 3 | 13 | At week 0 you have $10. The equation is y = 3x + 10.
The graph of a linear function is a straight line. If y grows by different amounts at each step, the function is not linear. | x is 1, 2, 3 and y is 1, 4, 9. Is this function linear? | No | Yes | You cannot know | y grows by 3 and then by 5, so the steps are not equal.`),
  '8.G': lesson(`
In a right triangle a² + b² = c². The sides a and b form the right angle, and c is the longest side, the hypotenuse. | The short sides are 3 and 4. What is c²? | 25 | 7 | 49 | 9 + 16 = 25, so c = 5.
You can also find a short side. Take the hypotenuse squared and subtract the other side squared. | The hypotenuse is 13 and one side is 5. How long is the other side? | 12 | 8 | 18 | 169 − 25 = 144, and √144 = 12.
Slides, flips and turns keep the shape and the size, so the new figure is congruent to the old one. A dilation makes it larger or smaller, so the figures are similar. | You make a photo twice as wide and twice as high. What are the two photos? | Similar | Congruent | Not related | The shape is the same, but the size is not.`),
  '8.SP': lesson(`
A scatter plot shows pairs of numbers as points. If the points go up from left to right, the association is positive. If they go down, it is negative. | Older cars usually cost less. What association is this? | Negative | Positive | None | Age goes up while price goes down.
A line of fit goes through the middle of the points. It does not have to touch them all. You use it to make a prediction. | What does a good line of fit do? | Stays close to most points | Touches every point | Joins the first and the last point | About half of the points are above it and half below.
Put x into the equation of the line to predict y. If y = 2x + 10, then for x = 5 you get 20. | A line of fit is y = 3x + 4. What does it predict for x = 2? | 10 | 9 | 14 | 3 × 2 + 4 = 10.`),

  HSN: lesson(`
No real number gives −1 when you square it, so mathematicians made a new one. They call it i, and i² = −1. Then √−9 = 3i. | What is √−25? | 5i | −5 | 25i | √25 = 5, and √−1 = i.
A complex number has a real part and an imaginary part, like 2 + 3i. Add the parts separately, just like terms with x. | What is (1 + 2i) + (4 + i)? | 5 + 3i | 8i | 5 + 2i | 1 + 4 = 5 and 2i + i = 3i.
A fraction in an exponent means a root. The bottom number tells you which root, and the top one is a power. So 8 to the power 1/3 is the cube root of 8, which is 2. | What is 25 to the power 1/2? | 5 | 12.5 | 50 | A power of 1/2 is a square root.`),
  HSA: lesson(`
To multiply two brackets, multiply each part of the first by each part of the second. (x + 1)(x + 2) = x² + 2x + x + 2 = x² + 3x + 2. | What is (x + 2)(x + 4)? | x² + 6x + 8 | x² + 8 | x² + 8x + 6 | 4x + 2x = 6x, and 2 × 4 = 8.
Factoring goes the other way. For x² + 7x + 10 find two numbers that add up to 7 and multiply to 10. They are 2 and 5, so it is (x + 2)(x + 5). | Which two numbers do you need for x² + 8x + 15? | 3 and 5 | 1 and 15 | 7 and 1 | 3 + 5 = 8 and 3 × 5 = 15.
If a product is 0, one of its parts must be 0. So (x − 4)(x + 1) = 0 means x = 4 or x = −1. | What are the solutions of (x − 2)(x + 6) = 0? | 2 and −6 | −2 and 6 | 2 and 6 | x − 2 = 0 gives 2, and x + 6 = 0 gives −6.`),
  HSF: lesson(`
f(x) means the output of the function f for the input x. For f(x) = x² + 1 you find f(3) by putting 3 in place of x: 9 + 1 = 10. | If f(x) = 4x − 1, what is f(2)? | 7 | 9 | 41 | 4 × 2 − 1 = 7.
Linear growth adds the same amount each time. Exponential growth multiplies by the same number each time, so in the end it is always faster. | A number of bacteria doubles every hour. What kind of growth is it? | Exponential | Linear | No growth | Doubling means multiplying by 2 each time.
A logarithm asks for the exponent. log₂ 8 asks: 2 to what power is 8? The answer is 3, because 2³ = 8. | What is log₅ 25? | 2 | 5 | 125 | 5² = 25.`),
  HSG: lesson(`
Congruent triangles have the same size and shape. You do not need to check all 6 parts. SSS, SAS and ASA are enough. AAA is not, because the size can be different. | Two triangles have the same three angles. What do you know for sure? | They are similar | They are congruent | They have equal sides | Same angles mean the same shape, but maybe not the same size.
In a right triangle, sine is opposite ÷ hypotenuse, cosine is adjacent ÷ hypotenuse, and tangent is opposite ÷ adjacent. SOH CAH TOA helps to remember it. | For an angle the opposite side is 3, the adjacent side is 4 and the hypotenuse is 5. What is the cosine? | 4/5 | 3/5 | 3/4 | Adjacent ÷ hypotenuse = 4/5.
Every point of a circle is at the distance r from its center. With the center (h, k) this gives (x − h)² + (y − k)² = r². | What is the equation of a circle with the center (0, 0) and a radius of 6? | x² + y² = 36 | x² + y² = 6 | x² + y² = 12 | r² = 6² = 36.`),
  HSS: lesson(`
Standard deviation shows how far values usually are from the mean. If it is small, the values are close together. | Class A has a standard deviation of 2 points, and class B has 10. In which class are the scores closer together? | Class A | Class B | You need the means to know | A smaller standard deviation means less spread.
Two events are independent if one does not change the chance of the other. Then multiply their probabilities. If you do not put a marble back, the second chance changes, so the events depend on each other. | You take a card, keep it and take another one. Are the two events independent? | No | Yes | Only if the first card is red | There is one card fewer, so the chances are different.
Correlation does not prove a cause. Ice cream sales and sunburns grow together, but ice cream does not burn skin. Hot weather explains both. | Towns with more fire trucks have more fires. What is the best explanation? | Both are higher in larger towns | Fire trucks cause fires | Fires build trucks | A third factor, the size of the town, affects both.`),

  'MS-PS1': lesson(`
Everything around you is made of tiny atoms. Atoms join into molecules. A water molecule is two hydrogen atoms and one oxygen atom, H₂O. | What does the 2 in CO₂ mean? | Two oxygen atoms | Two carbon atoms | Two molecules | The small number belongs to the letter before it.
In a solid, particles stay in place and vibrate. In a liquid they slide past each other. In a gas they fly far apart. Heat makes them move faster. | Why does ice melt when it gets warm? | Its particles start to slide past each other | Its particles become larger | It turns into a new substance | It is still water. Only the movement of the particles changes.
In a physical change the substance stays the same. In a chemical reaction a new substance forms. Possible signs are a new gas, a new color, light or heat. Boiling is a physical change, because steam is still water. | Which one is a chemical change? | Iron rusts | Water boils | Glass breaks | Rust is a new substance made of iron and oxygen.`),
  'MS-PS2': lesson(`
A force is a push or a pull. If forces are balanced, the motion does not change. If they are not, the object speeds up, slows down or turns. | Two teams pull a rope with equal force. What happens to the rope? | It does not start to move | It moves to the taller team | It breaks every time | The forces are balanced.
The larger the force, the larger the change in motion. The larger the mass, the smaller the change. | You push a bike and a truck with the same force. Which one is harder to speed up? | The truck | The bike | They are the same | The truck has much more mass.
Some forces work without touching. Gravity pulls all masses together. Magnets can pull or push. These forces get weaker with distance. | You move a magnet away from a paper clip. What happens to the pull? | It gets weaker | It gets stronger | It stays the same | A larger distance means a weaker magnetic force.`),
  'MS-PS3': lesson(`
Kinetic energy is the energy of motion. Potential energy is stored, for example in a ball that is held high or in a stretched rubber band. | You hold a ball above the floor. What kind of energy does it have because of its height? | Potential energy | Kinetic energy | Sound energy | It is not moving yet. The energy is stored.
Energy does not disappear. It changes from one kind to another. When the ball falls, its potential energy becomes kinetic energy. | A swing goes down from its highest point. What happens to its kinetic energy? | It grows | It becomes zero | It does not change | The swing speeds up while its potential energy falls.
Heat moves from a warm object to a cold one until they have the same temperature. Metals pass heat quickly. Wood and foam pass it slowly. | Why does a metal spoon in hot tea feel hot quickly? | Metal conducts heat well | Metal makes its own heat | The tea sends its cold into the spoon | Heat moves from the tea through the metal to your hand.`),
  'MS-PS4': lesson(`
A wave carries energy from place to place. It has a wavelength, the distance between two crests, and an amplitude, its height from the middle. | A boat goes up and down as a wave passes. What does the wave carry? | Energy | All the water to the shore | The seabed | The water mostly moves up and down in one place.
Frequency is the number of waves per second. For sound, a high frequency is a high note, and a large amplitude is a loud sound. | You turn up the volume, but the song is the same. What gets larger? | Amplitude | Frequency | The number of notes | Louder means a larger amplitude. The notes keep their frequency.
Light can bounce off, pass through or be absorbed. A mirror reflects it, a window lets it through, and a black shirt absorbs most of it. | Why does a black shirt get hot in the sun? | It absorbs most of the light | It reflects most of the light | It makes its own light | The energy of the absorbed light turns into heat.`),
  'MS-LS1': lesson(`
All living things are made of cells. In animal and plant cells, the nucleus holds the DNA, the membrane controls what goes in and out, and mitochondria release energy from food. | Which part controls what goes into the cell? | The cell membrane | The nucleus | The mitochondria | It lets some things pass and stops others.
Plant cells also have a cell wall and chloroplasts. In chloroplasts the plant uses light to make sugar from water and carbon dioxide. Oxygen is released. | What does a plant need for photosynthesis besides water and carbon dioxide? | Light | Sugar | Soil in the leaves | Light gives the energy for the process.
Cells form tissues, tissues form organs, and organs work together in systems. The heart is an organ of the circulatory system. | What is the stomach? | An organ | A cell | A tissue | It is made of several tissues and belongs to the digestive system.`),
  'MS-LS2': lesson(`
Producers make their own food from sunlight. Consumers eat other living things. Decomposers break down what is dead. | What is a mushroom that grows on a dead tree? | A decomposer | A producer | A predator | It gets its food from the dead wood.
A food web shows who eats whom. The arrow goes from the food to the one that eats it, because energy moves that way. | Which arrow is right? | Grass → rabbit | Rabbit → grass | Fox → rabbit | The rabbit gets energy from the grass.
Living things in one place affect each other. If one group changes, others change too. | Wolves return to a park and eat deer. What will probably happen to the young trees that deer eat? | More of them will grow | They will all die | Nothing | Fewer deer eat fewer trees.`),
  'MS-LS3': lesson(`
A gene is an instruction for a trait, like eye color. You have two copies of most genes, one from each parent. | How many copies of most genes do you get from your mother? | One | Two | None | The other copy comes from your father.
Different forms of a gene are called alleles. A dominant allele, B, shows its trait even with one copy. A recessive one, b, shows only as bb. | Brown fur B is dominant over white fur b. What color is a Bb rabbit? | Brown | White | Half brown and half white | One B is enough for brown fur.
A Punnett square shows the possible pairs. For Bb and Bb they are BB, Bb, Bb and bb. | The parents are Bb and Bb. What is the chance of bb? | 1/4 | 1/2 | 3/4 | One pair out of four is bb.`),
  'MS-LS4': lesson(`
Fossils are traces of living things from long ago. Lower rock layers are usually older, so fossils show how life changed. | A fossil fish is in a layer below a fossil horse. Which one is probably older? | The fish | The horse | They are the same age | Lower layers formed earlier.
In every group some individuals are a little different. If a difference helps them survive, they have more young and pass it on. This is natural selection. | In a cold place, which mice will probably leave more young? | Those with thicker fur | Those with thinner fur | All of them equally | Thicker fur helps them to survive the cold.
One animal does not evolve during its life. The group changes over many generations. | A giraffe stretches its neck all day. Will its young have longer necks because of this? | No | Yes | Only the males | Changes from habits are not written in the genes.`),
  'MS-ESS1': lesson(`
The Earth turns around its axis once in about 24 hours. The side that faces the Sun has day. | It is noon in your city. What time is it on the opposite side of the Earth? | About midnight | Noon too | Early evening | That side faces away from the Sun.
The Earth goes around the Sun in a year, and its axis is tilted. When your half of the Earth leans toward the Sun, you have summer. | It is summer in the United States. What season is it in Australia? | Winter | Summer | Spring | Australia is in the southern half, which leans away from the Sun then.
The Moon does not make light. We see the part that the Sun lights up. As the Moon goes around the Earth, we see different parts of its bright side. | Why does the Moon seem to change its shape? | We see different parts of its bright side | The Earth's shadow covers it every night | It gets smaller and larger | The Earth's shadow falls on it only during a lunar eclipse.`),
  'MS-ESS2': lesson(`
The outer layer of the Earth is broken into plates that move a few centimeters a year. Where they meet, mountains, volcanoes and earthquakes can appear. | About how fast do plates move? | As fast as fingernails grow | As fast as a car | As fast as you walk | It is only a few centimeters a year.
Water moves in a cycle. The Sun evaporates it, it condenses into clouds, and it falls as rain or snow. | A puddle disappears on a sunny day. What happened to most of the water? | It evaporated | It condensed | It froze | Heat turned the liquid into vapor.
Igneous rock forms from cooled magma. Sedimentary rock forms from pressed layers of sand or mud. Metamorphic rock forms when heat and pressure change another rock. | You find a rock with layers and a fossil shell. What is it most likely? | Sedimentary | Igneous | Magma | Shells are buried in mud, which slowly turns into rock.`),
  'MS-ESS3': lesson(`
Renewable resources come back quickly, like wind and sunlight. Nonrenewable ones, like oil, coal and gas, take millions of years to form. | Which one is renewable? | Wind | Oil | Natural gas | Wind keeps blowing, however much of it we use.
Burning fuels adds carbon dioxide to the air. This gas keeps heat near the Earth, and more of it makes the planet warmer. | What does extra carbon dioxide do? | Keeps more heat in the air | Lets all the heat out | Makes a hole that lets in cold | This is called the greenhouse effect.
We cannot stop earthquakes or storms, but we can prepare. Maps of past events show where they are likely, and strong buildings save lives. | What helps a city prepare for floods? | Maps of places that flooded before | Building only next to the river | Waiting for the next flood | Past floods show which places are in danger.`),

  'HS-PS1': lesson(`
An atom has protons and neutrons in the center and electrons around it. The number of protons tells you which element it is. | An atom has 6 protons, so it is carbon. It gets one more neutron. What is it now? | Still carbon | Nitrogen | Not an atom | Only the number of protons decides the element.
Outer electrons are called valence electrons. Atoms can give them away, which makes an ionic bond, or share them, which makes a covalent bond. | In a water molecule the atoms share electrons. What are these bonds? | Covalent | Ionic | Magnetic | Sharing means a covalent bond.
Atoms do not disappear in a reaction, so both sides of an equation must have the same number of each atom. That is why we balance equations. | N₂ + 3H₂ → ?NH₃. Which number goes in place of the question mark? | 2 | 1 | 3 | There are 2 N and 6 H on the left, and 2NH₃ has the same.`),
  'HS-PS2': lesson(`
Newton's second law is F = ma. Force is in newtons, mass in kilograms and acceleration in m/s². | A force of 20 N acts on a 5 kg box, and there is no friction. What is the acceleration? | 4 m/s² | 15 m/s² | 100 m/s² | a = F ÷ m = 20 ÷ 5.
Momentum is mass times velocity, p = mv. When objects hit each other and no outside force acts, the total momentum stays the same. | Two equal carts move toward each other at the same speed. What is their total momentum? | Zero | Twice that of one cart | You cannot know | They move in opposite directions, so the two momentums cancel out.
Gravity and the electric force both follow the same rule. Make the distance 3 times larger, and the force becomes 9 times weaker. | The distance between two charges becomes 3 times smaller. What happens to the force? | It becomes 9 times stronger | It becomes 3 times stronger | It becomes 9 times weaker | The force depends on 1 divided by the distance squared.`),
  'HS-LS1': lesson(`
DNA is written with four letters, A, T, C and G. A pairs with T, and C pairs with G. The order of the letters is the instruction for proteins. | One strand of DNA is A C G. What is the other strand? | T G C | A C G | C A T | A pairs with T, C with G, and G with C.
Photosynthesis stores the energy of light in glucose. Cellular respiration releases it and makes ATP, which the cell uses. | Do plants have cellular respiration? | Yes, all the time | No, only animals do | Only in the dark | Plant cells need ATP too, by day and by night.
Homeostasis keeps the body stable. When you are too hot, you sweat, and the sweat cools you. The answer works against the change, so it is called negative feedback. | You are cold and start to shiver. What does this do? | Makes heat and warms you up | Cools you even more | Uses no energy | Working muscles release heat, which works against the cold.`),
  'HS-LS2': lesson(`
Only about 10% of the energy goes from one level of a food chain to the next. The rest is used for life or lost as heat. | Plants hold 1,000 units of energy. About how much gets to the animals that eat them? | 100 units | 1,000 units | 900 units | 10% of 1,000 is 100.
A population grows until food, water or space runs short. The largest number that an environment can support for a long time is its carrying capacity. | A lake has food for about 500 fish, and there are 800. What will probably happen? | The number will fall | The number will keep growing fast | Nothing | There is not enough food for all of them.
Carbon moves in a cycle. Plants take it from the air, animals eat the plants, and respiration, decay and burning put it back. | Which one puts carbon back into the air? | Burning wood | A growing tree | Photosynthesis | The carbon in the wood becomes carbon dioxide.`),
  'HS-LS3': lesson(`
A gene in DNA is first copied into mRNA. Then a ribosome reads the mRNA three letters at a time, and each three letters add one amino acid. | How many amino acids do 12 letters of a gene give at most? | 4 | 12 | 36 | 12 ÷ 3 = 4.
Mitosis makes two equal cells for growth. Meiosis makes egg or sperm cells with half of the chromosomes, so that a child gets the full number from two parents. | A skin cell has 46 chromosomes. How many does a human egg cell have? | 23 | 46 | 92 | Meiosis halves the number.
A mutation is a change in DNA. Many do nothing, some are harmful, and a few help. New alleles come from mutations. | Why can a mutation have no effect? | It may not change the protein | DNA is not used by cells | All mutations are removed at once | Different codons can code for the same amino acid.`),
  'HS-LS4': lesson(`
Species with a common ancestor share many features and much of their DNA. The more similar the DNA, the closer the relatives usually are. | Species A shares 98% of its DNA with B and 80% with C. Which one is the closer relative of A? | B | C | Both the same | More shared DNA means a more recent common ancestor.
Natural selection needs four things: more young than can survive, differences, inheritance, and better survival for some. | All plants in a field are exact copies. A new disease comes. What is the danger? | It can kill all of them | Half of them will learn to fight it | It will make them grow faster | Without differences none of them may be resistant.
A new species can form when a group is cut off, for example by a river. Over a long time its genes become so different that the groups can no longer have fertile young together. | What shows that two groups have become different species? | They cannot have fertile young together | They live in different places | They are different in size | Animals of one species can live far apart and look different.`),
  'HS-ESS': lesson(`
In the core of the Sun hydrogen joins into helium. This is fusion, and it releases a huge amount of energy. | What does the Sun use up as its fuel? | Hydrogen | Oxygen | Coal | Hydrogen turns into helium in its core.
Some atoms are unstable and break down over time. The time in which half of them change is called the half-life, and it is always the same for one kind of atom. Scientists use it to find the age of rocks. | A sample had 80 g. How much is left after one half-life? | 40 g | 20 g | 79 g | Half of 80 is 40.
Sometimes a change makes itself stronger. Ice melts, dark water absorbs more heat, and still more ice melts. This is called positive feedback. | Why is the word “positive” used here? | The change adds to itself | The result is good | It has no effect | It is about strengthening a change, not about good or bad.`),
}
