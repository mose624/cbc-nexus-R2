/* Namibia NSSCO Grades 10–11 expansion — original CBE Nexus supplementary notes.
   Topic outlines are informed by NIED's public NSSCO subject syllabus index. Always verify the examination-year syllabus and school scheme. */
(()=>{"use strict";
const all=window.CBE_COUNTRY_NOTES||(window.CBE_COUNTRY_NOTES={});
const c=all.Namibia;if(!c)return;
const levels=c.levels||(c.levels={});
const key="NSSCO • Grades 10–11 • Separate subjects";
const level=levels[key]||(levels[key]={});
const source="https://www.nied.edu.na/documents/syllabuses/seniorsecondary/Syllabuses/";
const commonNotice="Original CBE Nexus supplementary learning notes. Not an official NIED or examination-board publication. Topic coverage and sequence must be checked against the current NSSCO syllabus code, examination year and school scheme of work.";
c.curriculumAuthority="National Institute for Educational Development (NIED), Ministry of Education; Directorate of National Examinations and Assessment (DNEA)";
c.curriculumLevel="Namibia Senior Secondary Certificate Ordinary (NSSCO), Grades 10–11. NSSCAS Grade 12 is a separate Advanced Subsidiary qualification.";
c.curriculumSource=source;
c.curriculumExamination="NSSCO subject examinations at the end of Grade 11; confirm current syllabus codes, paper structure and assessment weighting with NIED/DNEA.";
c.languageOfInstruction="English is the language used in many NSSCO subject syllabuses and examinations; Namibia is multilingual and first-/second-language subjects vary. Follow the official subject syllabus and school language policy.";
c.contentNotice=commonNotice;
const q=(question,answer,marks=2,category="Knowledge")=>({q:question,a:answer,marks,category});
const chapter=(id,title,subject,keywords,sections,objectives,examples,questions,activities,faqs,summary,applications)=>({
 id,title,lessons:sections.length,curriculumContext:"Namibia • NSSCO Grades 10–11 • "+subject+" • Ordinary Level",
 curriculumStatus:commonNotice,
 seoTitle:title+" | Namibia NSSCO "+subject+" Notes | CBE Nexus",
 seoDescription:"Namibia NSSCO "+subject+" revision: "+title+". Study clear explanations, worked examples, practice questions and practical applications for Grades 10–11.",
 seoKeywords:keywords,
 sections,objectives,workedExamples:examples,questions,practicalActivities:activities,
 aiSearchFAQs:faqs,summary,realLifeApplications:applications,officialReference:source
});
const additions={
Biology:[
chapter("namibia-nssco-bio-transport","Transport in Plants and Mammals","Biology","Namibia NSSCO Biology transport in plants, xylem, phloem, transpiration, heart, blood vessels, circulation, gas exchange",
[
{heading:"1. Why multicellular organisms need transport systems",paragraphs:["In a small organism, many cells are close to the external environment and diffusion may meet much of the exchange need. In a large multicellular organism, the surface-area-to-volume ratio is smaller and many cells are far from the body surface. Specialised transport systems move materials efficiently.","Plants transport water and mineral ions from roots and distribute sugars and other organic substances from sources to sinks. Mammals transport oxygen, nutrients, hormones and waste products in blood.","A good answer identifies the transported substance, the transport structure and the direction or function of movement."]},
{heading:"2. Water uptake and xylem",paragraphs:["Water enters root hair cells by osmosis when the soil solution has a higher water potential than the cell contents. Mineral ions may enter by active transport where movement is against a concentration gradient.","Xylem vessels conduct water and dissolved mineral ions from roots towards leaves. Mature xylem vessel elements are dead, hollow and strengthened with lignin, providing a continuous pathway and mechanical support.","Water evaporates from moist mesophyll cell surfaces and diffuses out through stomata. This loss is transpiration. Evaporation and diffusion help create a pull that draws water up the xylem in the transpiration stream."]},
{heading:"3. Factors affecting transpiration",paragraphs:["High temperature generally increases evaporation; moving air removes humid air near the leaf; and lower humidity increases the water-vapour gradient. High light intensity may open stomata and increase water loss, depending on plant conditions.","Plants reduce water loss through features such as a waxy cuticle, regulated stomatal opening, reduced leaf area or rolled leaves. Adaptations vary among species and habitats.","In Namibia, water availability can be a major ecological constraint. Do not assume every plant in a dry region uses the same strategy; compare species and microhabitats."]},
{heading:"4. Phloem translocation",paragraphs:["Phloem transports organic solutes, especially sucrose, from sources where sugars are produced or released to sinks where they are used or stored. This movement is called translocation.","A source may be a photosynthesising leaf; a sink may be a growing root, fruit, seed or storage organ. The direction can vary in different sieve tubes and at different times.","Xylem and phloem are not interchangeable: xylem mainly conducts water and mineral ions; phloem transports organic solutes."]},
{heading:"5. Mammalian circulation",paragraphs:["The mammalian heart is a muscular pump with four chambers. The right side pumps deoxygenated blood to the lungs; the left side pumps oxygenated blood to the rest of the body. Valves help prevent backflow.","The pulmonary circulation carries blood between heart and lungs. The systemic circulation carries blood between heart and body tissues. This double circulation keeps oxygenated and deoxygenated blood largely separate and supports efficient delivery.","Arteries carry blood away from the heart, veins carry blood towards the heart and capillaries allow exchange with tissues. Vessel names describe direction relative to the heart, not oxygen content."]},
{heading:"6. Blood and exchange surfaces",paragraphs:["Red blood cells contain haemoglobin, which binds oxygen reversibly. Their biconcave shape provides a large surface-area-to-volume ratio and a short diffusion path. White blood cells defend the body; platelets contribute to clotting; plasma transports dissolved substances.","Capillaries have thin walls and form extensive networks close to cells. Their narrow lumen and slow flow support exchange by diffusion. The lungs have many alveoli, a moist thin surface, rich blood supply and ventilation to maintain concentration gradients.","A gas-exchange surface is efficient when it has a large surface area, thin barrier, good blood supply and a mechanism to maintain a steep concentration gradient."]}
],
["Explain water uptake by roots; describe xylem and phloem functions; interpret transpiration factors; trace double circulation; relate blood and exchange-surface structure to function."],
[{title:"Transpiration rate",working:"If 12 cm of water is taken up in 4 hours, the mean uptake rate is 12 ÷ 4 = 3 cm h⁻¹. In a potometer this estimates water uptake, not transpiration directly; some water may be used or stored by the plant."}],
[
q("State two functions of xylem.", "It transports water and mineral ions and provides mechanical support.",2),
q("Why are root hair cells effective at absorbing water?", "Their long projections provide a large surface area and thin walls give a short pathway for water entry.",2),
q("Define transpiration.", "Loss of water vapour from a plant, mainly through the stomata of leaves.",2),
q("Explain how moving air can increase transpiration.", "It removes humid air around the leaf, maintaining a steep water-vapour concentration gradient.",3,"Application"),
q("Distinguish between xylem and phloem.", "Xylem transports water and mineral ions mainly upwards; phloem translocates organic solutes from sources to sinks.",3),
q("What is a source in translocation?", "A region that releases sugars, often a photosynthesising leaf or a storage organ mobilising reserves.",2),
q("Which side of the heart pumps blood to the lungs?", "The right side, through the pulmonary artery.",1),
q("Why is the wall of the left ventricle thicker than that of the right ventricle?", "It generates higher pressure to pump blood around the systemic circulation.",2),
q("What is the role of valves in the heart?", "They prevent backflow and help maintain one-way blood movement.",2),
q("Give two adaptations of red blood cells for oxygen transport.", "They contain haemoglobin and have a biconcave shape; mature mammalian red cells lack a nucleus, leaving more space for haemoglobin.",2),
q("Why are capillary walls thin?", "A short diffusion distance allows rapid exchange between blood and tissues.",2),
q("State two features of alveoli that make gas exchange efficient.", "Large surface area, thin moist walls, rich capillary supply and ventilation maintain steep gradients.",2)
],
[{title:"Leaf water-loss investigation",description:"Compare water loss from similar leafy shoots under controlled conditions. Cover soil or seal the container opening, keep shoot size similar, and record mass change over time. Do not claim a potometer measures transpiration directly."}],
["What is the difference between transpiration and translocation?","Transpiration is water-vapour loss from a plant; translocation is movement of organic solutes in phloem."],
["Why is mammalian circulation called double circulation?","Blood passes through the heart twice in one complete circuit: heart–lungs–heart and heart–body–heart."],
"Transport systems distribute materials to cells and remove wastes. Plant xylem, phloem and mammalian circulation are adapted to different transport demands.",
["Crop water management; cardiovascular health; plant responses to drought; understanding irrigation and water conservation."]
),
chapter("namibia-nssco-bio-inheritance","Inheritance, Variation and Natural Selection","Biology","Namibia NSSCO Biology inheritance, genes, chromosomes, alleles, meiosis, variation, genetic diagrams, natural selection, evolution",
[
{heading:"1. DNA, genes and chromosomes",paragraphs:["DNA is the molecule that carries inherited information. A gene is a section of DNA associated with a functional product or characteristic. Genes are located at positions called loci on chromosomes.","In sexually reproducing organisms, offspring receive genetic material from two parents. Different versions of a gene are alleles. The combination of alleles contributes to an organism's genotype; observable characteristics form its phenotype, which may also be influenced by environment.","Use the terms accurately: a gene is not the same as an allele, and genotype is not the same as phenotype."]},
{heading:"2. Mitosis and meiosis",paragraphs:["Mitosis produces genetically similar daughter cells for growth, repair and asexual reproduction. The chromosome number is maintained in the daughter cells.","Meiosis produces haploid gametes and reduces chromosome number by half. It also generates genetic variation through processes such as independent assortment and crossing over.","At fertilisation, two haploid gametes fuse to restore the diploid chromosome number. This maintains chromosome number across generations in a species with sexual reproduction."]},
{heading:"3. Dominant and recessive alleles",paragraphs:["A dominant allele is expressed in the phenotype of a heterozygote in a simple complete-dominance model. A recessive allele is expressed only when no dominant allele is present at that gene locus.","A homozygous organism has two identical alleles at a locus; a heterozygous organism has two different alleles. Use capital and lower-case symbols consistently, defining the allele represented by each symbol.","Dominance does not mean that an allele is more common, stronger or better. It describes an expression relationship in a particular genetic model."]},
{heading:"4. Genetic crosses and probability",paragraphs:["A genetic diagram shows parental genotypes, possible gametes and offspring genotypes. A Punnett square organises combinations but does not guarantee the exact proportions in a small family.","For a cross Aa × Aa, the expected genotype ratio is 1 AA : 2 Aa : 1 aa. If A is completely dominant, the expected phenotype ratio is 3 dominant : 1 recessive.","Probability predictions describe expected outcomes over many events. Actual offspring numbers can differ by chance, especially when the number of offspring is small."]},
{heading:"5. Variation and its causes",paragraphs:["Continuous variation shows a range of values, often influenced by many genes and environmental factors. Discontinuous variation falls into distinct categories and is often controlled by fewer genes, though real traits can be complex.","Genetic variation arises through mutation and the reshuffling of alleles during meiosis and fertilisation. Environmental factors such as nutrition, climate and activity can also influence phenotype.","A fair comparison of variation requires a clearly defined characteristic, consistent measurement and a suitable sample. Avoid assumptions about individuals based on group averages."]},
{heading:"6. Natural selection and evolution",paragraphs:["Natural selection occurs when individuals in a population vary, some variation is inherited, and individuals with characteristics that improve reproductive success leave more offspring under particular environmental conditions.","Over generations, advantageous inherited alleles may become more common. Populations evolve; individual organisms do not evolve because they decide to adapt during their lifetimes.","Environmental change can alter which characteristics are advantageous. In Namibia, examples for discussion may include drought tolerance in plants or adaptations of organisms to particular habitats, but evidence is needed before assigning a specific selective explanation."]}
],
["Define gene, allele, genotype and phenotype; distinguish mitosis from meiosis; construct monohybrid genetic diagrams; explain sources of variation and natural selection."],
[{title:"Monohybrid cross",working:"Cross two heterozygotes Aa × Aa. Gametes from each parent are A and a. Offspring: AA, Aa, Aa, aa. Genotype ratio 1:2:1; if A is completely dominant, phenotype ratio 3:1."}],
[
q("Define an allele.", "An alternative form of a gene found at the same locus on homologous chromosomes.",2),
q("Distinguish genotype from phenotype.", "Genotype is the allele combination; phenotype is the observable characteristic produced by genotype and environmental influences.",2),
q("State one role of mitosis.", "Growth, tissue repair or asexual reproduction while maintaining chromosome number.",1),
q("Why does meiosis reduce chromosome number?", "It produces haploid gametes so fertilisation restores the diploid number.",2),
q("What is a heterozygous genotype?", "A genotype containing two different alleles at a gene locus.",1),
q("For Aa × Aa, state the expected genotype ratio.", "1 AA : 2 Aa : 1 aa.",2),
q("If A is completely dominant, what is the expected phenotype ratio for Aa × Aa?", "3 dominant : 1 recessive.",2),
q("Does a dominant allele have to be common in a population? Explain.", "No. Dominance describes expression in a heterozygote, not how frequent an allele is.",2),
q("Give two sources of genetic variation.", "Mutation and allele reshuffling during meiosis/fertilisation.",2),
q("Distinguish continuous and discontinuous variation.", "Continuous variation shows a range; discontinuous variation falls into distinct categories.",2),
q("What is natural selection?", "Differential survival and reproduction of individuals with heritable variations in a particular environment.",3),
q("Why do populations, rather than individuals, evolve?", "Evolution is a change in inherited allele frequencies across generations; an individual's inherited genotype does not change through evolutionary selection.",2)
],
[{title:"Class simulation of inheritance",description:"Use coloured counters to model gamete combinations for a simple monohybrid cross. Repeat many trials and compare observed frequencies with predicted probabilities."}],
["What is the expected phenotype ratio from a simple heterozygous monohybrid cross?","With complete dominance, Aa × Aa gives an expected 3:1 dominant-to-recessive phenotype ratio."],
["How does natural selection change a population?","Heritable variants associated with greater reproductive success can increase in frequency over successive generations."],
"Inheritance explains how genetic information passes between generations. Meiosis, mutation and fertilisation create variation; natural selection can change allele frequencies over time.",
["Selective breeding; genetic counselling principles; conservation genetics; understanding adaptation to changing environments."]
)
],
Chemistry:[
chapter("namibia-nssco-chem-bonding","Chemical Bonding, Structure and Properties","Chemistry","Namibia NSSCO Chemistry chemical bonding, ionic, covalent, metallic bonding, giant structures, intermolecular forces, properties",
[
{heading:"1. Why atoms form bonds",paragraphs:["Atoms form chemical bonds through interactions involving their outer electrons. Bonding can produce more stable arrangements. The main models introduced at this level are ionic, covalent and metallic bonding.","Ionic bonding involves electrostatic attraction between oppositely charged ions. Covalent bonding involves shared pairs of electrons between atoms. Metallic bonding involves attraction between positive metal ions and delocalised electrons.","Use dot-and-cross diagrams to show outer electrons and electron transfer or sharing. A diagram should include a key if symbols from different atoms are used."]},
{heading:"2. Ionic bonding and giant ionic lattices",paragraphs:["A metal atom may lose electrons to form a positive ion; a non-metal atom may gain electrons to form a negative ion. The oppositely charged ions attract strongly in all directions, forming a giant ionic lattice.","Ionic compounds generally have high melting and boiling points because considerable energy is required to overcome strong electrostatic attractions. They conduct electricity when molten or dissolved in water because ions can move, but not when solid because ions are fixed in place.","The formula of an ionic compound represents the simplest ratio of ions that gives an overall neutral substance. It does not represent a separate molecule."]},
{heading:"3. Covalent bonding and molecular substances",paragraphs:["A covalent bond is a shared pair of electrons between atoms. Simple molecular substances contain discrete molecules with strong covalent bonds within each molecule and weaker intermolecular attractions between molecules.","Many simple molecular substances have relatively low melting and boiling points because intermolecular forces are overcome during a change of state. The covalent bonds inside the molecules are not usually broken during melting or boiling.","Some covalent substances form giant networks, such as diamond and silicon dioxide. These have many strong covalent bonds throughout the structure and generally high melting points."]},
{heading:"4. Metallic bonding",paragraphs:["Metals can be modelled as a lattice of positive ions surrounded by delocalised electrons. Electrostatic attraction between the ions and mobile electrons holds the structure together.","Delocalised electrons can move through the structure and carry charge, explaining electrical conductivity. Layers of metal ions can slide while metallic bonding remains, helping explain malleability and ductility.","Properties depend on structure and bonding; avoid saying that all metals have identical hardness, density or melting point."]},
{heading:"5. Structure-property relationships",paragraphs:["A substance's macroscopic properties can be explained by the particles present, how they are arranged, the type and strength of bonding, and whether charged particles or electrons can move.","Graphite has layers of carbon atoms with delocalised electrons and weak attractions between layers; it can conduct electricity and layers can slide. Diamond has a rigid three-dimensional covalent network and is very hard.","When comparing substances, link a property to a structural feature and then to the observed behaviour. For example, mobile ions explain conduction in molten ionic compounds."]},
{heading:"6. Intermolecular forces and physical state",paragraphs:["Intermolecular forces act between molecules and are generally weaker than covalent bonds within molecules. Their strength influences boiling point, viscosity and volatility.","When a molecular liquid boils, molecules separate from one another; the covalent bonds within each molecule usually remain intact. This distinction is essential when explaining physical changes.","Use particle diagrams to compare a solid, liquid and gas. Show spacing, arrangement and movement, not just different shapes of containers."]}
],
["Explain ionic, covalent and metallic bonding; draw simple electron diagrams; relate giant and molecular structures to melting point and conductivity; distinguish bonds from intermolecular forces."],
[{title:"Formula from ion charges",working:"Magnesium forms Mg²⁺ and chloride forms Cl⁻. Two chloride ions are needed to balance one magnesium ion, giving MgCl₂."}],
[
q("Define an ionic bond.", "Electrostatic attraction between oppositely charged ions.",2),
q("Why does solid sodium chloride not conduct electricity?", "Its ions are fixed in a lattice and cannot move to carry charge.",2),
q("Why can molten ionic compounds conduct electricity?", "The ions are mobile and can carry electrical charge.",2),
q("What is a covalent bond?", "A shared pair of electrons between atoms.",2),
q("Why do many simple molecular substances have low boiling points?", "Relatively weak intermolecular forces are overcome when molecules separate.",2),
q("Are covalent bonds normally broken when water boils? Explain.", "No. The intermolecular attractions between water molecules are overcome; O–H covalent bonds remain intact.",2),
q("Describe metallic bonding using the electron-sea model.", "Positive metal ions are attracted to delocalised electrons that move through the lattice.",2),
q("Why do metals conduct electricity?", "Delocalised electrons can move and carry charge.",2),
q("Explain why graphite can conduct electricity.", "It contains delocalised electrons that can move along its layers.",2),
q("Why is diamond hard?", "Each carbon atom is strongly covalently bonded to four others in a rigid three-dimensional network.",2),
q("Distinguish a giant covalent structure from a simple molecular substance.", "A giant covalent structure has an extended network of covalent bonds; a simple molecular substance consists of separate molecules with intermolecular forces between them.",3),
q("What does a dot-and-cross diagram represent?", "The outer-shell electrons involved in bonding, using symbols to distinguish atoms.",2)
],
[{title:"Conductivity comparison (teacher supervised)",description:"Compare safe samples such as solid salt, salt solution, graphite and a metal using a low-voltage conductivity tester. Record observations and explain them using mobile charged particles."}],
["Why does aqueous sodium chloride conduct electricity?","Dissolved sodium and chloride ions are free to move and carry charge."],
["What is the difference between a covalent bond and an intermolecular force?","A covalent bond is a shared electron pair within a molecule or network; an intermolecular force is an attraction between molecules."],
"Bonding models explain why substances differ in melting point, hardness, malleability and electrical conductivity. Always connect structure to the property being explained.",
["Choosing materials for electrical wiring, tools, cookware, construction and industrial processes."]
),
chapter("namibia-nssco-chem-acids","Acids, Bases, Salts and Chemical Analysis","Chemistry","Namibia NSSCO Chemistry acids bases alkalis salts pH neutralisation titration qualitative analysis tests ions gases",
[
{heading:"1. Acids, bases and alkalis",paragraphs:["An acid produces hydrogen ions in aqueous solution. A base neutralises an acid; an alkali is a soluble base that produces hydroxide ions in water. The terms base and alkali are not interchangeable.","The pH scale indicates acidity or alkalinity. At a given temperature, pH below 7 is acidic, pH 7 is neutral and pH above 7 is alkaline. A universal indicator gives an approximate pH through colour.","Strong and weak acids describe the extent of ionisation, not simply concentration. A dilute strong acid and a concentrated weak acid are different ideas."]},
{heading:"2. Neutralisation and salts",paragraphs:["Neutralisation occurs when an acid reacts with a base to form a salt and water. The net ionic equation for a typical strong acid-strong alkali neutralisation is H⁺(aq) + OH⁻(aq) → H₂O(l).","Salts can be prepared by reacting an acid with a metal, metal oxide, metal hydroxide, carbonate or alkali, depending on the solubility and reactivity of the substances.","To prepare a soluble salt from an insoluble base, add excess base to warm acid, filter off unreacted solid, then evaporate the filtrate to concentrate and crystallise the salt. Follow teacher-approved procedures."]},
{heading:"3. Acids and carbonates",paragraphs:["Acids react with carbonates to produce a salt, water and carbon dioxide. The gas can be tested by bubbling it through limewater; it turns milky due to formation of a calcium carbonate precipitate.","The general word equation is acid + carbonate → salt + water + carbon dioxide. The salt name depends on the acid: hydrochloric acid forms chlorides, sulfuric acid forms sulfates and nitric acid forms nitrates.","Effervescence indicates gas formation but does not identify the gas on its own. Use a suitable confirmatory test."]},
{heading:"4. Indicators and titration",paragraphs:["Indicators change colour over a pH range. Litmus distinguishes acidic from alkaline conditions; methyl orange and phenolphthalein are commonly used in titrations depending on the acid-base combination.","A titration measures the volume of one solution needed to react completely with a known volume of another. Rinse and fill the burette correctly, use a pipette for a fixed aliquot and add indicator in small quantity.","Record initial and final burette readings and calculate titre = final reading − initial reading. Repeat until concordant titres are obtained according to the method's tolerance."]},
{heading:"5. Qualitative tests for common gases and ions",paragraphs:["Hydrogen gives a squeaky pop with a lit splint. Oxygen relights a glowing splint. Carbon dioxide turns limewater milky. Ammonia turns damp red litmus paper blue. Chlorine bleaches damp litmus paper.","For anions, carbonate can be tested by adding dilute acid and identifying carbon dioxide. Sulfate ions may be tested using acidified barium salt solution to form a white precipitate. Halide tests require appropriate acidification and silver nitrate reagent.","For cations, flame tests may help identify some metal ions; sodium gives a yellow flame, potassium lilac and copper(II) blue-green under suitable conditions. Confirmatory procedures must follow the current syllabus and laboratory instructions."]},
{heading:"6. Laboratory safety and evaluation",paragraphs:["Wear eye protection and use small quantities. Handle acids and alkalis carefully; rinse splashes immediately with plenty of water and alert the teacher. Never smell gases directly or mix unknown chemicals.","When describing a test, state the reagent, procedure, observation and inference. An observation is what is seen; an inference is the conclusion drawn from it.","A reliable practical report includes a labelled apparatus diagram where useful, method, results table, conclusion, safety measures and realistic improvements."]}
],
["Define acid, base and alkali; explain pH and neutralisation; describe salt preparation; perform simple titration calculations; identify selected gases and ions using tests."],
[{title:"Titration titre",working:"Initial burette reading = 0.20 cm³; final = 24.80 cm³. Titre = 24.80 − 0.20 = 24.60 cm³."}],
[
q("Define an alkali.", "A soluble base that produces hydroxide ions in aqueous solution.",2),
q("What is the pH of a neutral solution at room temperature?", "Approximately 7.",1),
q("Write the ionic equation for neutralisation.", "H⁺(aq) + OH⁻(aq) → H₂O(l).",2),
q("Name the gas produced when an acid reacts with a carbonate.", "Carbon dioxide.",1),
q("How do you test for carbon dioxide?", "Bubble it through limewater; it turns milky.",2),
q("What is the purpose of adding excess insoluble base when preparing a soluble salt?", "To ensure all the acid is neutralised; excess solid can be removed by filtration.",2),
q("Why is an indicator used in an acid-alkali titration?", "It gives a visible colour change near the end point.",2),
q("A burette reading changes from 1.35 cm³ to 25.10 cm³. Calculate the titre.", "25.10 − 1.35 = 23.75 cm³.",2),
q("State the test for hydrogen gas.", "A lighted splint gives a squeaky pop.",2),
q("State the test for oxygen gas.", "A glowing splint relights.",2),
q("What is observed when acidified barium solution is added to a solution containing sulfate ions?", "A white precipitate of barium sulfate forms.",2),
q("Distinguish an observation from an inference in a chemical test.", "Observation is the recorded change, such as a white precipitate; inference is the conclusion that a particular ion may be present.",2)
],
[{title:"Acid-base titration (teacher supervised)",description:"Use only approved dilute solutions and the school's risk assessment. Practise burette and pipette reading, obtain repeat titres, and calculate a mean from concordant results."}],
["What is the difference between a strong acid and a concentrated acid?","Strength refers to the extent of ionisation; concentration refers to the amount of solute per unit volume."],
["Which gas turns limewater milky?","Carbon dioxide."],
"Acid-base chemistry links reaction equations with practical preparation and identification. In laboratory answers, clearly separate reagent, procedure, observation and inference.",
["Water-quality testing; agricultural soil management; safe chemical handling; laboratory analysis."]
)
],
Physics:[
chapter("namibia-nssco-physics-electricity","Electric Circuits, Current, Voltage and Resistance","Physics","Namibia NSSCO Physics electricity current voltage resistance Ohm law series parallel circuits electrical power energy",
[
{heading:"1. Charge, current and potential difference",paragraphs:["Electric charge is measured in coulombs (C). Electric current is the rate of flow of charge: I = Q/t, measured in amperes (A). Conventional current is taken to flow from positive to negative in the external circuit.","Potential difference is the energy transferred per unit charge between two points: V = E/Q. It is measured in volts (V). A cell or power supply provides energy to charges in a circuit.","An ammeter is connected in series so the circuit current passes through it. A voltmeter is connected in parallel across the component whose potential difference is being measured."]},
{heading:"2. Resistance and Ohm's law",paragraphs:["Resistance describes opposition to current. For an ohmic conductor at constant temperature, V = IR. Resistance is measured in ohms (Ω).","A graph of potential difference against current for an ohmic conductor is a straight line through the origin; its gradient is resistance if V is on the vertical axis and I on the horizontal axis.","Temperature, material, length and cross-sectional area can affect resistance. For a wire of the same material and thickness, a longer wire generally has greater resistance."]},
{heading:"3. Series and parallel circuits",paragraphs:["In a series circuit, the same current flows through every component. The supply potential difference is shared between components, and total resistance is the sum of individual resistances.","In a parallel circuit, each branch has the same potential difference as the supply. Current divides between branches; total current is the sum of branch currents.","Adding another resistor in series increases total resistance. Adding another branch in parallel generally reduces the total resistance of the circuit."]},
{heading:"4. Electrical power and energy",paragraphs:["Electrical power is the rate of energy transfer. P = IV, and using Ohm's law it can also be written as P = I²R or P = V²/R for suitable circuit conditions.","Electrical energy transferred is E = Pt. For domestic energy use, energy may be measured in kilowatt-hours (kWh). One kWh is the energy transferred by a 1 kW appliance operating for one hour.","Calculate appliance cost by multiplying energy used in kWh by the tariff per kWh. Check the tariff and time period; do not confuse kW (power) with kWh (energy)."]},
{heading:"5. Circuit safety",paragraphs:["A fuse or circuit breaker protects a circuit against excessive current. Earthing provides a low-resistance path for fault current in suitable appliances, helping protective devices operate.","Insulation prevents accidental contact with live conductors. Never work on mains electricity as a learner practical; use low-voltage school equipment under teacher supervision.","A short circuit provides an unintended low-resistance path and can cause a very large current, overheating and fire risk."]},
{heading:"6. Practical investigation of resistance",paragraphs:["Set up a circuit with a power supply, resistor, ammeter in series and voltmeter in parallel. Change the potential difference and record corresponding current values.","Plot V against I and calculate the gradient. Keep the resistor temperature as constant as possible; high current can heat the wire and change resistance.","Repeat readings, use suitable meter ranges and check zero errors. Draw a circuit diagram using standard symbols and label the meters correctly."]}
],
["Define current, charge, potential difference and resistance; use V=IR; analyse series and parallel circuits; calculate electrical power and energy; explain basic circuit protection."],
[{title:"Ohm's law",working:"A resistor has 6 V across it and current 0.5 A. R = V/I = 6/0.5 = 12 Ω."},{title:"Energy cost",working:"A 2 kW heater runs for 3 h. Energy = 2 × 3 = 6 kWh. At a hypothetical tariff of N$2.50 per kWh, cost = N$15.00. Use the actual tariff for a real bill."}],
[
q("Define electric current.", "Rate of flow of electric charge.",2),
q("A charge of 60 C passes in 20 s. Calculate current.", "I = Q/t = 60/20 = 3 A.",2),
q("State the equation for Ohm's law.", "V = IR for an ohmic conductor at constant temperature.",2),
q("A 12 Ω resistor is connected across 6 V. Find the current.", "I = V/R = 6/12 = 0.5 A.",2),
q("How is an ammeter connected?", "In series with the component or circuit branch being measured.",1),
q("How is a voltmeter connected?", "In parallel across the component.",1),
q("State one difference between series and parallel circuits.", "Series components share the same current; parallel branches share the same potential difference.",2),
q("Two 4 Ω resistors are connected in series. Find total resistance.", "4 + 4 = 8 Ω.",2),
q("A 100 W lamp operates for 5 h. Calculate energy in kWh.", "0.1 kW × 5 h = 0.5 kWh.",2),
q("What is the function of a fuse?", "It melts and breaks the circuit if current becomes dangerously high.",2),
q("Why can a short circuit be dangerous?", "It can cause excessive current, overheating and fire.",2),
q("Why should resistance measurements be taken without overheating the resistor?", "Temperature changes can alter resistance and make the results inconsistent.",2)
],
[{title:"Investigate V-I relationship",description:"Use a low-voltage supply and suitable resistor under teacher supervision. Record paired voltage and current readings, plot V against I and determine resistance from the gradient."}],
["What is the difference between current and potential difference?","Current is charge flow per second; potential difference is energy transferred per unit charge."],
["What happens to total resistance when another resistor is added in parallel?","For ordinary resistors, total resistance decreases."],
"Electricity is described through charge, current, potential difference and resistance. Circuit rules and power equations allow learners to analyse devices and energy use safely.",
["Household electricity bills; solar photovoltaic systems; circuit design; electrical safety and appliance efficiency."]
),
chapter("namibia-nssco-physics-waves","Waves, Sound, Light and the Electromagnetic Spectrum","Physics","Namibia NSSCO Physics waves transverse longitudinal wavelength frequency amplitude sound light reflection refraction electromagnetic spectrum",
[
{heading:"1. Wave terms and quantities",paragraphs:["A wave transfers energy from one place to another without overall transfer of the medium. Important quantities include amplitude, wavelength, frequency, period and wave speed.","Wavelength is the distance between successive points in phase. Frequency is the number of complete cycles per second, measured in hertz (Hz). Period is the time for one cycle, T = 1/f.","Wave speed is v = fλ. Use consistent units: frequency in hertz, wavelength in metres and speed in metres per second."]},
{heading:"2. Transverse and longitudinal waves",paragraphs:["In a transverse wave, oscillations are perpendicular to the direction of energy transfer. Examples include electromagnetic waves and waves on a stretched string.","In a longitudinal wave, oscillations are parallel to the direction of energy transfer. Sound in air travels as compressions and rarefactions.","A labelled diagram should show the direction of wave travel and the direction of oscillation. Do not confuse particle motion with the direction the wave travels."]},
{heading:"3. Sound waves",paragraphs:["Sound is produced by vibrating sources and travels through a medium as a longitudinal mechanical wave. It cannot travel through a vacuum because it requires particles to transmit vibrations.","Pitch is related to frequency; loudness is related to amplitude and intensity. The speed of sound depends on the medium and its conditions.","An echo is reflected sound. Distance to a reflecting surface can be estimated using distance = speed × time ÷ 2 because the sound travels to the surface and back."]},
{heading:"4. Reflection and refraction of light",paragraphs:["Reflection occurs when light changes direction at a boundary. The angle of incidence equals the angle of reflection, measured from the normal.","Refraction is a change in direction when light crosses a boundary because its speed changes. Light bends towards the normal when it enters a slower medium and away from the normal when it enters a faster medium.","A ray diagram should include a normal at the point of incidence, correctly measured angles and arrows showing direction of travel."]},
{heading:"5. Lenses and image formation",paragraphs:["A converging lens brings parallel rays towards a principal focus. A diverging lens spreads parallel rays as if they came from a virtual focus.","A real image can be formed on a screen; a virtual image cannot. Image size and orientation depend on object distance and lens type.","Ray diagrams use principal rays, such as a ray parallel to the principal axis refracting through the focus for a converging lens. Follow the exact construction conventions taught in class."]},
{heading:"6. Electromagnetic spectrum and applications",paragraphs:["Electromagnetic waves are transverse and can travel through a vacuum at the same speed. In order of increasing frequency: radio, microwave, infrared, visible, ultraviolet, X-rays and gamma rays.","All electromagnetic waves transfer energy. Their uses and risks depend on frequency and interaction with matter. For example, radio waves support communication; infrared is used in thermal imaging; X-rays can image internal structures.","Higher-frequency ultraviolet, X-rays and gamma rays can damage cells and DNA. Exposure should be controlled using appropriate shielding, distance and time limits in professional settings."]}
],
["Use v=fλ and T=1/f; distinguish transverse and longitudinal waves; explain sound and echoes; apply reflection and refraction rules; describe electromagnetic spectrum uses and hazards."],
[{title:"Wave speed",working:"A wave has frequency 50 Hz and wavelength 0.8 m. v = fλ = 50 × 0.8 = 40 m s⁻¹."},{title:"Echo distance",working:"An echo returns after 0.60 s. If sound speed is 340 m s⁻¹, distance = 340 × 0.60 ÷ 2 = 102 m."}],
[
q("Define wavelength.", "Distance between two successive points in phase, such as adjacent crests.",2),
q("A wave has frequency 20 Hz and wavelength 3 m. Find its speed.", "v = fλ = 20 × 3 = 60 m s⁻¹.",2),
q("What is the difference between transverse and longitudinal waves?", "Transverse oscillations are perpendicular to wave travel; longitudinal oscillations are parallel to wave travel.",2),
q("Why can sound not travel through a vacuum?", "It is a mechanical wave and requires particles in a medium to transmit vibrations.",2),
q("What property of sound is associated with pitch?", "Frequency.",1),
q("An echo returns after 0.4 s. Calculate the distance to a wall if sound speed is 340 m/s.", "Distance = 340 × 0.4 ÷ 2 = 68 m.",2),
q("State the law of reflection.", "Angle of incidence equals angle of reflection, measured from the normal.",2),
q("Why does light refract when entering glass from air?", "Its speed changes at the boundary, causing its direction to change unless it enters along the normal.",2),
q("Which lens is converging?", "A convex lens, in the usual thin-lens model.",1),
q("Arrange radio, visible and X-rays in increasing frequency.", "Radio, visible, X-rays.",2),
q("Give one use and one risk of X-rays.", "Use: medical imaging; risk: ionising radiation can damage cells and DNA.",2),
q("What is the period of a 5 Hz wave?", "T = 1/f = 1/5 = 0.2 s.",2)
],
[{title:"Wave investigation",description:"Use a slinky or rope to compare transverse and longitudinal pulses. Measure repeated wave cycles where appropriate and record frequency, wavelength and speed."}],
["What equation links wave speed, frequency and wavelength?","Wave speed = frequency × wavelength, v = fλ."],
["Why is the distance to an echoing wall half the total sound travel distance?","The measured time includes the sound travelling to the wall and returning to the listener."],
"Waves transfer energy. Frequency, wavelength and speed describe wave behaviour, while reflection, refraction and the electromagnetic spectrum explain important applications.",
["Telecommunications; medical imaging; optical instruments; weather monitoring; hearing and noise safety."]
)
],
Mathematics:[
chapter("namibia-nssco-maths-functions","Functions, Graphs and Coordinate Geometry","Mathematics","Namibia NSSCO Mathematics functions graphs linear quadratic gradient intercept coordinate geometry simultaneous equations",
[
{heading:"1. Coordinates and straight-line graphs",paragraphs:["A point in the Cartesian plane is written as (x,y). The horizontal axis is the x-axis and the vertical axis is the y-axis. Use a consistent scale and label both axes with units where relevant.","A straight-line graph can be written as y = mx + c, where m is the gradient and c is the y-intercept. Gradient measures change in y divided by change in x.","A positive gradient rises from left to right; a negative gradient falls. A zero gradient is horizontal. A vertical line has undefined gradient."]},
{heading:"2. Gradient and equation of a line",paragraphs:["For points (x₁,y₁) and (x₂,y₂), gradient m = (y₂−y₁)/(x₂−x₁). Choose two well-separated points on the line to reduce reading error.","To find the equation of a line, determine the gradient and y-intercept, or substitute a known point into y = mx + c to find c.","Parallel straight lines have equal gradients. Perpendicular non-vertical lines have gradients whose product is −1 in the usual Cartesian plane."]},
{heading:"3. Functions and notation",paragraphs:["A function assigns exactly one output to each allowed input. Function notation such as f(x) identifies the output produced when x is used as the input.","For f(x)=2x+3, f(4)=2(4)+3=11. To solve f(x)=15, set 2x+3=15 and solve for x.","The domain is the set of permitted inputs; the range is the set of resulting outputs. Restrictions may arise from denominators, square roots or the context of a model."]},
{heading:"4. Quadratic functions",paragraphs:["A quadratic function has the form y = ax² + bx + c, where a is not zero. Its graph is a parabola. If a is positive it opens upwards; if a is negative it opens downwards.","The y-intercept occurs when x=0. The x-intercepts, when real, are the roots of ax²+bx+c=0. Factorisation, completing the square or the quadratic formula may be used to find roots.","The turning point is the maximum or minimum point of the parabola. Symmetry about a vertical axis through the turning point helps with sketching."]},
{heading:"5. Simultaneous equations and intersections",paragraphs:["The solution of two simultaneous linear equations is the pair of values that satisfies both equations. Graphically, it is the point where the two lines intersect, if there is one unique intersection.","Algebraic methods include substitution and elimination. After solving, substitute the values into both original equations to verify the result.","A pair of parallel distinct lines has no intersection and no solution; coincident lines have infinitely many common points."]},
{heading:"6. Modelling and interpretation",paragraphs:["Graphs can represent relationships such as distance against time, cost against quantity or water level against time. Define variables and units before interpreting the graph.","Interpolation estimates within the range of observed data; extrapolation estimates outside it and is generally less reliable because the pattern may not continue.","A mathematical model simplifies reality. State assumptions and check whether the result is sensible in the original context."]}
],
["Calculate gradients; find equations of straight lines; evaluate functions; interpret quadratic graphs; solve simultaneous equations; use graphs to model practical relationships."],
[{title:"Equation of a straight line",working:"A line passes through (2,5) and (6,13). m=(13−5)/(6−2)=2. Use y=2x+c and point (2,5): 5=4+c, so c=1. Equation: y=2x+1."}],
[
q("Find the gradient through (1,3) and (5,11).", "m=(11−3)/(5−1)=2.",2),
q("Find the y-intercept of y=4x−7.", "−7.",1),
q("If f(x)=3x−2, calculate f(5).", "13.",1),
q("Solve f(x)=10 when f(x)=2x+4.", "2x+4=10, so x=3.",2),
q("What is the shape of a quadratic graph?", "A parabola.",1),
q("Does y=−2x² open upwards or downwards?", "Downwards because the coefficient of x² is negative.",1),
q("Solve x²−5x+6=0.", "(x−2)(x−3)=0, so x=2 or x=3.",2),
q("What does the intersection of two straight-line graphs represent?", "The simultaneous solution that satisfies both equations.",2),
q("State the gradient of a line parallel to y=3x+2.", "3.",1),
q("What is the gradient of a line perpendicular to a line of gradient 2?", "−1/2.",2),
q("Distinguish interpolation from extrapolation.", "Interpolation estimates within observed data; extrapolation estimates beyond the observed range.",2),
q("Why should an extrapolated result be treated cautiously?", "The established pattern may not continue outside the measured range.",2)
],
[{title:"Model a taxi fare",description:"Use a hypothetical fixed starting charge plus a cost per kilometre to construct a linear function. Plot the graph, interpret the gradient and intercept, and state the assumptions."}],
["What does the gradient represent in y=mx+c?","The rate of change of y with respect to x."],
["How do you find the solution of two linear equations graphically?","Plot both lines; their intersection gives the common x- and y-values."],
"Functions and graphs describe relationships. Gradient, intercepts, roots and intersections provide tools for analysing and modelling quantitative situations.",
["Transport fares; household budgets; business costs; interpreting scientific data and trends."]
),
chapter("namibia-nssco-maths-trigonometry","Trigonometry, Geometry and Mensuration","Mathematics","Namibia NSSCO Mathematics trigonometry sine cosine tangent Pythagoras bearings area volume geometry mensuration",
[
{heading:"1. Angle facts and geometric reasoning",paragraphs:["Angles on a straight line add to 180°; angles around a point add to 360°. Vertically opposite angles are equal. Parallel lines create equal corresponding and alternate angles and supplementary co-interior angles.","A clear geometry solution names the angle rule used and shows the relevant calculation. A diagram may not be drawn to scale unless stated.","The sum of interior angles of a triangle is 180°. In an isosceles triangle, base angles are equal; in an equilateral triangle, all angles are 60°."]},
{heading:"2. Pythagoras' theorem",paragraphs:["In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: a²+b²=c². The hypotenuse is opposite the right angle and is the longest side.","Use Pythagoras to find an unknown side when two other side lengths are known. Check whether the result is longer than either shorter side when calculating the hypotenuse.","The theorem applies to right-angled triangles only. For non-right-angled triangles, other rules such as the sine rule or cosine rule may be required if included in the course."]},
{heading:"3. Sine, cosine and tangent",paragraphs:["For an acute angle θ in a right-angled triangle: sin θ = opposite/hypotenuse; cos θ = adjacent/hypotenuse; tan θ = opposite/adjacent.","Label the sides relative to the chosen angle. The opposite and adjacent sides change when the reference angle changes; the hypotenuse remains opposite the right angle.","Use inverse trigonometric functions to find an angle. Confirm calculator mode is degrees where the question uses degrees and round only at the end."]},
{heading:"4. Bearings and elevation",paragraphs:["A bearing is measured clockwise from north and written using three digits, for example 045°. Draw a north line at the starting point and show the clockwise angle.","An angle of elevation is measured upwards from the horizontal; an angle of depression is measured downwards from the horizontal. Parallel horizontal lines can help identify equal alternate angles.","For a height or distance problem, draw and label a right-angled triangle before selecting a trigonometric ratio. Include units in the final answer."]},
{heading:"5. Perimeter, area and volume",paragraphs:["Perimeter is the total boundary length. Area measures a two-dimensional region and is expressed in square units. Volume measures three-dimensional space and is expressed in cubic units.","For a circle, circumference C=2πr and area A=πr². For a cylinder, volume V=πr²h. A prism's volume is cross-sectional area multiplied by length.","When converting units, square or cube the conversion factor for area and volume. For example, 1 m³ = 1 000 000 cm³."]},
{heading:"6. Scale drawings and practical measurement",paragraphs:["A scale drawing uses a fixed ratio between drawing length and actual length. Convert both measurements to the same unit before applying the scale.","For a scale of 1:50 000, 1 cm on the map represents 50 000 cm on the ground, which is 500 m. Therefore 4 cm represents 2 km.","Measurement uncertainty can arise from instrument resolution, reading angle and irregular boundaries. Use repeated measurements and suitable methods to improve reliability."]}
],
["Use angle properties; apply Pythagoras; select sine, cosine or tangent; solve bearing and elevation problems; calculate perimeter, area and volume; use scale drawings."],
[{title:"Right-angled triangle",working:"A right triangle has shorter sides 6 cm and 8 cm. Hypotenuse c = √(6²+8²)=√100=10 cm."},{title:"Cylinder volume",working:"Radius 0.5 m and height 2 m. V=π(0.5)²(2)=0.5π≈1.57 m³."}],
[
q("What is the sum of angles in a triangle?", "180°.",1),
q("Find the hypotenuse when the shorter sides are 5 cm and 12 cm.", "√(25+144)=√169=13 cm.",2),
q("Define sine for an acute angle in a right triangle.", "Opposite side divided by hypotenuse.",1),
q("A right triangle has opposite 3 and hypotenuse 5. Find sin θ.", "3/5 = 0.6.",1),
q("What is a bearing of 090°?", "Due east.",1),
q("From what direction are bearings measured?", "Clockwise from north at the starting point.",1),
q("Find the circumference of a circle of radius 7 cm in terms of π.", "2πr = 14π cm.",2),
q("Find the area of a circle of radius 3 m.", "π×3² = 9π m².",2),
q("A scale is 1:25 000. What ground distance does 8 cm represent?", "8×25 000=200 000 cm=2 km.",2),
q("Why must the hypotenuse be identified before using a trigonometric ratio?", "The ratios use sides defined relative to the selected angle and the hypotenuse is opposite the right angle.",2),
q("What is the volume of a prism with cross-sectional area 12 cm² and length 8 cm?", "12×8 = 96 cm³.",2),
q("Why is 1 m³ equal to 1 000 000 cm³?", "1 m = 100 cm, so 1 m³ = 100³ cm³ = 1 000 000 cm³.",2)
],
[{title:"Measure a school-site plan",description:"Use a teacher-approved scale plan to estimate distances and areas. State the scale, convert units consistently and compare estimates with direct measurements where safe."}],
["How do you choose between sine, cosine and tangent?","Identify the known and required sides relative to the angle, then choose the ratio that contains those sides."],
["How do you convert a map distance using a scale of 1:50 000?","Multiply the map distance by 50 000 using matching units, then convert to the required ground-distance unit."],
"Geometry and trigonometry turn diagrams into calculations. Accurate diagrams, correct ratios, unit conversions and clear reasoning are essential for reliable answers.",
["Land surveying; construction; roof design; mapping; water-tank capacity; navigation."]
)
]
};
for(const subject of Object.keys(additions)){
 const existing=level[subject]||(level[subject]=[]);
 const ids=new Set(existing.map(x=>x.id));
 for(const item of additions[subject]) if(!ids.has(item.id)) existing.push(item);
}
c.namibiaExpansion2026={status:"published-in-online-notes-data",qualification:"NSSCO Grades 10–11",subjects:Object.keys(additions),addedChapters:Object.values(additions).flat().length,reference:source,notice:commonNotice};
})();
