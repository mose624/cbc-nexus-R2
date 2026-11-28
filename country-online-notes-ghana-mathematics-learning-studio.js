/* CBE Nexus Learning Studio — Ghana SHS 1 Mathematics.
   Original supplementary unit: algebraic expressions, equations and graphs.
   Ghana NaCCA SHS Mathematics context; verify current syllabus and school scheme for exact sequence.
   Append-only and idempotent. */
(()=> {
 "use strict";
 const level=window.CBE_COUNTRY_NOTES?.Ghana?.levels?.["SHS Year 1"];
 if(!level) return;
 const list=level.Mathematics||(level.Mathematics=[]);
 if(list.some(x=>x.id==="gh-shs1-mathematics-algebra-equations-studio")) return;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const makeSvg=(title,labels,caption)=>{
  const x=[28,196,364], colors=["#dceeff","#fff0c2","#dcf7e5"];
  const cards=labels.map((v,i)=>'<rect x="'+x[i]+'" y="35" width="128" height="68" rx="10" fill="'+colors[i]+'" stroke="#547b9b" stroke-width="1.5"/><text x="'+(x[i]+64)+'" y="75" text-anchor="middle" font-size="15" font-weight="700" fill="#17324d">'+esc(v)+'</text>');
  return '<svg viewBox="0 0 520 150" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="510" height="140" rx="14" fill="#f7fbff" stroke="#b8cce0"/>'+cards.join("")+'<path d="M156 69 H194 M324 69 H362" stroke="#2563eb" stroke-width="3"/><path d="M185 62 L195 69 L185 76 M353 62 L363 69 L353 76" fill="none" stroke="#2563eb" stroke-width="3"/><text x="260" y="127" text-anchor="middle" font-size="12" fill="#40566d">'+esc(caption)+'</text></svg>';
 };
 const diagrams=[
  ["Algebraic expression",["5x","− 3","2x + 7"],"Collect like terms by combining coefficients of the same variable"],
  ["Balance method",["3x + 4","=","19"],"Whatever operation is applied to one side must also be applied to the other"],
  ["Inequality number line",["−∞","x ≥ 2","+∞"],"A closed endpoint includes 2; shade to the right"],
  ["Coordinate plane",["Quadrant II","Origin","Quadrant IV"],"The horizontal axis is x and the vertical axis is y"],
  ["Linear graph",["y = 2x","gradient 2","intercept 0"],"A straight line has a constant gradient"],
  ["Sequence",["3, 7, 11","+4","15, 19"],"An arithmetic sequence has a constant common difference"],
  ["Formula substitution",["A = lw","l = 8","w = 5"],"Substitute known values before evaluating"],
  ["Word problem model",["Unknown x","Equation","Solution"],"Translate a verbal relationship into an equation"]
 ];
 const examples=[
  {title:"Simplify an algebraic expression",problem:"Simplify 4a + 7 − 2a + 5.",solution:"Collect like terms: 4a − 2a = 2a. Add constants: 7 + 5 = 12. Therefore the expression is 2a + 12.",answer:"2a + 12"},
  {title:"Expand and simplify",problem:"Expand 3(2x − 5) + 4x.",solution:"Multiply each term inside the bracket by 3: 6x − 15 + 4x. Collect like terms: 6x + 4x = 10x. Result = 10x − 15.",answer:"10x − 15"},
  {title:"Solve a linear equation",problem:"Solve 5x − 7 = 18.",solution:"Add 7 to both sides: 5x = 25. Divide both sides by 5: x = 5. Check: 5(5) − 7 = 18.",answer:"x = 5"},
  {title:"Solve an equation with brackets",problem:"Solve 2(x + 3) = 18.",solution:"Expand: 2x + 6 = 18. Subtract 6: 2x = 12. Divide by 2: x = 6. Check: 2(6 + 3) = 18.",answer:"x = 6"},
  {title:"Find the gradient",problem:"Find the gradient of the line through (1, 3) and (4, 9).",solution:"Gradient m = (change in y)/(change in x) = (9 − 3)/(4 − 1) = 6/3 = 2.",answer:"m = 2"},
  {title:"Find the nth term",problem:"Find the nth term of 5, 8, 11, 14, …",solution:"The common difference is 3, so the nth term has form 3n + c. At n = 1, 3 + c = 5, hence c = 2. The nth term is 3n + 2.",answer:"3n + 2"},
  {title:"Solve a percentage problem",problem:"A school bag costs GH₵240 and is discounted by 15%. Find the sale price.",solution:"Discount = 0.15 × 240 = GH₵36. Sale price = 240 − 36 = GH₵204.",answer:"GH₵204"}
 ];
 const questions=[
  ["Simplify 6x + 4 − 2x + 9.", "4x + 13",2,["6x − 2x = 4x (1); 4 + 9 = 13 (1)."]],
  ["Expand 4(2y − 3).", "8y − 12",2,["Multiply 4 by both terms (1); correct result (1)."]],
  ["Factorise 12a + 18 completely.", "6(2a + 3)",2,["Common factor 6 (1); correct bracket (1)."]],
  ["Solve 7x + 5 = 40.", "7x = 35, therefore x = 5.",2,["Isolate 7x (1); x = 5 (1)."]],
  ["Solve 3(2x − 1) = 21.", "6x − 3 = 21; 6x = 24; x = 4.",3,["Expand (1); transpose/add 3 (1); divide to obtain 4 (1)."]],
  ["Solve 2x − 3 < 9 and state the solution set.", "2x < 12, so x < 6.",2,["Add 3 (1); divide by 2 and preserve inequality (1)."]],
  ["Evaluate 2a² − 3b when a = 3 and b = 4.", "2(3²) − 3(4) = 18 − 12 = 6.",3,["Substitution (1); powers/multiplication (1); final answer 6 (1)."]],
  ["Find the gradient between points (2, 5) and (6, 13).", "m = (13 − 5)/(6 − 2) = 8/4 = 2.",3,["Correct formula (1); substitution (1); gradient 2 (1)."]],
  ["Find the equation of a straight line with gradient 3 and y-intercept −2.", "y = 3x − 2.",2,["Use y = mx + c (1); substitute m = 3 and c = −2 (1)."]],
  ["The first term of an arithmetic sequence is 4 and the common difference is 5. Find the 10th term.", "T₁₀ = 4 + 9(5) = 49.",3,["Formula a + (n − 1)d (1); substitution (1); 49 (1)."]],
  ["A trader buys an item for GH₵160 and sells it for GH₵200. Calculate the percentage profit.", "Profit = 200 − 160 = GH₵40. Percentage profit = 40/160 × 100% = 25%.",3,["Profit GH₵40 (1); correct ratio (1); 25% (1)."]],
  ["A rectangle has length (x + 4) cm and width x cm. Write an expression for its perimeter.", "P = 2(length + width) = 2[(x + 4) + x] = 4x + 8 cm.",3,["Perimeter formula (1); substitution (1); simplify to 4x + 8 (1)."]],
  ["A taxi charges GH₵8 fixed fare plus GH₵3 per kilometre. Write a formula for a journey of k kilometres and calculate the fare for 7 km.", "F = 8 + 3k. For k = 7, F = 8 + 21 = GH₵29.",3,["Formula (1); substitute 7 (1); GH₵29 (1)."]],
  ["Solve simultaneously: x + y = 11 and x − y = 3.", "Add the equations: 2x = 14, x = 7. Then y = 4.",3,["Add/eliminate y (1); x = 7 (1); y = 4 (1)."]],
  ["A learner scores 42 out of 60. Express the score as a percentage.", "42/60 × 100% = 70%.",2,["Correct fraction (1); 70% (1)."]]
 ];
 const chapter={
  id:"gh-shs1-mathematics-algebra-equations-studio",
  title:"Algebraic Expressions, Equations and Graphs",
  lessons:"SHS 1 Mathematics Learning Studio • algebra, equations, inequalities, sequences, graphs and applications",
  curriculumContext:"Ghana NaCCA Senior High School Mathematics context. This original CBE Nexus supplementary unit supports learning and revision; it is not an official NaCCA textbook or a verified statement of the exact topic order for every school. Check the current NaCCA syllabus, pathway and school scheme of learning.",
  curriculumStatus:"supplementary-country-aligned",
  objectives:[
   "Use variables, constants, coefficients and algebraic notation accurately.",
   "Simplify, expand and factorise algebraic expressions.",
   "Form and solve linear equations and inequalities.",
   "Substitute values into formulae and rearrange simple formulae.",
   "Represent relationships using coordinates and straight-line graphs.",
   "Identify arithmetic sequences and derive their nth terms.",
   "Apply algebra and percentages to practical problems using Ghanaian cedi examples."
  ],
  sections:[
   {heading:"1. Mathematical language, numbers and algebraic notation",paragraphs:[
    "Mathematics uses symbols and agreed conventions to describe quantities and relationships precisely. A variable is a letter or symbol representing a number whose value may be unknown or may change. A constant has a fixed value in a particular expression or situation. In the expression 5x + 7, x is the variable, 5 is its coefficient and 7 is the constant term. The entire expression has no equality sign, so it is not an equation.",
    "An algebraic term is a number, a variable, or a product of numbers and variables. Terms are separated by plus or minus signs. In 4a − 3b + 8, the terms are 4a, −3b and 8. Like terms have the same variable part with the same powers. Thus 4a and −3a are like terms, while 4a and 4a² are not. Only like terms can be combined by adding or subtracting their coefficients.",
    "The conventions of algebra shorten writing. 3 × x is written as 3x; a × b is written as ab; and x × x is written as x². The expression 2(x + 5) means 2 multiplied by the entire quantity inside the brackets. The order of operations should be followed: brackets, indices, division and multiplication, then addition and subtraction, working from left to right where operations have equal priority.",
    "Integers include negative whole numbers, zero and positive whole numbers. Rational numbers can be expressed as a ratio of two integers with a non-zero denominator. Decimals that terminate or recur are rational. Irrational numbers cannot be expressed as such a ratio; examples include √2 and π. Real numbers include both rational and irrational numbers and can be represented on a number line.",
    "The number line provides a visual model for order and distance. Numbers to the right are greater than numbers to the left. The absolute value of a number is its distance from zero, so |−7| = 7 and |7| = 7. The distance between −3 and 5 is |5 − (−3)| = 8 units.",
    "A set is a well-defined collection of objects. If A = {1, 2, 3, 4} and B = {3, 4, 5}, then A ∩ B = {3, 4} is the intersection, while A ∪ B = {1, 2, 3, 4, 5} is the union. Set notation is useful for classifying numbers and organising information in probability and other mathematical topics."
   ],keyTerms:["variable","constant","coefficient","term","expression","equation","integer","rational number","irrational number","set","union","intersection"]},
   {heading:"2. Simplifying, expanding and factorising expressions",paragraphs:[
    "To simplify an expression, identify like terms and combine their coefficients. For example, 7x + 3 − 2x + 8 becomes (7x − 2x) + (3 + 8) = 5x + 11. Keep the signs attached to terms: the term after a minus sign has a negative coefficient. A frequent error is to combine unlike terms, such as writing 3x + 2 = 5x. This is invalid because x and a constant are different kinds of terms.",
    "The distributive law states that a(b + c) = ab + ac. Multiply the factor outside the bracket by every term inside. Thus 4(2x − 3) = 8x − 12. When a negative number is outside the bracket, take care with signs: −3(x − 5) = −3x + 15. A useful check is to substitute a simple value for x into the original and expanded expressions and compare the results.",
    "Factorisation reverses expansion. It expresses an algebraic expression as a product of factors. For example, 6x + 15 has a common factor of 3, so 6x + 15 = 3(2x + 5). To factorise, identify the greatest common factor of all terms, divide each term by it and place the quotients inside brackets. Multiplying the factors back out should reproduce the original expression.",
    "For a difference of two squares, a² − b² = (a − b)(a + b). For example, x² − 25 = (x − 5)(x + 5). This identity does not apply to a sum of two squares over the real numbers in the same way. Learners should recognise the structure before selecting a factorisation method.",
    "Algebraic fractions contain algebraic expressions in their numerator or denominator. Simplify only by cancelling common factors, not individual terms. For example, (6x)/(9x) = 2/3 for x ≠ 0. But (x + 2)/x cannot be simplified by cancelling x across addition. First factorise where possible, then identify common factors and state any excluded values that make a denominator zero."
   ],keyTerms:["like terms","distributive law","expansion","factorisation","common factor","difference of two squares","algebraic fraction"]},
   {heading:"3. Linear equations and mathematical modelling",paragraphs:[
    "An equation states that two expressions have equal values. Solving an equation means finding the value or values of the unknown that make the equality true. The balance principle is central: applying the same valid operation to both sides preserves equality. To solve 5x − 7 = 18, add 7 to both sides to obtain 5x = 25, then divide both sides by 5 to obtain x = 5.",
    "The inverse operations are addition and subtraction, and multiplication and division. They help isolate the unknown. If x/4 + 3 = 8, subtract 3 to get x/4 = 5, then multiply by 4 to get x = 20. Always perform the operation on both sides. Avoid moving a term across the equality sign without understanding that the operation changes its sign because an inverse operation is being applied.",
    "Equations containing brackets should be expanded carefully or simplified by an equivalent operation. For 3(x + 2) = 21, divide both sides by 3 to get x + 2 = 7, then subtract 2 to get x = 5. Alternatively, expand to 3x + 6 = 21 and continue. Both approaches give the same answer.",
    "A word problem can be translated into an equation by defining the unknown first. Suppose a learner has GH₵20 and saves the same amount each week for 6 weeks, ending with GH₵80. If the weekly saving is x cedis, then 20 + 6x = 80. Subtract 20 to obtain 6x = 60, so x = GH₵10 per week. State the unit and interpret the result in the context of the question.",
    "A taxi fare model may include a fixed charge and a variable charge per kilometre. If a service charges GH₵8 before travel and GH₵3 per kilometre, the fare for k kilometres is F = 8 + 3k. The coefficient 3 is the rate per kilometre and 8 is the fixed amount. For 7 km, F = 8 + 3(7) = GH₵29. A formula makes it possible to calculate fares for many journey lengths.",
    "After solving, substitute the answer into the original equation. For 5x − 7 = 18 and x = 5, the left side is 5(5) − 7 = 18, equal to the right side. This check can reveal arithmetic mistakes and sign errors. In a word problem, also consider whether the answer is sensible and whether it has the correct unit."
   ],keyTerms:["equation","solution","inverse operation","balance principle","substitution","mathematical model","fixed charge","rate"]},
   {heading:"4. Inequalities and intervals",paragraphs:[
    "An inequality compares two quantities using symbols such as <, >, ≤ and ≥. The symbol < means less than, while ≤ means less than or equal to. The symbols > and ≥ mean greater than and greater than or equal to. For example, x ≥ 4 includes 4 and every number greater than 4.",
    "Solve a simple inequality using operations on both sides, as with an equation. If 2x + 3 < 11, subtract 3 to obtain 2x < 8, then divide by 2 to obtain x < 4. The solution can be shown on a number line with an open circle at 4 and shading to the left.",
    "When multiplying or dividing both sides of an inequality by a negative number, reverse the inequality sign. For example, −2x < 6. Divide both sides by −2 and reverse < to >, giving x > −3. This rule is essential because multiplication by a negative reverses the order of numbers on the number line.",
    "A closed circle on a number line indicates that the endpoint is included; an open circle indicates that it is excluded. Interval notation can describe ranges compactly. For example, x ≥ 2 can be written [2, ∞), while x < 5 can be written (−∞, 5). Infinity is never included as an endpoint.",
    "Inequalities can model practical limits. If a learner has GH₵50 and each exercise book costs GH₵7, the number n of books that can be bought satisfies 7n ≤ 50. Thus n ≤ 50/7, so the greatest whole number of books is 7. The context requires a whole-number answer, not 7.14 books."
   ],keyTerms:["inequality","less than","greater than","solution set","number line","interval notation","endpoint"]},
   {heading:"5. Coordinates, straight-line graphs and gradients",paragraphs:[
    "The Cartesian plane is formed by two perpendicular number lines: the horizontal x-axis and the vertical y-axis. Their intersection is the origin (0, 0). A point is described by an ordered pair (x, y). Move horizontally from the origin according to x, then vertically according to y. The order matters: (2, 5) is not the same point as (5, 2).",
    "The axes divide the plane into four quadrants. In quadrant I, both coordinates are positive; in quadrant II, x is negative and y is positive; in quadrant III, both are negative; and in quadrant IV, x is positive and y is negative. Points on an axis are not in a quadrant because one coordinate is zero.",
    "A linear relationship has a graph that is a straight line. The general form y = mx + c uses m for the gradient and c for the y-intercept. The y-intercept is the value of y when x = 0. The gradient measures the change in y divided by the corresponding change in x. A positive gradient rises from left to right; a negative gradient falls.",
    "Given two points (x₁, y₁) and (x₂, y₂), calculate gradient using m = (y₂ − y₁)/(x₂ − x₁), provided x₂ is not equal to x₁. For (1, 3) and (4, 9), m = (9 − 3)/(4 − 1) = 6/3 = 2. The line rises 2 units vertically for each 1 unit moved horizontally.",
    "To draw a graph of y = 2x + 1, choose several x-values, calculate the corresponding y-values, plot the ordered pairs and join them with a straight line. For x = 0, y = 1; for x = 1, y = 3; and for x = 2, y = 5. Use a consistent scale, label both axes and include the equation or a descriptive title.",
    "The point where two straight-line graphs intersect represents a pair of values satisfying both equations. This provides a graphical method for solving simultaneous linear equations. The intersection should be read carefully from the scale; algebraic elimination or substitution can give an exact answer when graph readings are approximate."
   ],keyTerms:["Cartesian plane","ordered pair","origin","quadrant","gradient","y-intercept","linear graph","simultaneous equations"]},
   {heading:"6. Sequences and patterns",paragraphs:[
    "A sequence is an ordered list of numbers that follows a rule. Each number is called a term. In the sequence 4, 7, 10, 13, … the difference between consecutive terms is 3. This is an arithmetic sequence with first term a = 4 and common difference d = 3.",
    "The nth term of an arithmetic sequence is Tₙ = a + (n − 1)d. The expression gives the value of any term when its position n is known. For 4, 7, 10, 13, …, Tₙ = 4 + (n − 1)3 = 4 + 3n − 3 = 3n + 1. The 10th term is 3(10) + 1 = 31.",
    "To find a rule from a sequence, first check whether the difference is constant. If it is, the sequence is arithmetic. If not, inspect ratios, second differences or another pattern. Do not assume that every sequence is arithmetic merely because the first few terms increase.",
    "Sequences model repeated growth and regular arrangements. For example, if a learner reads 5 pages on the first day and increases the daily target by 2 pages, the daily targets form 5, 7, 9, 11, … The target on day n is 5 + (n − 1)2. On day 8, the target is 19 pages."
   ],keyTerms:["sequence","term","arithmetic sequence","common difference","nth term","pattern"]},
   {heading:"7. Formulae, percentages and everyday applications",paragraphs:[
    "A formula expresses a relationship between quantities. The area of a rectangle is A = lw, where l is length and w is width. If l = 8 cm and w = 5 cm, A = 8 × 5 = 40 cm². Substitute values with their units and ensure the final unit is appropriate. Area is measured in square units, while perimeter is measured in linear units.",
    "The perimeter of a rectangle is P = 2l + 2w or 2(l + w). If its length is (x + 4) cm and its width is x cm, then P = 2[(x + 4) + x] = 2(2x + 4) = 4x + 8 cm. Algebra allows a general formula to be written before a numerical value of x is known.",
    "A percentage means a number out of one hundred. To convert a fraction to a percentage, multiply by 100%. To find 15% of GH₵240, calculate 0.15 × 240 = GH₵36. If this is a discount, subtract the discount from the original price: 240 − 36 = GH₵204. Distinguish between the amount of discount and the final sale price.",
    "Percentage profit is calculated using profit divided by cost price, multiplied by 100%. If an item costs GH₵160 and sells for GH₵200, profit is GH₵40 and percentage profit is 40/160 × 100% = 25%. Percentage loss uses the loss divided by cost price. Do not divide by selling price unless the question specifically asks for a different percentage.",
    "Rates compare quantities measured in different units, such as kilometres per hour, cedis per item or litres per minute. A unit rate expresses the amount for one unit. If 6 exercise books cost GH₵42, the cost per book is 42 ÷ 6 = GH₵7. Unit rates are useful for comparing prices and making informed decisions.",
    "When solving a practical problem, define variables, write a formula or equation, substitute known values, calculate carefully and interpret the answer. Round only when appropriate. Money is usually written to two decimal places when pesewas are relevant, but do not round intermediate values too early."
   ],keyTerms:["formula","substitution","perimeter","area","percentage","discount","profit","loss","rate","unit rate"]}
  ],
  diagramGallery:diagrams.map(([title,labels,caption])=>({title,svg:makeSvg(title,labels,caption),explanation:caption+"."})),
  workedExamples:examples,
  practicalActivities:[
   {title:"Model a taxi-fare relationship",description:"Use the model F = 8 + 3k, where F is fare in Ghana cedis and k is distance in kilometres. Calculate fares for 0, 1, 2, 4, 6 and 10 km. Make a table, plot F against k and explain the gradient and intercept."},
   {title:"Investigate arithmetic sequences",description:"Create a sequence by starting at 5 and adding 3 each time. Record at least eight terms, identify the common difference, derive the nth-term rule and check it against the 8th term."},
   {title:"Compare shop discounts",description:"Choose sample marked prices and discounts. Calculate the discount amount and final sale price. Explain why a 20% discount is not the same as paying 20% of the original price."},
   {title:"Graph a linear equation",description:"Prepare a value table for y = 2x − 1 using at least five integer x-values. Plot the points accurately, draw the line and estimate its gradient and y-intercept."}
  ],
  commonMisconceptions:[
   {misconception:"3x + 2 can be simplified to 5x.",correction:"x and a constant are unlike terms and cannot be combined."},
   {misconception:"A negative sign outside brackets affects only the first term.",correction:"Distribute the negative factor to every term inside the brackets."},
   {misconception:"The inequality sign never changes when dividing.",correction:"Reverse the inequality sign when multiplying or dividing both sides by a negative number."},
   {misconception:"The coordinates (x, y) can be swapped.",correction:"The first coordinate gives horizontal position and the second gives vertical position."},
   {misconception:"The gradient is the y-intercept.",correction:"Gradient measures rate of change; the y-intercept is the value of y when x = 0."},
   {misconception:"A 15% discount means the customer pays 15% of the price.",correction:"A 15% discount means 15% is subtracted; the customer pays 85% of the original price."}
  ],
  questionsIntro:"Show clear working for every calculation. State units and interpret answers in context. The suggested marking points are a revision guide and may be adapted to the current school assessment scheme.",
  questions:questions.map(([q,a,marks,markingPoints])=>({q,a,marks,category:"Algebra, equations and graphs",markingPoints,explanation:a})),
  realLifeApplications:[
   "Algebra models transport fares, mobile data costs, budgets and other situations with fixed and variable charges.",
   "Linear graphs describe relationships such as distance against time at constant speed and total cost against quantity purchased.",
   "Percentages support comparison of discounts, profit, loss, examination scores and household budgets.",
   "Sequences model repeated savings, seating patterns and regular increases in production or targets.",
   "Equations help solve practical problems by representing unknown quantities and known relationships."
  ],
  summary:[
   "An algebraic expression contains terms but no equality sign; an equation states that two expressions are equal.",
   "Only like terms can be combined. Use the distributive law to expand brackets and common factors to factorise.",
   "Solve equations by applying the same valid operation to both sides and check solutions by substitution.",
   "Reverse an inequality sign when multiplying or dividing both sides by a negative number.",
   "A point on the Cartesian plane is written (x, y); a straight line can be described by y = mx + c.",
   "The gradient is change in y divided by change in x.",
   "An arithmetic sequence has a constant common difference and nth term Tₙ = a + (n − 1)d.",
   "Percentages, formulae and rates help apply mathematics to everyday decisions."
  ],
  seo:{
   title:"Ghana SHS 1 Mathematics Notes: Algebra, Equations and Graphs",
   description:"Learn Ghana SHS Mathematics with algebra notes, step-by-step equation solving, inequalities, sequences, coordinate geometry, straight-line graphs, percentage calculations and exam questions.",
   keywords:["Ghana SHS 1 Mathematics notes","NaCCA SHS Mathematics","Ghana mathematics algebra","linear equations worked examples","mathematics inequalities","straight line graphs gradient","arithmetic sequences nth term","percentage profit and discount Ghana cedis","SHS mathematics revision questions"],
   faq:[
    {question:"How do you simplify algebraic expressions?",answer:"Identify like terms and combine their coefficients while keeping unlike terms separate."},
    {question:"How do you solve a linear equation?",answer:"Apply inverse operations to both sides to isolate the unknown, then check by substitution."},
    {question:"How do you calculate the gradient of a straight line?",answer:"Divide the change in y by the corresponding change in x between two points."},
    {question:"What is the nth-term formula for an arithmetic sequence?",answer:"For first term a and common difference d, the nth term is a + (n − 1)d."}
   ]
  }
 };
 list.unshift(chapter);
})();
