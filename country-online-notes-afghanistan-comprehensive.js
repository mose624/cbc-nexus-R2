/* Afghanistan comprehensive notes expansion — staged, grade-specific supplementary content.
   Built as original teaching notes; not a reproduction or claim of official textbook approval.
   Curriculum basis: MoE textbook catalogue (archived 2020 files) and UNICEF/UNESCO 2025
   report on curriculum revisions. Verify latest provincial/school implementation before claiming
   current official sequence. */
(()=>{"use strict";
const all=window.CBE_COUNTRY_NOTES||(window.CBE_COUNTRY_NOTES={});
const af=all["Afghanistan"]||(all["Afghanistan"]={});
af.levels=af.levels||{};
af.authority="Ministry of Education, Afghanistan";
af.curriculumSource="Afghanistan Ministry of Education textbook catalogue (archived Dari/Pashto textbook files, 2020) and Afghanistan Education Situation Report 2025 (UNICEF/UNESCO). This pack is original supplementary teaching material. It is not an official reproduction and does not assert that archived textbook sequences remain the current approved 2026 syllabus.";
af.curriculumSourceUrl="https://moe.gov.af/index.php/dr/%D9%83%D8%AA%D8%A8-%D9%86%D8%B5%D8%A7%D8%A8-%D8%AA%D8%B9%D9%84%D9%8A%D9%85%D9%89";
af.curriculumUpdateEvidenceUrl="https://www.unicef.org/afghanistan/media/12691/file/Report_AFG_Education_PRINT_final-.pdf.pdf";
af.curriculumVerification="Subject/grade coverage is cross-checked against the Ministry's published textbook catalogue. UNICEF/UNESCO reported formal curriculum changes in February 2025 and ongoing revisions for Grades 7–9 as of September 2025. Exact 2026 grade-by-grade order, language stream and implementation require current Ministry/school verification.";
af.languages="Dari and Pashto are principal teaching-language pathways; the textbook catalogue also lists English and third-language books including Uzbeki, Balochi and Pashayi in specified grades. This English-language supplementary pack must be localised and checked against the relevant language edition.";
af.notice="Original CBE Nexus supplementary notes. Check the current Ministry-approved curriculum, school scheme and language edition. Do not treat these materials as official textbooks or examination marking schemes.";

const mathCourses={
"Grade 1":{
"Mathematics":[
["Numbers and counting","Count objects one by one, match each object to one number word and understand that the final number tells how many objects are in the group. Compare groups by matching objects before using greater-than or less-than language. Write numerals clearly and keep their order stable when counting."],
["Addition and subtraction within the first number range","Addition combines groups; subtraction removes objects or compares two quantities. Use stones, seeds, sticks or drawn marks to show each step before writing a number sentence. The order of the objects may change, but the total remains the same when the same groups are combined."],
["Shapes, position and measurement","Recognise circles, triangles, squares and rectangles by their properties rather than colour or size. Describe position using words such as above, below, beside and between. Compare length, mass and capacity using direct comparison and non-standard units before introducing standard units."],
["Patterns, time and everyday number use","A pattern repeats or changes according to a rule. Identify what repeats, predict the next item and explain the rule. Read familiar daily time routines, sort objects into groups and interpret simple picture records."]
]},
"Grade 2":{
"Mathematics":[
["Place value and number relationships","Tens and ones describe the value of digits in a two-digit number. A bundle of ten sticks represents one ten; loose sticks represent ones. Compare numbers by tens first and then ones, and explain why 46 is greater than 39."],
["Addition and subtraction with regrouping","Regroup ten ones as one ten when adding, and exchange one ten for ten ones when subtracting. Write each place-value column carefully and estimate before calculating to catch an answer that is too large or too small."],
["Multiplication, sharing and fractions","Multiplication is equal groups or repeated addition. Division can mean sharing equally or finding how many equal groups fit. Halves and quarters describe equal parts of a whole; unequal pieces are not equal fractions."],
["Measurement, money and data","Measure length with a suitable ruler, compare mass and capacity, and record the unit. Use Afghan afghani amounts in simple buying and change problems without assuming prices are fixed. Sort data into categories and compare the number in each category."]
]},
"Grade 3":{
"Mathematics":[
["Three-digit place value and operations","Hundreds, tens and ones organise three-digit numbers. Add and subtract by aligning place values; regroup ten ones as one ten and ten tens as one hundred. Use inverse operations to check subtraction and addition."],
["Multiplication and division strategies","Build multiplication facts from arrays, equal groups and distributive reasoning. For example, 6×7 can be split into 6×5 plus 6×2. Division checks multiplication and a remainder must be smaller than the divisor."],
["Fractions, geometry and measurement","A fraction names equal parts of a whole or set. Identify numerator and denominator, compare simple fractions with the same denominator, and connect halves, thirds and quarters to shapes and measures. Describe right angles and common polygons."],
["Time, money, tables and graphs","Solve elapsed-time problems using hours and minutes, and use afghani values in practical calculations. Read a simple table or bar chart, identify the most and least frequent category and state what the data do not show."]
]},
"Grade 4":{
"Mathematics":[
["Large numbers and place value","Read, write, compare and order larger whole numbers. Explain the value of each digit and use expanded form to show how a number is composed. Rounding gives an estimate, not an exact replacement for the original value."],
["Four operations and factors","Use written methods for addition, subtraction, multiplication and division, showing place-value alignment. Factors divide a number exactly; multiples are products of that number. Check calculations using estimation and inverse operations."],
["Fractions and decimals","Equivalent fractions name the same quantity. Find equivalence by multiplying or dividing numerator and denominator by the same non-zero number. Connect tenths and hundredths to decimal notation and money."],
["Geometry, perimeter, area and data","Classify angles and quadrilaterals by properties. Perimeter is the distance around a shape; area measures the surface covered. Use square units for area and linear units for perimeter. Interpret a bar chart with a labelled scale."]
]},
"Grade 5":{
"Mathematics":[
["Operations with whole numbers and divisibility","Use efficient written and mental strategies with larger numbers. Divisibility tests help identify factors, while prime numbers have exactly two positive factors. Distinguish a factor from a multiple when solving grouping problems."],
["Fractions, decimals and percentages","Compare and calculate fractions using common denominators, convert familiar fractions to decimals and interpret percentages as parts per hundred. Explain why 25% is one quarter and use this relationship in price and quantity examples."],
["Ratio, measurement and unit conversion","A ratio compares quantities in the same order and can be simplified by dividing each term by a common factor. Convert between related metric units and preserve units through every step of a calculation."],
["Angles, area, volume and statistics","Measure angles with a protractor and classify triangles and quadrilaterals. Calculate area of rectangles and related shapes from dimensions. Distinguish volume from surface area and describe the centre and spread of a small data set."]
]},
"Grade 6":{
"Mathematics":[
["Integers, factors and number operations","Represent positive and negative integers on a number line. Addition and subtraction depend on direction and distance from zero. Use common factors and multiples to simplify fractions and solve repeated-cycle problems."],
["Fractions, decimals, percentages and ratio","Perform the four operations with fractions and decimals, explaining each conversion. Use percentages to compare part with whole, and scale ratios while keeping equivalent relationships."],
["Introductory algebra and geometry","Use a letter to represent an unknown quantity. Translate a verbal relationship into an expression, substitute values and solve simple one-step equations. Calculate perimeter and area and identify angle relationships in common figures."],
["Data, probability and practical measurement","Collect data with a clear question and consistent categories. Calculate mean in simple cases, compare frequencies and describe chance using likely, unlikely and equally likely. Record measurement precision and units."]
]},
"Grade 7":{
"Mathematics":[
["Rational numbers and operations","Rational numbers include integers, fractions and terminating or recurring decimals. Use a common denominator for fraction addition and subtraction; multiply numerators and denominators for multiplication; divide by multiplying by the reciprocal. Explain sign rules rather than memorising them."],
["Algebraic expressions and linear equations","Collect like terms, use the distributive law and substitute values carefully. Solve a linear equation by applying inverse operations to both sides, preserving equality at each step. Check a solution in the original equation."],
["Ratio, proportion, percentage and commercial arithmetic","Use equivalent ratios to scale recipes, maps and quantities. Solve direct proportion problems using a constant multiplier. Calculate percentage increase, decrease, discount and simple profit while stating the original amount used as the base."],
["Geometry, measurement and statistics","Classify triangles and quadrilaterals, use angle sums and calculate perimeter and area. Interpret coordinates and simple transformations. Summarise data with mean, median, mode and range, choosing a measure appropriate to the distribution."]
]},
"Grade 8":{
"Mathematics":[
["Indices, roots and standard form","Apply index laws to products and quotients with the same base and explain restrictions on zero and negative powers. Estimate square roots, simplify exact roots where possible and use standard form for very large or small quantities."],
["Linear equations, inequalities and graphs","Solve equations with brackets and variables on both sides. Represent inequalities on a number line and interpret the effect of reversing an inequality when multiplying or dividing by a negative number. Plot linear relationships and identify gradient and intercept."],
["Pythagoras, congruence and similarity","Use Pythagoras' theorem in right-angled triangles and identify the hypotenuse before substitution. Congruent shapes have equal corresponding sides and angles; similar shapes have equal corresponding angles and proportional sides."],
["Statistics, probability and coordinate geometry","Calculate and interpret averages, range and simple probability. Plot points in four quadrants and find horizontal and vertical distances. Distinguish experimental probability from theoretical probability and explain sampling limitations."]
]},
"Grade 9":{
"Mathematics":[
["Algebraic manipulation and simultaneous equations","Expand and factorise expressions, solve linear equations and solve pairs of simultaneous linear equations by substitution or elimination. Interpret the solution as the intersection of two lines and verify it in both equations."],
["Quadratic relationships and sequences","Recognise quadratic expressions and factorise simple cases. Solve factorisable quadratic equations and connect roots to graph intercepts. Describe arithmetic sequences using a common difference and derive a term rule."],
["Trigonometry, mensuration and coordinate methods","Use sine, cosine and tangent in right-angled triangles, identifying opposite, adjacent and hypotenuse relative to the chosen angle. Apply area and volume formulae with units and use coordinate geometry to describe gradients and distances."],
["Probability, statistics and mathematical modelling","Use sample spaces and tree diagrams for simple compound events. Compare distributions using suitable averages and range. Form an equation from a real situation, state assumptions and assess whether the answer is sensible."]
]},
"Grade 10":{
"Mathematics":[
["Functions, equations and inequalities","Define a function as a rule assigning one output to each allowed input. Use notation, domain and range; solve linear and quadratic equations and interpret roots graphically. State restrictions when denominators or square roots are involved."],
["Polynomials, indices and logarithms","Expand and factorise polynomial expressions, use remainder/factor ideas where appropriate and apply laws of indices. Interpret logarithms as inverse powers and solve basic exponential relationships while checking domain restrictions."],
["Trigonometry, vectors and coordinate geometry","Use trigonometric ratios and identities appropriate to the course, work with angles in degrees and radians where required, and represent vectors by components. Calculate gradient, midpoint and distance and explain geometric meaning."],
["Sequences, probability and statistics","Model arithmetic and geometric sequences, calculate terms and sums for suitable finite cases, and apply probability rules. Interpret grouped data and use statistical evidence carefully, noting bias and sample limitations."]
]},
"Grade 11":{
"Mathematics":[
["Advanced functions and transformations","Analyse polynomial, rational, exponential and logarithmic functions through domain, range, intercepts, asymptotes and transformations. Explain how changing a parameter affects the graph rather than relying only on plotting."],
["Differentiation and applications","Interpret the derivative as an instantaneous rate of change and gradient of a tangent. Differentiate standard polynomial forms, find stationary points and use the first or second derivative appropriately to classify behaviour."],
["Integration and area","Interpret an integral as accumulated change and area under a curve in suitable cases. Integrate simple polynomial functions, include a constant of integration for indefinite integrals and evaluate definite integrals using limits."],
["Probability, statistics and vectors","Use counting principles and probability models, interpret expectation in simple discrete settings and work with vector magnitude and direction. Communicate assumptions and distinguish mathematical probability from observed frequency."]
]},
"Grade 12":{
"Mathematics":[
["Calculus: limits, derivatives and optimisation","Use limits to explain continuity and derivative definitions. Differentiate composite or product forms where included in the course, model rates of change and solve optimisation problems by defining a variable, forming a function and checking endpoints and stationary points."],
["Integral calculus and differential models","Evaluate definite and indefinite integrals using appropriate methods, interpret area and accumulated quantity, and solve introductory differential equations when prescribed. Include constants and units and verify results by differentiation."],
["Advanced algebra, trigonometry and complex numbers","Manipulate algebraic identities, solve trigonometric equations over stated intervals and represent complex numbers in Cartesian form. Explain conjugates and modulus and check solutions against the original conditions."],
["Statistics, probability and mathematical reasoning","Select suitable probability distributions and statistical measures for the problem level, interpret parameters and assess model fit. Present a complete argument with definitions, assumptions, calculations and a conclusion linked to evidence."]
]}
};
const integratedCourses={
"Grade 4":{
"Integrated Science":[
["Living things and their environments","Classify familiar organisms by observable features and explain basic needs: water, nutrients, air, suitable temperature and habitat. Distinguish living organisms from non-living things using growth, reproduction, response and cellular organisation at an age-appropriate level."],
["Materials, mixtures and changes","Describe solids, liquids and gases by observable properties. Compare materials used in homes and communities and investigate which dissolve in water. Separate simple mixtures by sieving, settling or filtration, and distinguish reversible physical changes from changes that form new substances."],
["Forces, energy and simple machines","A force is a push or pull that can change motion or shape. Observe friction, gravity and magnetic attraction. Identify sources and uses of light, heat and sound, and explain how simple machines can change the direction or size of an applied force."],
["Earth, water, weather and health","Describe the water cycle and the importance of safe water. Record daily weather using observations and simple instruments. Explain how hygiene, sanitation and balanced nutrition reduce common health risks."]
]},
"Grade 5":{
"Integrated Science":[
["Cells, body systems and plant structure","Introduce the cell as the basic unit of living organisms and compare major plant and animal cell features. Relate roots, stems and leaves to absorption, support and food production. Describe how major human body systems work together rather than as isolated parts."],
["Matter, solutions and physical change","Compare particles in solids, liquids and gases using a simple model. Explain dissolving as mixing at particle scale and distinguish a solution from a suspension. Investigate evaporation, condensation and melting while recording controlled observations."],
["Energy, electricity and motion","Identify energy transfers in everyday devices. Build a safe low-voltage circuit using a cell, wires and bulb, and distinguish conductors from insulators. Describe how a force affects speed or direction and use fair tests to compare friction on surfaces."],
["Ecosystems, resources and environmental care","Construct food chains using producer, consumer and decomposer roles. Explain how water, soil and vegetation support livelihoods in Afghanistan and how erosion, waste and habitat loss affect ecosystems. Propose practical conservation actions."]
]},
"Grade 6":{
"Integrated Science":[
["Scientific investigation and measurement","Frame a testable question, identify variables and choose a fair method. Use standard units, repeat measurements, organise results in tables and draw a conclusion that refers to evidence. Distinguish accuracy, precision and reliability in simple investigations."],
["Human health, microorganisms and disease prevention","Explain that microorganisms include bacteria, fungi and microscopic organisms with different roles. Some cause disease while others support food production and decomposition. Describe transmission routes and prevention through safe water, sanitation, handwashing, vaccination where available and responsible health information."],
["Chemical and physical processes","Distinguish physical changes from chemical reactions using evidence such as gas formation, colour change or temperature change. Explore acids and bases with safe indicators under teacher supervision. Explain combustion as a reaction requiring fuel, oxygen and ignition energy."],
["Earth systems, resources and climate","Describe rocks, soil formation, weathering and erosion. Explain how mountain watersheds feed rivers and why irrigation efficiency matters in dry regions. Compare renewable and non-renewable resources and evaluate ways to reduce environmental damage."]
]
}
};

// The Ministry catalogue lists separate Biology, Chemistry and Physics books for Grades 7–12.
// These chapter sequences are CBE Nexus supplementary pathways pending full verification of
// the current revised scheme and each Dari/Pashto textbook's contents.
const upper={
"Biology":{
"Grade 7":[["Cells and organisation","Cell theory","Microscope use and cell observation","Plant and animal cell comparison"],["Nutrition and transport","Photosynthesis and plant nutrition","Human digestion and absorption","Transport in plants and humans"],["Reproduction and ecology","Reproduction in plants","Growth and development","Habitats, food chains and conservation"]],
"Grade 8":[["Cell processes and diversity","Cell structure and specialised cells","Diffusion and osmosis","Classification and biodiversity"],["Human physiology","Nutrition and digestion","Respiration and circulation","Excretion and nervous coordination"],["Plant systems and ecosystems","Photosynthesis and mineral nutrition","Reproduction in flowering plants","Ecosystems, energy flow and adaptation"]],
"Grade 9":[["Biological molecules and enzymes","Carbohydrates, proteins and lipids","Enzymes and factors affecting activity","Cell membranes and transport"],["Human systems and health","Gas exchange and circulation","Homeostasis and excretion","Disease, immunity and prevention"],["Genetics, evolution and environment","DNA, genes and chromosomes","Inheritance and variation","Natural selection, ecology and biodiversity"]],
"Grade 10":[["Scientific methods and metabolism","Scientific investigation and data","Metabolism, water and mineral compounds","Organic compounds and enzymes"],["Disease and body defence","Pathogens and transmission","Immune response and vaccination","Prevention, diagnosis and public health"],["Genetics and heredity","DNA, genes and chromosomes","Mendelian inheritance and variation","Evolution, environment and biodiversity"]],
"Grade 11":[["Cell biology and molecular genetics","Cell ultrastructure and membrane transport","DNA replication, transcription and translation","Cell cycle, mitosis and meiosis"],["Physiology and homeostasis","Digestion, absorption and assimilation","Gas exchange, circulation and transport","Kidney function, osmoregulation and hormones"],["Ecology and evolution","Population ecology and sampling","Ecosystem productivity and nutrient cycles","Evolutionary evidence and conservation"]],
"Grade 12":[["Advanced genetics and biotechnology","Gene expression and regulation","Inheritance patterns and genetic analysis","Biotechnology, ethics and applications"],["Physiology and reproduction","Nervous and endocrine coordination","Human reproduction and development","Plant hormones and responses"],["Evolution, ecology and research","Speciation and evolutionary mechanisms","Community ecology and conservation planning","Experimental design, data analysis and scientific writing"]]
},
"Chemistry":{
"Grade 7":[["Matter and measurement","States of matter and particle model","Elements, compounds and mixtures","Physical properties and separation"],["Atoms and periodic organisation","Atoms, molecules and ions","Introduction to the periodic table","Metals and non-metals"],["Chemical change","Evidence of chemical reactions","Word equations and conservation of matter","Acids, bases and safe laboratory practice"]],
"Grade 8":[["Atomic structure and bonding","Protons, neutrons and electrons","Ions and isotopes","Ionic and covalent bonding models"],["Formulae and reactions","Writing chemical formulae","Balancing simple equations","Types of chemical reactions"],["Solutions, acids and metals","Solubility and concentration","Acids, bases and indicators","Metals, reactivity and corrosion"]],
"Grade 9":[["Quantitative chemistry","Relative atomic and formula mass","The mole and simple calculations","Conservation of mass and stoichiometry"],["Periodic trends and bonding","Periodic groups and properties","Ionic, covalent and metallic bonding","Structure and physical properties"],["Reaction energy and environment","Exothermic and endothermic change","Rates of reaction and catalysts","Water chemistry, pollution and materials"]],
"Grade 10":[["Atomic theory and chemical bonding","Atomic structure, isotopes and electron arrangement","Periodic trends and chemical properties","Ionic, covalent and metallic structures"],["Chemical calculations and reactions","Moles, formulae and equations","Stoichiometry and limiting reactants","Solutions, concentration and titration concepts"],["Acids, redox and organic chemistry","Acid-base reactions and salts","Oxidation, reduction and electrochemistry","Hydrocarbons, functional groups and polymers"]],
"Grade 11":[["Physical chemistry","Gas laws and kinetic particle theory","Energetics and enthalpy","Reaction rates and chemical equilibrium"],["Inorganic chemistry","Periodic trends and transition elements","Acids, bases, buffers and solubility","Electrochemical cells and redox"],["Organic chemistry","Nomenclature and isomerism","Alkanes, alkenes and reaction pathways","Alcohols, carbonyl compounds and carboxylic acids"]],
"Grade 12":[["Advanced equilibrium and energetics","Equilibrium constants and reaction quotient","Acid-base equilibria and buffers","Thermodynamic principles and spontaneity"],["Electrochemistry and kinetics","Electrode potentials and cell calculations","Electrolysis and industrial applications","Rate laws, mechanisms and activation energy"],["Organic synthesis and analysis","Functional-group transformations","Polymers, biomolecules and materials","Qualitative analysis, spectroscopy concepts and laboratory reporting"]]
},
"Physics":{
"Grade 7":[["Measurement and motion","Physical quantities and SI units","Distance, displacement, speed and velocity","Simple motion graphs"],["Forces and energy","Balanced and unbalanced forces","Mass, weight and gravity","Work, energy and simple machines"],["Matter, heat and light","Density and pressure","Temperature and heat transfer","Reflection, sound and basic electricity"]],
"Grade 8":[["Motion and forces","Acceleration and motion graphs","Newton's laws at an introductory level","Friction, pressure and moments"],["Energy and thermal physics","Energy stores and transfers","Efficiency and power","Conduction, convection and radiation"],["Waves and electricity","Wave properties and sound","Reflection and refraction","Current, voltage and simple circuits"]],
"Grade 9":[["Mechanics","Vectors and scalar quantities","Newton's laws, momentum and impulse","Work, energy and power"],["Waves and optics","Wave speed, frequency and wavelength","Reflection, refraction and lenses","Sound, hearing and electromagnetic spectrum"],["Electricity and modern physics","Charge, current, voltage and resistance","Series and parallel circuits","Magnetism, atomic structure and radiation safety"]],
"Grade 10":[["Mechanics and properties of matter","Kinematics and vector analysis","Dynamics, momentum and circular motion","Density, pressure and fluid behaviour"],["Thermal physics and waves","Temperature, internal energy and heat transfer","Gas behaviour and kinetic theory","Wave motion, sound and optical systems"],["Electricity and magnetism","Electric fields and circuit analysis","Magnetic fields and electromagnetic induction","Energy generation and electrical safety"]],
"Grade 11":[["Advanced mechanics","Projectile motion and relative motion","Work-energy theorem and conservation","Rotational motion and gravitation"],["Fields, waves and optics","Electric fields and potential","Capacitance and magnetic fields","Interference, diffraction and optical instruments"],["Thermal and modern physics","First law and thermodynamic processes","Photoelectric effect and quantum ideas","Atomic spectra, nuclei and radioactivity"]],
"Grade 12":[["Advanced fields and electromagnetism","Electric potential, capacitance and field energy","Magnetic force and charged-particle motion","Electromagnetic induction and alternating current"],["Oscillations, waves and optics","Simple harmonic motion and resonance","Wave superposition and standing waves","Interference, diffraction and polarisation"],["Nuclear, quantum and applied physics","Photoelectric effect and photon model","Nuclear reactions, decay and binding energy","Semiconductors, communication and energy technologies"]]
}
};

function section(heading,paragraphs){return {heading,paragraphs};}
function buildSections(subject,grade,chapter,topics){
 const isMath=subject==="Mathematics";
 const isBio=subject==="Biology";
 const isChem=subject==="Chemistry";
 const isPhys=subject==="Physics";
 const contextual=isBio
 ?"Use locally observable examples such as irrigated crop plants, orchard pollination, livestock health, mountain habitats, river ecosystems and public-health prevention. Avoid treating one province's ecology or health conditions as universal."
 :isChem
 ?"Use safe, teacher-supervised examples involving water quality, salts, construction materials, fuels and mineral resources. Do not collect, taste or mix unknown substances; local mineral occurrence does not justify unsupervised extraction or chemical testing."
 :isPhys
 ?"Use measurable contexts such as household electricity, solar panels, hydropower, mountain roads, water lifting, heating and sound. Keep practical work low-risk and use approved school equipment."
 :isMath
 ?"Use authentic numerical contexts such as afghani budgeting, market weights, irrigation areas, travel distances, altitude profiles and household energy use. Any prices or local statistics must be dated and sourced."
 :"Connect concepts to safe observations and documented local contexts; identify the source and date of any numerical claim.";
 return [
 section("1. Core concepts and precise language",[
 chapter+". "+topics[0]+". Begin by defining every new term and identifying what is being described, measured or explained. Separate a definition from an example: an example illustrates a concept but does not replace its formal meaning.",
 "Build the idea step by step. Identify the starting information, the relationship or process involved, and the result. Use labelled diagrams, tables or symbols only where they clarify the explanation; explain in words what each label or symbol means.",
 "Check the boundaries of the idea. State what the concept does not mean, identify conditions under which a rule applies and avoid turning a useful model into an absolute claim."
 ]),
 section("2. Method, reasoning and worked application",[
 "Read the task and identify the information supplied, the quantity or idea being sought, and any conditions or assumptions. Choose a method that matches the problem; do not select a formula merely because it contains familiar symbols.",
 isMath
 ?"Worked example: A family records 18, 22 and 26 litres of water used for three separate tasks. The mean is (18+22+26)÷3 = 66÷3 = 22 litres. The mean is useful as a summary, but it does not show why the amounts differ or whether any measurement was inaccurate."
 :isBio
 ?"Worked example: In a seed-germination investigation, place equal numbers of the same seed type in identical containers, vary only the planned water treatment, keep light and temperature as similar as possible, and record the number germinated each day. Percentage germination = (number germinated ÷ number planted) × 100. Report the observation period and repeat the investigation."
 :isChem
 ?"Worked example: When comparing two water samples, use the same labelled apparatus and the same test procedure for each sample. Record observations before interpreting them. A colour change in an indicator supports a pH-range inference; it does not identify every dissolved substance or prove that water is safe to drink."
 :isPhys
 ?"Worked example: For a small solar-powered lamp, identify the energy transfers: sunlight is converted to electrical energy by the panel, stored in a battery, then transferred to light and thermal energy by the lamp. Measure voltage and current only with suitable equipment and correct meter connections."
 :"Worked example: Write the question in your own words, list relevant evidence, show the reasoning in a logical order and finish with a conclusion that directly answers the task."
 ]),
 section("3. Afghanistan application and evidence",[
 contextual,
 "Afghanistan contains varied mountain, valley, river-basin, steppe and arid environments. A sound application must name the place or setting being discussed and must not assume that conditions in Kabul, Bamyan, Herat, Kandahar, Badakhshan or Nangarhar are interchangeable.",
 "When a task uses a local statistic, policy, textbook edition or examination rule, include the source and publication date. If the information cannot be verified, label the example as hypothetical rather than presenting it as an official fact."
 ]),
 section("4. Common errors, review and extension",[
 "Common error: memorising a final answer without understanding the steps. Correction: explain why each step is valid and check the result against the original question.",
 "Common error: ignoring units, labels, conditions or the quality of evidence. Correction: show units, define symbols, label diagrams and state limitations.",
 "Extension: change one condition in the example and predict how the result would change. Explain the scientific or mathematical reason and identify what further evidence would be needed."
 ])
 ];
}
function questionsFor(subject,grade,chapter,topics){
 const base=[
 {q:"Define the central concept in this chapter and give one precise example.",a:"A complete answer states the defining features and gives an example that satisfies those features; an unrelated example does not earn credit.",marks:3},
 {q:"Identify two pieces of information needed before solving a problem from this chapter.",a:"Identify the relevant quantities or evidence, include units or conditions where appropriate, and explain why they are needed.",marks:2},
 {q:"Explain the method you would use to investigate or solve a problem related to "+topics[1]+".",a:"State a suitable method, sequence the steps, identify controls or assumptions and explain how the result would be checked.",marks:4},
 {q:"Give one Afghanistan-based application of "+topics[2]+" and explain the link to the concept.",a:"Use a relevant and accurately described local context; explain the mechanism or calculation rather than merely naming a place.",marks:3},
 {q:"Describe one common misconception in "+chapter+" and correct it.",a:"State the misconception clearly and replace it with the accurate concept, including the condition or evidence that matters.",marks:3},
 {q:"What limitation should be considered when interpreting evidence or a worked result from this chapter?",a:"Accept a relevant limitation such as measurement uncertainty, sample size, assumptions, missing context, model simplification or source date, with an explanation.",marks:3}
 ];
 if(subject==="Mathematics")base[2]={q:"A problem requires you to apply "+topics[1]+". Show a complete method, include units where relevant and check the answer.",a:"Award marks for selecting the correct operation or formula, showing ordered working, obtaining the correct result and checking that it is reasonable.",marks:5};
 if(subject==="Biology")base[2]={q:"Design a safe investigation related to "+topics[1]+". Identify variables, method, repeats and the evidence you would collect.",a:"A strong response gives a testable question, independent and dependent variables, controlled conditions, safe procedure, repeats and a suitable table or graph.",marks:5};
 if(subject==="Chemistry")base[2]={q:"Explain how you would investigate a chemical property related to "+topics[1]+" safely.",a:"Use teacher-approved apparatus and quantities, identify a suitable test and control, record observations and distinguish evidence from inference. Include relevant safety precautions.",marks:5};
 if(subject==="Physics")base[2]={q:"Plan a measurement or practical test related to "+topics[1]+". State the quantities, apparatus and how reliability is improved.",a:"Identify the measured quantities and units, suitable apparatus, a repeatable procedure, repeated readings and an appropriate graph or calculation.",marks:5};
 return base;
}
function addCourse(grade,subject,chapterSpecs){
 const level=grade+" — Afghanistan national textbook pathway (supplementary; verify current revised scheme)";
 const lr=af.levels[level]||(af.levels[level]={});
 const list=lr[subject]||(lr[subject]=[]);
 for(let i=0;i<chapterSpecs.length;i++){
  const [title,focus,topics]=chapterSpecs[i];
  const id="af-"+grade.toLowerCase().replace(/\s+/g,"-")+"-"+subject.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+String(i+1).padStart(2,"0")+"-comprehensive-20261231";
  if(list.some(x=>x.id===id))continue;
  const chapter=title+": "+focus;
  list.push({
   id,title:chapter,lessons:grade+" • "+subject+" • Afghanistan supplementary chapter",
   objectives:["Define and explain the key ideas in "+focus+".","Use accurate subject vocabulary, diagrams, calculations or evidence as appropriate.","Apply the chapter to a relevant Afghan setting without overgeneralising.","Show a complete method and evaluate the quality of evidence.","Answer structured practice questions and justify conclusions."],
   sections:buildSections(subject,grade,chapter,topics),
   diagramGallery:[{title:"Concept map: "+focus,explanation:"Learner-created concept map linking definitions, processes, evidence and applications."},{title:"Worked-method flow",explanation:"A step-by-step visual plan showing inputs, method, checks and conclusion."}],
   workedExamples:[{title:"Guided example",question:"Apply "+topics[1]+" to a new problem or investigation.",solution:"Identify the task, select the relevant principle, show each step with labels and units, interpret the result and check it against the original conditions.",marks:5},{title:"Afghanistan context task",question:"Explain how "+topics[2]+" could be applied in an Afghan school, household, farm, clinic or local environment.",solution:"Describe the setting accurately, identify the relevant principle, explain the connection and state any assumptions or missing evidence.",marks:5}],
   realLifeApplications:["Apply "+focus+" to an appropriate Afghanistan context, using a named setting and dated evidence where statistics are involved.","Compare two different Afghan settings and explain why local conditions may change the application."],
   practicalActivities:[{title:"Evidence notebook",description:"Record a question, definitions, observations or calculations, source/date, conclusion and one limitation."},{title:"Small-group explanation",description:"Prepare a labelled diagram or worked solution, explain each step and respond to a peer's question."},{title:"Transfer task",description:"Change one condition in the example, predict the effect and justify the prediction."}],
   commonMisconceptions:[{misconception:"A worked example can be copied without understanding the method.",correction:"Explain the reason for each step and apply the method to a changed problem."},{misconception:"One local example represents every province or community.",correction:"Name the setting, check local evidence and identify where the example may not apply."},{misconception:"An unverified online claim is an official curriculum fact.",correction:"Check the source, publication date, language edition and current Ministry/school guidance."}],
   questions:questionsFor(subject,grade,chapter,topics),
   questionNotice:"Original CBE Nexus practice questions, not official examination questions or copied marking schemes.",
   summary:topics.map((x,n)=>(n+1)+". "+x),
   curriculumContext:"Afghanistan Ministry of Education textbook catalogue is used as a subject/grade reference; archived book sequence and current 2025–2026 revisions must be checked against the latest school scheme. Supplementary teaching content, not official reproduction.",
   assessmentNotice:"Supplementary learning material. Not an official syllabus, examination paper or approved marking scheme."
  });
 }
 lr.curriculumSource="Afghanistan Ministry of Education textbook catalogue (archived Dari/Pashto titles) and UNICEF/UNESCO Afghanistan Education Situation Report 2025. Confirm current revised syllabus and school implementation.";
 lr.curriculumSourceUrl=af.curriculumSourceUrl;
 lr.curriculumVerification="Subject/grade pathway identified from published textbook catalogue; detailed chapter order is a CBE Nexus supplementary sequence unless explicitly mapped to a verified textbook contents page.";
 lr.languageNote="English supplementary version. Dari/Pashto localisation and terminology review remain required.";
 lr.notice=af.notice;
}

// Primary Mathematics: Grades 1–6; lower and upper secondary Mathematics: Grades 7–12.
for(let g=1;g<=12;g++){const grade="Grade "+g;addCourse(grade,"Mathematics",mathCourses[grade].Mathematics.map((t,i)=>["Unit "+(i+1),t[0],[t[0],"Worked method for "+t[0],"Afghanistan application of "+t[0],t[1]]]));}
// Integrated Science in primary grades 4–6.
for(let g=4;g<=6;g++){const grade="Grade "+g;addCourse(grade,"Integrated Science",integratedCourses[grade]["Integrated Science"].map((t,i)=>["Unit "+(i+1),t[0],[t[0],"Investigation method for "+t[0],"Afghanistan application of "+t[0],t[1]]]));}
// Separate Biology, Chemistry and Physics pathways in Grades 7–12.
for(const subject of Object.keys(upper)){for(let g=7;g<=12;g++){const grade="Grade "+g;addCourse(grade,subject,upper[subject][grade].map((c,i)=>[ "Unit "+(i+1),c[0],c.slice(1) ]));}}

af.comprehensiveProgramme={
version:"2026-12-31-phase-1",
status:"Phase 1 authored and added to reader data; staged subject expansion remains in progress",
gradeCoverage:"Grades 1–12",
phase1Subjects:["Mathematics Grades 1–12","Integrated Science Grades 4–6","Biology Grades 7–12","Chemistry Grades 7–12","Physics Grades 7–12"],
nextSubjects:["Dari","Pashto","English","Islamic Education and relevant religious-study pathways","Quran/Tajweed/Tafsir where listed in the grade/textbook stream","Life Skills Grades 1–3","Social Studies Grades 4–6","History and Geography Grades 7–12","Civic Education","Professional Skills Grades 7–9","Computer Studies Grades 10–12","Arabic Grades 7–9","Art and Handwriting","Uzbeki, Balochi and Pashayi language pathways where listed"],
qualityRule:"No course is certified complete until every chapter is expanded with grade-appropriate teaching explanations, examples, diagrams, practice questions and answers, and checked against the relevant current Dari/Pashto textbook and revised curriculum.",
sourceLinks:[af.curriculumSourceUrl,af.curriculumUpdateEvidenceUrl,"https://moe.gov.af/sites/default/files/2020-03/G10-Ps-Biology.pdf","https://moe.gov.af/sites/default/files/2020-03/G10-Dr-Biology.pdf"]
};
window.CBE_NEXUS_AFGHANISTAN_COMPREHENSIVE={version:"2026-12-31-phase-1",grades:12,mathGrades:12,integratedScienceGrades:3,biologyGrades:6,chemistryGrades:6,physicsGrades:6,phase:"Phase 1: Mathematics and science foundations",status:"Added as supplementary chapter data; browser/runtime validation required"};
})();