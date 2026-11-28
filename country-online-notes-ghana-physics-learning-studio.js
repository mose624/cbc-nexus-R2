/* CBE Nexus Learning Studio — Ghana SHS 1 Physics.
   Original supplementary chapter: physical quantities, measurement and SI units.
   Ghana curriculum context: NaCCA SHS Physics; verify the current syllabus and school scheme for exact sequence.
   Append-only: does not replace existing country notes. */
(()=> {
 "use strict";
 const level=window.CBE_COUNTRY_NOTES?.Ghana?.levels?.["SHS Year 1"];
 if(!level) return;
 const list=level.Physics||(level.Physics=[]);
 if(list.some(x=>x.id==="gh-shs1-physics-measurement-studio")) return;
 const svg=(title,labels,caption)=>{
  const safe=s=>String(s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
  const xs=[28,196,364], fills=["#dceeff","#fff0c2","#dcf7e5"], strokes=["#3478a8","#bd8700","#348653"];
  const boxes=labels.map((v,i)=>'<rect x="'+xs[i]+'" y="36" width="128" height="68" rx="10" fill="'+fills[i]+'" stroke="'+strokes[i]+'" stroke-width="2"/><text x="'+(xs[i]+64)+'" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="#17324d">'+safe(v)+'</text>');
  return '<svg viewBox="0 0 520 154" role="img" aria-label="'+safe(title)+'" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="510" height="144" rx="14" fill="#f7fbff" stroke="#b8cce0"/>'+boxes.join("")+'<path d="M156 70 H194 M324 70 H362" stroke="#2563eb" stroke-width="3"/><path d="M185 63 L195 70 L185 77 M353 63 L363 70 L353 77" fill="none" stroke="#2563eb" stroke-width="3"/><text x="260" y="128" text-anchor="middle" font-size="12" fill="#40566d">'+safe(caption)+'</text></svg>';
 };
 const diagrams=[
  ["Measurement process",["Choose quantity","Use instrument","Record result"],"A measurement combines a number with a unit"],
  ["SI base quantities",["Length: metre","Mass: kilogram","Time: second"],"These are three of the seven SI base quantities"],
  ["Reading a ruler",["Zero mark","Object end","Scale reading"],"Align one end at zero and read at eye level"],
  ["Meniscus reading",["Upper eye view","Correct eye level","Lower eye view"],"Read the bottom of the meniscus for water"],
  ["Vernier caliper",["Main scale","Vernier scale","Outside jaws"],"Total reading = main scale + vernier contribution"],
  ["Micrometer screw gauge",["Sleeve scale","Thimble scale","Ratchet stop"],"Use the ratchet gently to obtain consistent contact"],
  ["Scalar and vector",["Scalar: 5 m","Direction","Vector: 5 m east"],"A vector has magnitude and direction"],
  ["Prefixes",["kilo: 10³","base unit","milli: 10⁻³"],"Prefixes make very large and small values manageable"],
  ["Density",["Mass m","Volume V","Density ρ=m/V"],"Density is mass per unit volume"],
  ["Uncertainty",["Repeated trials","Mean value","Report precision"],"Repeat measurements and report sensible precision"]
 ];
 const questions=[
  ["What is a physical quantity?", "A physical quantity is a measurable property expressed as a numerical value and a unit.",2,["Measurable property (1); number and unit (1)."]],
  ["State the SI units of length, mass and time.", "Length: metre (m); mass: kilogram (kg); time: second (s).",3,["Metre (1); kilogram (1); second (1)."]],
  ["Distinguish a base quantity from a derived quantity.", "A base quantity is defined independently; a derived quantity is obtained by combining base quantities, for example speed = distance/time.",2,["Independent base quantity (1); combination of base quantities (1)."]],
  ["Convert 3.6 km to metres.", "3.6 km × 1000 = 3600 m.",2,["Correct conversion factor (1); 3600 m (1)."]],
  ["Convert 450 cm to metres.", "450 cm ÷ 100 = 4.50 m.",2,["Correct conversion (1); 4.50 m (1)."]],
  ["A student records a time of 2 min 30 s. Express it in seconds.", "2 min = 120 s; total time = 120 + 30 = 150 s.",2,["2 min converted to 120 s (1); total 150 s (1)."]],
  ["Explain why a measurement must include a unit.", "A number without a unit does not identify the scale or standard used, so its physical meaning is incomplete.",2,["Unit identifies measurement scale (1); number alone is incomplete (1)."]],
  ["A rectangular sheet is 0.40 m long and 0.25 m wide. Calculate its area.", "Area = length × width = 0.40 × 0.25 = 0.100 m².",3,["Correct formula (1); substitution (1); 0.100 m² (1)."]],
  ["A block has mass 540 g and volume 200 cm³. Calculate its density.", "ρ = m/V = 540/200 = 2.7 g cm⁻³.",3,["Density formula (1); substitution (1); 2.7 g cm⁻³ (1)."]],
  ["State two precautions when reading a ruler.", "Place the ruler straight alongside the object, align the zero correctly, and view the scale vertically at eye level to avoid parallax. Any two.",2,["Any two valid precautions (1 each)."]],
  ["What is parallax error?", "Parallax error is a reading error caused when a scale is viewed from an angle rather than directly at the reading mark.",2,["Viewing from an angle (1); causes incorrect apparent reading (1)."]],
  ["A vernier caliper has a main-scale reading of 2.30 cm and a vernier contribution of 0.06 cm. Find the total reading.", "Total = 2.30 + 0.06 = 2.36 cm.",2,["Addition (1); 2.36 cm (1)."]],
  ["A micrometer has a sleeve reading of 5.5 mm and a thimble reading of 0.28 mm. Find the measurement.", "Measurement = 5.5 + 0.28 = 5.78 mm.",2,["Correct addition (1); 5.78 mm (1)."]],
  ["Distinguish scalar and vector quantities and give one example of each.", "A scalar has magnitude only, such as mass or temperature. A vector has magnitude and direction, such as displacement or force.",4,["Scalar definition (1) and example (1); vector definition (1) and example (1)."]],
  ["A learner measures a length three times: 12.4 cm, 12.6 cm and 12.5 cm. Calculate the mean.", "Mean = (12.4 + 12.6 + 12.5)/3 = 37.5/3 = 12.5 cm.",3,["Sum (1); divide by 3 (1); mean 12.5 cm (1)."]]
 ];
 const chapter={
  id:"gh-shs1-physics-measurement-studio",
  title:"Physical quantities, measurement and SI units",
  lessons:"Learning Studio chapter • measurement skills, unit conversions, worked calculations and examination practice",
  curriculumContext:"Ghana NaCCA Senior High School Physics, foundational measurement and scientific skills. This is original CBE Nexus supplementary material, not an official NaCCA textbook and not a claim that this is the exact term-by-term order in every school. Confirm the current syllabus and school scheme of learning.",
  curriculumStatus:"supplementary-country-aligned",
  objectives:[
   "Explain why measurement is essential in Physics and distinguish physical quantities from units.",
   "Name SI base quantities and units and recognise common derived units.",
   "Convert measurements using SI prefixes and powers of ten.",
   "Use common measuring instruments correctly and reduce parallax error.",
   "Distinguish scalar and vector quantities.",
   "Calculate area, volume and density using consistent units.",
   "Explain repeat readings, mean values, resolution and measurement uncertainty."
  ],
  sections:[
   {heading:"1. Physical quantities and measurement",paragraphs:[
    "Physics describes the natural world through observations, models, experiments and mathematical relationships. Many observations become useful scientific evidence only when they can be compared. Measurement provides a standard way to compare an observed property with an agreed unit. A physical quantity is therefore a property that can be measured and expressed as a number multiplied by a unit. Examples include length, mass, time, temperature, electric current and force.",
    "A measurement is not simply a number. The statement that a desk is 1.2 is incomplete because the scale is missing. It might mean 1.2 metres, 1.2 centimetres or 1.2 feet, which describe very different lengths. A complete result includes both the numerical value and the unit, for example 1.20 m. The unit allows another learner or scientist to understand, reproduce and compare the result.",
    "Measurements are used when investigating motion, forces, energy, heat, electricity, waves and properties of materials. A student investigating how far a trolley travels must measure distance. To calculate its average speed, the student also measures time. If the distance is 2.4 m and the time is 3.0 s, average speed is 2.4/3.0 = 0.80 m s⁻¹. The units are part of the calculation and help check whether the result is physically meaningful.",
    "Every measuring instrument has a range and a resolution. Range is the interval of values that an instrument can measure. Resolution is the smallest change in a quantity that the instrument can display or distinguish. A ruler marked in millimetres has a finer scale than a ruler marked only in centimetres. Choosing an instrument with a suitable range and resolution improves the usefulness of the measurement.",
    "Accuracy describes how close a measured value is to the accepted or true value. Precision describes how close repeated measurements are to one another. A set of readings can be precise but inaccurate if an instrument has a systematic zero error. Good experimental practice therefore requires suitable instruments, careful technique, repeated measurements where appropriate and attention to possible sources of error."
   ],keyTerms:["physical quantity","measurement","unit","range","resolution","accuracy","precision"]},
   {heading:"2. SI units and derived quantities",paragraphs:[
    "The International System of Units (SI) provides a globally agreed measurement system. Its seven base quantities are length, mass, time, electric current, thermodynamic temperature, amount of substance and luminous intensity. Their base units are metre (m), kilogram (kg), second (s), ampere (A), kelvin (K), mole (mol) and candela (cd), respectively. In introductory mechanics, metre, kilogram and second appear especially often.",
    "A derived quantity is formed by combining base quantities. Area is length multiplied by length and has unit m². Volume is length multiplied by length multiplied by length and has unit m³. Speed is distance divided by time and has unit m s⁻¹. Acceleration is change in velocity divided by time and has unit m s⁻². Density is mass divided by volume and has SI unit kg m⁻³.",
    "A unit can be checked by following the definition of a quantity. For example, density = mass/volume. Substituting the SI units gives kg/m³, or kg m⁻³. This process is called dimensional or unit checking. It is a useful way to detect mistakes: adding a mass in kilograms directly to a length in metres is not physically meaningful because the quantities have different dimensions.",
    "Some derived SI units have special names. Force is measured in newtons (N), where 1 N = 1 kg m s⁻². Energy and work are measured in joules (J), where 1 J = 1 kg m² s⁻². Pressure is measured in pascals (Pa), where 1 Pa = 1 N m⁻². Learning the relationship between special names and base units helps with calculations in later topics."
   ],keyTerms:["SI","base quantity","derived quantity","metre","kilogram","second","newton","joule","pascal"]},
   {heading:"3. Scientific notation and unit prefixes",paragraphs:[
    "Scientific notation expresses a number as a value between 1 and 10 multiplied by a power of ten. For example, 450000 m can be written as 4.5 × 10⁵ m, while 0.00032 s can be written as 3.2 × 10⁻⁴ s. This notation is convenient for very large and very small measurements and reduces errors when counting zeros.",
    "SI prefixes represent powers of ten. Common examples are kilo (k), 10³; mega (M), 10⁶; centi (c), 10⁻²; milli (m), 10⁻³; micro (µ), 10⁻⁶; and nano (n), 10⁻⁹. Thus 1 km = 1000 m, 1 cm = 0.01 m, and 1 ms = 0.001 s. The prefix symbol is case-sensitive: k and M do not mean the same thing.",
    "To convert from a larger unit to a smaller unit, the numerical value usually increases. To convert from a smaller unit to a larger unit, it usually decreases. For example, 2.5 km = 2500 m, while 250 cm = 2.50 m. Write the conversion factor explicitly rather than relying on a guess about where to move a decimal point.",
    "Worked example: Convert 72 km h⁻¹ to m s⁻¹. Since 1 km = 1000 m and 1 h = 3600 s, 72 km h⁻¹ = 72 × 1000/3600 m s⁻¹ = 20 m s⁻¹. A useful shortcut is to divide a speed in km h⁻¹ by 3.6 to obtain m s⁻¹. The reverse conversion is multiplication by 3.6."
   ],keyTerms:["scientific notation","prefix","kilo","mega","centi","milli","micro"]},
   {heading:"4. Measuring length, time and mass",paragraphs:[
    "A ruler or metre rule is suitable for ordinary straight lengths. Place it parallel to the object, align one end with the zero mark and read the other end at eye level. If the edge of the ruler is damaged at zero, take two readings and subtract: length = final reading − initial reading. This avoids using an inaccurate zero edge.",
    "A vernier caliper can measure external diameter, internal diameter and depth. Its reading combines a main-scale value with a vernier-scale contribution. The instrument's least count must be known. The observer identifies the main-scale reading just before the vernier zero, finds the vernier division that aligns with a main-scale mark and adds the corresponding contribution. Any zero error must be corrected.",
    "A micrometer screw gauge measures small thicknesses or diameters. The object is placed between the anvil and spindle, and the ratchet is turned gently until contact is made. The reading combines the sleeve (main) scale and thimble scale. Excessive force can compress a soft object or damage the instrument. The ratchet helps apply a more consistent measuring force.",
    "Time can be measured using a stopwatch or electronic timer. Human reaction time can affect the start and stop readings, particularly for short events. Repeating a measurement and averaging the results can reduce the influence of random variation. When timing many oscillations, measure the total time for several cycles and divide by the number of cycles to estimate the period.",
    "Mass is measured using a balance. Before use, check that the balance is level and zeroed. Place the object centrally and wait for the reading to stabilise. Mass is not the same as weight: mass is a measure of inertia and is measured in kilograms, while weight is a gravitational force measured in newtons. The distinction becomes important in mechanics."
   ],keyTerms:["metre rule","vernier caliper","micrometer","stopwatch","balance","least count","zero error"]},
   {heading:"5. Scalars, vectors and measurement direction",paragraphs:[
    "A scalar quantity has magnitude only. Examples include distance, speed, mass, time, temperature and energy. A vector quantity has both magnitude and direction. Examples include displacement, velocity, acceleration and force. The distinction matters because vector quantities cannot always be combined by ordinary arithmetic without considering direction.",
    "Distance is the total length of the path travelled. Displacement is the straight-line change in position from the starting point to the finishing point, including direction. A learner who walks 3 m east and then 3 m west has travelled a distance of 6 m but has zero displacement because the final position is the starting position.",
    "Speed is the rate of change of distance, while velocity is the rate of change of displacement. Average speed = total distance/total time. Average velocity = displacement/total time. If a vehicle completes a circular lap and returns to its starting point, its average velocity over the complete lap is zero, even though its average speed is not zero.",
    "Vectors in one dimension can be treated using a sign convention. If east is positive, a displacement of 5 m east is +5 m and 2 m west is −2 m. The resultant displacement is +3 m, meaning 3 m east. In two dimensions, perpendicular components can be combined using Pythagoras' theorem, and the direction can be found using trigonometry."
   ],keyTerms:["scalar","vector","distance","displacement","speed","velocity","resultant"]},
   {heading:"6. Area, volume, density and experimental quality",paragraphs:[
    "Area is measured in square units and is calculated from dimensions. For a rectangle, A = length × width. For a triangle, A = ½ × base × perpendicular height. Volume is measured in cubic units. For a rectangular block, V = length × width × height. Convert all dimensions to compatible units before substituting into a formula.",
    "Density is mass per unit volume: ρ = m/V. A block with mass 540 g and volume 200 cm³ has density 540/200 = 2.7 g cm⁻³. In SI units, convert 540 g to 0.540 kg and 200 cm³ to 2.0 × 10⁻⁴ m³; density = 0.540/(2.0 × 10⁻⁴) = 2700 kg m⁻³. Both values describe the same density in different units.",
    "For an irregular solid that sinks and does not dissolve in water, volume can be estimated by water displacement. Record the initial water level, lower the object fully into the water without splashing, then record the final level. The object's volume equals the increase in water volume. Read the bottom of the meniscus at eye level. Ensure no air bubbles cling to the object.",
    "Random errors cause readings to vary unpredictably and may be reduced by repeating measurements and calculating a mean. Systematic errors shift readings consistently in one direction, for example a balance that has not been zeroed. Repeating measurements does not remove a systematic error; the cause must be identified and corrected.",
    "A result should not imply greater precision than the instrument supports. If a ruler is graduated in millimetres, recording a length as 12.483726 cm is unjustified. Significant figures communicate sensible precision. In multiplication and division, the final answer is commonly rounded to the same number of significant figures as the least precise measured value, following the conventions taught in the course."
   ],keyTerms:["area","volume","density","water displacement","random error","systematic error","significant figures"]}
  ],
  diagramGallery:diagrams.map(([title,labels,caption])=>({title,svg:svg(title,labels,caption),explanation:caption+"."})),
  workedExamples:[
   {title:"Convert 4.8 cm to metres",problem:"Convert 4.8 cm to m.",solution:"1 cm = 0.01 m. Therefore 4.8 cm = 4.8 × 0.01 = 0.048 m.",answer:"0.048 m"},
   {title:"Calculate speed",problem:"A learner walks 150 m in 120 s. Calculate average speed.",solution:"Average speed = distance/time = 150/120 = 1.25 m s⁻¹.",answer:"1.25 m s⁻¹"},
   {title:"Calculate density in SI units",problem:"A sample has mass 0.72 kg and volume 3.0 × 10⁻⁴ m³.",solution:"ρ = m/V = 0.72/(3.0 × 10⁻⁴) = 2.4 × 10³ kg m⁻³.",answer:"2.4 × 10³ kg m⁻³"},
   {title:"Find the mean length",problem:"Three readings are 8.2 cm, 8.4 cm and 8.3 cm.",solution:"Mean = (8.2 + 8.4 + 8.3)/3 = 24.9/3 = 8.3 cm.",answer:"8.3 cm"}
  ],
  practicalActivities:[
   {title:"Compare ruler resolutions",description:"Measure the same object using a centimetre ruler and a millimetre ruler. Record the values, compare resolution and discuss which instrument gives more detail."},
   {title:"Determine the density of a regular solid",description:"Measure mass using a balance and dimensions using a ruler or vernier caliper. Calculate volume and density, showing units at every stage."},
   {title:"Determine the volume of an irregular object",description:"Use a measuring cylinder and water displacement. Repeat the reading carefully, avoid trapped air bubbles and explain possible sources of uncertainty."},
   {title:"Investigate reaction-time variation",description:"With teacher supervision, repeat a safe stopwatch timing task. Compare readings, calculate a mean and identify random and systematic errors."}
  ],
  commonMisconceptions:[
   {misconception:"A measurement is only a number.",correction:"A complete physical measurement includes a numerical value and a unit."},
   {misconception:"Mass and weight are interchangeable.",correction:"Mass is measured in kilograms; weight is a gravitational force measured in newtons."},
   {misconception:"Precision and accuracy mean the same thing.",correction:"Precision concerns agreement among repeated readings; accuracy concerns closeness to an accepted value."},
   {misconception:"A more detailed decimal answer is always better.",correction:"The reported precision must be justified by the instrument and measurement method."},
   {misconception:"Distance and displacement are identical.",correction:"Distance is total path length; displacement is the directed change from initial to final position."}
  ],
  questions:questions.map(([q,a,marks,markingPoints])=>({q,a,marks,category:"Measurement and physical quantities",markingPoints,explanation:a})),
  realLifeApplications:[
   "Accurate measurement supports safe construction of buildings, bridges and roads.",
   "Health professionals use calibrated instruments to measure body temperature, mass, time and other quantities.",
   "Farmers and food processors use mass, volume and density measurements to monitor products and mixtures.",
   "Engineers use precise dimensions when designing machine parts and electronic devices.",
   "Weather stations measure temperature, rainfall, pressure and time-dependent changes using standard units."
  ],
  summary:[
   "A physical quantity is expressed as a number and a unit.",
   "SI base units include metre, kilogram, second, ampere, kelvin, mole and candela.",
   "Derived units are formed from base units; speed is m s⁻¹ and density is kg m⁻³.",
   "Prefixes and scientific notation simplify conversions between very large and very small values.",
   "Use rulers, vernier calipers, micrometers, balances and timers with correct technique.",
   "Scalars have magnitude; vectors have magnitude and direction.",
   "Density is mass divided by volume, and measurement quality depends on instrument choice and error control."
  ],
  questionsIntro:"Attempt each question independently. Show the formula, substitution, unit and final answer for calculations. The marking points indicate the expected evidence.",
  seo:{
   title:"Ghana SHS 1 Physics Notes: Measurement, Physical Quantities and SI Units",
   description:"Study Ghana SHS Physics with notes on physical quantities, SI units, scientific notation, measuring instruments, scalars, vectors, density, worked examples and examination questions.",
   keywords:["Ghana SHS Physics notes","SHS 1 Physics measurement","NaCCA Physics resources","SI units and physical quantities","vernier caliper worked examples","micrometer screw gauge","density calculations","scalar and vector quantities","Physics revision Ghana"],
   faq:[
    {question:"What is a physical quantity?",answer:"A physical quantity is a measurable property expressed as a numerical value and a unit."},
    {question:"What are the SI units of length, mass and time?",answer:"The SI units are metre (m), kilogram (kg) and second (s)."},
    {question:"How is density calculated?",answer:"Density is mass divided by volume: ρ = m/V."},
    {question:"What is the difference between a scalar and a vector?",answer:"A scalar has magnitude only; a vector has both magnitude and direction."}
   ]
  }
 };
 list.unshift(chapter);
})();
