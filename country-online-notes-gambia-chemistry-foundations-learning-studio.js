(()=>{"use strict";
const level=window.CBE_COUNTRY_NOTES?.["The Gambia"]?.levels?.["Senior Secondary Year 1"];
if(!level)return;
const list=level.Chemistry||(level.Chemistry=[]);
if(list.some(x=>x.id==="gm-ss1-chemistry-matter-atomic-structure-studio"))return;
const chapter={
id:"gm-ss1-chemistry-matter-atomic-structure-studio",
title:"Matter, Atomic Structure and the Periodic Table",
level:"Senior Secondary Year 1",
subject:"Chemistry",
country:"The Gambia",
curriculumContext:"Supplementary Senior Secondary Year 1 Chemistry resource for The Gambia. Use alongside the current MOBSE-approved scheme of work and the applicable WAEC subject syllabus. The precise official topic order and current assessment specification should be checked with the school and examination authority; this chapter is not an official government publication.",
objectives:[
"Describe matter in terms of particles and distinguish elements, compounds and mixtures.",
"Explain changes of state using particle motion and energy transfer.",
"Describe the structure of atoms using protons, neutrons and electrons.",
"Interpret atomic number, mass number, isotopes and simple electronic arrangements.",
"Use the periodic table to identify groups, periods and broad chemical families.",
"Plan safe investigations and record measurements, observations and conclusions."
],
sections:[
{heading:"1. Chemistry and the study of matter",paragraphs:[
"Chemistry is the study of the composition, structure, properties and transformations of matter. Matter is anything that has mass and occupies space. Air, water, soil, metals, food, medicines and the materials used to build homes are all forms of matter. Chemical knowledge helps explain water treatment, food preservation, agriculture, construction, energy production and environmental protection.",
"An observation is information obtained using the senses or measuring instruments. A conclusion is an explanation supported by observations and scientific reasoning. For example, bubbles produced when an acid reacts with a carbonate are observations; identifying the gas as carbon dioxide requires a suitable test, such as passing it through limewater.",
"Chemistry distinguishes physical properties from chemical properties. Density, melting point, boiling point, colour and electrical conductivity can be measured without changing a substance into a different substance. Flammability, reaction with acids and tendency to corrode describe chemical behaviour because they concern how a substance reacts to form other substances.",
"Use SI units wherever possible. Mass is measured in kilograms (kg) or grams (g), volume in cubic metres (m³), cubic centimetres (cm³) or litres (L), temperature in kelvin (K) or degrees Celsius (°C), and time in seconds (s). In school laboratories, a balance commonly records grams and a measuring cylinder records millilitres. Remember that 1 mL = 1 cm³ and 1000 mL = 1 L.",
"Good scientific work records the quantity, value and unit. Writing 25 without a unit is incomplete if the reader cannot tell whether it means 25 g, 25 cm³ or 25 °C. Read scales at eye level to reduce parallax error, use an instrument with a suitable range and resolution, and repeat measurements when appropriate."
]},
{heading:"2. The particle model and states of matter",paragraphs:[
"The particle model explains matter as tiny particles in continuous motion. In a solid, particles are close together in an ordered or fixed arrangement and vibrate about positions. A solid has a definite shape and volume. In a liquid, particles remain close but are able to move past one another; a liquid has a definite volume but takes the shape of its container. In a gas, particles are far apart, move rapidly and randomly, and spread to fill the available container.",
"Heating generally increases the average kinetic energy of particles. In a solid, stronger vibration can lead to melting. In a liquid, particles gain enough energy to escape into the gas state through evaporation or boiling. Cooling removes energy: gas particles may condense to a liquid and liquid particles may freeze to a solid.",
"Melting occurs at the melting point of a pure substance. Boiling occurs throughout a liquid at its boiling point, when its vapour pressure equals the external pressure. Evaporation can occur at the surface below the boiling point and is faster at higher temperature, with greater exposed surface area and increased air movement. Evaporation causes cooling because the more energetic particles are more likely to escape.",
"During a change of state, the temperature of a pure substance remains constant while energy is used to overcome or form attractions between particles. This energy is called latent heat. A heating curve can therefore contain a horizontal section during melting or boiling even though energy continues to be supplied.",
"Diffusion is the net movement of particles from a region of higher concentration to a region of lower concentration due to random motion. It occurs in gases and liquids. A drop of food colouring spreads through still water because dye particles move randomly and become more evenly distributed. Diffusion is generally faster at higher temperature because particles move more rapidly."
]},
{heading:"3. Elements, compounds and mixtures",paragraphs:[
"An element is a pure substance made of only one type of atom. Examples include oxygen, carbon, iron, copper, sodium and chlorine. An element cannot be broken down into simpler substances by ordinary chemical methods. Each element is represented by a chemical symbol, such as H for hydrogen, O for oxygen, Na for sodium, Fe for iron and Cu for copper.",
"A compound contains atoms of two or more different elements chemically bonded in a fixed ratio. Water, H₂O, contains hydrogen and oxygen atoms in a 2:1 ratio. Carbon dioxide, CO₂, contains carbon and oxygen in a 1:2 ratio. Sodium chloride, NaCl, contains sodium and chloride ions in a 1:1 ratio. A compound has properties that differ from those of its constituent elements.",
"A mixture contains two or more substances physically combined, not chemically bonded in a fixed ratio. Air is a mixture of gases; seawater is a mixture of water and dissolved salts; soil contains mineral particles, organic matter, water and air. The composition of a mixture can vary, and its components may often be separated by physical methods.",
"Mixtures can be homogeneous or heterogeneous. A homogeneous mixture has uniform composition throughout, such as a well-prepared salt solution. A heterogeneous mixture is not uniform throughout, such as sand mixed with iron filings or oil mixed with water.",
"Physical separation methods use differences in physical properties. Filtration separates an insoluble solid from a liquid. Evaporation can recover a dissolved solid. Crystallisation produces crystals from a concentrated solution. Simple distillation can recover a solvent from a solution. Fractional distillation separates miscible liquids with different boiling points. Separating funnels separate immiscible liquids of different densities. Chromatography separates dissolved substances according to their different attractions to the stationary and mobile phases.",
"Choosing a method requires identifying the mixture and the property that differs. Sand and water can be filtered because sand is insoluble. Salt dissolved in water cannot be removed by ordinary filtration because dissolved ions pass through filter paper; evaporation or crystallisation is more suitable."
]},
{heading:"4. Atomic structure: protons, neutrons and electrons",paragraphs:[
"An atom is the smallest particle of an element that retains the chemical identity of that element. An atom has a tiny, dense nucleus containing positively charged protons and neutral neutrons. Negatively charged electrons occupy regions around the nucleus called shells or energy levels in the simplified school model.",
"A proton has relative charge +1 and relative mass approximately 1. A neutron has relative charge 0 and relative mass approximately 1. An electron has relative charge −1 and a much smaller relative mass, approximately 1/1836 of a proton. Nearly all the mass of an atom is concentrated in its nucleus.",
"The atomic number, Z, is the number of protons in the nucleus. It identifies the element. In a neutral atom, the number of electrons equals the number of protons. The mass number, A, is the total number of protons and neutrons. Therefore: number of neutrons = mass number − atomic number.",
"Nuclide notation places the mass number at the upper left and atomic number at the lower left of the element symbol: ²³₁₁Na. This sodium atom has 11 protons, 12 neutrons and, if neutral, 11 electrons. The calculation is 23 − 11 = 12 neutrons.",
"Ions form when atoms or groups of atoms gain or lose electrons. A positive ion (cation) forms when electrons are lost; a negative ion (anion) forms when electrons are gained. A sodium atom loses one electron to form Na⁺. A chlorine atom gains one electron to form Cl⁻. The nucleus does not change during ordinary ion formation, so the proton number remains the same.",
"Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons. They have the same atomic number but different mass numbers. For example, carbon-12 and carbon-14 each contain six protons, but have six and eight neutrons respectively. Isotopes usually have similar chemical behaviour because they have the same electron arrangement, although their nuclear properties differ."
]},
{heading:"5. Electronic arrangement and the periodic table",paragraphs:[
"Electrons occupy shells around the nucleus. For the first twenty elements, a simple introductory shell model commonly fills the first shell with up to 2 electrons, the second with up to 8 and the third with up to 8 before the fourth begins. This is a simplified model for introductory work; more advanced chemistry uses subshells and orbitals.",
"A neutral atom with atomic number 8 has eight electrons. Its simple electronic arrangement is 2,6. A neutral atom with atomic number 12 has twelve electrons and arrangement 2,8,2. The outer-shell electrons are called valence electrons and strongly influence how an atom reacts and bonds.",
"The periodic table arranges elements in order of increasing atomic number. Horizontal rows are periods and vertical columns are groups. For main-group elements, the period indicates the number of occupied electron shells in the simple model, while the group helps indicate the number of outer-shell electrons. Elements in the same group often show similar chemical properties.",
"Group 1 elements are alkali metals. They have one outer-shell electron and commonly form +1 ions. Their reactivity generally increases down the group because the outer electron is farther from the nucleus and is more easily lost. They react with water to form alkaline hydroxides and hydrogen gas; these reactions can be vigorous and should only be demonstrated by trained staff using approved safety procedures.",
"Group 17 elements are halogens. They have seven outer-shell electrons and commonly form −1 ions in ionic compounds. They exist as diatomic molecules, such as Cl₂. Their reactivity generally decreases down the group. Group 18 elements are noble gases; they have full outer shells (helium has two electrons) and are relatively unreactive under ordinary conditions.",
"Metals are generally good conductors of heat and electricity, malleable and ductile, and tend to form positive ions. Many non-metals are poor conductors, are brittle when solid and tend to gain or share electrons. These are useful trends rather than absolute rules: graphite, a form of carbon, conducts electricity, and some metals are brittle under particular conditions.",
"The periodic table is useful for predicting broad chemical behaviour, but predictions should be checked against experimental evidence. Position in a group can suggest likely ion charge and reactivity; it does not replace balanced equations, careful observation or safe practical work."
]},
{heading:"6. Chemical formulae, valency and simple equations",paragraphs:[
"A chemical formula shows the elements present and the relative number of atoms or ions in a substance. H₂O has two hydrogen atoms for every oxygen atom in a molecule. CO₂ has one carbon atom and two oxygen atoms. MgCl₂ represents one magnesium ion for every two chloride ions in the ionic compound.",
"Valency is a traditional introductory term describing combining capacity. In simple ionic compounds, use the charges of ions to construct a neutral formula. Magnesium forms Mg²⁺ and chloride forms Cl⁻, so two chloride ions are needed to balance one magnesium ion: MgCl₂. Aluminium forms Al³⁺ and oxide is O²⁻; the smallest balanced ratio is two aluminium ions to three oxide ions, giving Al₂O₃.",
"A chemical reaction rearranges atoms to form new substances. A word equation names the reactants and products. For example: magnesium + oxygen → magnesium oxide. A symbol equation uses formulae: 2Mg + O₂ → 2MgO. The equation is balanced because there are two magnesium atoms and two oxygen atoms on each side.",
"The law of conservation of mass states that atoms are not created or destroyed in an ordinary chemical reaction. In a closed system, total mass of reactants equals total mass of products. Balancing an equation changes coefficients placed before formulae; it must never change the small numbers within a chemical formula.",
"To balance a simple equation, first write correct formulae, count each type of atom on both sides, add coefficients to make the counts equal, and check the final equation. For example, H₂ + O₂ → H₂O becomes 2H₂ + O₂ → 2H₂O. There are four hydrogen atoms and two oxygen atoms on each side."
]},
{heading:"7. Laboratory skills, safety and scientific reporting",paragraphs:[
"Before a practical activity, read the instructions, identify hazards, choose suitable protective equipment and understand how waste will be handled. Wear eye protection when instructed, tie back long hair, keep chemicals away from food and drink, never taste chemicals, and never smell a substance directly. Waft vapour towards the nose only when a teacher specifically instructs you to do so.",
"Read chemical labels carefully. Use the smallest practical quantity, keep reagent bottles closed, never return unused chemicals to stock bottles, and report spills or breakages immediately. Acids and alkalis can cause burns; if a chemical contacts skin or eyes, follow the laboratory emergency procedure and alert the teacher immediately.",
"Heating should be carried out using approved equipment and with a clear work area. Point test tubes away from people, use holders or tongs for hot apparatus, and allow hot glassware to cool. Do not heat a sealed container. Only a trained teacher should demonstrate reactions involving highly reactive metals, concentrated acids or hazardous gases.",
"A good practical report includes a clear title, aim, apparatus and materials, method, observations or results, a conclusion linked to the evidence, and relevant precautions or sources of error. Tables should have headings and units. Graphs should have labelled axes, sensible scales and plotted points. Do not invent results; record what was actually observed.",
"An experiment should change one independent variable at a time while keeping relevant control variables constant. Repeat measurements when possible and calculate a mean if results are reasonably consistent. An anomalous result should be checked and explained rather than silently removed."
]}
],
workedExamples:[
{title:"Worked example 1: Counting subatomic particles",problem:"A neutral atom is represented by ²⁷₁₃Al. Determine the number of protons, neutrons and electrons.",solution:["Atomic number = 13, so protons = 13.","A neutral atom has equal numbers of protons and electrons, so electrons = 13.","Neutrons = mass number − atomic number = 27 − 13 = 14."],answer:"13 protons, 14 neutrons and 13 electrons."},
{title:"Worked example 2: Percentage composition of a mixture",problem:"A 40.0 g sample of soil contains 10.0 g of material soluble in water. Calculate the percentage by mass that is soluble.",solution:["Percentage by mass = (mass of soluble material ÷ total mass) × 100%.","= (10.0 ÷ 40.0) × 100%.","= 25.0%."],answer:"25.0% of the sample is soluble material."},
{title:"Worked example 3: Density",problem:"A metal block has a mass of 156 g and a volume of 20.0 cm³. Calculate its density.",solution:["Density = mass ÷ volume.","= 156 g ÷ 20.0 cm³.","= 7.80 g cm⁻³."],answer:"7.80 g cm⁻³."},
{title:"Worked example 4: Balancing a chemical equation",problem:"Balance the reaction between aluminium and oxygen to form aluminium oxide: Al + O₂ → Al₂O₃.",solution:["The product contains 2 Al and 3 O atoms. Choose 2Al₂O₃ to make 4 Al and 6 O atoms on the product side.","Place 3 before O₂ to give 6 oxygen atoms on the reactant side.","Place 4 before Al to give 4 aluminium atoms."],answer:"4Al + 3O₂ → 2Al₂O₃."},
{title:"Worked example 5: Mean measurement",problem:"A learner records the following times for a repeated observation: 12.1 s, 11.9 s and 12.0 s. Calculate the mean time.",solution:["Mean = (12.1 + 11.9 + 12.0) ÷ 3.","= 36.0 ÷ 3.","= 12.0 s."],answer:"Mean time = 12.0 s."}
],
practicalActivities:[
{title:"Investigating diffusion in water",aim:"Observe how a coloured substance spreads through water.",method:["Place still water in a clear beaker.","With teacher approval, add one small drop of food colouring without stirring.","Observe and record the spread at regular time intervals.","Repeat with water at a safely prepared warmer temperature, keeping volume and drop size similar."],expected:"The colour spreads through the water. It generally spreads faster in warmer water because particles move more rapidly.",safety:"Use food colouring only; do not taste solutions. Handle warm water carefully."},
{title:"Separating a mixture of sand and salt",aim:"Use differences in solubility and particle size to separate two solids.",method:["Add the mixture to a beaker and add a small amount of water.","Stir to dissolve the salt.","Filter the mixture; sand remains as residue and salt solution passes through.","Evaporate some water gently under teacher supervision, then allow the concentrated solution to crystallise."],expected:"Sand is separated by filtration; salt is recovered by crystallisation.",safety:"Do not heat to dryness unless specifically instructed. Use eye protection and handle hot apparatus with care."},
{title:"Comparing melting and dissolving",aim:"Distinguish a change of state from dissolving.",method:["Observe an ice cube melting in a suitable container.","Separately stir a small amount of salt into water.","Record whether a new substance is indicated and whether the process can be reversed by a physical method."],expected:"Melting changes solid water to liquid water; dissolving forms a salt solution. Salt can be recovered by evaporation or crystallisation.",safety:"Keep the work area dry and do not taste materials."},
{title:"Testing electrical conductivity safely",aim:"Compare conductivity of selected materials or solutions using a teacher-approved low-voltage circuit.",method:["Use only a low-voltage school conductivity apparatus.","Test a dry plastic strip, a metal sample and distilled water as directed.","Rinse and dry probes between tests; record whether the indicator responds.","If instructed, compare a dilute salt solution with distilled water."],expected:"Metals conduct because they contain mobile electrons. A salt solution conducts because it contains mobile ions; solid ionic crystals do not conduct in the same way.",safety:"Never use mains electricity. Do not test unknown chemicals or household sockets."}
],
questions:[
{q:"Define matter and give two examples.",a:"Matter is anything that has mass and occupies space; examples include air, water, soil or iron.",marks:3,category:"Recall",markingPoints:["Defines matter in terms of mass and space (1)","First suitable example (1)","Second suitable example (1)"]},
{q:"State two differences between a solid and a gas using the particle model.",a:"Solid particles are close together and vibrate about fixed positions; gas particles are far apart and move rapidly and randomly. A solid has a fixed shape while a gas fills its container.",marks:4,category:"Understanding"},
{q:"Explain why the smell of perfume can spread across a room.",a:"Perfume vapour particles move randomly and diffuse from a region of higher concentration near the source to regions of lower concentration.",marks:3,category:"Application"},
{q:"Distinguish an element, a compound and a mixture, giving one example of each.",a:"An element contains one type of atom (e.g. copper); a compound contains different elements chemically bonded in a fixed ratio (e.g. water); a mixture contains substances physically combined in variable proportions (e.g. air).",marks:6,category:"Understanding"},
{q:"A sample contains sand and dissolved sodium chloride. Describe how you would obtain both substances separately.",a:"Add water if needed, filter to collect sand as residue, wash and dry the sand, then evaporate or crystallise the filtrate to recover sodium chloride.",marks:5,category:"Practical"},
{q:"State the relative charge and relative mass of a proton, neutron and electron.",a:"Proton: charge +1, mass 1; neutron: charge 0, mass 1; electron: charge −1, mass approximately 1/1836.",marks:6,category:"Recall"},
{q:"An atom has atomic number 17 and mass number 35. Calculate its number of protons, neutrons and electrons if it is neutral.",a:"Protons = 17; electrons = 17; neutrons = 35 − 17 = 18.",marks:4,category:"Calculation"},
{q:"Explain what is meant by isotopes.",a:"Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons and therefore different mass numbers.",marks:3,category:"Understanding"},
{q:"An element has electronic arrangement 2,8,1. State its atomic number and likely group in the simplified main-group arrangement.",a:"It has 11 electrons and, if neutral, atomic number 11. It has one outer-shell electron and is in Group 1.",marks:3,category:"Application"},
{q:"Explain why elements in the same group often have similar chemical properties.",a:"They have the same number of outer-shell electrons in the main-group model, leading to similar patterns of electron loss, gain or sharing.",marks:3,category:"Understanding"},
{q:"Write the formula of the compound formed between Mg²⁺ and Cl⁻ ions. Explain your answer.",a:"MgCl₂. One Mg²⁺ requires two Cl⁻ ions to balance the total charge to zero.",marks:3,category:"Application"},
{q:"Balance the equation: N₂ + H₂ → NH₃.",a:"N₂ + 3H₂ → 2NH₃.",marks:2,category:"Calculation"},
{q:"A liquid has a mass of 54 g and a volume of 60 cm³. Calculate its density.",a:"Density = mass ÷ volume = 54 ÷ 60 = 0.90 g cm⁻³.",marks:3,category:"Calculation"},
{q:"Give three precautions for safe work when heating substances in a school laboratory.",a:"Any three: wear eye protection; use a holder or tongs; point test tubes away from people; keep flammable materials away; do not heat sealed containers; allow hot apparatus to cool; follow teacher instructions.",marks:3,category:"Practical"},
{q:"A learner obtains 8.2 g, 8.4 g and 8.3 g for three repeated mass measurements. Calculate the mean and state one reason for repeating measurements.",a:"Mean = (8.2 + 8.4 + 8.3) ÷ 3 = 24.9 ÷ 3 = 8.3 g. Repeating improves reliability and helps identify anomalous readings.",marks:4,category:"Data handling"}
],
commonMisconceptions:[
{misconception:"Particles in a solid do not move.",correction:"Solid particles vibrate about fixed positions; they are not stationary."},
{misconception:"A gas has no mass.",correction:"A gas is matter and has mass, even though it may be difficult to see."},
{misconception:"Dissolving always produces a new compound.",correction:"Dissolving is usually a physical process; the solute can often be recovered by evaporation or crystallisation."},
{misconception:"Atomic number is the number of neutrons.",correction:"Atomic number is the number of protons. Neutrons equal mass number minus atomic number."},
{misconception:"Isotopes have different proton numbers.",correction:"Isotopes have the same proton number but different neutron numbers."},
{misconception:"Balancing an equation means changing formula subscripts.",correction:"Only coefficients are changed when balancing; altering a subscript changes the identity of the substance."}
],
realLifeApplications:[
"Water purification: filtration removes suspended particles, while other treatment stages address dissolved substances and microorganisms.",
"Agriculture: understanding elements and compounds helps explain plant nutrients, soil chemistry and responsible fertiliser use.",
"Food and materials: mixtures, solutions and separation methods are used in food processing, salt production and quality control.",
"Metals and construction: knowledge of elements, alloys, corrosion and chemical reactions supports safe selection and maintenance of materials.",
"Environmental protection: chemistry helps investigate water quality, air pollution, waste treatment and the effects of chemical releases."
],
summary:[
"Matter has mass and occupies space; it occurs as solids, liquids and gases.",
"The particle model explains state changes, diffusion and many physical properties.",
"Elements contain one type of atom, compounds contain chemically bonded elements, and mixtures contain physically combined substances.",
"Atoms contain protons, neutrons and electrons; atomic number identifies an element and mass number counts protons plus neutrons.",
"Isotopes have equal proton numbers but different neutron numbers; ions form through electron transfer.",
"The periodic table arranges elements by atomic number; groups and periods reveal useful patterns.",
"Chemical equations must be balanced by changing coefficients, in accordance with conservation of atoms.",
"Safe practical work requires planning, suitable protective equipment, accurate measurement and honest recording."
],
seoTitle:"The Gambia Senior Secondary Year 1 Chemistry Notes: Matter, Atoms and Periodic Table | CBE Nexus",
seoDescription:"Study supplementary The Gambia Senior Secondary Year 1 Chemistry notes on matter, particle theory, elements, compounds, mixtures, atomic structure, isotopes, electronic arrangement and the periodic table, with worked calculations, practical activities and 15 revision questions.",
seoKeywords:["The Gambia Chemistry notes","Gambia Senior Secondary Chemistry","MOBSE Chemistry learning resources","WAEC Chemistry revision","matter and particle theory","atomic structure calculations","isotopes and electronic arrangement","periodic table notes","elements compounds mixtures","Chemistry practical activities"],
aiSearchFAQs:[
{q:"What topics are covered in this The Gambia Senior Secondary Year 1 Chemistry chapter?",a:"It introduces matter and particle theory, states of matter, elements, compounds and mixtures, separation methods, atomic structure, isotopes, electronic arrangement, the periodic table, formulae, equations and laboratory safety."},
{q:"How do you calculate the number of neutrons in an atom?",a:"Subtract the atomic number from the mass number. For example, an atom with mass number 35 and atomic number 17 has 35 − 17 = 18 neutrons."},
{q:"What is the difference between an element, compound and mixture?",a:"An element contains one type of atom; a compound contains different elements chemically bonded in a fixed ratio; a mixture contains substances physically combined and can have variable composition."},
{q:"How can sand and salt be separated?",a:"Dissolve the salt in water, filter to remove sand, then evaporate or crystallise the filtrate to recover the salt."},
{q:"Are these official MOBSE or WAEC notes?",a:"No. They are original supplementary learning notes designed to support study. Learners and teachers should check the current official MOBSE programme and applicable WAEC syllabus for exact topic order and assessment requirements."}
],
chapterNotice:"Supplementary original learning resource. Confirm exact syllabus sequence, depth and assessment requirements with the current MOBSE and applicable WAEC documents."
};
list.unshift(chapter);
})();