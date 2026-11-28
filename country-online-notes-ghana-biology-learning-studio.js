/* CBE Nexus Learning Studio — Ghana SHS Year 1 Biology.
   Original supplementary chapter: cell structure and organisation.
   Ghana NaCCA SHS Biology context; confirm current syllabus and school scheme for exact sequencing.
   Append-only: preserves existing country notes and other subject content. */
(()=> {
 "use strict";
 const level=window.CBE_COUNTRY_NOTES?.Ghana?.levels?.["SHS Year 1"];
 if(!level) return;
 const list=level.Biology||(level.Biology=[]);
 if(list.some(x=>x.id==="gh-shs1-biology-cell-structure-studio")) return;
 const svg=(title,labels,caption)=>{
  const safe=s=>String(s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
  const xs=[28,196,364], fills=["#dceeff","#fff0c2","#dcf7e5"], strokes=["#3478a8","#bd8700","#348653"];
  const boxes=labels.map((v,i)=>'<rect x="'+xs[i]+'" y="36" width="128" height="68" rx="10" fill="'+fills[i]+'" stroke="'+strokes[i]+'" stroke-width="2"/><text x="'+(xs[i]+64)+'" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="#17324d">'+safe(v)+'</text>');
  return '<svg viewBox="0 0 520 154" role="img" aria-label="'+safe(title)+'" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="510" height="144" rx="14" fill="#f7fbff" stroke="#b8cce0"/>'+boxes.join("")+'<path d="M156 70 H194 M324 70 H362" stroke="#2563eb" stroke-width="3"/><path d="M185 63 L195 70 L185 77 M353 63 L363 70 L353 77" fill="none" stroke="#2563eb" stroke-width="3"/><text x="260" y="128" text-anchor="middle" font-size="12" fill="#40566d">'+safe(caption)+'</text></svg>';
 };
 const diagrams=[
  ["Cell theory",["All organisms","Made of cells","Cells from cells"],"The cell is the basic structural and functional unit of life"],
  ["Animal cell",["Cell membrane","Cytoplasm","Nucleus"],"A simplified animal cell model; organelles are not drawn to scale"],
  ["Plant cell",["Cell wall","Chloroplast","Large vacuole"],"Plant cells have a cellulose wall and commonly contain chloroplasts"],
  ["Cell membrane",["Outside solution","Selective barrier","Cell interior"],"The membrane regulates movement of substances into and out of the cell"],
  ["Levels of organisation",["Cell","Tissue","Organ"],"Cells form tissues, tissues form organs, and organs form systems"],
  ["Microscope focusing",["Low power first","Centre specimen","Fine focus"],"Begin with low magnification before moving to higher power"],
  ["Diffusion",["High concentration","Net movement","Low concentration"],"Particles move down a concentration gradient by random motion"],
  ["Osmosis",["Dilute solution","Partially permeable","Concentrated solution"],"Water moves across a selectively permeable membrane"],
  ["Specialised cells",["Red blood cell","Root hair cell","Neuron"],"Cell structures are adapted to their functions"],
  ["Plant and animal cells",["Shared organelles","Plant wall","Chloroplasts"],"Both are eukaryotic but plant cells have additional structures"]
 ];
 const questions=[
  ["State the cell theory.", "The cell theory states that living organisms are made of one or more cells, the cell is the basic unit of structure and function, and new cells arise from pre-existing cells.",3,["Organisms consist of cells (1); cell is basic unit (1); cells arise from existing cells (1)."]],
  ["Name three structures found in both typical plant and animal cells.", "Cell membrane, cytoplasm and nucleus. Mitochondria and ribosomes are also shared by many plant and animal cells.",3,["Any three valid shared structures (1 each)."]],
  ["Give two functions of the cell membrane.", "It forms the boundary of the cell and controls the movement of substances into and out of the cell through selective permeability and transport processes.",2,["Boundary/protection (1); regulates exchange (1)."]],
  ["Explain why a plant cell usually maintains its shape better than an animal cell.", "The cellulose cell wall provides mechanical support and resists expansion when water enters. Animal cells lack this rigid cellulose wall.",2,["Cellulose wall provides support (1); contrast with animal cell (1)."]],
  ["State the function of the nucleus.", "The nucleus contains most of the cell's genetic material and helps control cell activities by regulating gene expression.",2,["Contains genetic material (1); control/regulation of activities (1)."]],
  ["Describe the role of mitochondria.", "Mitochondria are sites of aerobic respiration, where energy from food molecules is transferred to ATP for cellular processes.",2,["Aerobic respiration (1); ATP/usable energy transfer (1)."]],
  ["A microscope eyepiece is ×10 and the objective lens is ×40. Calculate total magnification.", "Total magnification = eyepiece magnification × objective magnification = 10 × 40 = ×400.",2,["Correct multiplication (1); ×400 (1)."]],
  ["An image of a cell is 30 mm long and its actual length is 0.06 mm. Calculate magnification.", "Magnification = image size / actual size = 30 / 0.06 = ×500.",3,["Formula (1); substitution (1); ×500 (1)."]],
  ["Explain diffusion using a biological example.", "Diffusion is the net movement of particles from a region of higher concentration to lower concentration due to random motion. Oxygen diffuses from alveolar air into blood where its concentration is lower.",3,["Net movement (1); high to low concentration (1); valid example (1)."]],
  ["Define osmosis.", "Osmosis is the net movement of water molecules from a region of higher water potential to lower water potential through a partially permeable membrane.",3,["Water movement (1); higher to lower water potential (1); partially permeable membrane (1)."]],
  ["What happens to a plant cell placed in a very dilute solution?", "Water enters the cell by osmosis. The vacuole expands and the cytoplasm presses against the cell wall; the cell becomes turgid. The wall prevents it from normally bursting.",3,["Water enters by osmosis (1); turgidity (1); wall resists bursting (1)."]],
  ["Distinguish a tissue from an organ.", "A tissue is a group of similar cells working together to perform a particular function. An organ consists of different tissues working together to perform one or more functions.",2,["Tissue definition (1); organ definition (1)."]],
  ["Explain how a root hair cell is adapted for absorption.", "Its long projection increases surface area; a thin wall provides a short pathway; a large vacuole helps maintain water potential gradients; and many mitochondria provide ATP for active transport.",4,["Any four valid structure-function links (1 each)."]],
  ["Why should a learner begin microscope observation with the low-power objective?", "Low power gives a wider field of view and makes it easier to locate and centre the specimen. It also reduces the risk of the objective striking the slide.",2,["Wider/easier field (1); safer focusing (1)."]],
  ["Give two differences between typical plant and animal cells.", "Plant cells have a cellulose cell wall and may contain chloroplasts; animal cells do not have cellulose walls or chloroplasts. Plant cells often have a large permanent vacuole.",2,["Any two accurate contrasts (1 each)."]]
 ];
 const chapter={
  id:"gh-shs1-biology-cell-structure-studio",
  title:"Cell Structure and Organisation",
  lessons:"Learning Studio chapter • cell theory, organelles, microscopy, specialised cells, diffusion and osmosis",
  curriculumContext:"Ghana NaCCA Senior High School Biology context. This is original CBE Nexus supplementary learning material, not an official NaCCA textbook and not a claim of exact term-by-term sequence in every school. Check the current syllabus and school scheme of learning.",
  curriculumStatus:"supplementary-country-aligned",
  objectives:[
   "Explain the cell theory and describe the cell as the basic unit of life.",
   "Identify major structures in typical plant and animal cells and relate them to their functions.",
   "Compare prokaryotic and eukaryotic cells at an introductory level.",
   "Use a light microscope safely and calculate magnification.",
   "Explain how specialised cells are adapted to their functions.",
   "Describe diffusion, osmosis and the effects of water movement on cells.",
   "Explain the hierarchy of organisation from cells to organisms."
  ],
  sections:[
   {heading:"1. The cell as the basic unit of life",paragraphs:[
    "All living organisms are made of cells. Some organisms, such as many bacteria and some single-celled eukaryotes, consist of one cell. Larger organisms, including humans, flowering plants and many fungi, contain very large numbers of cells. A cell is the smallest unit that can carry out the essential processes associated with life. These include metabolism, response to the environment, growth and, in many cases, reproduction.",
    "The cell theory is a central idea in Biology. It states that living organisms are composed of one or more cells, that the cell is the basic structural and functional unit of life, and that new cells arise from pre-existing cells. The theory developed through observations made with microscopes and the work of many scientists. Improvements in microscope lenses and preparation techniques allowed scientists to observe cells in increasing detail.",
    "Cells differ in size, shape and internal organisation because they perform different roles. A red blood cell is adapted to transport oxygen; a root hair cell is adapted to absorb water and mineral ions; a neurone is adapted to transmit electrical impulses; and a palisade mesophyll cell is adapted for photosynthesis. Despite these differences, cells share basic features such as a cell membrane, cytoplasm and genetic information.",
    "Cell size is limited by the relationship between surface area and volume. As a cell grows, its volume increases more rapidly than its surface area. The cell membrane is the surface across which nutrients and gases enter and wastes leave. If volume becomes too large relative to surface area, exchange may not meet the cell's demands. Cells therefore tend to remain small, divide, or develop shapes and structures that improve exchange.",
    "The surface-area-to-volume ratio can be explored with cubes. A cube of side 1 cm has surface area 6 cm² and volume 1 cm³, giving a ratio of 6:1. A cube of side 2 cm has surface area 24 cm² and volume 8 cm³, giving a ratio of 3:1. The larger cube has less surface area available per unit volume. This helps explain why small cells can exchange substances efficiently."
   ],keyTerms:["cell theory","unicellular","multicellular","metabolism","surface area","volume","surface-area-to-volume ratio"]},
   {heading:"2. Structures of animal and plant cells",paragraphs:[
    "A typical animal cell has a cell membrane, cytoplasm, nucleus, mitochondria and ribosomes. The cell membrane is a selectively permeable boundary that controls exchange with the surroundings. Cytoplasm is the aqueous material in which many metabolic reactions occur and in which organelles are suspended. The nucleus contains DNA arranged in chromosomes and helps regulate cell activities.",
    "Mitochondria are organelles where many stages of aerobic respiration occur. They transfer energy from food molecules into ATP, which supplies energy for cellular work. Cells with high energy demands, such as muscle cells, commonly contain many mitochondria. Ribosomes are the sites of protein synthesis. They may be free in the cytoplasm or attached to rough endoplasmic reticulum in eukaryotic cells.",
    "A typical plant cell has many of the same structures as an animal cell, but also has a cellulose cell wall outside the cell membrane. The cell wall provides support, protection and a defined shape. A large permanent vacuole contains cell sap and helps maintain turgor pressure. Chloroplasts are present in photosynthetic plant tissues; they contain chlorophyll and are the sites where light energy is captured for photosynthesis.",
    "Not every plant cell contains chloroplasts. Root cells, for example, are usually underground and do not receive sufficient light for photosynthesis. They still have a cell wall, membrane, cytoplasm and nucleus, and may contain mitochondria and a large vacuole. A useful diagram should therefore be labelled as a typical photosynthetic plant cell rather than implying that all plant cells are identical.",
    "The cell membrane is composed mainly of a phospholipid bilayer with proteins and other molecules. Its selective permeability means some substances cross more easily than others. Small non-polar molecules may pass through the lipid region, while ions and many polar substances require membrane proteins. Cells also use energy-dependent transport to move some substances against concentration or electrochemical gradients.",
    "The endoplasmic reticulum and Golgi apparatus are components of the endomembrane system in eukaryotic cells. Rough endoplasmic reticulum has ribosomes and is involved in the production and processing of proteins destined for membranes, organelles or secretion. Smooth endoplasmic reticulum is involved in lipid synthesis and other functions. The Golgi apparatus modifies, sorts and packages molecules for transport."
   ],keyTerms:["cell membrane","cytoplasm","nucleus","mitochondrion","ribosome","cell wall","vacuole","chloroplast","endoplasmic reticulum","Golgi apparatus"]},
   {heading:"3. Prokaryotic and eukaryotic cells",paragraphs:[
    "Cells are broadly classified as prokaryotic or eukaryotic. Prokaryotic cells, such as bacteria, do not have a membrane-bound nucleus. Their genetic material is located in a region of the cytoplasm called the nucleoid. They generally lack membrane-bound organelles such as mitochondria and chloroplasts. Many have a cell wall, a cell membrane, cytoplasm and ribosomes.",
    "Eukaryotic cells have a nucleus enclosed by a nuclear envelope and contain membrane-bound organelles. Animals, plants, fungi and many protists are eukaryotes. Eukaryotic cells are often larger and have internal compartments that allow different cellular processes to occur in specialised locations. Both prokaryotic and eukaryotic cells contain DNA, ribosomes, cytoplasm and a cell membrane.",
    "Bacterial cell walls commonly contain peptidoglycan, whereas plant cell walls are primarily made of cellulose. These materials are chemically different. A bacterial cell may also have a capsule, plasmids or flagellum, depending on the species. Plasmids are small DNA molecules separate from the main bacterial chromosome and can carry genes that provide particular advantages.",
    "A comparison should use accurate features rather than assuming that every cell in a group is identical. For example, not all bacteria have flagella, and not all eukaryotic cells contain chloroplasts. When answering examination questions, use words such as typically, commonly or in photosynthetic tissues where appropriate."
   ],keyTerms:["prokaryote","eukaryote","nucleoid","nuclear envelope","plasmid","peptidoglycan","membrane-bound organelle"]},
   {heading:"4. Microscopy and magnification",paragraphs:[
    "A light microscope uses visible light and lenses to produce a magnified image. The eyepiece lens is the lens through which the learner looks, while the objective lens is close to the specimen. Total magnification is calculated by multiplying eyepiece magnification by objective magnification. If the eyepiece is ×10 and the objective is ×40, total magnification is ×400.",
    "Resolution is the ability to distinguish two close points as separate. Magnification makes an image appear larger, but increased magnification does not automatically improve resolution. A blurred image enlarged further remains blurred. The quality of the image depends on factors such as lens quality, illumination, focus and the resolving power of the microscope.",
    "To prepare a temporary wet mount, place a thin specimen on a clean slide, add a suitable drop of water or mounting liquid, and lower a coverslip carefully at an angle to reduce air bubbles. Handle glass slides and coverslips carefully. Use appropriate biological safety procedures and never examine unknown body fluids or potentially infectious material without approved supervision and equipment.",
    "Begin focusing with the low-power objective. Place the slide on the stage, secure it, adjust the light and use the coarse focus carefully until the specimen appears. Centre the specimen before switching to a higher-power objective. At high power, use the fine focus to sharpen the image. Avoid allowing the objective lens to touch the coverslip.",
    "Magnification can be calculated from image size and actual size: magnification = image size ÷ actual size. The two sizes must be expressed in the same units before division. If a drawing is 30 mm long and the actual cell is 0.06 mm long, magnification = 30 ÷ 0.06 = ×500. The magnification has no unit because it is a ratio of two lengths.",
    "A biological drawing should be clear, large enough to show visible structures, and made with single, continuous pencil lines where that is the required school convention. Label lines should be straight, drawn with a ruler and should not cross. Include a descriptive title and magnification or a scale bar when requested. Do not shade structures unless the practical instructions specifically require it."
   ],keyTerms:["light microscope","eyepiece","objective lens","magnification","resolution","wet mount","field of view","scale bar"]},
   {heading:"5. Specialised cells and levels of organisation",paragraphs:[
    "A specialised cell has features that help it perform a particular function. A red blood cell has a biconcave shape that increases surface area for gas exchange and is flexible enough to pass through narrow capillaries. In mature human red blood cells, the absence of a nucleus leaves more space for haemoglobin. Haemoglobin binds oxygen reversibly for transport.",
    "A root hair cell has a long projection that increases the surface area in contact with soil water. Its thin wall provides a short pathway for water movement. Mineral ions may be absorbed by active transport, which requires energy from ATP. Many root cells therefore contain mitochondria to support energy-demanding transport processes.",
    "A neurone has a cell body containing the nucleus, dendrites that receive signals, and an axon that carries electrical impulses away from the cell body. Some axons are covered by a myelin sheath, which increases the speed of impulse transmission. The axon may branch at its end to communicate with other cells at synapses.",
    "Palisade mesophyll cells in leaves are commonly located near the upper surface of the leaf, where they receive strong light. They contain many chloroplasts for photosynthesis. Their elongated shape and arrangement help expose chloroplasts to light, while gases move through air spaces in the leaf to reach photosynthetic cells.",
    "In multicellular organisms, cells with similar structures and functions may form tissues. Different tissues combine to form organs, and organs work together in organ systems. For example, muscle tissue, connective tissue, nervous tissue and epithelial tissue are organised within the heart. The heart works with blood vessels and blood as part of the circulatory system.",
    "Organisation allows division of labour. Specialised cells perform particular tasks efficiently, while tissues and organs coordinate activities across the organism. This organisation depends on communication, transport and regulation. The cells remain interdependent: no single tissue or organ performs all the processes needed to keep a complex organism alive."
   ],keyTerms:["specialisation","red blood cell","root hair cell","neurone","palisade cell","tissue","organ","organ system"]},
   {heading:"6. Movement of substances: diffusion and osmosis",paragraphs:[
    "Particles in liquids and gases are in constant random motion. Diffusion is the net movement of particles from a region of higher concentration to a region of lower concentration as a result of this random motion. Diffusion continues until particles are evenly distributed, provided there is no process maintaining a concentration difference. The particles themselves do not need to recognise or move deliberately towards a low-concentration region.",
    "The rate of diffusion is affected by the steepness of the concentration gradient, temperature, surface area and diffusion distance. A steeper gradient generally produces faster net diffusion. Higher temperature increases particle kinetic energy and usually increases diffusion rate. A larger exchange surface and a shorter diffusion distance also support rapid exchange.",
    "In the lungs, oxygen concentration is higher in the air inside the alveoli than in the deoxygenated blood arriving in surrounding capillaries. Oxygen therefore diffuses across the thin alveolar and capillary walls into the blood. Carbon dioxide diffuses in the opposite direction because its concentration is higher in the blood than in the alveolar air. Continuous ventilation and blood flow help maintain the gradients.",
    "Osmosis is the net movement of water molecules across a partially permeable membrane from a region of higher water potential to a region of lower water potential. A partially permeable membrane allows water molecules to pass while restricting some dissolved solute particles. Osmosis is a special case of diffusion involving water and a selectively permeable barrier.",
    "When a plant cell is placed in a dilute solution, water may enter by osmosis. The vacuole expands and the cell contents press against the cell wall. The cell becomes turgid. Turgor pressure supports non-woody plant tissues and helps leaves and young stems remain firm. The cell wall resists excessive expansion, so a healthy plant cell does not normally burst under these conditions.",
    "When a plant cell is placed in a concentrated solution with lower water potential, water leaves the cell by osmosis. The vacuole and cytoplasm shrink, and the cell membrane may pull away from the cell wall. This condition is called plasmolysis. If the cell is returned to a suitable dilute solution while damage is reversible, water may re-enter and the cell may become turgid again.",
    "Animal cells lack a rigid cellulose cell wall. In a very dilute surrounding solution, water can enter an animal cell and cause it to swell; some cells may burst. In a concentrated solution, water leaves and the cell shrinks. The response depends on the water potential of the surrounding fluid and the cell's internal contents."
   ],keyTerms:["diffusion","concentration gradient","osmosis","water potential","partially permeable membrane","turgid","plasmolysis"]},
   {heading:"7. Practical investigations and scientific reporting",paragraphs:[
    "A practical investigation begins with a clear question. Identify the independent variable that will be changed, the dependent variable that will be measured and the control variables that should be kept constant. Write a method that another learner could follow. Use suitable apparatus, repeat measurements when appropriate and record observations honestly, including unexpected results.",
    "To investigate osmosis using plant tissue, cut equal-sized cylinders or strips from a suitable plant material such as potato. Measure their initial mass or length, place them in labelled solutions of different concentrations for the same period, remove them, gently blot surface liquid and measure again. Calculate percentage change in mass using (final mass − initial mass)/initial mass × 100%.",
    "Use similar pieces of tissue and keep the volume of solution, temperature, immersion time and blotting procedure consistent. Include a range of concentrations and repeat each condition where resources permit. Plot concentration on the horizontal axis and percentage change in mass on the vertical axis. A point near zero percentage change indicates an approximate isotonic condition for the tissue under those experimental conditions.",
    "When observing cells under a microscope, prepare a thin specimen and use a suitable stain if permitted by the practical instructions. A stain can increase contrast, but it may also kill cells or alter their appearance. Record only structures that can genuinely be seen at the available magnification and resolution. Do not label every organelle on a simple light-microscope image if it is not visible.",
    "A scientific report normally includes the aim, hypothesis where appropriate, apparatus, method, results, analysis, conclusion and evaluation. Tables should have headings and units. Graph axes should be labelled, points plotted accurately and a suitable line or curve of best fit drawn. The conclusion should answer the original question and refer to the evidence collected.",
    "Evaluation identifies limitations and proposes realistic improvements. For example, measuring potato pieces with a ruler may introduce variation in surface area; using a cork borer and cutting pieces to equal length can improve consistency. Blotting too hard can remove tissue fluid; blotting too lightly leaves solution on the surface. Explain how a proposed improvement reduces a specific source of error."
   ],keyTerms:["independent variable","dependent variable","control variable","osmosis practical","percentage change","results table","evaluation"]}
  ],
  diagramGallery:diagrams.map(([title,labels,caption])=>({title,svg:svg(title,labels,caption),explanation:caption+"."})),
  workedExamples:[
   {title:"Calculate total microscope magnification",problem:"The eyepiece lens is ×10 and the objective lens is ×40. Find total magnification.",solution:"Total magnification = eyepiece × objective = 10 × 40 = ×400.",answer:"×400"},
   {title:"Calculate magnification from an image",problem:"A cell image is 24 mm long. The actual cell is 0.08 mm long. Calculate magnification.",solution:"Magnification = image size ÷ actual size = 24 ÷ 0.08 = ×300.",answer:"×300"},
   {title:"Calculate actual size",problem:"A drawing is 50 mm long at magnification ×250. Find the actual length.",solution:"Actual size = image size ÷ magnification = 50 mm ÷ 250 = 0.20 mm.",answer:"0.20 mm"},
   {title:"Calculate percentage change in mass",problem:"A potato cylinder changes from 5.0 g to 5.6 g. Calculate percentage change in mass.",solution:"Percentage change = (5.6 − 5.0)/5.0 × 100% = 0.6/5.0 × 100% = 12%.",answer:"12% increase"}
  ],
  practicalActivities:[
   {title:"Prepare and observe a plant-cell wet mount",description:"With teacher guidance, prepare a thin onion epidermis slide, add an approved stain if directed, lower a coverslip carefully and observe under low then higher power. Draw and label only visible structures."},
   {title:"Compare plant and animal cell images",description:"Observe prepared slides or approved digital micrographs. Record shared structures and differences, and explain why not all organelles are visible with a school light microscope."},
   {title:"Investigate osmosis in potato tissue",description:"Place equal potato cylinders in labelled solutions of different concentrations. Measure initial and final mass, calculate percentage change and plot a graph."},
   {title:"Estimate field of view",description:"Use a stage micrometer or teacher-provided scale to estimate the field-of-view diameter at different objective magnifications. Explain why the field of view becomes smaller at higher magnification."}
  ],
  commonMisconceptions:[
   {misconception:"Every plant cell contains chloroplasts.",correction:"Chloroplasts occur in photosynthetic tissues; many plant cells, including most root cells, do not contain them."},
   {misconception:"The cell wall controls all movement into and out of the cell.",correction:"The cell membrane is the selectively permeable barrier controlling exchange; the cell wall mainly provides support and protection."},
   {misconception:"Diffusion stops as soon as particles are evenly distributed.",correction:"Particles continue random motion; at equilibrium there is no net movement in one direction."},
   {misconception:"Osmosis is the movement of dissolved salt through a membrane.",correction:"Osmosis specifically describes net movement of water across a partially permeable membrane."},
   {misconception:"Magnification and resolution are identical.",correction:"Magnification enlarges an image; resolution determines whether close details can be distinguished."},
   {misconception:"All cells have the same shape and organelles.",correction:"Cells are specialised and vary in structure according to their roles and organism."}
  ],
  questionsIntro:"Attempt each question independently. Show every calculation step and include units where required. The marking points indicate the expected evidence; teachers may adapt them to the current school assessment rubric.",
  questions:questions.map(([q,a,marks,markingPoints])=>({q,a,marks,category:"Cell biology and organisation",markingPoints,explanation:a})),
  realLifeApplications:[
   "Understanding cell membranes helps explain how medicines and nutrients enter cells and how some diseases affect transport.",
   "Microscopy is used in medical laboratories, agriculture, food science and biological research to examine cells and microorganisms.",
   "Osmosis explains water uptake by plant roots, wilting, food preservation and the effects of concentrated solutions on cells.",
   "Cell specialisation explains how tissues such as blood, nerve and muscle perform coordinated functions in the human body.",
   "Knowledge of diffusion helps explain gas exchange in lungs and leaves and the movement of substances in living systems."
  ],
  summary:[
   "Cells are the basic structural and functional units of living organisms.",
   "Plant and animal cells share a cell membrane, cytoplasm, nucleus and several organelles; plant cells also have a cellulose wall and often a large vacuole and chloroplasts.",
   "Prokaryotic cells lack a membrane-bound nucleus; eukaryotic cells have one.",
   "Total magnification equals eyepiece magnification multiplied by objective magnification.",
   "Specialised cell structures are adapted to particular functions.",
   "Diffusion is net movement down a concentration gradient; osmosis is water movement across a partially permeable membrane down a water-potential gradient.",
   "Cells form tissues, tissues form organs and organs work together in organ systems."
  ],
  seo:{
   title:"Ghana SHS 1 Biology Notes: Cell Structure, Organelles and Osmosis",
   description:"Study Ghana SHS Biology with cell structure notes, plant and animal cell functions, microscopy, magnification calculations, specialised cells, diffusion, osmosis, practical activities and exam questions.",
   keywords:["Ghana SHS Biology notes","SHS 1 Biology cell structure","NaCCA Biology learning resources","plant and animal cell organelles","cell theory explained","microscope magnification calculations","diffusion and osmosis notes","specialised cells","Biology practical questions Ghana"],
   faq:[
    {question:"What is the basic unit of life?",answer:"The cell is the basic structural and functional unit of life."},
    {question:"What is the difference between plant and animal cells?",answer:"Typical plant cells have a cellulose cell wall, a large permanent vacuole and chloroplasts in photosynthetic tissues; animal cells lack a cellulose wall and chloroplasts."},
    {question:"How do you calculate total microscope magnification?",answer:"Multiply eyepiece magnification by objective magnification."},
    {question:"What is osmosis?",answer:"Osmosis is the net movement of water across a partially permeable membrane from higher water potential to lower water potential."}
   ]
  }
 };
 list.unshift(chapter);
})();
