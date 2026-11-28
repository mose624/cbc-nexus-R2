/* CBE Nexus Ghana SHS Mathematics — number and sets depth extension.
   Original supplementary learning material; append-only and idempotent.
   Confirm exact lesson order against current NaCCA guidance and school scheme. */
(()=> {
 "use strict";
 const list=window.CBE_COUNTRY_NOTES?.Ghana?.levels?.["SHS Year 1"]?.Mathematics;
 if(!Array.isArray(list)) return;
 const ch=list.find(x=>x.id==="gh-shs1-maths-number-sets-indices-studio");
 if(!ch || ch.ghanaMathsDepthExtension2026) return;
 ch.sections.push(
  {heading:"12. Real number properties, intervals and mathematical reasoning",paragraphs:[
   "The real number system contains rational and irrational numbers. Rational numbers can be written as p/q, where p and q are integers and q is not zero. Their decimal expansions terminate or recur. Examples include 3/4 = 0.75 and 1/3 = 0.333… . Irrational numbers cannot be expressed as a ratio of two integers; their decimal expansions do not terminate or recur, as with √2 and π.",
   "The real numbers can be represented on a number line. Every real number corresponds to a point, and every point on the line represents a real number. If a is less than b, then a lies to the left of b. Inequalities describe ranges: x > 2 means all real values greater than 2, while −1 ≤ x < 4 includes −1 but excludes 4.",
   "Interval notation gives a compact way to represent ranges. The interval [−1,4) includes −1 and excludes 4. Parentheses indicate an excluded endpoint, while square brackets indicate an included endpoint. The interval (−∞,3] represents all real numbers less than or equal to 3; infinity is never included as an endpoint.",
   "The absolute value of a real number is its distance from zero on the number line. Thus |−7| = 7 and |7| = 7. More generally, |x| is non-negative. The equation |x| = 5 has two solutions, x = 5 and x = −5, because both are five units from zero. The inequality |x| < 5 means −5 < x < 5.",
   "When comparing or ordering decimals, align decimal places or use place value. When comparing fractions, use a common denominator or convert carefully to decimals. A useful check is to estimate the size of an answer before performing lengthy arithmetic; this can reveal a misplaced decimal point or an incorrect sign."
  ],keyTerms:["rational number","irrational number","real number","inequality","interval notation","absolute value"]},
  {heading:"13. Set operations, Venn diagrams and counting",paragraphs:[
   "A set is a well-defined collection of distinct objects. The objects are elements of the set. For example, A = {1,2,3,4}. The notation 2 ∈ A means that 2 is an element of A, while 7 ∉ A means that 7 is not an element. Repeated elements are not listed more than once in a set.",
   "The universal set contains all objects under discussion. The complement A′ contains the elements in the universal set that are not in A. The union A ∪ B contains elements that belong to A or B or both. The intersection A ∩ B contains only elements common to both sets. These operations can be represented using Venn diagrams.",
   "For two finite sets, n(A ∪ B) = n(A) + n(B) − n(A ∩ B). The intersection is subtracted because elements common to both sets would otherwise be counted twice. If there are 28 learners studying Biology, 22 studying Chemistry and 9 studying both, then the number studying at least one is 28 + 22 − 9 = 41.",
   "If the universal set contains 50 learners and 41 study at least one of the two subjects, then 50 − 41 = 9 study neither. If a question asks for only Biology, subtract the intersection from the Biology total: 28 − 9 = 19. Read phrases such as both, either, neither and only carefully because each refers to a different region of the Venn diagram.",
   "For three sets, the inclusion-exclusion principle is n(A ∪ B ∪ C) = n(A)+n(B)+n(C)−n(A∩B)−n(A∩C)−n(B∩C)+n(A∩B∩C). The triple intersection is added back because it is subtracted three times in the pairwise intersections after being counted three times in the individual totals. A labelled Venn diagram is often the safest way to organise the data before calculating."
  ],keyTerms:["universal set","complement","union","intersection","Venn diagram","inclusion-exclusion principle"]},
  {heading:"14. Laws of indices and fractional powers",paragraphs:[
   "An index tells how many times a base is used as a factor. For a non-zero base a, aᵐ × aⁿ = aᵐ⁺ⁿ, because the factors are combined. For division, aᵐ ÷ aⁿ = aᵐ⁻ⁿ when a is non-zero. A power raised to another power follows (aᵐ)ⁿ = aᵐⁿ. These laws require attention to brackets and signs.",
   "A zero index gives a⁰ = 1 for a non-zero base. A negative index gives a⁻ⁿ = 1/aⁿ. For example, 2⁻³ = 1/2³ = 1/8. A negative index does not make the value negative; it indicates a reciprocal. The expression (−2)² equals 4, whereas −2² means −(2²) = −4 because the exponent is evaluated before the leading negative sign.",
   "Fractional indices are linked to roots. For a positive number a, a¹/² = √a and a¹/³ = ∛a. More generally, aᵐ/ⁿ = ⁿ√(aᵐ), subject to the domain of the root. Thus 27²/³ = (∛27)² = 3² = 9. For even roots in the real number system, the radicand must be non-negative.",
   "Simplify expressions systematically. For example, (x³y²)(x²y⁵) = x⁵y⁷. The base x is multiplied by adding its indices, and the base y is treated separately. In a quotient such as 12a⁵b² ÷ 3a²b, divide coefficients and subtract indices to obtain 4a³b, provided the denominator variables are non-zero.",
   "When solving equations involving powers, check whether the base is positive, negative or zero and whether the exponent is an integer or fractional. Do not cancel terms across addition: (x² + x)/x is not x²; it simplifies by factoring x to x(x+1)/x = x+1 for x ≠ 0."
  ],keyTerms:["index","base","zero index","negative index","fractional index","surds","exponent law"]},
  {heading:"15. Standard form and estimation with very large and very small numbers",paragraphs:[
   "Standard form, also called scientific notation, writes a number as a × 10ⁿ, where 1 ≤ |a| < 10 and n is an integer. For example, 4,500,000 = 4.5 × 10⁶ and 0.00032 = 3.2 × 10⁻⁴. Moving the decimal point to the left gives a positive exponent for a large number; moving it to the right gives a negative exponent for a small positive number.",
   "To multiply numbers in standard form, multiply the coefficients and add the powers of ten. (3 × 10⁴)(2 × 10³) = 6 × 10⁷. To divide, divide the coefficients and subtract the exponents: (8 × 10⁶) ÷ (2 × 10²) = 4 × 10⁴. Adjust the coefficient if it falls outside the required range.",
   "For addition and subtraction, first express both quantities using the same power of ten. For example, 3.2 × 10⁵ + 4.5 × 10⁴ = 3.2 × 10⁵ + 0.45 × 10⁵ = 3.65 × 10⁵. It is incorrect simply to add the coefficients while leaving different powers unchanged.",
   "Estimation helps check calculations. Round each number to one significant figure where appropriate, calculate an approximate result and compare it with the exact answer. Estimation is especially useful for detecting errors in unit conversions, calculator entry and powers of ten.",
   "Standard form is useful in science and technology because it makes scale easier to compare. Very small dimensions, large populations and astronomical distances can be written compactly. The exponent indicates the order of magnitude, while the coefficient carries the leading numerical information."
  ],keyTerms:["standard form","scientific notation","order of magnitude","significant figure","estimation"]},
  {heading:"16. Ratios, rates, percentages and financial applications",paragraphs:[
   "A ratio compares quantities by division. The ratio 12:18 can be simplified by dividing both terms by 6 to give 2:3. Quantities must be expressed in compatible units before forming a ratio. A ratio does not state the actual size of the quantities; 2:3 could represent 2 cm to 3 cm or 2 litres to 3 litres.",
   "Direct proportion occurs when one quantity is a constant multiple of another: y = kx. If y is directly proportional to x, doubling x doubles y. Inverse proportion has the form y = k/x; doubling x halves y when k remains constant. Identify the relationship from the context or data before choosing a formula.",
   "A percentage is a fraction out of 100. To find 15% of 240, calculate 0.15 × 240 = 36. Percentage increase = (increase ÷ original value) × 100%. Percentage decrease uses the same structure but describes a reduction. Always use the original value as the denominator when calculating percentage change.",
   "Successive percentage changes are not usually added directly. If an amount increases by 10% and then decreases by 10%, the final amount is 1.10 × 0.90 = 0.99 of the original, so it is 1% lower overall. This illustrates why each percentage change must be applied to the current amount.",
   "Simple interest is calculated using I = Prt, where P is principal, r is the annual interest rate as a decimal and t is time in years. Compound interest uses A = P(1+r)ⁿ for annual compounding over n years. For example, KSh 10,000 invested at 5% compound interest for two years becomes 10,000 × 1.05² = KSh 11,025, before fees or taxes. Read the stated compounding period carefully."
  ],keyTerms:["ratio","rate","direct proportion","inverse proportion","percentage change","simple interest","compound interest"]}
 );
 const extra=[
  ["A survey finds 28 learners study Biology, 22 study Chemistry and 9 study both. Calculate how many study at least one subject.","n(B ∪ C) = 28 + 22 − 9 = 41 learners.",3,["Correct inclusion-exclusion formula (1); substitution (1); 41 learners (1)."]],
  ["In a group of 50 learners, 41 study Biology or Chemistry or both. How many study neither?","Neither = 50 − 41 = 9 learners.",2,["Subtracts union from universal set (1); 9 learners (1)."]],
  ["Simplify (2³ × 2⁵) ÷ 2⁴.","Add indices when multiplying and subtract when dividing: 2^(3+5−4) = 2⁴ = 16.",3,["Correct index laws (1); exponent 4 (1); value 16 (1)."]],
  ["Evaluate 27^(2/3).","27^(2/3) = (∛27)² = 3² = 9.",3,["Recognises cube root (1); ∛27 = 3 (1); final 9 (1)."]],
  ["Write 0.000072 in standard form.","0.000072 = 7.2 × 10⁻⁵.",2,["Coefficient 7.2 (1); exponent −5 (1)."]],
  ["Calculate (3.2 × 10⁵) + (4.5 × 10⁴) in standard form.","3.2 × 10⁵ + 0.45 × 10⁵ = 3.65 × 10⁵.",3,["Equal powers of ten (1); correct addition (1); standard form (1)."]],
  ["An item costs KSh 800 and its price increases by 15%. Calculate the new price.","Increase = 0.15 × 800 = KSh 120. New price = 800 + 120 = KSh 920.",3,["Percentage calculation (1); increase 120 (1); new price KSh 920 (1)."]],
  ["Calculate the compound amount on KSh 10,000 at 5% per year for 2 years, compounded annually.","A = P(1+r)^n = 10,000(1.05)² = KSh 11,025.",3,["Correct formula (1); substitution (1); KSh 11,025 (1)."]],
  ["A quantity y is inversely proportional to x. If y = 12 when x = 4, find y when x = 6.","y = k/x, so k = 12 × 4 = 48. When x = 6, y = 48/6 = 8.",3,["Inverse proportion equation (1); k = 48 (1); y = 8 (1)."]]
 ];
 extra.forEach(([q,a,marks,markingPoints])=>{
  if(!ch.questions.some(x=>x.q===q)) ch.questions.push({q,a,marks,category:"Number, sets, indices and applications",markingPoints,explanation:a});
 });
 ch.objectives.push("Represent real-number intervals and solve simple absolute-value and inequality problems.");
 ch.objectives.push("Apply set operations and inclusion-exclusion to two-set and three-set counting problems.");
 ch.objectives.push("Use zero, negative and fractional index laws in multi-step algebraic simplification.");
 ch.objectives.push("Perform addition, subtraction, multiplication and division in standard form.");
 ch.objectives.push("Solve ratio, proportion, percentage-change and simple financial mathematics problems.");
 ch.curriculumContext += " Depth extension adds real-number intervals, inclusion-exclusion, fractional indices, standard-form operations, proportion and financial calculations. Original supplementary material; confirm the current NaCCA Mathematics indicators and school scheme.";
 ch.seo=ch.seo||{};
 ch.seo.keywords=[...(ch.seo.keywords||[]),"Ghana SHS Mathematics Venn diagram calculations","laws of indices fractional powers worked examples","standard form calculations Ghana SHS","ratio proportion percentage change questions","compound interest Mathematics SHS Ghana","NaCCA SHS Mathematics revision exercises"];
 ch.ghanaMathsDepthExtension2026=true;
})();
