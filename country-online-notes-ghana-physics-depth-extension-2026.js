/* CBE Nexus Ghana SHS Physics — measurement and motion depth extension.
   Original supplementary learning content; append-only and idempotent.
   Confirm exact lesson order against the current NaCCA curriculum and school scheme. */
(()=> {
 "use strict";
 const list=window.CBE_COUNTRY_NOTES?.Ghana?.levels?.["SHS Year 1"]?.Physics;
 if(!Array.isArray(list)) return;
 const ch=list.find(x=>x.id==="gh-shs1-physics-measurement-motion-studio");
 if(!ch || ch.ghanaPhysicsDepthExtension2026) return;
 ch.sections.push(
  {heading:"12. Measurement uncertainty, significant figures and error",paragraphs:[
   "A measurement is never perfectly exact. Every instrument has a resolution, which is the smallest change it can display or reliably distinguish. A ruler marked in millimetres has a smaller scale division than a ruler marked only in centimetres. A digital balance displaying 0.01 g has a finer display resolution than one displaying 1 g, although resolution alone does not guarantee accuracy.",
   "Accuracy describes how close a measured value is to an accepted or true value. Precision describes how closely repeated measurements agree with one another. A set of readings can be precise but inaccurate if an instrument has a consistent zero error. Repeating measurements can reduce the effect of random variation, but it does not automatically remove a systematic error.",
   "Random errors cause readings to vary unpredictably, for example because of reaction time or small changes in the position of an object. Systematic errors shift readings consistently in one direction, for example a balance that does not read zero when empty. Parallax occurs when a scale is read from an angle rather than at eye level. Good technique, calibration, zero checks and repeated measurements help improve data quality.",
   "For repeated readings of the same quantity, calculate the mean by adding the readings and dividing by the number of readings. If the readings are 12.4 cm, 12.6 cm and 12.5 cm, the mean is (12.4 + 12.6 + 12.5) ÷ 3 = 12.5 cm. A suspicious reading should be checked against the original observation and the method; do not discard it merely because it differs from the others.",
   "Significant figures communicate the precision of a result. In a multiplication or division, the final answer is commonly rounded to the same number of significant figures as the least precise measured quantity, unless a question specifies another rule. Keep extra digits during intermediate calculations and round only at the end to avoid unnecessary rounding error."
  ],keyTerms:["resolution","accuracy","precision","random error","systematic error","parallax","mean","significant figures"]},
  {heading:"13. Density and measurement calculations",paragraphs:[
   "Density is mass per unit volume. The relationship is density = mass ÷ volume, commonly written ρ = m/V. In SI units, mass is measured in kilograms, volume in cubic metres and density in kilograms per cubic metre (kg m⁻³). In school laboratory work, grams per cubic centimetre (g cm⁻³) may also be used. Always ensure that mass and volume units are compatible before calculating.",
   "Worked example: a metal block has mass 540 g and volume 200 cm³. Density = 540 ÷ 200 = 2.7 g cm⁻³. To convert to SI units, 1 g cm⁻³ = 1000 kg m⁻³, so 2.7 g cm⁻³ = 2700 kg m⁻³. Include the unit in the final answer because a number without a unit does not fully state a physical quantity.",
   "For a regular solid, calculate volume from measured dimensions. A rectangular block has volume V = length × width × height. A cylinder has volume V = πr²h. Measure the dimensions carefully and convert them to consistent units before substitution. If the radius is measured, do not substitute the diameter into the radius position.",
   "For an irregular solid that does not dissolve or react with water, volume can be estimated by displacement. Record the initial water level, fully immerse the object and record the final level. The object's volume equals the increase in water volume. Ensure that trapped air bubbles are removed and that the object is fully submerged without spilling water.",
   "For a liquid, measure a known volume using an appropriate measuring cylinder or pipette and determine its mass using a balance, subtracting the mass of the empty container if necessary. The density is the mass of the liquid divided by its volume. Repeating the procedure and averaging can improve reliability."
  ],keyTerms:["density","mass","volume","displacement method","SI unit","unit conversion"]},
  {heading:"14. Motion calculations and interpreting graphs",paragraphs:[
   "Motion is described by quantities such as distance, displacement, speed, velocity and acceleration. Distance is the total length of the path travelled and is a scalar. Displacement is the directed change in position from the starting point to the finishing point and is a vector. Speed is distance travelled per unit time; velocity is displacement per unit time and includes direction.",
   "Average speed = total distance ÷ total time. Average velocity = displacement ÷ time taken. Acceleration is the rate of change of velocity: a = (v − u)/t, where u is initial velocity, v is final velocity and t is the time interval. A negative acceleration value indicates acceleration opposite to the chosen positive direction; it does not always mean that an object is slowing down.",
   "Worked example: a cyclist increases velocity from 4 m s⁻¹ to 16 m s⁻¹ in 6 s. Acceleration = (16 − 4) ÷ 6 = 2 m s⁻². If the cyclist then travels at a constant velocity of 16 m s⁻¹ for 10 s, the distance during that interval is 16 × 10 = 160 m.",
   "A distance-time graph shows how distance changes with time. Its gradient represents speed. A horizontal section means distance is not changing, so the object is at rest relative to the chosen reference point. A steeper straight line represents a greater constant speed. A curved line indicates changing speed because the gradient changes.",
   "A velocity-time graph gives further information. Its gradient represents acceleration. The signed area between the graph and the time axis represents displacement. If velocity is positive, the area contributes positive displacement; if velocity is negative, the area contributes negative displacement. The total distance travelled is found by adding the magnitudes of the areas, not by using their signed sum.",
   "For a straight-line velocity-time graph, displacement can often be calculated using the area of a rectangle or triangle. If velocity rises uniformly from 0 to 12 m s⁻¹ over 5 s, the triangular area is ½ × 5 × 12 = 30 m. If the graph then remains at 12 m s⁻¹ for 4 s, the rectangular area is 4 × 12 = 48 m. Total displacement in the positive direction is 78 m."
  ],keyTerms:["average speed","average velocity","acceleration","gradient","distance-time graph","velocity-time graph","displacement"]},
  {heading:"15. Scalars, vectors and resolving directions",paragraphs:[
   "A scalar quantity has magnitude only, while a vector has both magnitude and direction. Examples of scalars include distance, speed, mass, time, temperature and energy. Examples of vectors include displacement, velocity, acceleration and force. The distinction matters because vectors in different directions cannot always be combined by ordinary addition of magnitudes.",
   "For vectors along one straight line, choose a positive direction and assign signs consistently. If east is positive, a displacement of 8 m east is +8 m and a displacement of 3 m west is −3 m. The resultant displacement is +8 + (−3) = +5 m, meaning 5 m east. The total distance travelled, however, is 8 + 3 = 11 m.",
   "For two perpendicular components, the magnitude of the resultant can be calculated using Pythagoras' theorem: R = √(x² + y²). If a learner walks 3 m east and then 4 m north, the displacement magnitude is √(3² + 4²) = 5 m. Its direction can be described as north of east; tan θ = 4/3, so θ is approximately 53° north of east.",
   "A vector diagram should use a stated scale, arrows and clear labels. Draw vectors head-to-tail when adding them graphically. The resultant runs from the tail of the first vector to the head of the final vector. A scale drawing gives an estimate, while calculation may give a more precise value.",
   "Always distinguish resultant displacement from total distance. In the 3 m east and 4 m north example, the path distance is 7 m but the displacement magnitude is 5 m. They answer different questions and should not be interchanged."
  ],keyTerms:["scalar","vector","resultant","component","direction","Pythagoras' theorem"]},
  {heading:"16. Designing a fair investigation of motion",paragraphs:[
   "A motion investigation should begin with a focused question, such as how the acceleration of a trolley depends on the pulling force when the total mass is kept constant. The independent variable is the quantity deliberately changed. The dependent variable is the measured response. Control variables are factors kept constant to make the comparison fair.",
   "For a trolley investigation, possible apparatus includes a trolley, runway, pulley, string, masses, balance and light gates or a ticker timer. Measure the total mass and keep it constant if the aim is to investigate the effect of force. Change the pulling force in measured steps and record the acceleration for each trial. Repeat readings and calculate a mean where appropriate.",
   "If using light gates, record the time taken for a card of known length to pass through the gate. Speed can be estimated from card length divided by the blocking time. With two gates, the change in speed and time interval can be used to estimate acceleration. Ensure that the card length is measured accurately and the gates are aligned.",
   "A results table should have a clear heading for each quantity and its unit, for example force / N and acceleration / m s⁻². Plot the independent variable on the horizontal axis and the dependent variable on the vertical axis unless the investigation or question specifies otherwise. Use a suitable scale, label axes, plot points carefully and draw a best-fit line or curve.",
   "Evaluate the method by considering measurement resolution, friction, timing uncertainty, alignment, consistency of release and the number of repeats. Suggest improvements that directly address the limitation, such as using light gates instead of a hand stopwatch to reduce reaction-time error. A conclusion should describe the trend and use numerical evidence from the results."
  ],keyTerms:["independent variable","dependent variable","control variable","light gate","best-fit line","reliability","evaluation"]}
 );
 const extra=[
  ["A block has mass 540 g and volume 200 cm³. Calculate its density.","Density = mass ÷ volume = 540 ÷ 200 = 2.7 g cm⁻³.",3,["Correct formula (1); substitution (1); 2.7 g cm⁻³ (1)."]],
  ["A cyclist travels 150 m in 12 s. Calculate the average speed.","Average speed = distance ÷ time = 150 ÷ 12 = 12.5 m s⁻¹.",3,["Correct formula (1); substitution (1); 12.5 m s⁻¹ (1)."]],
  ["A car changes velocity from 5 m s⁻¹ to 25 m s⁻¹ in 4 s. Calculate its acceleration.","a = (v − u) ÷ t = (25 − 5) ÷ 4 = 5 m s⁻².",3,["Correct relationship (1); substitution (1); 5 m s⁻² (1)."]],
  ["A velocity-time graph shows uniform acceleration from 0 to 12 m s⁻¹ in 5 s. Calculate the displacement.","Displacement = area under graph = ½ × base × height = ½ × 5 × 12 = 30 m.",3,["Recognises triangular area (1); correct substitution (1); 30 m (1)."]],
  ["A learner walks 3 m east and then 4 m north. Calculate the magnitude of displacement and state the total distance.","Displacement = √(3² + 4²) = 5 m. Total distance = 3 + 4 = 7 m.",4,["Pythagoras relationship (1); displacement 5 m (1); distance method (1); 7 m (1)."]],
  ["Three repeated measurements are 12.4 cm, 12.6 cm and 12.5 cm. Calculate the mean.","Mean = (12.4 + 12.6 + 12.5) ÷ 3 = 12.5 cm.",2,["Correct addition/division (1); 12.5 cm (1)."]],
  ["Distinguish accuracy from precision and give one cause of systematic error.","Accuracy is closeness to an accepted value; precision is closeness among repeated readings. A zero error or uncalibrated instrument can cause systematic error.",3,["Accuracy (1); precision (1); valid systematic error (1)."]],
  ["A rectangular block measures 5 cm by 4 cm by 2 cm and has mass 160 g. Calculate its density.","Volume = 5 × 4 × 2 = 40 cm³. Density = 160 ÷ 40 = 4 g cm⁻³.",4,["Volume formula and result (2); density formula and result with unit (2)."]]
 ];
 extra.forEach(([q,a,marks,markingPoints])=>{
  if(!ch.questions.some(x=>x.q===q)) ch.questions.push({q,a,marks,category:"Measurement, calculations and motion graphs",markingPoints,explanation:a});
 });
 ch.objectives.push("Evaluate measurement uncertainty, resolution, accuracy, precision and significant figures.");
 ch.objectives.push("Calculate density using regular-solid dimensions and liquid or solid displacement measurements.");
 ch.objectives.push("Calculate acceleration and displacement from motion data and velocity-time graphs.");
 ch.objectives.push("Resolve simple perpendicular vectors and distinguish distance from displacement.");
 ch.objectives.push("Design, present and evaluate a fair investigation of motion using graphs and repeated measurements.");
 ch.curriculumContext += " Depth extension adds measurement uncertainty, density calculations, motion graph areas and gradients, vector resultants, and experimental design. Original supplementary material; check current NaCCA syllabus indicators and school scheme.";
 ch.seo=ch.seo||{};
 ch.seo.keywords=[...(ch.seo.keywords||[]),"Ghana SHS Physics density calculations","measurement uncertainty accuracy precision Physics","velocity time graph area displacement worked examples","acceleration calculations SHS Physics","scalar and vector resultant calculations","NaCCA Ghana SHS Physics practical investigations"];
 ch.ghanaPhysicsDepthExtension2026=true;
})();
