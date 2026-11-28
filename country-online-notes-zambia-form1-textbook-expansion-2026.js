/* CBE Nexus Zambia Form 1 chapter expansion — original supplementary lessons mapped to CDC 2024 Ordinary Level syllabi. */
(()=> {
 const z=window.CBE_COUNTRY_NOTES?.Zambia, level=z?.levels?.["Form 1"];
 if(!level)return;
 const add=(subject,c)=>{
  const a=level[subject]||(level[subject]=[]);
  if(a.some(x=>x.id===c.id))return;
  a.push(c);
 };
 const make=(id,title,subject,topic,sections,objectives,example,activity,summary,questions,keywords)=>({
  id,title,lessons:"Zambia • Ordinary Secondary • Form 1 • 2024 CDC syllabus • "+subject,
  curriculumContext:"Zambia Ministry of Education / Curriculum Development Centre, Ordinary Level Forms 1–4 syllabus (2024). Original CBE Nexus supplementary lesson; confirm school pacing and current official syllabus.",
  curriculumStatus:"supplementary-content-mapped-to-2024-form-1-4-syllabus",
  seoTitle:"Zambia Form 1 "+subject+" "+topic+" Notes, Worked Examples and Questions | CBE Nexus",
  seoDescription:"Study "+topic+" for Zambia Form 1 "+subject with clear online explanations, worked examples, practical activities and revision questions with answers.",
  seoKeywords:keywords,
  objectives,sections:sections.map(([heading,body])=>({heading,body,paragraphs:[body]})),
  workedExamples:[{question:example[0],solution:example[1]}],example:example[0]+" "+example[1],
  practicalActivities:[activity],activity,summary,
  questions:questions.map(([q,a],i)=>({q,a,marks:2,category:["knowledge","application","reasoning"][i%3]})),
  commonMisconceptions:["A definition alone may not explain a process; include the reason or evidence.","Always include units and labels in measurements and calculations.","A conclusion must be supported by recorded evidence."],
  realLifeApplications:["Apply the topic to local agriculture, health, environmental management, energy and everyday problem-solving."],
  aiSearchFAQs:[
   {question:"What is "+topic+" in Zambia Form 1 "+subject+"?",answer:"It is a Form 1 topic explained through original CBE Nexus notes, examples, activities and practice questions."},
   {question:"Where can I read Zambia Form 1 "+subject+" notes online?",answer:"CBE Nexus offers country-specific online supplementary notes for Zambia Form 1 learners."}
  ],
  officialReference:"https://www.edu.gov.zm/?page_id=1142",
  contentNotice:"Original supplementary CBE Nexus content. Not an official Ministry publication or an ECZ past paper."
 });
 add("Biology",make("zambia-f1-biology-cellular-life","2. Principles of Cellular Life: Cell Structure and Specialisation","Biology","Cell Structure and Microscopy",[
 ["The cell as the basic unit","All organisms are made of cells. A cell is the smallest unit capable of carrying out life processes. Unicellular organisms consist of one cell; multicellular organisms contain many cells that specialise and cooperate in tissues, organs and organ systems."],
 ["Light microscopy","A light microscope uses lenses and visible light to magnify specimens. Begin with the lowest-power objective, secure the slide, focus carefully and centre the specimen before increasing magnification. Total magnification equals eyepiece magnification multiplied by objective magnification. A 10× eyepiece and 40× objective produce 400× magnification."],
 ["Preparing a specimen","Use a thin specimen so light can pass through it. Place it on a clean slide, add a drop of water or suitable stain, and lower a coverslip gently at an angle to reduce air bubbles. Stains improve contrast. Handle glass slides carefully."],
 ["Plant and animal cells","Both typical plant and animal cells contain a cell membrane, cytoplasm, nucleus, mitochondria and ribosomes. Plant cells usually also have a cellulose cell wall and a large permanent vacuole; chloroplasts occur in photosynthetic tissues. The membrane controls exchange, the nucleus contains genetic material, mitochondria are sites of aerobic respiration and ribosomes make proteins."],
 ["Cell specialisation","A root hair cell has a long projection that increases surface area for absorption. A red blood cell contains haemoglobin and has a biconcave shape for oxygen transport. A sperm cell has a flagellum and many mitochondria. A neurone has a long axon and branched connections for transmitting impulses."],
 ["Organisation","Similar cells form tissues; tissues form organs; organs work together in organ systems; organ systems make an organism. Structure is related to function at every level."]
 ],["Explain why the cell is the basic unit of life.","Identify cell structures and relate them to function.","Use a light microscope safely and calculate magnification.","Explain adaptations of specialised cells."],
 ["A microscope has a 10× eyepiece and 40× objective. Calculate total magnification.","10 × 40 = 400×."],
 "Observe an onion epidermal slide or teacher-approved specimen. Draw a large biological diagram with a title, clear single lines and labels; record the magnification and compare plant-cell structures.",
 ["Cells are the basic units of living organisms.","Total magnification = eyepiece × objective magnification.","Plant cells have a cellulose wall and usually a large vacuole; chloroplasts occur in photosynthetic tissues.","Specialised cell structures support particular functions."],
 [["Name the basic unit of life.","The cell."],["Calculate magnification using a 5× eyepiece and 20× objective.","5 × 20 = 100×."],["Name two structures common to typical plant and animal cells.","Any two: cell membrane, cytoplasm, nucleus, mitochondria or ribosomes."],["State one function of the cell membrane.","It controls movement of substances into and out of the cell."],["Why should a specimen be thin for light microscopy?","So that light can pass through it and structures can be seen."],["How is a root hair cell adapted for absorption?","Its long projection increases surface area; its thin wall shortens the pathway for water and mineral uptake."],["Where does aerobic respiration occur?","In mitochondria."],["Why are chloroplasts common in palisade mesophyll cells?","They contain chlorophyll and absorb light for photosynthesis."],["State one way to reduce air bubbles when mounting a slide.","Lower the coverslip gently at an angle."],["Arrange cell, organ, tissue and organ system from simplest to most complex.","Cell → tissue → organ → organ system."]],
 "Zambia Form 1 Biology cell structure microscope plant animal cells organelles cell specialisation"));
 add("Chemistry",make("zambia-f1-chem-matter","2. Matter","Chemistry","States of Matter and Particle Theory",[
 ["Meaning of matter","Matter is anything that has mass and occupies space. It commonly occurs as solids, liquids and gases. A pure substance has a fixed composition, while a mixture contains two or more substances physically combined."],
 ["Solids","Solid particles are closely packed and vibrate about fixed positions. Attractions keep them in place, so a solid has a fixed shape and volume and is difficult to compress. Heating increases particle vibration."],
 ["Liquids","Liquid particles remain close together but can move and slide past one another. A liquid flows and takes the shape of its container while retaining a nearly fixed volume. It is only slightly compressible."],
 ["Gases","Gas particles are far apart and move rapidly in random directions. They collide with container walls, producing pressure. Gases have no fixed shape or volume and are easily compressed because there is substantial empty space between particles."],
 ["Changes of state","Melting is solid to liquid; freezing is liquid to solid; evaporation or boiling is liquid to gas; condensation is gas to liquid; sublimation is solid directly to gas. During a pure substance's change of state at constant pressure, temperature remains constant while energy changes particle attractions."],
 ["Diffusion","Diffusion is the net movement of particles from higher to lower concentration due to random motion. It occurs in gases and liquids and is generally faster at higher temperature because particles have greater average kinetic energy."],
 ["Physical and chemical change","A physical change alters state, shape or appearance without forming a new substance, such as melting ice. A chemical change produces new substances, such as rusting iron. Reversibility alone is not a reliable test."]
 ],["Define matter and describe its common states.","Use particle theory to explain properties of solids, liquids and gases.","Describe changes of state and diffusion.","Distinguish physical and chemical changes."],
 ["Ice is heated until it becomes water and then steam. Name the changes.","Melting changes solid ice into liquid water; vaporisation changes liquid water into gas."],
 "Compare how quickly food colouring spreads in equal volumes of cold and warm water without stirring. Record the time and explain the difference using particle motion.",
 ["Matter has mass and occupies space.","Solid particles vibrate in fixed positions; liquid particles slide; gas particles move freely.","Changes of state do not necessarily produce new substances.","Diffusion is net movement down a concentration gradient.","Chemical changes produce new substances."],
 [["Define matter.","Anything that has mass and occupies space."],["Describe particles in a solid.","Closely packed particles vibrate about fixed positions."],["Why is a gas compressible?","Its particles are far apart with substantial empty space."],["Name gas changing to liquid.","Condensation."],["Define diffusion.","Net movement of particles from higher to lower concentration."],["Why does diffusion occur faster in warm water?","Particles have greater average kinetic energy and move more rapidly."],["Give a physical change.","Melting ice (or another valid example)."],["Give a chemical change.","Rusting iron (or another valid example)."],["Why can temperature remain constant during melting?","Energy is used to overcome attractions between particles rather than increase average kinetic energy."],["Why does a liquid have fixed volume but no fixed shape?","Its particles remain close together but can move past one another."]],
 "Zambia Form 1 Chemistry matter states particle theory diffusion changes of state physical chemical change"));
 add("Physics",make("zambia-f1-physics-general-physics","2. General Physics: Measurement and Physical Quantities","Physics","SI Units, Measuring Instruments and Density",[
 ["Physical quantities","A physical quantity is a measurable property expressed as a number and a unit. Examples include length, mass, time, temperature and volume. A number without its required unit is incomplete."],
 ["SI units","The SI base units include metre (m) for length, kilogram (kg) for mass, second (s) for time, ampere (A) for electric current, kelvin (K) for thermodynamic temperature and mole (mol) for amount of substance. Derived units combine base units; speed is measured in m/s."],
 ["Measuring length and volume","Use a metre rule or tape for length and read the scale at eye level to reduce parallax. Read the bottom of a liquid meniscus at eye level. For an irregular object, use water displacement if it does not dissolve or react: object volume equals final reading minus initial reading."],
 ["Mass, weight and time","Mass is measured with a balance in kilograms or grams. Weight is gravitational force and is measured in newtons: W = mg. Time is measured in seconds. Mass is not weight; weight depends on gravitational field strength."],
 ["Accuracy and error","Accuracy is closeness to an accepted value; precision is closeness of repeated readings. Check zero error, use suitable instrument ranges, read scales correctly and repeat measurements. Random errors cause variation; systematic errors shift readings consistently."],
 ["Density","Density = mass ÷ volume. Common units include kg/m³ and g/cm³. Find the mass with a balance and determine volume from dimensions or displacement. Ensure units are consistent before calculating."]
 ],["Identify physical quantities and SI units.","Choose suitable measuring instruments.","Explain parallax and measurement errors.","Calculate density and distinguish mass from weight."],
 ["A block has mass 240 g and volume 30 cm³. Calculate its density.","Density = 240 ÷ 30 = 8 g/cm³."],
 "Measure the dimensions and mass of a rectangular block. Calculate its volume and density, repeat readings and discuss how instrument resolution affects the result.",
 ["Measurements require a value and unit.","SI base units include metre, kilogram and second.","Weight is a force: W = mg.","Density = mass / volume.","Repeats and correct scale reading improve reliability."],
 [["State the SI unit of length.","Metre (m)."],["State the SI unit of mass.","Kilogram (kg)."],["Convert 2 minutes to seconds.","120 s."],["Water rises from 35 cm³ to 52 cm³ when a stone is immersed. Find its volume.","52 − 35 = 17 cm³."],["Find density for mass 150 g and volume 50 cm³.","3 g/cm³."],["Differentiate mass and weight.","Mass is amount of matter in kg; weight is gravitational force in N."],["Define parallax error.","An apparent scale-reading error caused by viewing from an angle."],["Why repeat measurements?","To identify variation or anomalies and improve reliability."],["Calculate the weight of a 2 kg object where g = 10 N/kg.","W = 2 × 10 = 20 N."],["Name an instrument for measuring time intervals.","A stopwatch or timer."]],
 "Zambia Form 1 Physics measurement SI units density mass weight volume"));
 add("Mathematics II",make("zambia-f1-maths2-real-numbers","1. Real Numbers","Mathematics II","Number Sets, Fractions, Decimals and Indices",[
 ["The number system","Real numbers include rational and irrational numbers. Rational numbers can be written as a/b, where a and b are integers and b is not zero. Their decimal expansions terminate or recur. Irrational numbers cannot be expressed as such a fraction; examples include √2 and π."],
 ["Integers and directed numbers","Integers are ..., −3, −2, −1, 0, 1, 2, 3, ... . Values increase to the right on a number line. Adding a negative moves left; subtracting a negative is equivalent to adding a positive. Equal signs in multiplication or division give a positive result; unlike signs give a negative result."],
 ["Fractions","Equivalent fractions have the same value. Simplify by dividing numerator and denominator by their highest common factor. To add or subtract, use a common denominator. To multiply, multiply numerators and denominators; to divide, multiply by the reciprocal of the divisor."],
 ["Decimals and percentages","A terminating decimal can be converted to a fraction using place value: 0.375 = 375/1000 = 3/8. A percentage means per hundred. Divide a percentage by 100 to obtain a decimal. Estimate first to check whether a calculated answer is reasonable."],
 ["Indices","For non-zero a: aᵐ × aⁿ = aᵐ⁺ⁿ; aᵐ ÷ aⁿ = aᵐ⁻ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁰ = 1; and a⁻ⁿ = 1/aⁿ. Apply each law only when its conditions are satisfied."],
 ["Order of operations","Evaluate brackets first, then powers and roots, then multiplication and division from left to right, followed by addition and subtraction from left to right. Show intermediate steps clearly."],
 ["Approximation and standard form","Rounding gives an approximate value. The maximum rounding error is half the value of the place rounded to. Standard form expresses a number as A × 10ⁿ, where 1 ≤ A < 10 and n is an integer. Retain extra digits during intermediate calculations and round at the end."]
 ],["Classify rational and irrational numbers.","Calculate with integers, fractions and decimals.","Apply index laws.","Use order of operations and approximation."],
 ["Evaluate 3/4 + 2/3.","Common denominator 12: 9/12 + 8/12 = 17/12 = 1 5/12."],
 "Estimate a shopping total using prices expressed as decimals, calculate the exact total, and compare the estimate with the exact answer. Explain the effect of rounding.",
 ["Rational decimals terminate or recur; irrational decimals do neither.","Use common denominators when adding or subtracting fractions.","Apply index laws carefully.","Follow the order of operations.","Delay rounding until the final answer."],
 [["Classify 0.625.","Rational; 0.625 = 5/8."],["Evaluate −7 + 12 − 9.","−4."],["Simplify 18/24.","3/4."],["Calculate 2/5 + 1/4.","13/20."],["Express 0.36 as a fraction in simplest form.","9/25."],["Evaluate 2³ × 2⁴.","2⁷ = 128."],["Write 0.00072 in standard form.","7.2 × 10⁻⁴."],["Evaluate 5 + 3 × (8 − 6)².","17."],["Round 48.765 to 2 decimal places.","48.77."],["Explain why √5 is irrational.","5 is not a perfect square; √5 cannot be expressed as a ratio of integers."]],
 "Zambia Form 1 Mathematics II real numbers rational irrational fractions decimals indices standard form"));
})();
