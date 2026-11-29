/* CBE Nexus Eswatini EGCSE Form 4 supplementary textbook expansion, 2026.
   Original learning materials. Check the current ECESWA subject syllabus and examination cohort. */
(()=> {
 const all=window.CBE_COUNTRY_NOTES||(window.CBE_COUNTRY_NOTES={});
 const c=all["Eswatini"]; if(!c)return;
 c.curriculum="Eswatini National Curriculum Framework; senior secondary Form 4–5 (Grades 10–11); Eswatini General Certificate of Secondary Education (EGCSE).";
 c.authority="Ministry of Education and Training; Examinations Council of Eswatini (ECESWA)";
 c.languages="SiSwati and English; English is widely used for teaching and assessment in secondary science and mathematics.";
 c.examination="EGCSE is the national senior-secondary qualification administered by ECESWA. Core subjects include SiSwati, English, Mathematics, Science and Religious Education; elective subjects depend on the learner's programme and school.";
 c.source="https://www.examscouncil.org.sz/about-us/about-us.php";
 const level=c.levels["Form 4"]||(c.levels["Form 4"]={});
 const q=(question,answer,marks=3)=>({q:question,a:answer,marks,category:"EGCSE application and understanding"});
 const make=(id,title,subject,sections,example,questions,objectives,activity,summary,keywords)=>({
  id,title,lessons:"Eswatini • Form 4 / Grade 10 • EGCSE • "+subject,
  curriculumContext:"Eswatini senior secondary Form 4–5 (Grades 10–11), EGCSE. Authority: Ministry of Education and Training and ECESWA. English and SiSwati are used in the national education system. These are original CBE Nexus supplementary notes, not official ECESWA material. Confirm the current syllabus version and examination year.",
  curriculumStatus:"supplementary-topic-notes-check-current-eceswa-syllabus",
  seoTitle:"Eswatini EGCSE Form 4 "+subject+" "+title+" Notes, Examples and Questions | CBE Nexus",
  seoDescription:"Study Eswatini EGCSE Form 4 "+subject+": "+title+". Read structured online explanations, worked examples, practical guidance and revision questions with answers.",
  seoKeywords:keywords,
  objectives,sections:sections.map(([heading,body])=>({heading,body,paragraphs:[body]})),
  example,workedExamples:[{question:example.split(" Answer:")[0],solution:example.split(" Answer:")[1]||example}],
  questions,practicalActivities:[activity],activity,summary,
  commonMisconceptions:["Define technical terms precisely before using them.","Show every calculation step and include correct SI units.","Do not confuse a correlation with proof of cause and effect.","Check practical safety instructions and the current ECESWA syllabus."],
  realLifeApplications:["Connect learning to Eswatini's Highveld and Lowveld environments, water resources, agriculture, energy, public health and local enterprise."],
  aiSearchFAQs:[
   {question:"Where can I read Eswatini EGCSE Form 4 "+subject+" notes on "+title+"?",answer:"CBE Nexus provides original supplementary explanations, worked examples, practical guidance and revision questions for Eswatini learners."},
   {question:"Are these official ECESWA notes?",answer:"No. They are original CBE Nexus learning materials. ECESWA and the Ministry of Education and Training remain the authorities for current syllabus and examination requirements."}
  ],
  officialReference:"https://www.examscouncil.org.sz/about-us/about-us.php",
  contentNotice:"Original CBE Nexus supplementary learning resource. Not an official Ministry or ECESWA publication and not an official examination paper."
 });
 const biology=[
 ["Cell structure, biological molecules and enzymes","Biology","Cell structure, biological molecules and enzyme action",[
 ["Cell organisation","Cells are the basic structural and functional units of living organisms. A typical animal cell contains a cell-surface membrane, cytoplasm, nucleus, mitochondria and ribosomes. Plant cells also have a cellulose cell wall, a large permanent vacuole and chloroplasts in photosynthetic tissues. The structure of each organelle is related to its function: mitochondria support aerobic respiration, ribosomes make proteins and chloroplasts contain chlorophyll for light absorption."],
 ["Microscopy and magnification","Magnification compares image size with actual size: magnification = image size ÷ actual size. Both measurements must use the same units. A clear biological drawing uses single lines, no shading, straight label lines and a suitable title. The field of view becomes smaller as magnification increases."],
 ["Biological molecules","Carbohydrates provide energy and may form structural materials; lipids store energy and form cell membranes; proteins perform structural, transport and catalytic roles. Large biological molecules are built from smaller subunits. Food tests include iodine solution for starch, Benedict's solution with heating for reducing sugars, Biuret reagent for proteins and an ethanol emulsion test for lipids."],
 ["Enzymes and active sites","Enzymes are biological catalysts, usually proteins. A substrate binds to a complementary active site, forms an enzyme-substrate complex and is converted into product. Enzymes lower activation energy and are not used up in the reaction. Their specificity depends on the shape and chemical properties of the active site."],
 ["Factors affecting enzyme activity","Increasing temperature usually increases reaction rate until an optimum is reached. Above the optimum, bonds maintaining the active-site structure may be disrupted and the enzyme denatures. Extreme pH can also alter the active site. Rate can be estimated by product formed per unit time or substrate used per unit time."],
 ["Planning a fair investigation","Change one independent variable, measure the dependent variable and keep other relevant factors constant. Repeat readings, calculate a mean and identify anomalies. A graph should have labelled axes, units and an appropriate scale. Explain limitations such as timing uncertainty, temperature variation or subjective colour judgements."]
 ],"A microscope image is 36 mm long and the actual specimen is 0.12 mm long. Answer: Magnification = 36 ÷ 0.12 = ×300.",[
 q("State the function of mitochondria.","They are the main site of aerobic respiration and ATP release in eukaryotic cells."),
 q("Give two structures found in a typical plant cell but not an animal cell.","A cellulose cell wall and chloroplasts; a large permanent vacuole is also characteristic."),
 q("Calculate magnification if image size is 24 mm and actual size is 0.08 mm.","24 ÷ 0.08 = ×300."),
 q("Name the reagent used to test for starch and state a positive result.","Iodine solution; a blue-black colour indicates starch."),
 q("What is the role of an enzyme in a reaction?","It acts as a biological catalyst, lowering activation energy and increasing reaction rate without being used up."),
 q("Explain why an enzyme may stop working at very high temperature.","Heat disrupts bonds maintaining its three-dimensional structure, changing the active site so the substrate no longer binds effectively."),
 q("Define denaturation.","A permanent or difficult-to-reverse change in protein structure that alters its biological function."),
 q("Identify the independent variable when investigating the effect of pH on amylase activity.","The pH of the reaction mixture."),
 q("Why should enzyme experiments be repeated?","Repeats improve reliability, help identify anomalies and allow a mean to be calculated."),
 q("State one reason for keeping temperature constant in an investigation of pH and enzyme activity.","Temperature also affects enzyme rate, so controlling it prevents a second variable from influencing the results.")
 ],["Identify major cell structures and relate them to function.","Calculate magnification using consistent units.","Describe tests for major biological molecules.","Explain enzyme action and factors affecting activity.","Plan a controlled investigation and interpret results."],
 "Investigate amylase digestion of starch using iodine at different pH values. Use equal volumes and concentrations, maintain a constant temperature, sample at regular intervals and record the time until iodine no longer turns blue-black. Wear eye protection and follow the school's risk assessment.",
 ["Organelles have specialised functions.","Magnification is image size divided by actual size.","Enzymes lower activation energy.","Each enzyme has conditions under which it works most effectively.","A fair test changes one independent variable while controlling others."],
 "Eswatini EGCSE Form 4 Biology cell structure biological molecules enzymes microscopy magnification practical questions"),
 ["Nutrition, digestion and transport in humans","Biology","Human nutrition, digestion and transport",[
 ["Balanced diet and nutrients","A balanced diet supplies carbohydrates, proteins, lipids, vitamins, minerals, fibre and water in appropriate amounts. Carbohydrates and lipids provide energy; proteins supply amino acids for growth and repair. Iron is needed for haemoglobin, calcium for bones and teeth, and vitamin C supports healthy connective tissue and wound healing. Requirements vary with age, activity, health and pregnancy."],
 ["Digestive system","The alimentary canal includes mouth, oesophagus, stomach, small intestine, large intestine, rectum and anus. Mechanical digestion breaks food into smaller pieces, increasing surface area. Chemical digestion uses enzymes to hydrolyse large insoluble molecules into small soluble molecules that can be absorbed."],
 ["Enzymes in digestion","Amylase breaks starch into smaller sugars; proteases break proteins into peptides and amino acids; lipases break lipids into fatty acids and glycerol. Bile is produced by the liver and stored in the gall bladder. It neutralises acidic chyme and emulsifies fats, increasing surface area for lipase action; bile is not an enzyme."],
 ["Absorption in the small intestine","Villi and microvilli provide a large surface area. Their epithelium is thin, and each villus has a rich blood supply. Glucose and amino acids enter blood capillaries, while most products of lipid digestion enter lacteals before reaching the bloodstream."],
 ["Transport system","The heart pumps blood through arteries, capillaries and veins. Arteries carry blood away from the heart under relatively high pressure; capillaries have thin walls for exchange; veins return blood and often contain valves. Red blood cells contain haemoglobin for oxygen transport. Plasma transports dissolved substances."],
 ["Health and prevention","A varied diet, safe food handling, clean water and good sanitation reduce nutritional and infectious disease risks. Explain health claims using evidence and avoid assuming that one food or supplement prevents every illness."]
 ],"A person consumes 80 g of carbohydrate. If carbohydrate provides approximately 17 kJ per gram, Answer: Energy = 80 × 17 = 1 360 kJ.",[
 q("Name two functions of proteins in the human body.","Growth and repair of tissues; formation of enzymes, antibodies and some hormones."),
 q("What is peristalsis?","Wave-like contraction and relaxation of gut muscles that moves food along the alimentary canal."),
 q("State the role of bile in digestion.","It emulsifies fats and helps neutralise acidic chyme; it is not an enzyme."),
 q("Which enzyme digests proteins?","Proteases, which hydrolyse proteins into peptides and ultimately amino acids."),
 q("Give two adaptations of an intestinal villus for absorption.","Large surface area from villi and microvilli; thin epithelium and rich capillary supply. Lacteals absorb lipid products."),
 q("What is the function of haemoglobin?","It binds oxygen reversibly and transports it in red blood cells."),
 q("Distinguish an artery from a vein.","Arteries carry blood away from the heart; veins carry blood towards the heart and commonly have valves."),
 q("Why are capillary walls very thin?","A short diffusion distance allows rapid exchange of gases, nutrients and wastes."),
 q("Calculate energy from 50 g carbohydrate using 17 kJ/g.","50 × 17 = 850 kJ."),
 q("Suggest two community actions that support safe nutrition.","Promote food hygiene and safe water; encourage varied diets using locally available nutritious foods.")
 ],["Explain the functions of nutrients.","Describe mechanical and chemical digestion.","Relate digestive structures to absorption.","Describe blood vessels and blood components.","Apply nutrition and hygiene knowledge to health."],
 "Use a labelled model or diagram to trace a meal through the alimentary canal. Create a nutrient table for a familiar meal, identify sources of protein, carbohydrate and fibre, and discuss how food safety prevents contamination.",
 ["Bile is not an enzyme.","Digestion is breakdown; absorption is movement of soluble products into blood or lymph.","Arteries are defined by direction of blood flow, not by oxygen content.","Villi increase surface area for absorption.","A balanced diet depends on needs and context, not one universal menu."],
 "Eswatini EGCSE Biology nutrition digestion absorption blood transport human health revision")
 ];
 const physical=[
 ["Atomic structure, bonding and the periodic table","Physical Science","Atomic structure, bonding and periodicity",[
 ["Structure of the atom","Atoms contain protons and neutrons in a small nucleus, with electrons arranged in energy levels around it. Proton number identifies an element. Nucleon number is the total number of protons and neutrons. In a neutral atom, proton number equals electron number. Isotopes have the same proton number but different neutron numbers."],
 ["Electronic arrangement","Electrons occupy shells or energy levels. For the first 20 elements, a simplified shell arrangement is useful for predicting chemical behaviour. Atoms tend to form ions or share electrons to achieve stable outer-shell arrangements. A positive ion forms when electrons are lost; a negative ion forms when electrons are gained."],
 ["Ionic bonding","Ionic bonding is electrostatic attraction between oppositely charged ions, formed by electron transfer. Ionic compounds form giant lattices. They usually have high melting points because strong electrostatic attractions require considerable energy to overcome. They conduct electricity when molten or dissolved in water because ions can move, but not when solid because ions are fixed."],
 ["Covalent bonding","Covalent bonds form when non-metal atoms share pairs of electrons. Simple molecular substances often have low melting and boiling points because intermolecular forces are relatively weak, although covalent bonds within molecules are strong. Giant covalent structures such as diamond and silicon dioxide have high melting points."],
 ["Metallic bonding","Metals contain positive ions in a lattice surrounded by delocalised electrons. Attraction between the ions and electrons holds the structure together. Mobile electrons explain electrical and thermal conductivity. Layers of ions can slide while metallic bonding remains, helping explain malleability."],
 ["Periodic trends","Elements in the same group have similar outer-shell electron arrangements and often similar chemical properties. Across a period, proton number increases and outer electrons are added to the same main shell. Down a group, atoms have additional occupied shells. Use the current syllabus to check which trends and reactions are examinable."]
 ],"A neutral atom has proton number 12 and nucleon number 24. Answer: Protons = 12; electrons = 12; neutrons = 24 − 12 = 12.",[
 q("Define isotope.","Atoms of the same element with the same proton number but different numbers of neutrons."),
 q("An atom has 17 protons and 18 neutrons. Find its nucleon number.","17 + 18 = 35."),
 q("How does a sodium atom form a sodium ion?","It loses one electron to form Na⁺."),
 q("Why does solid sodium chloride not conduct electricity?","Its ions are held in fixed positions in the ionic lattice and cannot move to carry charge."),
 q("Why does molten sodium chloride conduct electricity?","The ions are mobile and carry charge through the liquid."),
 q("Describe a covalent bond.","A shared pair of electrons between atoms."),
 q("Why can graphite conduct electricity?","Each carbon atom forms three covalent bonds, leaving delocalised electrons able to move along the layers."),
 q("Explain why metals are malleable.","Layers of metal ions can slide while the attraction to delocalised electrons maintains metallic bonding."),
 q("What is the relationship between group number and outer electrons for many main-group elements?","For the common main-group elements, group position is related to the number of outer-shell electrons; use the syllabus convention for group numbering."),
 q("State one difference between ionic and simple molecular substances.","Ionic substances have a giant lattice of ions; simple molecular substances consist of discrete molecules with intermolecular forces between them.")
 ],["Describe atomic structure and calculate neutron number.","Explain ion formation and ionic bonding.","Compare ionic, covalent and metallic structures.","Relate structure and bonding to physical properties.","Use periodic-table position to interpret properties."],
 "Construct particle diagrams for an ionic lattice, a simple molecule and a metal. Label the particles and forces. Use the diagrams to explain melting point and electrical conductivity; do not handle reactive metals without teacher supervision.",
 ["Isotopes differ in neutron number, not proton number.","Ionic bonding is attraction between ions, not the transfer itself.","Molten ionic compounds conduct because ions can move.","Covalent bonds within a molecule are different from intermolecular forces.","Metallic conductivity is associated with delocalised electrons."],
 "Eswatini EGCSE Physical Science atomic structure ionic covalent metallic bonding periodic table"),
 ["Chemical reactions, acids, salts and quantitative chemistry","Physical Science","Chemical reactions, acids, salts and mole calculations",[
 ["Writing chemical equations","A chemical equation represents reactants and products using formulae. It must be balanced so the number of atoms of each element is equal on both sides, reflecting conservation of mass. State symbols show whether a substance is solid, liquid, gas or aqueous."],
 ["Acids and bases","An acid produces hydrogen ions in aqueous solution; an alkali is a soluble base that produces hydroxide ions. Acids react with metals to produce a salt and hydrogen, with carbonates to produce a salt, water and carbon dioxide, and with bases in neutralisation to produce salt and water."],
 ["Preparing salts","A soluble salt can often be prepared by reacting a suitable acid with an insoluble base or carbonate, adding excess solid, filtering and crystallising the filtrate. A salt from an acid and an alkali may be prepared by titration followed by evaporation and crystallisation because both reactants are soluble."],
 ["Oxidation and reduction","Oxidation can be described as gain of oxygen or loss of electrons; reduction as loss of oxygen or gain of electrons. In a redox reaction, oxidation and reduction occur together. Identify what happens to each species rather than relying on memorised labels alone."],
 ["Moles and reacting masses","The mole is an amount of substance. Number of moles = mass ÷ molar mass. A balanced equation gives mole ratios. Convert a measured mass into moles, use the equation ratio, then convert the required moles to mass or another requested quantity. Include units and sensible significant figures."],
 ["Laboratory safety and observations","Wear eye protection, use small quantities, label solutions and follow teacher instructions. Record observations precisely, such as effervescence, precipitate formation or colour change. Never identify a gas by directly inhaling it."]
 ],"Calculate the amount of substance in 10 g of calcium carbonate, CaCO₃ (Mr = 100). Answer: n = m/Mr = 10/100 = 0.10 mol.",[
 q("Why must a chemical equation be balanced?","Atoms are conserved in a chemical reaction; the same number of each type must appear on both sides."),
 q("Write the word equation for magnesium reacting with hydrochloric acid.","Magnesium + hydrochloric acid → magnesium chloride + hydrogen."),
 q("What gas is released when an acid reacts with a carbonate?","Carbon dioxide; it turns limewater milky."),
 q("Define neutralisation.","Reaction of an acid with a base/alkali to form salt and water; in ionic terms H⁺ reacts with OH⁻ to form water."),
 q("How can copper(II) sulfate crystals be prepared from dilute sulfuric acid and copper(II) oxide?","Warm acid, add excess copper(II) oxide, filter off excess solid, evaporate the filtrate to concentrate, cool to crystallise, then filter and dry crystals."),
 q("Define oxidation in terms of electrons.","Loss of electrons."),
 q("Calculate moles in 5.6 g iron if Ar(Fe)=56.","n=5.6/56=0.10 mol."),
 q("A balanced equation has a 1:2 mole ratio of A:B. How many moles of B react with 0.3 mol A?","0.3 × 2 = 0.6 mol B."),
 q("Why is excess insoluble base added when preparing a salt?","To ensure all the acid is neutralised; unreacted solid can then be removed by filtration."),
 q("State one safe practice when diluting a concentrated acid.","Add acid slowly to water while stirring, never water to acid, and wear appropriate eye protection.")
 ],["Balance chemical equations.","Describe acid reactions and salt preparation.","Identify oxidation and reduction.","Calculate moles and use equation ratios.","Record practical observations and follow safety procedures."],
 "Prepare a soluble salt using a teacher-approved microscale method. Record reagent volumes, observations during reaction, filtration and crystallisation, and explain why excess insoluble reactant is removed before crystallising. Follow local laboratory risk assessment.",
 ["Mass is conserved; equations are balanced with coefficients, not by changing formula subscripts.","A carbonate plus acid produces carbon dioxide.","Oxidation and reduction occur together.","Mole ratios come from the balanced equation.","Crystallisation should avoid heating a solution to dryness unless the procedure specifically requires it."],
 "Eswatini EGCSE Physical Science acids bases salts redox moles stoichiometry chemical equations")
 ];
 const maths=[
 ["Algebra, equations and sequences","Mathematics","Algebraic manipulation, equations and sequences",[
 ["Algebraic expressions","An algebraic expression combines variables, constants and operations. Collect like terms by adding or subtracting their coefficients. Expand brackets using the distributive law and factorise by taking out common factors or using recognised identities. Do not combine unlike terms such as x and x²."],
 ["Linear equations and inequalities","Solve an equation by performing the same operation on both sides. For inequalities, multiplying or dividing by a negative number reverses the inequality sign. Substitute the solution into the original statement to check it."],
 ["Simultaneous equations","Two linear equations can be solved by elimination or substitution. In elimination, multiply one or both equations so one variable has equal and opposite coefficients, then add. Interpret the solution as the intersection of two lines."],
 ["Quadratic equations","A quadratic equation has the form ax²+bx+c=0. Solve by factorisation where possible or use the quadratic formula. The discriminant b²−4ac indicates whether there are two distinct real roots, one repeated root or no real roots."],
 ["Sequences","A sequence follows a rule. In an arithmetic sequence, the difference between consecutive terms is constant. The nth term is a+(n−1)d, where a is the first term and d the common difference. Explain the rule, not only the next term."],
 ["Mathematical communication","Show each step, use equality signs correctly, state restrictions where denominators or square roots require them, and check answers by substitution. In word problems define variables and interpret the result in context."]
 ],"Solve 2x + 7 = 19. Answer: 2x = 12, so x = 6.",[
 q("Simplify 5a + 3a − 2a.","6a."),
 q("Expand 3(2x−5).","6x−15."),
 q("Factorise 6x + 12.","6(x+2)."),
 q("Solve 4x−9=15.","4x=24; x=6."),
 q("Solve 3x+2=2x+11.","x=9."),
 q("Solve 2x−3<7.","2x<10; x<5."),
 q("Solve x+y=10 and x−y=2.","Adding gives 2x=12, x=6; y=4."),
 q("Factorise x²−5x+6.","(x−2)(x−3)."),
 q("Find the 10th term of 4, 7, 10, 13, ...","a=4, d=3; T10=4+9(3)=31."),
 q("Why does an inequality sign reverse when multiplying by a negative number?","Multiplication by a negative reverses the order on the number line; for example 2<5 but −2>−5.")
 ],["Simplify, expand and factorise expressions.","Solve linear equations and inequalities.","Solve simultaneous linear equations.","Solve quadratic equations by suitable methods.","Recognise and describe arithmetic sequences."],
 "Create a small budget model for a school activity using fixed and variable costs. Form a linear expression, solve for the number of participants possible within a stated budget and explain any whole-number restriction.",
 ["Only like terms can be collected.","The same operation must be applied to both sides of an equation.","Inequality signs reverse when multiplying or dividing by a negative.","A quadratic may have zero, one or two distinct real roots.","A sequence rule must explain the pattern for every term."],
 "Eswatini EGCSE Mathematics algebra equations inequalities simultaneous equations quadratics sequences"),
 ["Geometry, trigonometry and statistics","Mathematics","Geometry, trigonometry, statistics and probability",[
 ["Angle properties","Angles on a straight line sum to 180°, angles around a point sum to 360° and vertically opposite angles are equal. For parallel lines, corresponding and alternate angles are equal and co-interior angles sum to 180°. Give reasons when solving geometric problems."],
 ["Triangles and polygons","The interior angles of a triangle sum to 180°. The sum of interior angles of an n-sided polygon is (n−2)×180°. For a regular polygon, each exterior angle is 360°/n. Use congruence and similarity carefully, distinguishing equal shape and size from equal shape only."],
 ["Pythagoras and trigonometry","In a right-angled triangle, a²+b²=c². For an acute angle θ, sin θ=opposite/hypotenuse, cos θ=adjacent/hypotenuse and tan θ=opposite/adjacent. Draw and label the triangle before selecting a ratio."],
 ["Bearings and elevation","Bearings are measured clockwise from north and written with three digits. Angles of elevation and depression are measured from a horizontal line. Include a clear diagram and identify the right triangle before calculating."],
 ["Statistical averages and spread","Mean is total divided by number of observations; median is the middle ordered value; mode is most frequent. Range is maximum minus minimum. Choose an average that represents the data appropriately and comment on outliers or sampling bias."],
 ["Probability","Probability ranges from 0 to 1. For equally likely outcomes, probability is favourable outcomes divided by total outcomes. Complementary probabilities sum to 1. For independent events, multiply probabilities for both events occurring. Use a sample space or tree diagram when useful."]
 ],"A right triangle has opposite side 6 cm and hypotenuse 10 cm. Answer: sin θ=6/10=0.6, so θ≈36.9°.",[
 q("Find the angle supplementary to 127°.","180°−127°=53°."),
 q("Find the sum of interior angles of a hexagon.","(6−2)×180°=720°."),
 q("A regular polygon has 8 sides. Find each exterior angle.","360°÷8=45°."),
 q("Find the hypotenuse of a right triangle with shorter sides 5 cm and 12 cm.","√(5²+12²)=√169=13 cm."),
 q("If cos θ=0.8 for an acute angle, find θ to one decimal place.","θ=cos⁻¹(0.8)≈36.9°."),
 q("What is the bearing of a point directly east?","090°."),
 q("Find the mean of 4, 6, 8 and 12.","(4+6+8+12)/4=7.5."),
 q("Find the median of 2, 4, 5, 9, 11.","5."),
 q("A fair die is rolled. Find the probability of an even number.","3/6=1/2."),
 q("If the probability of rain is 0.35, find the probability of no rain.","1−0.35=0.65.")
 ],["Apply angle properties and polygon formulae.","Use Pythagoras and trigonometric ratios.","Solve bearing and elevation problems.","Calculate and interpret averages and spread.","Apply basic probability rules."],
 "Use a map of a school or nearby route to draw bearings and scale distances. Collect a small anonymous data set such as travel time, calculate mean, median and range, and discuss sample size and possible bias.",
 ["Bearings are measured clockwise from north.","The hypotenuse is opposite the right angle.","Use inverse trigonometric functions to find an angle.","Median requires ordered data.","Probability is never below 0 or above 1."],
 "Eswatini EGCSE Mathematics geometry trigonometry bearings statistics probability")
 ];
 const agriculture=[
 ["Soil, water and sustainable crop production","Agriculture","Soil properties, water management and crop production",[
 ["Soil formation and components","Soil develops through weathering of parent material and the addition and decomposition of organic matter. It contains mineral particles, humus, water, air and living organisms. Texture depends on the relative proportions of sand, silt and clay. Structure describes how particles form aggregates and influences drainage, aeration and root penetration."],
 ["Soil fertility and nutrients","Plants require mineral nutrients for healthy growth. Nitrogen supports proteins and chlorophyll; phosphorus supports energy transfer and root development; potassium contributes to enzyme activity and water regulation. Organic matter improves soil structure and water retention. Fertiliser decisions should consider crop need, soil condition and environmental risk."],
 ["Water and irrigation","Water is needed for photosynthesis, nutrient transport and maintaining turgidity. Irrigation can support crops during dry periods, but inefficient application wastes water and may cause waterlogging or salinisation. Mulching, appropriate scheduling, contour practices and soil organic matter can help conserve moisture."],
 ["Crop rotation and soil conservation","Rotating crops with different nutrient demands and rooting patterns can reduce pest and disease build-up and improve soil management. Legumes may contribute nitrogen through symbiosis with nitrogen-fixing bacteria. Contour cultivation, cover crops, terraces and maintaining vegetation reduce erosion on slopes."],
 ["Integrated pest management","Integrated pest management combines monitoring, cultural methods, biological control and careful use of approved pesticides when necessary. Identify the pest correctly, assess the damage threshold, protect beneficial organisms and follow label instructions and protective equipment requirements."],
 ["Agricultural records and enterprise","Farm records include inputs, labour, yields, sales and expenses. Gross margin is gross output value minus variable costs. Accurate records support decisions about crop choice, resource use and profitability. Market prices and weather risks should be considered before production decisions."]
 ],"A field yields 2 400 kg of maize from 0.8 ha. Answer: Yield per hectare = 2 400 ÷ 0.8 = 3 000 kg/ha.",[
 q("Name three components of soil.","Mineral particles, organic matter, water, air and living organisms; any three."),
 q("How does sandy soil differ from clay soil in water retention?","Sandy soil generally drains rapidly and retains less water; clay has smaller particles and usually retains more water but may drain poorly."),
 q("State one function of nitrogen in plants.","It is needed to make amino acids and proteins and is a component of chlorophyll."),
 q("Explain one benefit of adding compost.","It adds organic matter and nutrients and can improve soil structure and water retention."),
 q("Give two ways to reduce soil erosion on a slope.","Contour cultivation, terracing, cover crops, mulching or maintaining vegetation."),
 q("Why can crop rotation reduce pest problems?","Changing crop species disrupts the life cycles and host availability of some crop-specific pests and diseases."),
 q("What is integrated pest management?","A strategy combining monitoring, cultural, biological and, where needed, carefully controlled chemical methods."),
 q("Calculate yield per hectare if 1 500 kg is harvested from 0.5 ha.","1 500 ÷ 0.5 = 3 000 kg/ha."),
 q("Define gross margin.","Gross output value minus variable costs."),
 q("State one environmental risk of excessive fertiliser use.","Nutrient runoff can cause eutrophication in rivers and dams.")
 ],["Describe soil formation, texture and structure.","Explain plant nutrient requirements and soil fertility.","Compare irrigation and moisture conservation methods.","Explain crop rotation and erosion control.","Apply integrated pest management and farm-record calculations."],
 "Compare two small soil samples using a safe texture-by-feel activity and a settling jar demonstration. Record observations, discuss drainage and water retention, and recommend a suitable moisture-conservation practice for a sloping field.",
 ["Soil texture is not the same as soil structure.","Fertilisers supply nutrients but do not replace good soil management.","More irrigation is not always better; waterlogging can damage roots.","Crop rotation must consider pest host range and nutrient needs.","Pesticides require correct identification, label compliance and protective measures."],
 "Eswatini EGCSE Agriculture soil fertility crop production irrigation conservation pest management"),
 ["Animal nutrition, health and livestock management","Agriculture","Livestock nutrition, health and husbandry",[
 ["Livestock production systems","Livestock systems may be extensive, semi-intensive or intensive depending on land, labour, feed, capital and management. Species and breeds should be selected for the production goal, climate, available feed and disease conditions. Good husbandry includes housing, feeding, clean water, record keeping and humane handling."],
 ["Nutrients and ration formulation","Animals need carbohydrates and fats for energy, proteins for growth and repair, minerals and vitamins for body functions, and water for metabolism and temperature regulation. A ration should meet the animal's needs for its age, body condition, production stage and activity. Poor-quality feed reduces growth and productivity."],
 ["Digestive systems","Ruminants such as cattle have a multi-compartment stomach and depend on microbes in the rumen to digest cellulose. Non-ruminants such as pigs have a simpler stomach. Poultry have a crop for temporary storage and a gizzard for mechanical grinding. Feeding systems should reflect digestive physiology."],
 ["Disease prevention and biosecurity","Disease may be caused by pathogens, parasites, nutritional deficiencies or environmental stress. Prevention includes clean housing, quarantine of new animals, vaccination under veterinary guidance, parasite control, safe disposal of carcasses and prompt isolation of sick animals. Antibiotics should only be used under qualified guidance."],
 ["Breeding and selection","Selective breeding chooses parents with desirable heritable characteristics. Selection goals may include growth, fertility, disease resistance and adaptation. Keep reliable records and avoid breeding decisions based on a single trait if it harms overall health or genetic diversity."],
 ["Livestock records and welfare","Records include births, deaths, treatments, feed use, weight gain, reproduction and sales. Adequate space, shelter, clean water, suitable feed and low-stress handling are essential for animal welfare and productivity."]
 ],"A herd has 24 goats and each requires 2.5 litres of water per day. Answer: Daily water requirement = 24 × 2.5 = 60 litres, before allowing for heat, lactation or wastage.",[
 q("What is a ruminant?","An animal with a specialised multi-compartment stomach in which microbial fermentation helps digest fibrous plant material."),
 q("State two functions of protein in livestock diets.","Growth and repair of tissues and production of enzymes, hormones and other body proteins."),
 q("Why is clean drinking water essential for livestock?","Water supports digestion, nutrient transport, temperature regulation and metabolic reactions."),
 q("Give two biosecurity measures for a small livestock unit.","Quarantine new animals and isolate sick animals; maintain hygiene and control movement of people and equipment."),
 q("Why should antibiotics not be used without appropriate guidance?","Incorrect use can harm animals, leave residues and contribute to antimicrobial resistance."),
 q("State one advantage and one risk of selective breeding.","It can improve desirable inherited traits; excessive selection can reduce genetic diversity or increase inherited defects."),
 q("Name one role of the rumen microorganisms.","They ferment cellulose and other feed components, producing nutrients that the animal can use."),
 q("A farmer uses 18 kg feed per day for 6 days. Calculate total feed used.","18 × 6 = 108 kg."),
 q("What information should a livestock health record contain?","Animal identification, date, symptoms, diagnosis if known, treatment, dose, person responsible and outcome."),
 q("Explain why housing should provide ventilation and dry bedding.","Ventilation reduces moisture and harmful gases; dry bedding improves comfort and reduces conditions that favour disease.")
 ],["Compare livestock production systems.","Explain nutrient requirements and ration suitability.","Relate digestive structures to feed use.","Describe disease prevention and biosecurity.","Explain breeding, welfare and record keeping."],
 "Design a simple livestock record sheet for a small goat or cattle unit. Include identification, feed, water, health events, reproduction and weight. Use a hypothetical case to identify an early warning sign of poor health or inadequate feeding.",
 ["Ruminants digest fibre with the help of rumen microorganisms.","Water requirements change with climate and production stage.","Biosecurity prevents disease entry and spread.","Selective breeding requires records and attention to genetic diversity.","Animal welfare is part of good productivity and ethical husbandry."],
 "Eswatini EGCSE Agriculture livestock nutrition ruminants animal health biosecurity husbandry");
 const groups=[biology,physical,maths,agriculture];
 for(const group of groups)for(const [title,subject,topic,sections,example,questions,objectives,activity,summary,keywords] of group){
  const id="eswatini-egcse-form4-"+subject.toLowerCase().replace(/[^a-z]+/g,"-")+"-"+topic.toLowerCase().replace(/[^a-z0-9]+/g,"-");
  const ch=make(id,title,subject,sections,example,questions,objectives,activity,summary,keywords);
  const arr=level[subject]||(level[subject]=[]);
  if(!arr.some(x=>x.id===id))arr.push(ch);
 }
 c.learningStudioSEO={title:"Eswatini EGCSE Form 4 notes and revision questions | CBE Nexus",description:"Original supplementary Eswatini EGCSE Form 4 Biology, Physical Science, Mathematics and Agriculture notes with worked examples and revision practice.",authority:c.authority,source:c.source};
 // 2026-11-29 depth pass: topic-specific application questions and local practical context.
 const depth={
 "Cell structure, biological molecules and enzymes":[
  ["A drawing of a cell is 48 mm long and the actual cell is 0.16 mm long. Calculate magnification.","Magnification = 48 ÷ 0.16 = ×300."],
  ["Why do phospholipids form a bilayer in cell membranes?","Their hydrophilic heads interact with watery environments while hydrophobic tails face inward, creating a selective barrier."],
  ["A student tests a food sample with Biuret reagent and it turns lilac. What does this indicate?","Protein is present; the Biuret test detects peptide bonds."],
  ["Explain why enzyme activity falls sharply above its optimum temperature.","Heat disrupts bonds maintaining the enzyme's tertiary structure, changing the active site and reducing substrate binding."],
  ["In an amylase practical, why must pH and temperature be controlled when testing substrate concentration?","Both pH and temperature affect enzyme activity; controlling them ensures observed changes are due to substrate concentration."]
 ],
 "Nutrition, digestion and transport in humans":[
  ["Explain why the small intestine is adapted for absorption.","It has many villi and microvilli for large surface area, a thin epithelium and a rich blood supply; lacteals absorb many lipid products."],
  ["Name the enzyme that digests starch and state its products at the initial stage.","Amylase hydrolyses starch to maltose."],
  ["Why is bile important even though it is not an enzyme?","It emulsifies fats into small droplets and helps neutralise acidic chyme, providing favourable conditions for lipase."],
  ["State the route taken by absorbed glucose from the small intestine to the liver.","It enters blood capillaries in villi and travels through the hepatic portal vein to the liver."],
  ["Explain why haemoglobin is important in human transport.","It binds oxygen reversibly in red blood cells, enabling oxygen transport from lungs to respiring tissues."]
 ],
 "Atomic structure, bonding and the periodic table":[
  ["An atom has 17 protons and 18 electrons. State its charge and explain.","It has a −1 charge because it has one more electron than proton."],
  ["Explain why elements in the same group have similar chemical properties.","They have the same number of electrons in their outermost occupied shell, leading to similar bonding behaviour."],
  ["Describe the bonding in magnesium oxide.","Magnesium transfers two electrons to oxygen, forming Mg²⁺ and O²⁻ ions held together by electrostatic attraction in an ionic lattice."],
  ["Why do simple molecular substances often have low boiling points?","Only relatively weak intermolecular forces need to be overcome when separating molecules; covalent bonds within molecules remain intact."],
  ["An isotope contains 11 protons and 12 neutrons. Find its nucleon number.","Nucleon number = protons + neutrons = 11 + 12 = 23."]
 ],
 "Chemical reactions, acids, salts and quantitative chemistry":[
  ["Balance the equation: Al + O₂ → Al₂O₃.","4Al + 3O₂ → 2Al₂O₃."],
  ["Calculate the relative formula mass of CaCO₃ using Ca=40, C=12 and O=16.","Mr = 40 + 12 + (3×16) = 100."],
  ["Describe how to prepare pure dry crystals of copper(II) sulfate from dilute sulfuric acid and excess copper(II) oxide.","Warm the acid, add excess oxide until no more reacts, filter off excess solid, evaporate some water, cool to crystallise, then filter and dry crystals."],
  ["What is the pH of a neutral aqueous solution at 25°C?","pH 7; neutral solutions have equal hydrogen-ion and hydroxide-ion concentrations at this temperature."],
  ["A reaction uses 0.20 mol of magnesium. How many moles of hydrochloric acid are required by Mg + 2HCl → MgCl₂ + H₂?","The mole ratio Mg:HCl is 1:2, so 0.20 mol Mg requires 0.40 mol HCl."]
 ],
 "Algebra, equations and sequences":[
  ["Solve 4(2x−3)=20.","8x−12=20; 8x=32; x=4."],
  ["Factorise x²−9x+20.","(x−4)(x−5)."],
  ["The nth term of a sequence is 3n+2. Find the 10th term.","3(10)+2=32."],
  ["Make y the subject of x=3y−7.","x+7=3y, therefore y=(x+7)/3."],
  ["A phone plan costs E50 fixed plus E2 per minute. Write an expression for the cost of m minutes and calculate it for 30 minutes.","Cost C=50+2m; for 30 minutes C=50+60=E110."]
 ],
 "Geometry, trigonometry and statistics":[
  ["The angles of a triangle are x, 2x and 3x. Find the angles.","x+2x+3x=180°, so x=30°; angles are 30°, 60° and 90°."],
  ["A right triangle has opposite side 8 cm and hypotenuse 10 cm. Find the angle to 1 decimal place.","sin θ=8/10=0.8; θ≈53.1°."],
  ["Find the circumference of a circle of radius 7 cm in terms of π.","C=2πr=14π cm, approximately 44.0 cm."],
  ["The mean of five values is 12. Find their total.","Total = mean × number = 12×5=60."],
  ["A fair six-sided die is rolled. Find the probability of obtaining a prime number.","Prime outcomes are 2, 3 and 5; probability = 3/6 = 1/2."]
 ],
 "Soil, water and sustainable crop production":[
  ["Explain why loamy soil is often suitable for crop production.","It combines drainage and aeration with sufficient water and nutrient retention; its suitability still depends on crop and local conditions."],
  ["A field has a slope and heavy seasonal rainfall. Suggest two soil conservation measures.","Contour ploughing or contour bunds slow runoff; vegetative strips, cover crops or terracing reduce erosion."],
  ["Why should farmers test soil pH before applying fertiliser or lime?","pH affects nutrient availability and crop growth; testing helps select appropriate amendments and avoid unnecessary application."],
  ["Distinguish irrigation from drainage.","Irrigation supplies water to crops; drainage removes excess water from soil."],
  ["State two benefits of crop rotation that includes a legume.","Legumes may add biologically fixed nitrogen to the system and rotation can interrupt pest, disease and weed cycles."]
 ],
 "Animal nutrition, health and livestock management":[
  ["Why do ruminants depend on microorganisms in the rumen?","Microorganisms ferment fibrous plant material such as cellulose, producing compounds the animal can use."],
  ["Give two biosecurity practices for a small cattle or goat enterprise.","Quarantine new stock; isolate sick animals; clean equipment and control visitors or animal movement."],
  ["Why is clean water essential for livestock?","Water supports digestion, nutrient transport, temperature regulation, excretion and metabolic reactions."],
  ["Explain one risk of indiscriminate antibiotic use in livestock.","It can select for antimicrobial-resistant bacteria and may lead to residues in animal products."],
  ["A flock of 80 chickens has 6 deaths. Calculate the mortality percentage.","(6 ÷ 80) × 100 = 7.5%."]
 ]
 };
 const local={
  Biology:["Use local food choices and public-health examples to connect digestion, nutrient deficiency, clean water and disease prevention. When collecting biological data, protect privacy and avoid diagnosing individuals from classroom observations.","For laboratory work, identify variables, repeat measurements, record units and explain limitations. Biological drawings should have clear titles, single lines and accurate labels."],
  "Physical Science":["Connect atomic and chemical ideas to water treatment, household fuels, construction materials, food preservation and local industry. Distinguish observations from explanations and support conclusions with balanced equations or particle models.","Use appropriate protective equipment, label chemicals, follow teacher instructions and dispose of substances as directed. In calculations show formula, substitution, units and sensible significant figures."],
  Mathematics:["Use local transport, mobile communication costs, household budgeting, building measurements and market data as modelling contexts. Define variables, state assumptions and interpret answers in context.","Show algebraic steps, label diagrams, state units and use a calculator only after selecting the correct mathematical model. For statistics, discuss sampling and whether a data set represents the population."],
  Agriculture:["Use Highveld and Lowveld differences in rainfall, temperature, soils and water availability to discuss crop choice and farm management. Match recommendations to the local site rather than assuming one practice suits every farm.","For field investigations record location, date, weather, sampling method and units. Compare treatments fairly and consider cost, soil conservation, water use and long-term sustainability."]
 };
 for(const subject of Object.keys(local)){
  (level[subject]||[]).filter(ch=>ch.id&&ch.id.startsWith("eswatini-egcse-form4-")).forEach(ch=>{
   const bank=depth[ch.title]||[];
   ch.questions=ch.questions||[];
   bank.forEach(([question,answer])=>ch.questions.push({q:question,a:answer,marks:3,category:"EGCSE application and understanding"}));
   ch.sections=ch.sections||[];
   ["Eswatini context and transfer of learning","Practical work, evidence and examination technique"].forEach((heading,i)=>{
    if(!ch.sections.some(x=>x.heading===heading)){const body=local[subject][i];ch.sections.push({heading,body,paragraphs:[body]});}
   });
   ch.objectives=Array.from(new Set([...(ch.objectives||[]),"Apply concepts to a relevant Eswatini or Southern African context.","Interpret evidence, show working and evaluate limitations in practical or mathematical tasks."]));
   ch.aiSearchFAQs=ch.aiSearchFAQs||[];
   ch.aiSearchFAQs.push({question:"How can I prepare for the Eswatini EGCSE Form 4 "+subject+" topic "+ch.title+"?",answer:"Study the explanations, practise the worked example, answer the revision questions without notes and compare topic coverage with the current ECESWA syllabus for your examination year."});
   ch.revisionGuidance="Revise key terms and processes, attempt the questions independently, mark with the supplied explanations, correct errors and check the current ECESWA syllabus and examination-year requirements.";
  });
 }
 c.source="https://www.examscouncil.org.sz/about-us/about-us.php ; https://swazigov.gov.sz/index.php/education-policies ; https://www.examscouncil.org.sz/upload-centre/syllabus/EGCSE%20English%20language%202027-2029%20Syllabus.pdf";
 c.curriculumAuditStatus="supplementary-content-aligned-to-eceswa-subject-list-current-syllabus-year-check-required";
 c.learningStudioSEO={title:"Eswatini EGCSE Form 4 and Form 5 notes, worked examples and revision questions | CBE Nexus",description:"Study Eswatini EGCSE Biology, Physical Science, Mathematics and Agriculture with original online explanations, practical guidance and answered revision questions.",authority:c.authority,source:c.source};

})();