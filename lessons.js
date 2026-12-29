// 72 short lessons, 18 per domain, core first. eq holds ids from equations.js
window.LESSONS = [
 {id:"l-che-01", d:"che", s:"Atoms", l:1, t:"Why the periodic table has its shape",
  b:[
   "An electron does not feel the full charge of its nucleus. Inner electrons sit between and cancel part of it. What is left is the effective nuclear charge, and nearly every periodic trend follows from it.",
   "Go across a row and each step adds one proton and one electron. The new electron enters the same shell, where it shields its neighbors poorly. The pull rises, so atoms shrink and hold electrons harder. Go down a group and the outer shell is farther out and better screened, so atoms grow and give up electrons more easily.",
   "Sodium shows the size of it. The nucleus has charge 11, but ten inner electrons leave the outer one feeling only about 2.5. It leaves for 496 kJ/mol. Neon, one place earlier, holds its electrons so well that removing one takes 2,081.",
   "The d and f electrons shield especially badly. That is why hafnium is nearly the same size as zirconium, one row above, and why the two are so hard to separate."
  ],
  key:"Periodic trends are a contest between nuclear charge and shielding, and outer electrons only see what is left over.",
  eq:["hydrogen-levels"]},
 {id:"l-che-02", d:"che", s:"Bonding", l:1, t:"A bond is an energy well",
  b:[
   "Bring two atoms together from far away. Attraction lowers the energy until electron clouds begin to overlap, and then repulsion climbs steeply. The balance point is the bond length. Plot energy against distance and you get a lopsided well.",
   "Three engineering properties can be read from that one curve. The depth is the bond energy, which sets melting point. The curvature at the bottom is the stiffness, which sets modulus. The lopsidedness sets thermal expansion, because a warmer atom swings farther out than in.",
   "Compare tungsten and lead. Tungsten's well is deep and narrow: it melts at 3,422 °C, has a modulus near 410 GPa and expands about 4.5 ppm/°C. Lead's is shallow and wide: 327 °C, 16 GPa and 29 ppm/°C.",
   "This also explains why heat treating steel barely moves its modulus. Heat treatment rearranges defects and phases. It does not change the iron-iron bond."
  ],
  key:"Depth of the bonding well gives melting point, curvature gives modulus, and asymmetry gives thermal expansion.",
  eq:["ion-pair-energy", "bond-order"]},
 {id:"l-che-03", d:"che", s:"Stoichiometry", l:1, t:"Mix ratios are just counting ends",
  b:[
   "Stoichiometry is counting particles by weighing them. Reactions happen molecule to molecule, but a scale reads grams, so you convert through molar mass. Whatever runs out first sets the yield.",
   "With thermosets, count reactive groups instead of whole molecules. Epoxy resins list an epoxide equivalent weight, or EEW, the grams that hold one mole of epoxy groups. Amine hardeners list an amine hydrogen equivalent weight, AHEW. One amine hydrogen opens one epoxy ring.",
   "Say the resin has an EEW of 190 and the hardener an AHEW of 44.5. For 100 g of resin you need 100 × 44.5/190 = 23.4 g of hardener.",
   "Get it wrong by 10 percent and there are leftover ends. Extra resin or extra hardener leaves dangling chains, which act like a built-in plasticizer. The glass transition drops, and so does hot wet strength. The part may still look fully hard at room temperature, which is why ratio checks matter."
  ],
  key:"Match the number of reactive groups, not the weights, because leftover ends become permanent soft spots.",
  eq:["moles", "mix-ratio", "ahew"]},
 {id:"l-che-04", d:"che", s:"Gases", l:1, t:"One gram of water, two liters of trouble",
  b:[
   "Gas pressure is momentum delivered by molecules hitting a wall. Heat them and they hit harder and more often. Squeeze the space and they hit more often. PV = nRT sums that up, provided the molecules are far apart and barely attract each other.",
   "The volumes are larger than most people expect. One gram of water is 1/18 of a mole. At 177 °C, or 450 K, and one atmosphere, it fills (1/18) × 0.0821 × 450 = 2.05 liters. As a liquid it was one milliliter. A trace of moisture in a hot laminate is therefore a serious source of voids.",
   "The usual mistakes are using Celsius and using gauge pressure. Both must be absolute. A vacuum gauge that reads 95 kPa of vacuum still leaves about 6 kPa in the bag.",
   "The model fails at high pressure and near condensation. There, molecular size and attraction matter, and you need a real-gas equation."
  ],
  key:"Use absolute temperature and pressure, and respect how much space a little vapor takes.",
  eq:["ideal-gas", "dalton"]},
 {id:"l-che-05", d:"che", s:"Thermochemistry", l:1, t:"Where a cure exotherm comes from",
  b:[
   "Breaking bonds costs energy and forming them releases it. The enthalpy of reaction is the difference. When the new bonds are stronger, the surplus leaves as heat. Because enthalpy depends only on the start and end states, you can add up steps on paper that never happen in the pot. That is Hess's law.",
   "Opening a strained three-membered epoxy ring releases roughly 100 kJ per mole of epoxy. For a typical neat resin that comes to about 400 joules per gram.",
   "Now suppose no heat escapes. With a specific heat of 1.8 J/g·K, the resin would warm by 400/1.8 = 222 °C on top of the oven temperature. That is the adiabatic limit, and a thick casting can come uncomfortably close.",
   "Adding fiber helps. At 35 percent resin by weight the heat per gram of laminate falls by nearly two thirds, while the carbon still soaks up heat. Thin parts are safer for a second reason: the heat has a short way out."
  ],
  key:"Heat released over heat capacity gives the worst-case temperature rise, so estimate it before you cure anything thick.",
  eq:["calorimetry", "hess", "exotherm"]},
 {id:"l-che-06", d:"che", s:"Kinetics", l:1, t:"Why ten degrees matters so much",
  b:[
   "Molecules collide constantly, but few collisions carry enough energy to cross the barrier between reactants and products. The fraction that do is set by exp(−Ea/RT). Because temperature sits inside an exponential, small changes have large effects.",
   "Take an epoxy reaction with an activation energy of 65 kJ/mol. Going from 25 to 35 °C multiplies the rate by exp[(65,000/8.314) × (1/298.15 − 1/308.15)] = 2.3. That is the origin of the rule of thumb that ten degrees doubles the rate. It is only a rule for barriers near 50 to 65 kJ/mol close to room temperature.",
   "The same math runs the freezer. Storing prepreg cold does not stop the cure. It slows it by a large factor.",
   "A catalyst does not push harder. It offers a different path with a lower barrier. It speeds the forward and reverse reactions equally, so it cannot change where equilibrium lies."
  ],
  key:"Rate depends exponentially on temperature, and activation energy tells you how sensitive it is.",
  eq:["arrhenius", "arrhenius-ratio"]},
 {id:"l-che-07", d:"che", s:"Equilibrium", l:1, t:"Reactions stop when the driving force does",
  b:[
   "A reaction at equilibrium has not stopped. Forward and reverse rates have become equal. The ratio of products to reactants at that point is the constant K, fixed by temperature alone.",
   "To predict direction, compute the same ratio with today's concentrations and call it Q. If Q is below K, the reaction runs forward. If it is above, it runs back. Le Chatelier's principle is this comparison in words.",
   "K links to free energy by ΔG° = −RT ln K. At 25 °C each 5.7 kJ/mol shifts K by a factor of ten. A value of −57 kJ/mol already means K near 10^10, which is complete for practical purposes.",
   "Condensation polymers show why it matters. Making polyester has a K of only about 1 to 10, so water made by the reaction holds chain growth back. Producers pull a vacuum on the melt. Remove the water, keep Q small, and the chains keep growing."
  ],
  key:"Compare Q with K to find the direction, and remove a product if you want more of it.",
  eq:["equilibrium-constant", "gibbs-k"]},
 {id:"l-che-08", d:"che", s:"Acids and bases", l:1, t:"How a buffer holds its ground",
  b:[
   "pH counts hydrogen ions on a log scale, so one unit is a factor of ten. A strong acid gives up all its protons. A weak acid gives up some, and Ka says how many. The value of pKa is the pH at which half the molecules have let go.",
   "A buffer is a weak acid mixed with its own salt. Add acid and the salt soaks up protons. Add base and the acid releases them. The Henderson-Hasselbalch equation gives pH = pKa + log([base]/[acid]).",
   "Put 1 mmol of strong acid in a liter of pure water and pH falls from 7 to 3. Put it in a liter holding 50 mmol each of acetic acid and acetate, and the ratio goes from 50/50 to 49/51. The pH moves from 4.76 to 4.74.",
   "Buffers work within about one unit of pKa. Beyond that, one partner is nearly used up. Dilution barely moves the pH, but it does shrink the capacity."
  ],
  key:"Choose a buffer whose pKa is within one unit of your target pH, and use enough of it.",
  eq:["ph", "henderson-hasselbalch", "weak-acid"]},
 {id:"l-che-09", d:"che", s:"Electrochemistry", l:1, t:"Voltage is free energy per electron",
  b:[
   "In a redox reaction, one species loses electrons and another gains them. Keep the two apart and join them with a wire, and the electrons must do work on the way. That is a battery. Cell voltage measures the free energy drop per unit charge: ΔG = −nFE.",
   "For zinc and copper, the standard potentials are −0.76 and +0.34 V, so the cell gives 1.10 V. Two electrons move, so ΔG = −2 × 96,485 × 1.10 = −212 kJ/mol. A chemist would call that a strong driving force.",
   "Voltage does not depend on size. A larger electrode gives more current and more capacity at the same voltage. Never multiply a potential by the number of electrons when you add half-cells.",
   "Concentration does shift it. The Nernst equation moves the voltage by 59 mV per factor of ten, divided by n, at 25 °C. A difference in oxygen level between two spots on one metal is enough to start corrosion."
  ],
  key:"Cell voltage is free energy per unit of charge, so it tells you the drive and says nothing about the rate.",
  eq:["cell-potential", "gibbs-cell", "nernst"]},
 {id:"l-che-10", d:"che", s:"Solutions", l:2, t:"Why salt water is hard to unmix",
  b:[
   "Mixing spreads molecules among one another and raises entropy. That lowers the free energy of the solvent, so solvent in a solution is less eager to escape than pure solvent. Four effects follow: lower vapor pressure, higher boiling point, lower freezing point and osmotic pressure. All depend on how many particles are dissolved, not what they are.",
   "Osmotic pressure is the largest in everyday terms. For dilute solutions Π = cRT, with c counting particles. Seawater has about 1.1 moles of particles per liter, so at 298 K, Π = 1.1 × 0.0831 × 298 = 27 bar. A desalination membrane has to be pushed harder than that before any fresh water moves.",
   "The same physics blisters fiberglass hulls. Water diffuses through the gelcoat, dissolves small residues in a pocket, and makes a concentrated solution. More water is drawn in and pressure builds until the skin lifts.",
   "Count ions separately. Salt gives two particles, and calcium chloride gives three."
  ],
  key:"Dissolved particles lower the solvent's free energy, and osmosis turns that small change into large pressure.",
  eq:["osmotic", "freezing-depression", "raoult"]},
 {id:"l-che-11", d:"che", s:"Organic and polymers", l:2, t:"Why step growth demands perfection",
  b:[
   "Polymers grow in two main ways. In chain growth, an active end adds monomers one after another, so long chains exist from the start. Polyethylene and acrylics work like this. In step growth, any two ends can react. Monomers become dimers, then short chains, and long molecules appear only at the very end.",
   "The Carothers equation captures that: average length Xn = 1/(1 − p), where p is the fraction of ends reacted. At 95 percent conversion the average chain has only 20 units and the material is a brittle wax. At 99 percent it has 100. At 99.5 percent it has 200, and you have a useful nylon.",
   "Balance matters equally. With 1 percent too much of one monomer, even a complete reaction stops near 200 units, since every end carries the same group.",
   "Producers sometimes use that on purpose. A small amount of a one-ended molecule caps chains at a chosen length and holds the melt viscosity where a mold or a fiber line needs it."
  ],
  key:"In step growth, long chains come only from near-complete conversion and near-perfect balance of ends.",
  eq:["carothers", "degree-polymerization"]},
 {id:"l-che-12", d:"che", s:"Thermochemistry", l:2, t:"Entropy sets the melting point",
  b:[
   "Whether a change happens is a trade between energy and disorder, written ΔG = ΔH − TΔS. Below a certain temperature the enthalpy term wins and the ordered phase is stable. Above it the entropy term wins. The crossover is where ΔG = 0, so T = ΔH/ΔS.",
   "Ice shows it. Melting takes 6,010 J/mol and raises entropy by 22.0 J/mol·K. The ratio is 273 K. Nothing else is needed.",
   "Now apply this to polymers. A high melting point can come from a large ΔH, meaning strong attraction between chains, or a small ΔS, meaning chains that gain little freedom when they melt. Stiff chains do the second. PEEK and PPS have rings in the backbone, so they are not very flexible even in the melt. They melt near 343 and 285 °C, while limp polyethylene melts near 135.",
   "Kevlar pushes this so far that its melting point lies above the temperature where the chains break down. You cannot melt it, so it must be spun from acid."
  ],
  key:"Melting temperature is ΔH over ΔS, so stiff chains raise it as surely as strong bonds do.",
  eq:["gibbs", "gibbs-k"]},
 {id:"l-che-13", d:"che", s:"Bonding", l:2, t:"From two atoms to a metal",
  b:[
   "Combine two atomic orbitals and you get two molecular orbitals, one lower and one higher. Combine a mole of atoms and you get a mole of levels, packed so closely that they form a band. Whether electrons can move depends on how full the band is.",
   "If the highest occupied band is part empty, electrons can shift to nearby states at almost no cost. That is a metal. If it is full and the next band is well above it, nothing can move. That is an insulator. A small gap makes a semiconductor.",
   "Numbers help. At room temperature kT is 0.026 eV. Silicon's gap is 1.12 eV, so only about one electron per 5 × 10^12 atoms is free. Diamond has the same crystal structure and a gap of 5.5 eV, which leaves essentially none.",
   "Graphite sits at the edge. In each sheet, three electrons per carbon make strong bonds and the fourth roams. That is why carbon fiber conducts along its axis and why it can corrode aluminum next to it."
  ],
  key:"Metals have a partly filled band, and in everything else the size of the gap decides the behavior.",
  eq:["semiconductor-conductivity"]},
 {id:"l-che-14", d:"che", s:"Kinetics", l:2, t:"When diffusion takes over",
  b:[
   "A reaction needs two things: reactants must meet, and they must react when they do. Whichever is slower sets the pace. Chemistry has a high barrier, often 50 to 100 kJ/mol, so heating speeds it a lot. Diffusion in a liquid has a low one, around 10 to 20.",
   "That gives a useful test. Plot ln(rate) against 1/T. If the slope falls to a much smaller value at high temperature, the reaction has become transport-limited. Stirring will now help and more catalyst will not.",
   "Porous solids show both regimes. The ratio of reaction speed to diffusion speed is the Thiele modulus, φ = L√(k/D). With φ below about 0.3, the inside of a catalyst pellet is fully used. At φ = 10, only about a tenth of it is, for a flat slab.",
   "Thermoset cure flips the usual order. Early on, chemistry is slow. As the network tightens, chain ends can hardly move. The resin turns glassy, and the cure nearly stops until you raise the temperature."
  ],
  key:"Find out whether chemistry or transport is limiting before you try to speed a process up.",
  eq:["arrhenius", "arrhenius-ratio", "diffusion-arrhenius"]},
 {id:"l-che-15", d:"che", s:"Electrochemistry", l:3, t:"Corrosion rate from two lines on a graph",
  b:[
   "Potentials tell you whether metal can corrode. Rate needs kinetics. Push an electrode away from equilibrium by an overpotential η and the current grows exponentially. On a plot of potential against log current, that is a straight line, with a Tafel slope commonly 60 to 120 mV per factor of ten.",
   "A corroding metal runs two reactions on one surface: metal dissolves, and oxygen or hydrogen ions take up the electrons. With no outside circuit, the two currents must be equal. Draw both lines. Where they cross gives the corrosion potential and the corrosion current.",
   "Faraday's law converts that to thickness. For iron, 1 µA/cm² is 11.6 µm per year. A reading of 10 µA/cm² therefore costs a bit over a tenth of a millimeter a year.",
   "The plot also explains surprises. Oxygen reduction is often limited by diffusion, so its line goes vertical. Then the cathode area sets the total current. Couple a large carbon panel to a small aluminum fastener and all of that current lands on the fastener."
  ],
  key:"Corrosion runs where the anodic and cathodic currents balance, so slowing either reaction protects the metal.",
  eq:["corrosion-current", "corrosion-rate", "faraday-electrolysis"]},
 {id:"l-che-16", d:"che", s:"Organic and polymers", l:3, t:"The moment a resin becomes one molecule",
  b:[
   "Mix monomers that have more than two reactive ends and branches form. At one sharp point, a single molecule suddenly spans the whole pot. This is gelation. Viscosity goes to infinity, and flow is over, though much of the resin has yet to react.",
   "Flory and Stockmayer worked out when. A growing chain reaches a branch unit with f arms, one of which is already used. If on average at least one of the other f − 1 arms leads to another branch, the network never ends. The critical branching probability is 1/(f − 1).",
   "Take a diamine with four active hydrogens and a two-ended epoxy, in exact balance. Reaching the next branch requires two bonds, so the probability is p². Setting p² = 1/3 gives p = 0.577. The gel point is near 58 percent conversion. The simpler Carothers estimate, 2/f with f averaged over all molecules, gives 75, because it counts average size and misses the first giant molecule.",
   "Notice that temperature does not appear. Heat changes how fast you get there and not the conversion at which it happens. Everything that needs flow, such as removing voids and wetting fibers, must be finished before that point."
  ],
  key:"Gelation happens at a fixed conversion set by functionality, so temperature changes when you get there and not where it is.",
  eq:["gel-point", "carothers"]},
 {id:"l-che-17", d:"che", s:"Equilibrium", l:3, t:"Reading an Ellingham diagram",
  b:[
   "Will a furnace atmosphere oxidize your part? For a metal reacting with one mole of oxygen, ΔG° = RT ln pO2 at equilibrium. That turns every oxide into an oxygen pressure. Above it the metal oxidizes. Below it the oxide breaks down.",
   "An Ellingham diagram plots ΔG° against temperature for many metals. The lines slope up at a similar angle, because each reaction uses up a mole of gas and loses about the same entropy. Lower lines are more stable oxides. A metal can take the oxygen from any oxide whose line lies above its own, which is how aluminum reduces iron oxide in thermite.",
   "For alumina at 1,000 °C, ΔG° is about −850 kJ per mole of O2. So ln pO2 = −850,000/(8.314 × 1,273) = −80, a pressure near 10^−35 atm. No vacuum pump gets there.",
   "The conclusion is practical. You cannot keep aluminum or titanium bare by pumping. You rely on slow kinetics, on breaking the film, or on a flux. Vacuum brazing of aluminum uses magnesium vapor to disrupt the oxide."
  ],
  key:"Every oxide has an equilibrium oxygen pressure, and for aluminum it is far below any vacuum you can make.",
  eq:["gibbs-k", "equilibrium-constant"]},
 {id:"l-che-18", d:"che", s:"Solutions", l:3, t:"Why polymers refuse to mix",
  b:[
   "Small molecules mix easily because there are so many ways to arrange them. Join them in chains and most of those arrangements vanish. The Flory-Huggins model divides the entropy of each component by its chain length N, so for long chains the reward for mixing is nearly zero.",
   "What remains is χ, a measure of how much unlike units dislike each other. A blend separates when χ exceeds a critical value, χc = ½(1/√N1 + 1/√N2)². For two small molecules that is 2. For two polymers of 1,000 units each it is 0.002. Slight dislike is enough, so most polymer pairs separate.",
   "Toughened epoxy exploits this. A thermoplastic such as polyethersulfone dissolves in the uncured resin, where the epoxy molecules are small. As the epoxy grows, its N rises and mixing entropy falls. The thermoplastic comes out of solution during cure.",
   "The final texture depends on a race between separation and gelation. Cure faster and the network freezes the structure at a finer scale. The same recipe can give different toughness from a different ramp."
  ],
  key:"Long chains have almost no entropy of mixing, so blends separate unless the two polymers actively like each other.",
  eq:["gibbs", "degree-polymerization"]},
 {id:"l-phy-01", d:"phy", s:"Mechanics", l:1, t:"The free-body diagram does the work",
  b:[
   "Most statics errors happen before any math. Someone forgets a force, or counts one that acts on a different body. A free-body diagram prevents both. Isolate one object, draw every force that something else applies to it, and nothing more.",
   "Then write Newton's second law for each direction: ΣF = ma. If the object is at rest, the forces sum to zero, and so do the moments about any point you like. Pick the point where the most unknown forces pass through, and they drop out.",
   "Consider lifting a 10 kN tool with a two-leg sling. At 60° from horizontal, each leg carries 10/(2 sin 60°) = 5.8 kN. Drop the legs to 30° and each carries 10/(2 sin 30°) = 10 kN. At 10° it is 29 kN. The weight never changed. Only the vertical part of the tension holds the load, and the rest squeezes the tool inward.",
   "That is why riggers limit sling angles, and why shallow cable spans carry so much tension."
  ],
  key:"Isolate one body, draw every outside force on it, and the equations nearly write themselves.",
  eq:["newton2", "friction"]},
 {id:"l-phy-02", d:"phy", s:"Energy and momentum", l:1, t:"Stopping distance sets the force",
  b:[
   "Work is force times distance along the motion, and it equals the change in kinetic energy. This lets you skip the details of time. You only need where the energy starts and where it goes.",
   "Drop a 1 kg tool from 2 meters. It lands with mgh = 1 × 9.81 × 2 = 19.6 joules. That energy must be taken out over the distance it takes to stop. If the surface gives 5 mm, the average force is 19.6/0.005 = 3,900 N. If it gives only 1 mm, it is about 20,000 N. The same drop hurts very differently.",
   "Every kind of protection works by adding distance: crumple zones, foam packaging, bending your knees when you land. The energy is the same and the force falls.",
   "Two warnings. Average force is less than peak, often by a factor of about two. And kinetic energy goes with the square of speed, so doubling impact speed needs four times the stopping distance for the same force."
  ],
  key:"For a given impact energy, average force is energy divided by stopping distance.",
  eq:["drop-energy", "work", "kinetic-energy"]},
 {id:"l-phy-03", d:"phy", s:"Rotation", l:1, t:"Where the mass sits",
  b:[
   "Rotation has its own versions of force and mass. Torque takes the place of force. Moment of inertia takes the place of mass, and it depends on the distance from the axis squared: I = Σmr². Moving mass outward matters more than adding it.",
   "A solid disc has I = ½MR². A thin ring with the same mass and radius has MR², twice as much. Spin both with the same torque and the disc speeds up twice as fast. Roll them down a ramp and the disc wins, because less of its energy goes into spinning.",
   "A flywheel shows the energy side. A 10 kg ring of 0.3 m radius has I = 0.9 kg·m². At 6,000 rpm, or 628 rad/s, it stores ½ × 0.9 × 628² = 178 kJ, about 49 watt-hours.",
   "The parallel-axis rule covers the rest: shift the axis a distance d from the center of mass and I grows by Md². The same squared distance shows up in beams, which is why flanges sit far from the neutral axis."
  ],
  key:"Moment of inertia grows with the square of distance, so where mass sits matters more than how much there is.",
  eq:["torque", "rot-energy", "parallel-axis"]},
 {id:"l-phy-04", d:"phy", s:"Fluids", l:1, t:"Pressure, speed and the energy between them",
  b:[
   "A fluid at rest pushes equally in all directions, and pressure rises with depth as ρgh. Ten meters of water adds about one atmosphere.",
   "Once it moves, two bookkeeping rules cover a great deal. Continuity says what goes in must come out, so an incompressible fluid speeds up where the passage narrows: A₁v₁ = A₂v₂. Bernoulli says that along a streamline, without friction, pressure plus ½ρv² plus ρgh stays constant. To speed fluid up you need a drop in pressure.",
   "Try air at 50 m/s. The dynamic pressure is ½ × 1.225 × 50² = 1,530 Pa, about 1.5 percent of an atmosphere. It seems small. Over a wing or a roof of 100 m², it adds up to 153 kN.",
   "Bernoulli is often misused. It does not apply across a boundary layer, through a pump, or between two streams with different histories. A jet from a pipe into still air is already at the pressure of the room, fast or not."
  ],
  key:"Continuity gives the speed and Bernoulli gives the pressure, as long as friction is small and you stay on one streamline.",
  eq:["hydrostatic", "continuity", "bernoulli"]},
 {id:"l-phy-05", d:"phy", s:"Heat", l:1, t:"Heat flow works like a circuit",
  b:[
   "Heat moves in three ways. Conduction passes it between neighbors, convection carries it in a moving fluid, and radiation sends it as light. For steady flow you can treat each path as a resistance and add them up in series, exactly like an electrical circuit.",
   "For a slab the resistance per area is L/k. For a surface in contact with fluid it is 1/h. Heat flux is temperature difference divided by the sum.",
   "Take a wall of 25 mm foam with k = 0.035 W/m·K. Its resistance is 0.714 m²·K/W. Still air on each side adds about 0.1 more apiece. With 20 °C across it, the flux is 20/0.914 = 22 W/m². Now swap in 25 mm of aluminum at k = 170. Its resistance is 0.00015, which is nothing. The air films set the flux at about 100 W/m².",
   "The largest resistance wins. Improving a good conductor is wasted effort when a stagnant film or a poor contact is in the way."
  ],
  key:"Add thermal resistances in series, find the largest, and work on that one.",
  eq:["thermal-resistance", "fourier", "convection"]},
 {id:"l-phy-06", d:"phy", s:"Waves", l:1, t:"Speed, wavelength and what you can see",
  b:[
   "A wave moves energy without moving material along with it. Its speed belongs to the medium: roughly the square root of stiffness over density. The source sets the frequency. Wavelength follows as λ = v/f.",
   "That is why sound travels at 343 m/s in air and near 6,000 m/s in aluminum. Metal is far denser, but it is vastly stiffer, and stiffness wins.",
   "Wavelength decides what a wave can detect. A defect much smaller than a wavelength barely disturbs it. In a carbon laminate, sound crosses the thickness at about 3,000 m/s. At 5 MHz the wavelength is 3,000/5,000,000 = 0.6 mm, so ply-scale delaminations show up clearly.",
   "Going higher in frequency sharpens the picture but costs depth, because scattering and resin damping rise steeply. Thick laminates are often scanned at 1 or 2 MHz. The same trade shows up in radar, sonar and medical ultrasound."
  ],
  key:"The medium sets wave speed, the source sets frequency, and the wavelength they make sets the smallest thing you can see.",
  eq:["wave-speed", "us-velocity"]},
 {id:"l-phy-07", d:"phy", s:"Electricity and magnetism", l:1, t:"What voltage really pushes",
  b:[
   "Voltage is energy per unit charge. Current is charge passing per second. Resistance links them, V = IR, and it comes from electrons scattering off vibrating atoms and defects. Power lost as heat is I²R.",
   "Resistance separates into shape and material: R = ρL/A. Copper has a resistivity of 1.7 × 10⁻⁸ Ω·m. A 10 m run of 1 mm² wire has 0.17 Ω. At 10 A it drops 1.7 V and gives off 17 W. Double the area and both fall by half.",
   "Now compare materials. Aluminum is 2.7 × 10⁻⁸. Carbon fiber along its axis is around 1.5 × 10⁻⁵, several hundred times worse. Through the thickness of a laminate it is worse again by a factor of hundreds or more, because current has to hop between fibers through resin.",
   "Since I²R grows with the square of current, utilities raise voltage to cut losses. Ten times the voltage carries the same power with a hundredth of the heating."
  ],
  key:"Resistance is material times shape, and losses rise with the square of the current.",
  eq:["ohm", "resistivity", "power"]},
 {id:"l-phy-08", d:"phy", s:"Modern", l:1, t:"Why ultraviolet light breaks plastics",
  b:[
   "Light arrives in packets. Each photon carries E = hc/λ, which is easy to remember as 1,240 divided by the wavelength in nanometers, in electronvolts. A brighter lamp sends more photons. It does not make each one stronger.",
   "That explains an old puzzle. In the photoelectric effect, dim blue light can knock electrons from a metal when intense red cannot. One electron absorbs one photon, so either that photon has enough energy or nothing happens.",
   "The rule matters outdoors. A carbon-carbon bond holds about 346 kJ/mol, or 3.6 eV. Sunlight at the ground reaches down to about 295 nm, which is 4.2 eV. Visible green at 530 nm is only 2.3 eV. Ultraviolet can break the bonds that hold resins together, and a century of green light cannot.",
   "Epoxies with aromatic rings absorb in the near ultraviolet, so bare laminates chalk and expose fiber. Paint fixes it with pigments that absorb those photons first."
  ],
  key:"Photon energy depends on wavelength and not brightness, so a little ultraviolet does what any amount of green cannot.",
  eq:["photon-energy", "photoelectric"]},
 {id:"l-phy-09", d:"phy", s:"Mechanics", l:2, t:"Every structure has a favorite frequency",
  b:[
   "A mass on a spring, once disturbed, trades energy between motion and stretch at one natural rate: f = (1/2π)√(k/m). Stiffen it and the frequency rises. Add mass and it falls.",
   "There is a handy shortcut. The amount δ that something sags under its own weight is mg/k, so f = (1/2π)√(g/δ). A shelf that sags 1 mm has f = (1/6.28) × √(9.81/0.001) = 15.8 Hz. You can estimate a frequency with a ruler.",
   "Push at that rate and each cycle adds energy. Amplitude grows until damping removes as much as you put in. At resonance the motion is 1/(2ζ) times the static value. With 1 percent damping that is a factor of 50. Off resonance, damping hardly matters.",
   "Designers either move the natural frequency away from the source or add damping. Bolted joints and constrained rubber layers help. Lightweight bonded structures often have little damping, so stiff and light is not automatically quiet."
  ],
  key:"Know the natural frequency and the driving frequency, because damping only saves you when they meet.",
  eq:["spring-frequency"]},
 {id:"l-phy-10", d:"phy", s:"Energy and momentum", l:2, t:"What a bird does to a leading edge",
  b:[
   "Momentum is always conserved in a collision. Kinetic energy is not, unless the impact is perfectly elastic. Use momentum to find speeds after impact and energy to find how much is left over to do damage.",
   "Impulse links force and time: FΔt = Δp. The question is always how long the contact lasts.",
   "Aircraft tests commonly use a 1.8 kg bird. At 150 m/s it carries 270 kg·m/s and ½ × 1.8 × 150² = 20 kJ. At that speed flesh behaves as a fluid. It arrives over the time it takes to travel its own length, about 0.25/150 = 1.7 ms. The average force is 270/0.0017 = 160 kN, some 16 tons.",
   "Because a faster bird has more momentum and also arrives in less time, force scales with speed squared. A 20 percent rise in speed adds 44 percent more force. Tilting the surface helps, because only the momentum perpendicular to it must be stopped. A steeply swept edge lets the bird slide."
  ],
  key:"Force is momentum change over contact time, and for soft bodies at high speed both get worse with speed.",
  eq:["impulse", "inelastic-collision", "kinetic-energy"]},
 {id:"l-phy-11", d:"phy", s:"Fluids", l:2, t:"The thin layer that sets the drag",
  b:[
   "Fluid touching a wall does not slide. Its speed rises from zero to the free stream within a thin boundary layer, and nearly all friction happens there. The Reynolds number, Re = vL/ν, compares inertia with viscosity and tells you what that layer will do.",
   "Over a smooth flat plate the layer starts laminar and turns turbulent when Re based on distance passes roughly 500,000. For air at 50 m/s with ν = 1.5 × 10⁻⁵ m²/s, that comes 0.15 m from the front edge. The rest of a one-meter chord is turbulent, with several times the skin friction.",
   "That is why laminar-flow wings interest designers. The price is smoothness. A small step, a rivet head or a dead insect can trip the layer early. Large co-cured composite skins help because they have fewer joints and gaps.",
   "Turbulence is not always bad. It mixes fast air down to the wall, so the flow resists separating. Golf balls and vortex generators both rely on that."
  ],
  key:"The Reynolds number tells you whether the boundary layer is laminar or turbulent, and that decides friction and separation.",
  eq:["reynolds", "drag"]},
 {id:"l-phy-12", d:"phy", s:"Heat", l:2, t:"How long until the middle warms up",
  b:[
   "Steady-state formulas say how much heat flows. They do not say how long you must wait. For that you need thermal diffusivity, α = k/(ρc). It compares how well a material carries heat with how much it must store.",
   "Heat soaks in by diffusion, so the time goes with the square of distance: t ≈ L²/α. Twice the thickness takes four times as long.",
   "A carbon laminate through the thickness has α near 4.5 × 10⁻⁷ m²/s. Heat a 10 mm panel from both sides and the middle is 5 mm away. The time scale is 0.005²/(4.5 × 10⁻⁷) = 56 seconds. A 50 mm laminate takes 25 times that, over 20 minutes, for the same kind of lag. Aluminum's α is about 150 times higher.",
   "So the part is often not what you wait for. In an oven, moving air delivers heat slowly and a heavy tool soaks it up. Compare hL/k: when it is well below 0.1, the surface film is in control and the part stays nearly uniform."
  ],
  key:"Heating time grows as thickness squared over diffusivity, but check whether the air film is slower still.",
  eq:["thermal-diffusion", "fourier"]},
 {id:"l-phy-13", d:"phy", s:"Rotation", l:2, t:"Why fast rims fly apart",
  b:[
   "Anything on a circular path accelerates toward the center at v²/r. Something has to supply that pull. In a spinning ring, the ring itself does it through hoop tension.",
   "Balance the forces on a thin ring and the radius cancels. The stress is σ = ρv², with v the rim speed. A steel rim at 200 m/s carries 7,850 × 200² = 314 MPa. A wide slow wheel and a small fast one with the same rim speed are stressed equally.",
   "Rearranged, the limit is v = √(σ/ρ), so what counts is specific strength. Steel at 1,000 MPa fails near 357 m/s. A hoop-wound carbon ring at 2,000 MPa and 1,600 kg/m³ reaches 1,118 m/s. Stored energy per kilogram is ½v² = σ/(2ρ), ten times more for carbon.",
   "There is a catch. A thick composite ring is weak radially. The inside tries to grow more than the outside, which pulls the layers apart. Builders nest several thin rings with an interference fit so that they start out pressed together."
  ],
  key:"Hoop stress in a spinning ring is density times rim speed squared, so specific strength sets the speed limit.",
  eq:["centripetal", "rot-energy"]},
 {id:"l-phy-14", d:"phy", s:"Electricity and magnetism", l:2, t:"Heating a part without touching it",
  b:[
   "A changing magnetic field makes an electric field that runs in loops. Put a conductor there and current flows around those loops. Faraday's law sets its size, and Lenz's law its direction: it always fights the change that made it.",
   "Those eddy currents heat the metal. They also shield its interior. The field fades over the skin depth, δ = √(ρ/(πfμ)). For aluminum at 100 kHz that is about 0.26 mm. At 60 Hz it is around 11 mm. Frequency picks how deep you heat.",
   "Induction cooktops, metal detectors and eddy-current crack inspection all use this. A crack forces current to detour, and the coil feels the difference.",
   "Carbon laminates respond as well, if current can find a closed loop. A single-direction layup has few crossings and warms poorly. Woven or cross-plied layups give loops, with much of the heat made where fibers cross. That lets thermoplastic parts be welded from the outside, though edges can overheat because current crowds there."
  ],
  key:"Changing fields drive looping currents, and frequency chooses how deep they go.",
  eq:["faraday-induction", "skin-depth"]},
 {id:"l-phy-15", d:"phy", s:"Waves", l:3, t:"Why ultrasound stops dead at air",
  b:[
   "At a boundary, part of a wave passes and part reflects. The split depends on acoustic impedance, Z = ρv, the resistance of a material to being shaken. The reflected share of energy is [(Z₂ − Z₁)/(Z₂ + Z₁)]².",
   "A carbon laminate has Z of about 4.6 million rayl. Water has 1.48 and air only 0.0004. From laminate to water, 26 percent reflects. From laminate to air, over 99.9 percent does. So even a very thin gap acts as a mirror, which is why delaminations are easy to see and why a gel or water is needed between probe and part.",
   "The same formula shows a blind spot. Put a thin film of release sheet between plies and its impedance is close to that of resin, so it reflects little. A weak bond in full contact reflects nothing at all. Ultrasound finds gaps. It does not measure strength.",
   "Echoes also carry phase. A reflection off a softer material comes back flipped. A reversed echo can tell you that the flaw is a void and not a dense inclusion."
  ],
  key:"Impedance mismatch makes the echo, so ultrasound sees air brilliantly and weak adhesion not at all.",
  eq:["wave-speed", "us-velocity", "ut-depth"]},
 {id:"l-phy-16", d:"phy", s:"Modern", l:3, t:"Tunneling as a ruler",
  b:[
   "A particle's wave does not stop dead at a barrier it lacks the energy to cross. It decays inside, exponentially. If the barrier is thin enough, some of the wave comes out the other side, and so does the particle now and then.",
   "The chance falls as exp(−2κd). For an electron facing a barrier of height φ in electronvolts, κ is about 0.51√φ per ångström. With a typical metal work function of 4.5 eV, 2κ is 2.2 per ångström. Widen the gap by one ångström, less than an atom's width, and the current drops about ninefold.",
   "The scanning tunneling microscope turns that into an instrument. A sharp tip rides a few ångströms above a surface while feedback holds the current steady. Height changes of a hundredth of an ångström can be resolved. Because the current is so steep, most of it flows through the single nearest atom of the tip.",
   "Flash memory uses the same effect to push charge through an oxide. Transistor designers fight it, since gate leakage soars as oxides approach one nanometer."
  ],
  key:"Tunneling current falls about tenfold per ångström, which makes it both a superb ruler and a stubborn leak.",
  eq:["de-broglie"]},
 {id:"l-phy-17", d:"phy", s:"Fluids", l:3, t:"The flow that will not go faster",
  b:[
   "Lower the pressure downstream of a small opening and gas flows faster. Keep going and at some point nothing more happens. The flow is choked.",
   "The reason is information. Pressure changes travel at the speed of sound. Once gas in the throat moves at that speed, news of a lower pressure outside cannot get back upstream. For air this occurs when the downstream absolute pressure drops below 0.528 of the upstream pressure.",
   "Then the flow depends only on upstream conditions and the throat area. For room-temperature air it is about 0.24 g/s per mm² per bar absolute. A 1 mm² leak from the atmosphere into any vacuum bag below about half an atmosphere passes the same 0.24 g/s. A better pump will not reduce the leak. It can only carry it away faster.",
   "A widening section after the throat does the unexpected: supersonic gas speeds up as the passage expands, because density falls faster than area grows. That is why rocket nozzles are bells."
  ],
  key:"Once a throat reaches the speed of sound, only upstream pressure, temperature and area control the flow.",
  eq:["continuity", "ideal-gas"]},
 {id:"l-phy-18", d:"phy", s:"Mechanics", l:3, t:"How flutter steals energy from the wind",
  b:[
   "Resonance needs an outside rhythm. Flutter does not. It is an instability in which a structure's own motion shapes the airflow so that it feeds the motion.",
   "A wing can bend and it can twist. Alone, each motion in moving air is usually damped. As airspeed rises, aerodynamic forces shift both frequencies toward each other. When they lock together with the right phase lag, the twist raises lift just as the wing moves up and lowers it as the wing moves down. Over each cycle the air does net work on the wing. Above the critical speed, that beats the damping and the motion grows.",
   "Engineers compare cases with the reduced frequency, k = ωb/V, with b the half chord. For a 5 Hz mode, a 1 m half chord and 150 m/s, k = 31.4/150 = 0.21. The motion and the wake interact strongly there.",
   "Cures follow from the mechanism. Raise torsional stiffness, keep bending and twisting frequencies apart, or move mass forward. Angled carbon plies can also couple bending and twist helpfully."
  ],
  key:"Flutter is two motions phased so that the airstream does net work on them, so separate the frequencies or add torsional stiffness.",
  eq:["spring-frequency"]},
 {id:"l-mat-01", d:"mat", s:"Crystal structure", l:1, t:"Packing decides what bends",
  b:[
   "Metal atoms stack much like hard spheres. Face-centered cubic (FCC) and hexagonal close-packed (HCP) both fill 74 percent of space, and body-centered cubic (BCC) fills 68. The bigger effect on behavior is how easily planes slide.",
   "Slip prefers the closest-packed planes and directions, because the bumps are smallest there. FCC has 12 such systems pointing every way. That is why aluminum, copper, nickel and gold are ductile and stay that way when cold.",
   "HCP metals such as magnesium have only three easy systems at room temperature, all in one plane. Grains tilted the wrong way cannot shrink or stretch along the c axis, so magnesium sheet cracks if bent tightly cold. Warm it to about 225 °C and more systems switch on.",
   "BCC has many systems but none is truly close-packed. Its dislocations need help from heat to move. Chill a BCC steel from 20 °C to −60 °C and yield strength climbs sharply while the stress needed to cleave it hardly changes. Below the transition it cleaves."
  ],
  key:"Easy slip systems in every direction make a metal ductile, and FCC has them at any temperature.",
  eq:["apf", "schmid", "theoretical-density"]},
 {id:"l-mat-02", d:"mat", s:"Defects and diffusion", l:1, t:"Atoms move because sites are empty",
  b:[
   "A perfect crystal is not the most stable one. Missing atoms add entropy, so some vacancies are always present, and their number grows as exp(−Qv/kT). For copper with Qv = 0.9 eV at 1,000 °C, the fraction is about 2.7 × 10⁻⁴, or one site in 3,700. At room temperature almost none remain.",
   "Most atoms in a solid move by jumping into a vacancy. Small ones such as carbon in iron slip between the sites and move far faster. Both follow an Arrhenius law, D = D₀exp(−Q/RT).",
   "For real work, remember the distance: x ≈ √(Dt). Carbon in austenite near 925 °C has D of about 8 × 10⁻¹² m²/s. In 10 hours x = √(8 × 10⁻¹² × 36,000) = 0.54 mm. To double the case depth takes four times as long.",
   "Grain boundaries and surfaces are more open, so they carry atoms faster. At low temperature they dominate, which matters for creep and for thin films."
  ],
  key:"Diffusion distance goes as the square root of D times t, so depth is expensive and temperature is cheap.",
  eq:["vacancy", "diffusion-arrhenius", "diffusion-depth", "fick2-erf"]},
 {id:"l-mat-03", d:"mat", s:"Phase diagrams", l:1, t:"Reading a phase diagram in three moves",
  b:[
   "A phase diagram answers three questions at any temperature and overall composition. Which phases are present? Read the region. What is in each? Draw a horizontal line and read the ends. How much of each? Use the lever rule.",
   "Think of the lever as a seesaw. The overall composition is the pivot. The phase whose end is closer has the larger share.",
   "Take lead with 40 percent tin at 150 °C. The lead-rich phase holds 11 percent tin and the tin-rich phase 99. The lead-rich share is (99 − 40)/(99 − 11) = 67 percent. The rest is tin-rich.",
   "A eutectic is where one liquid freezes into two solids at a single temperature, the lowest melting point of the mix. The two solids grow side by side as fine layers, since atoms only have to shuffle a short way. Keep the limits in mind. The diagram shows equilibrium. It says nothing about speed or shape, and martensite is nowhere on it."
  ],
  key:"Region gives the phases, tie-line ends give compositions, and the lever rule gives amounts.",
  eq:["lever-rule", "phase-rule"]},
 {id:"l-mat-04", d:"mat", s:"Heat treatment", l:1, t:"Why quenched steel is hard",
  b:[
   "Iron at 900 °C is FCC austenite, which can hold up to about 2 percent carbon at higher temperatures. At room temperature it wants to be BCC ferrite, which holds almost none. Everything about hardening steel is a contest over what the carbon does on the way down.",
   "Cool slowly and carbon has time to diffuse. It gathers into plates of iron carbide between ferrite plates, called pearlite. Faster cooling gives finer plates and more strength.",
   "Quench fast and carbon is trapped. The lattice shears without diffusion into a stretched cell, martensite. In a 0.4 percent carbon steel it begins near 350 °C and reaches roughly 57 HRC. It is hard because the strained lattice and dense dislocations stop slip. It is also brittle and full of stress.",
   "Tempering lets some carbon out as fine carbides. Strength falls a bit and toughness climbs a lot. Alloying with chromium, nickel or molybdenum does not make martensite much harder. It delays pearlite, so thick sections harden all the way through."
  ],
  key:"Carbon sets how hard martensite can be, and alloying sets how deep it forms.",
  eq:["carbon-equivalent", "hollomon-jaffe"]},
 {id:"l-mat-05", d:"mat", s:"Mechanical behavior", l:1, t:"Why a tensile bar necks",
  b:[
   "Stretch a metal and two things compete. Dislocations multiply, so it hardens. The bar also gets thinner, so stress rises for the same load. Early on, hardening wins and strain spreads evenly. When thinning wins, one spot runs away and a neck forms.",
   "The crossover is Considère's condition: the slope of true stress against true strain equals the true stress. If the metal follows σ = Kεⁿ, it reduces to something neat: necking begins at true strain ε = n.",
   "So the hardening exponent is the uniform elongation. Take K = 500 MPa and n = 0.2. True stress at the neck is 500 × 0.2^0.2 = 362 MPa. Engineering strength is lower by the lost area, 362 × exp(−0.2) = 297 MPa.",
   "This is why sheet for deep stampings is chosen for high n and not for total elongation. It is also why nanocrystalline metals, which are strong but hardly harden, neck almost at once."
  ],
  key:"A metal stretches uniformly until true strain equals its hardening exponent, and then it necks.",
  eq:["true-stress-strain", "strain-hardening"]},
 {id:"l-mat-06", d:"mat", s:"Fracture and fatigue", l:1, t:"A flaw size for every stress",
  b:[
   "A sharp crack concentrates stress so much that peak stress stops being useful. Fracture mechanics looks at the field around the tip instead, summed up in one number: K = Yσ√(πa). Fast fracture comes when K reaches the material's toughness, K_IC.",
   "That ties three things together: stress, flaw size and toughness. Fix any two and you know the third.",
   "Take 7075-type aluminum at 25 MPa√m and Y = 1.12 for an edge crack. At 250 MPa, the critical length is a = (1/π)(25/(1.12 × 250))² = 2.5 mm. With a tougher alloy at 35 it doubles to 5 mm. The stronger metal may be the worse choice, because the crack must be found before it gets that long.",
   "Critical size falls with the square of stress. Raise the stress 40 percent and you halve the flaw you can live with. Inspection methods, intervals and working stress are therefore one decision."
  ],
  key:"Toughness, stress and flaw size are locked together, so you cannot set an allowable stress without knowing what you can find.",
  eq:["stress-intensity", "critical-crack", "griffith"]},
 {id:"l-mat-07", d:"mat", s:"Metals and alloys", l:1, t:"Five ways to stop a dislocation",
  b:[
   "Yield happens when dislocations move, so every strengthening method is a way to block them. Solute atoms strain the lattice nearby. Cold work fills it with other dislocations. Grain boundaries stop slip from passing. Fine precipitates must be cut or bypassed. Transformations such as martensite combine several at once.",
   "Most cost ductility. Grain refinement is the exception, since it also helps toughness. The Hall-Petch relation gives σy = σ₀ + k/√d. For mild steel with σ₀ = 70 MPa and k = 0.74 MPa√m, cutting grain size from 100 µm to 10 raises yield from 144 to 304 MPa.",
   "Commercial alloys show the choices. Aluminum 5083 relies on dissolved magnesium and cold work, so welding does it limited harm. Alloy 7075 relies on precipitates a few nanometers across. It starts out about twice as strong, but welding heat dissolves or coarsens them and the strength is gone.",
   "Ask what does the strengthening, and you can guess what heat will do to it."
  ],
  key:"Know which obstacle gives an alloy its strength, because that tells you what will destroy it.",
  eq:["hall-petch", "taylor", "cold-work"]},
 {id:"l-mat-08", d:"mat", s:"Ceramics and glass", l:1, t:"Strength as a matter of chance",
  b:[
   "Ceramics are strong in principle, since their bonds are stiff and short. They are weak in tension in practice, because slip is so hard that nothing blunts a crack. Strength is then set by the worst flaw that happens to sit in the stressed volume.",
   "So one strength value is not enough. Weibull statistics give the chance of survival as exp[−(V/V₀)(σ/σ₀)^m]. The modulus m says how scattered the strengths are. Chalk is around 5, good engineering ceramics 10 to 20, and metals above 50.",
   "Size matters as a result. A part ten times bigger is weaker by the factor 10^(−1/m). For m = 10 that is 0.79, a 21 percent loss with no change of material. Test bars always flatter the part.",
   "Three responses follow. Make flaws smaller with fine powders and careful polishing. Test every part above service stress and discard failures. Or put the surface in compression, as in tempered glass."
  ],
  key:"A ceramic fails from its worst flaw, so its strength is a probability that falls with size.",
  eq:["weibull-ceramic", "porosity-modulus"]},
 {id:"l-mat-09", d:"mat", s:"Polymers", l:1, t:"What the glass transition means",
  b:[
   "In a polymer, whole chain segments of tens of atoms want to twist and slide. That takes room and thermal energy. Cool the material and at some range of temperature they can no longer keep up. It turns from rubbery to glassy. That is Tg.",
   "Nothing melts at Tg. There is no change of crystal, and the value depends on how fast you cool or test. A tenfold faster test moves it up by several degrees. This is why DSC and DMA give different numbers for one sample.",
   "Properties change greatly. Modulus drops from around 3 GPa to about 3 MPa in a lightly linked rubber. A tightly linked epoxy falls less, to perhaps 30 to 100 MPa, because the network still holds it.",
   "Structure sets the value. Stiff rings in the backbone raise it, and so do more crosslinks. Small molecules lower it by adding room. An epoxy that takes up 1 percent water can lose around 20 °C. Service limits for wet laminates are often set about 28 °C below wet Tg."
  ],
  key:"Tg is where chain segments stop keeping up, so it depends on rate and moisture as well as on chemistry.",
  eq:["fox", "moisture-uptake"]},
 {id:"l-mat-10", d:"mat", s:"Corrosion", l:1, t:"Small anodes die young",
  b:[
   "Corrosion in water is a tiny short-circuited battery. At the anode metal dissolves. At the cathode oxygen takes up the electrons. You need both, a metal path, and an electrolyte. Remove any one and it stops.",
   "Join two metals and the less noble one becomes the anode. How fast it goes depends mostly on area. The whole cathode gathers oxygen, and all of that current leaves through the anode. Aluminum rivets in a large copper plate vanish quickly. Copper rivets in aluminum plate do far less harm.",
   "That gives a rule that sounds backward: if you paint only one metal, paint the cathode. Paint the anode, and a scratch becomes a tiny anode facing a huge cathode. With an area ratio of 1,000 to 1, a gentle 1 µA/cm² on the cathode becomes 1 mA/cm² at the scratch. In aluminum that is about 11 mm a year.",
   "Passive metals bring another trap. Chloride breaks the film at one spot, and the intact surface around it acts as the large cathode."
  ],
  key:"Corrosion current is shared over the anode, so never pair a small anode with a large cathode.",
  eq:["corrosion-rate", "corrosion-current"]},
 {id:"l-mat-11", d:"mat", s:"Thermal and electrical", l:1, t:"Why tight clamps break hot parts",
  b:[
   "Heat a part that is free to grow and there is no stress. Hold it still and there is, because the clamp squeezes out the strain that heat put in. For a bar, σ = EαΔT. For a plate held in both directions, divide by (1 − ν).",
   "Aluminum has E = 70 GPa and α = 23 ppm/°C. Warm a clamped bar by 100 °C and σ = 70,000 × 23 × 10⁻⁶ × 100 = 161 MPa. The size of the bar does not matter. Invar, with α near 1.2, would see only 17.",
   "The same thing happens inside one part when it heats unevenly. The surface wants to grow and the core will not let it. Resistance to thermal shock scales roughly as σf·k/(Eα). Fused silica survives a plunge into water because its α is 0.5. Alumina, at 8, does not.",
   "Bonded pairs face it too. Aluminum glued to carbon and cured at 177 °C is stressed before any load arrives."
  ],
  key:"Thermal stress is modulus times blocked expansion, and it does not care how big the part is.",
  eq:["thermal-expansion", "thermal-stress", "thermal-shock"]},
 {id:"l-mat-12", d:"mat", s:"Characterization", l:2, t:"What an X-ray pattern tells you",
  b:[
   "X-rays scatter from every atom. In most directions the waves cancel. When the path between neighboring planes differs by a whole wavelength, they add: nλ = 2d sin θ. Each peak therefore reports one plane spacing.",
   "Copper Kα radiation has λ = 1.5406 Å. The (111) planes of aluminum are 2.338 Å apart, so sin θ = 1.5406/(2 × 2.338) = 0.329. That gives θ = 19.2° and a peak at 2θ = 38.5°.",
   "Peak position gives spacing, and so phase, alloying and strain. Peak height gives how much and which way the grains point. Peak width gives crystal size: small crystals have too few planes to cancel neatly, so the peak spreads. Scherrer's equation turns that into nanometers, though strain widens peaks as well.",
   "Know the limits. X-rays in a metal sample only the top tens of micrometers. Phases under a few percent are easy to miss. An amorphous material gives a broad hump. For local answers, use electron diffraction or EBSD."
  ],
  key:"Position tells spacing, height tells amount and texture, and width tells crystal size and strain.",
  eq:["bragg", "scherrer", "d-spacing"]},
 {id:"l-mat-13", d:"mat", s:"Defects and diffusion", l:2, t:"How precipitates block slip",
  b:[
   "A dislocation is a line that sweeps through a crystal. Pin it at two points and stress makes it bow out like a sail. The tighter the gap L between the pins, the more stress it takes: about τ = Gb/L. At the critical point the line wraps round, reconnects and leaves a loop behind. That is Orowan bypass.",
   "Aluminum has G = 26 GPa and b = 0.286 nm. For particles 100 nm apart, τ = 26,000 × 0.286/100 = 74 MPa. Multiply by about 3 for a polycrystal in tension and you gain some 220 MPa.",
   "When particles are tiny, a dislocation cuts straight through instead. Cutting gets harder as they grow. Bypass gets easier as they grow, because at fixed volume larger particles are farther apart. Peak strength lies where the two cross.",
   "That is the meaning of peak age. Underaged alloys are cut and overaged ones are bypassed. Overaging gives up some strength, often for better resistance to stress corrosion, as in 7075-T73."
  ],
  key:"Peak strength comes when particles are just as hard to cut as to go around.",
  eq:["shear-modulus", "taylor"]},
 {id:"l-mat-14", d:"mat", s:"Fracture and fatigue", l:2, t:"Cracks that grow a little each flight",
  b:[
   "A crack can grow at loads far below the fracture limit if the load repeats. Each cycle opens and blunts the tip, then closes and sharpens it, leaving a small step. Under a microscope the steps show as striations.",
   "Paris found that over a wide middle range the growth per cycle depends only on the swing in stress intensity: da/dN = C(ΔK)^m. For metals m is about 3 to 4.",
   "The exponent does the damage. With m = 3, raising the stress swing 26 percent doubles growth rate. Doubling the swing makes it 8 times faster. An error of 10 percent in stress becomes a 25 percent error in life. Small overlooked loads count.",
   "Most of the life is spent while the crack is short, since ΔK grows with √a. So a better inspection that finds a 1 mm crack in place of 3 mm buys far more time than a tougher alloy does. Below a threshold ΔK cracks stop, but short cracks in small grains can break that rule."
  ],
  key:"Growth rate follows stress swing to the third or fourth power, so small stress reductions buy long lives.",
  eq:["paris", "stress-intensity", "miner"]},
 {id:"l-mat-15", d:"mat", s:"Phase diagrams", l:3, t:"When a mixture unmixes by itself",
  b:[
   "Two phases usually form by nucleation. A small region of the new phase has to appear by chance and grow past a critical size, because its surface costs energy. The result is scattered particles with sharp edges.",
   "Some mixtures need no nucleus. Plot free energy against composition. Where the curve bends downward, any small ripple in composition lowers the energy, so ripples grow on their own. Atoms move from poor regions to rich ones, up the concentration gradient. This is spinodal decomposition.",
   "For a regular solution, the limits have a neat form: x = ½[1 ± √(1 − T/Tc)]. At half the critical temperature x runs from 0.15 to 0.85. Quench inside that window and the whole volume separates at once into an interwoven pattern, often 5 to 50 nm across. The scale is set by a balance: fine ripples cost too much gradient energy, and coarse ones need atoms to travel too far.",
   "It is useful in copper-nickel-tin spring alloys. It also does harm, making duplex stainless steels brittle near 475 °C."
  ],
  key:"Inside the spinodal there is no barrier to separation, so a fine, connected pattern appears everywhere at once.",
  eq:["critical-radius", "gibbs"]},
 {id:"l-mat-16", d:"mat", s:"Heat treatment", l:3, t:"Why precipitates never stop growing",
  b:[
   "After precipitation is finished, the structure keeps changing. Small particles have more surface for their volume, so their atoms sit at slightly higher energy and dissolve a little more readily. Atoms drift from small particles to large ones. The big grow, the small vanish and the total volume stays put. This is Ostwald ripening.",
   "Lifshitz, Slyozov and Wagner showed that the mean radius cubed grows in step with time: r³ − r₀³ = Kt. The rate K rises with interface energy, solubility and diffusivity.",
   "A cube law is slow. Once well past the start, ten times the time makes particles only 2.15 times larger. But temperature acts through diffusion, so in an aged aluminum alloy a rise of about 35 to 50 °C can do the same.",
   "Now the design rules are plain. Nickel superalloys keep their strength near 1,000 °C because γ′ matches the matrix lattice, making interface energy very low. Rhenium and tungsten diffuse slowly. Oxide particles barely dissolve at all, so oxide-dispersion alloys resist coarsening longest."
  ],
  key:"To hold strength at temperature, choose particles with low interface energy, low solubility and slow diffusion.",
  eq:["diffusion-arrhenius", "grain-growth"]},
 {id:"l-mat-17", d:"mat", s:"Polymers", l:3, t:"Trading temperature for time",
  b:[
   "Near and above Tg, heating a polymer does the same thing as waiting longer. Both give chains more opportunity to rearrange. So curves measured at several temperatures can be slid along the log-time axis until they form one master curve. A few hours in the lab can stand in for years.",
   "How far to slide comes from the WLF equation: log aT = −C₁(T − Tref)/(C₂ + T − Tref). With Tg as the reference, typical values are 17.4 and 51.6. At 20 °C above Tg, log aT = −17.4 × 20/71.6 = −4.9. Chains move about 70,000 times faster than at Tg.",
   "It holds from Tg to roughly 100 °C above. Below Tg the free volume is nearly frozen and an Arrhenius shift fits better. Using WLF there gives absurd lifetimes.",
   "One more trap: a glass is not at rest. It creeps toward equilibrium for years, growing denser, stiffer and less tough. This is physical aging. A fresh sample and a five-year-old one need different shifts. Reheating above Tg resets the clock."
  ],
  key:"Time and temperature are interchangeable near Tg, but only within the range where one mechanism is at work.",
  eq:["wlf", "maxwell", "arrhenius-ratio"]},
 {id:"l-mat-18", d:"mat", s:"Fracture and fatigue", l:3, t:"Why thick parts are more brittle",
  b:[
   "Stress at a crack tip cannot really be infinite, because metal yields. The plastic zone reaches about r = (1/π)(K/σy)² ahead of the crack in plane stress. Work done in that zone is most of the toughness.",
   "Thickness changes it. Near a free surface the metal can contract sideways, so it yields easily. Deep inside a thick plate the surrounding metal prevents it. Stress builds in all three directions, yielding is held back, the plastic zone shrinks to about a third, and toughness falls to a lower limit. That limit is K_IC, the plane-strain value.",
   "A valid test needs thickness of at least 2.5(K/σy)². For steel at 60 MPa√m and 1,000 MPa yield, that is 2.5 × 0.06² = 9 mm. Drop the yield to 400 and raise toughness to 150, and you would need 350 mm. Tough metals use the J-integral instead.",
   "In thin sheet, resistance climbs as the crack grows. That rising R-curve is why a skin can hold a long stable tear."
  ],
  key:"Constraint starves the crack tip of plasticity, so toughness from thin sheet must never be used for thick sections.",
  eq:["plastic-zone", "plane-strain-thickness", "stress-intensity"]},
 {id:"l-com-01", d:"com", s:"Fibers", l:1, t:"Why we bother with threads",
  b:[
   "Strong bonds do not guarantee a strong solid, because flaws decide where it breaks. Thin fibers fix that in two ways. There is little room for a large flaw, and drawing or heating under tension lines up the strongest bonds along the length.",
   "Carbon fiber is stacked graphite sheets that run mostly along the axis. More heat treatment aligns them better, which raises modulus. It also grows crystals, which makes the fiber more sensitive to flaws. So the stiffest grades are not the strongest.",
   "What aircraft pay for is property per weight. A standard fiber at 4,900 MPa and 1.80 g/cc has a specific strength of 2,720 MPa per g/cc. Aerospace aluminum at 570 and 2.81 has 203. The gap is over 13 times. It shrinks to 3 or so in a real laminate, once resin, other ply angles and damage allowances are counted.",
   "Glass is cheap and stretches well. Aramid is tough and poor in compression. Carbon is stiff and conducts. Choose by what limits the part."
  ],
  key:"Fibers win by being thin and aligned, but only part of the data-sheet advantage survives into a real laminate.",
  eq:["specific-stiffness", "weibull-fiber", "tow-load"]},
 {id:"l-com-02", d:"com", s:"Micromechanics", l:1, t:"Two averages that explain a ply",
  b:[
   "Load a ply along its fibers and both materials stretch equally. The stiff one carries most of the load. The ply modulus is a simple weighted average: E₁ = VfEf + VmEm. With 60 percent of a 230 GPa fiber and a 3.5 GPa resin, E₁ = 138 + 1.4 = 139 GPa. Resin supplies one percent of the stiffness.",
   "Load it crosswise and the parts sit in line, like springs end to end. They share stress instead of strain, and the soft one does the stretching. Now 1/E₂ = Vf/Ef + Vm/Em, using the fiber's crosswise modulus of about 15 GPa. That gives 6.5 GPa. Tests show 8 to 10, because fibers are not neat layers and the resin between them is held in place.",
   "So the ratio between directions is about 15 to 1. Better resin cannot do much for E₁, and better fiber cannot do much for E₂.",
   "Use the first formula with confidence. Use the second for trends, or switch to Halpin-Tsai."
  ],
  key:"Fibers set the properties along the ply, and the matrix sets everything else.",
  eq:["rom-e1", "rom-e2", "halpin-tsai"]},
 {id:"l-com-03", d:"com", s:"Matrix resins", l:1, t:"What the resin is really for",
  b:[
   "Fibers carry the load, so it is easy to treat resin as glue. It does four jobs. It moves load between fibers through shear. It holds them straight so they do not buckle in compression. It keeps out moisture and damage. And it decides how you can make the part.",
   "Epoxy is the usual choice because it sticks to sized carbon, shrinks only a few percent, and gives off nothing as it cures. Its weakness is brittleness. A basic aerospace epoxy has a G_IC near 0.1 to 0.2 kJ/m², while a tough thermoplastic such as PEEK is well above 1. Rubber or thermoplastic particles raise it, often placed between plies where cracks run.",
   "Bismaleimides extend hot wet service past 175 °C, and polyimides further, at a price in processing. Phenolics burn with little smoke, so they line cabins.",
   "Not all neat-resin toughness reaches the laminate. Fibers leave only a thin layer of resin to yield, so a tenfold gain in resin might give three- or fourfold in the ply."
  ],
  key:"The matrix controls compression, shear, temperature limit and processing, even though the fibers get the credit.",
  eq:["rom-g12", "dcb", "moisture-uptake"]},
 {id:"l-com-04", d:"com", s:"Laminate theory", l:1, t:"Why stacking order matters",
  b:[
   "In-plane stiffness depends only on how many plies point each way. Bending stiffness depends on where they are, because a ply counts by the square of its distance from the middle. Two laminates can share the same plies and pull the same, yet bend very differently.",
   "Compare [0/90]s and [90/0]s in carbon, with E₁ = 140 and E₂ = 9 GPa. Bending along the 0 direction, the outer pair supplies 7/8 of the section. With 0 outside, the effective modulus is about 140 × 7/8 + 9 × 1/8 = 124 GPa. With 90 outside it is about 25. That is five to one from order alone.",
   "Classical laminate theory packs this into three matrices. A handles stretching, D handles bending and B couples the two. Make the stack a mirror image about its middle and B is zero, so the panel stays flat after cure.",
   "Balance is a separate rule. For each +45 ply include a −45, or pulling the laminate will also shear it."
  ],
  key:"Symmetry keeps a laminate flat, balance keeps it from shearing, and plies near the surface control bending.",
  eq:["abd", "a-matrix", "plate-d"]},
 {id:"l-com-05", d:"com", s:"Manufacturing", l:1, t:"Autoclave, infusion or press",
  b:[
   "Every composite process does the same things: place fibers, wet them, squeeze out gas, and hold shape while the resin sets. They differ in when each step occurs and where pressure comes from.",
   "With prepreg, resin is already on the fiber at a controlled amount, usually 32 to 38 percent by weight. An autoclave adds about 7 bar, which keeps volatiles dissolved and gives fiber volumes near 60 percent. Quality is excellent. The vessel is costly and becomes the bottleneck.",
   "Infusion starts dry and uses vacuum alone, at most 1 bar. Tools are cheap and size is nearly unlimited, as wind blades show. The fiber fraction is usually 50 to 58 percent, and the resin has to be thin, below about 0.3 Pa·s, so highly toughened types are difficult.",
   "In resin transfer molding, two hard tools control both faces and give tight dimensions. High tooling cost pays off with volume. Out-of-autoclave prepreg sits in between. It has dry channels in it that let air escape under vacuum."
  ],
  key:"Choose the process by part size, rate and required fiber fraction, and then ask where the pressure comes from.",
  eq:["cpt", "vf-areal", "fill-time"]},
 {id:"l-com-06", d:"com", s:"Failure and damage", l:1, t:"Laminates fail in stages",
  b:[
   "Metal yields and then breaks. A laminate collects damage. The first event is usually cracking in the 90° plies, since they are loaded across the fibers, where resin rules. They crack at about 0.5 percent strain, while carbon fibers last to 1.5 or more.",
   "The cracks space themselves out. Stiffness falls a little, perhaps a few percent in a cross-ply carbon laminate. Final failure waits until the 0° fibers break. So first ply failure and last ply failure are different numbers, and you should know which one a report means.",
   "Between them comes delamination. Crack tips and free edges put tension and shear on the resin between plies, and layers separate. Under tension that may be tolerable. In compression, thin separated layers buckle, and strength drops quickly.",
   "Criteria divide by what they notice. Maximum stress and Tsai-Wu ask whether a ply fails. Hashin also asks how: fiber or matrix, tension or compression. For gradual damage you need the second kind."
  ],
  key:"Matrix cracks come first, delamination links them, and fibers decide the end.",
  eq:["max-stress", "tsai-wu", "hashin-matrix"]},
 {id:"l-com-07", d:"com", s:"Sandwich and core", l:1, t:"Stiffness from spacing",
  b:[
   "Bending stretches one face of a panel and squeezes the other. The middle does little. Replace it with something light and the panel works like an I-beam: faces are flanges and core is the web.",
   "For thin faces, stiffness per width is D ≈ E·t·c²/2, where c is the distance between face centers. Take two 1 mm aluminum faces on 20 mm of core. D = 70,000 × 1 × 21²/2 = 15.4 million N·mm. The same metal as one 2 mm sheet has 70,000 × 2³/12 = 46,700. The core made it about 330 times stiffer.",
   "The core must earn its place. It carries nearly all the shear, keeps the faces apart, and stops them wrinkling. A weak core adds shear deflection that simple beam formulas leave out, which is a common mistake for short spans.",
   "Each failure has its own cure. Face yielding needs thicker faces. Core shear needs denser core. Wrinkling needs a stiffer one. Local crushing needs an insert where the load enters."
  ],
  key:"Spacing the faces buys stiffness with its square, and the core has to survive the shear that comes with it.",
  eq:["sandwich-d", "core-shear", "wrinkling"]},
 {id:"l-com-08", d:"com", s:"Cure and process", l:2, t:"Two different ways to stop flowing",
  b:[
   "A curing thermoset goes through two events that are easy to confuse. Gelation happens when the network first spans the part. For a given resin it comes at a fixed conversion, often 50 to 60 percent. Flow ends for good.",
   "Vitrification happens when the rising Tg of the resin catches up with the oven temperature. The resin turns to glass and the reaction slows almost to nothing, since chain ends can no longer reach each other. It can be undone by heating.",
   "The DiBenedetto equation follows Tg as cure proceeds. Suppose uncured resin has Tg = 0 °C and full cure 210 °C, with λ = 0.45. At conversion 0.8, Tg = 210 × (0.45 × 0.8)/(1 − 0.55 × 0.8) = 135 °C. So a 135 °C hold stalls near 80 percent, however long you wait.",
   "A free-standing postcure uses this. Cure at a moderate temperature on a cheap tool, then ramp slowly in an oven, keeping the temperature just under the rising Tg."
  ],
  key:"Gelation is set by conversion and is permanent, while vitrification is set by temperature and only pauses the cure.",
  eq:["dibenedetto", "degree-of-cure", "gel-point"]},
 {id:"l-com-09", d:"com", s:"Joining", l:2, t:"Glue lines carry load at their ends",
  b:[
   "Lap two sheets and bond them, and you might expect the adhesive to share the load evenly. It does not. At each end one sheet is fully loaded and the other empty, so they stretch by different amounts. The adhesive must absorb the difference, and shear peaks there.",
   "Volkersen's model gives the length over which it fades. For equal sheets, 1/λ = √(Etη/(2G)), where η is bond thickness. With E = 70 GPa, t = 2 mm, G = 1 GPa and η = 0.2 mm, it is √(70,000 × 2 × 0.2/2,000) = 3.7 mm. Beyond a few of those lengths per end, a longer overlap adds almost no strength. It gives a low-stress middle that resists creep and forgives flaws.",
   "Peel is worse than shear. The two loads are offset, so the joint bends and lifts at the ends. Composite laminates often split in their top ply before the glue fails.",
   "Tapered ends, ductile adhesives and scarf joints all spread the peak. Extra bond area at the same thickness does not."
  ],
  key:"The ends of a bonded lap do the work, so soften the ends before you lengthen the overlap.",
  eq:["volkersen", "lap-shear", "scarf"]},
 {id:"l-com-10", d:"com", s:"Micromechanics", l:2, t:"How a broken fiber gets its load back",
  b:[
   "Fibers in a ply never all break at once. A weak one snaps early. At the break its stress is zero. Moving away from it, the resin gripping its surface passes load in by shear, until the fiber is fully stressed again.",
   "Assume the interface slips at constant shear stress τ. Balance forces over a fiber of diameter d and the length needed to build stress σ on each side is σd/(4τ). The critical length, for loading and unloading together, is lc = σf·d/(2τ).",
   "For carbon at 4,900 MPa, 7 µm and τ = 60 MPa, lc = 4,900 × 0.007/120 = 0.29 mm. A break makes a fraction of a millimeter useless, and no more. Chopped fibers must be many times lc to work well. At 10 lc the average stress is 95 percent of a continuous one.",
   "A stronger bond is not always better. If τ is very high, a break sends a sharp crack into neighbors and the ply fails like glass. Some debonding and pull-out absorbs energy."
  ],
  key:"Load recovers within a critical length set by fiber strength, diameter and interface shear strength.",
  eq:["critical-length", "shear-lag", "rom-e1"]},
 {id:"l-com-11", d:"com", s:"3D reinforcement", l:2, t:"Threads through the thickness",
  b:[
   "A laminate has nothing but resin between its plies, so a delamination costs only about 0.25 kJ/m² to spread. Through-thickness reinforcement adds bridges. Options include 3D weaving, stitching, tufting and thin rods called Z-pins.",
   "They do not stop a crack from starting. Once it passes, they hold the faces together behind the tip, and the crack must drag them out. The work is easy to estimate. For rods covering an area fraction A, diameter D and pull-out length h against friction τ, G = 2Aτh²/D. With A = 0.02, τ = 10 MPa, h = 2 mm and D = 0.28 mm, G = 5.7 kJ/m². That is over 20 times the plain laminate.",
   "Because of h², the benefit grows with laminate thickness and shrinks in thin skins.",
   "Every bridge has a cost. It pushes in-plane fibers aside, leaves small resin pockets and crimps the plies. Losses of 5 to 15 percent in-plane are common, with compression affected most. Dense patterns at joints and edges, and none elsewhere, is a sensible compromise."
  ],
  key:"Through-thickness fibers work by bridging and pull-out, so use them where peeling loads are and not everywhere.",
  eq:["bridging-pullout", "stitch-density", "dcb"]},
 {id:"l-com-12", d:"com", s:"Laminate theory", l:2, t:"Stress that is there before the load",
  b:[
   "Along the fiber a carbon ply hardly changes size with temperature. Across it, it moves about 27 ppm/°C. Bond plies at right angles, cure them hot and cool them down. Each 90° ply wants to shrink and its 0° neighbor will not let it. It ends up in tension.",
   "Estimate the size for a ply held rigidly: σ ≈ E₂(α₂ − α₁)ΔT. With 9 GPa, 27 ppm and 150 °C of cooling, σ = 9,000 × 27 × 10⁻⁶ × 150 = 36 MPa. The transverse strength of the ply is only about 60 to 80. Half of it may be used up before anyone touches the part.",
   "Now go to liquid hydrogen at −253 °C. The cooling is well over 400 °C, and resin gets stiffer as it chills. Plies crack from cold alone. That is the main obstacle for bare composite fuel tanks.",
   "Moisture works the other way. As resin swells it relieves part of the stress. Thin plies help too, because a crack in a thin ply releases less energy and is harder to spread."
  ],
  key:"Cure leaves crosswise plies in tension, so part of their strength is spent before service begins.",
  eq:["residual-stress", "residual-strain", "cte-transverse"]},
 {id:"l-com-13", d:"com", s:"Testing and inspection", l:2, t:"Why compression is the hard test",
  b:[
   "Tension tests are fairly forgiving. Compression tests are not, because the fixture itself can cause the failure. A slender coupon buckles. Loading its ends crushes them. A slight misalignment bends it, and one face fails early.",
   "Several methods deal with this. Shear loading through grips avoids crushed ends. Combined loading, as in ASTM D6641, splits the job between ends and faces. Short gauge lengths prevent buckling: the critical stress is roughly π²E/(12(L/t)²) for pinned ends, less a correction for shear. With E = 60 GPa, L = 13 mm and t = 2 mm, it is about 1,170 MPa, safely above a 600 MPa laminate.",
   "Always bond strain gauges on both faces. If they read more than 10 percent apart at failure, bending spoiled the test.",
   "Then study how it broke. A failure inside a grip or splitting at a tab is about the fixture. A valid one is in the gauge section. Scatter from fixtures can easily exceed scatter from the material, and it always lowers your design values."
  ],
  key:"In compression you are testing the alignment as much as the laminate, so measure bending and check the failure site.",
  eq:["euler", "margin-of-safety"]},
 {id:"l-com-14", d:"com", s:"Manufacturing", l:3, t:"Predicting how long infusion takes",
  b:[
   "Resin moving through fabric obeys Darcy's law: speed equals permeability times pressure gradient over viscosity. As the front advances, the same vacuum has to drag a longer column, so it slows. Integrate and the fill time is t = φμL²/(2KΔP), with φ the open fraction.",
   "Take a carbon preform with φ = 0.45 and K = 10⁻¹¹ m², a resin of 0.2 Pa·s, 1 bar, and 1 m to go. Then t = 0.45 × 0.2 × 1/(2 × 10⁻¹¹ × 10⁵) = 45,000 s, over 12 hours. The resin gels first. Add a mesh on top with permeability 100 times higher and resin races along the surface, then soaks down a few millimeters. Filling takes minutes.",
   "Permeability falls steeply with fiber content. Going from 50 to 60 percent can cut it by more than half.",
   "The danger is the easy path. A 1 mm gap along an edge behaves like a pipe with K near 10⁻⁷ m². Resin runs around and seals off a dry island. This is race tracking, and careful edges prevent it."
  ],
  key:"Fill time rises with distance squared over permeability, so flow paths matter far more than a better pump.",
  eq:["darcy", "fill-time", "kozeny-carman"]},
 {id:"l-com-15", d:"com", s:"Failure and damage", l:3, t:"One degree of waviness",
  b:[
   "Theory once suggested carbon plies should reach enormous compressive strength, limited by fibers buckling together at a stress near the matrix shear modulus over Vm. Real plies fail at about a third to a half of that. The missing piece is waviness.",
   "A fiber tilted by angle φ turns some compression into shear in the resin. That shear rotates it more, which raises the shear. When resin yields, the rotation runs away and a band of fibers folds. This is a kink band.",
   "Budiansky's formula gives σc = τy/(φ + γy), with τy and γy the shear yield stress and strain. Take τy = 60 MPa and γy = 0.012. At 2° of tilt, 0.035 radians, strength is 60/0.047 = 1,280 MPa. At 3° it is 930. One extra degree cost 27 percent.",
   "Three facts follow. Resin yield in shear matters as much as fiber choice. Hot wet conditions, which lower τy, hurt compression most. And a wrinkle that looks harmless may govern the part."
  ],
  key:"Compression strength is matrix shear yield divided by misalignment, so straight fibers are worth more than strong ones.",
  eq:["ud-strength", "rom-g12"]},
 {id:"l-com-16", d:"com", s:"Cure and process", l:3, t:"The pressure that keeps voids away",
  b:[
   "Resin always holds some water. When it is heated, that water wants to become vapor. A bubble grows if its vapor pressure exceeds the pressure in the resin around it. Hold the resin above that and water stays dissolved.",
   "Kardos turned this into a stability limit: p ≥ 4,962·exp(−4,892/T)·RH, with p in atmospheres, T in kelvin and RH the percent humidity where the prepreg was stored. At 50 percent and 121 °C, that is 1.0 atm. At 177 °C, it is 4.7. This shows why vacuum-only cures gel at lower temperature first, and why drying matters so much for them.",
   "The subtle point is which pressure counts. The autoclave presses on the bag, but that load is shared by resin and fiber bed. As resin bleeds out, fibers touch and act like a spring. They take up load and resin pressure falls. A part can be under 7 bar and still have resin near vacuum.",
   "So bleeding too much makes voids. Modern net-resin prepregs hardly bleed, for this reason."
  ],
  key:"Voids depend on pressure in the resin and not on the gauge, so keep moisture low and avoid bleeding too much.",
  eq:["void-content", "ideal-gas", "moisture-uptake"]},
 {id:"l-com-17", d:"com", s:"Testing and inspection", l:3, t:"Why big holes hurt more",
  b:[
   "In an isotropic wide plate, stress at the edge of a round hole is three times the average, for any size. If that peak decided failure, all holes would cut strength to a third. Tests on laminates show small holes cost much less than large ones.",
   "Whitney and Nuismer proposed a simple fix. Failure occurs when stress at a fixed distance d₀ from the edge reaches the unnotched strength. For a quasi-isotropic laminate the ratio is 2/(2 + ξ² + 3ξ⁴), with ξ = R/(R + d₀).",
   "Use d₀ = 1 mm. A 6.4 mm hole has ξ = 0.76 and keeps 56 percent of its strength. A 25.4 mm hole has ξ = 0.93 and keeps 39. The big hole spreads high stress over a wider zone, so d₀ lies well inside it.",
   "Physically, d₀ stands for a damage zone where splits and small delaminations blunt the peak. It is fitted and not a constant of nature. It changes with layup, ply thickness and temperature, so measure it for each laminate family."
  ],
  key:"Notched strength depends on hole size because damage blunts the peak over a nearly fixed distance.",
  eq:["point-stress", "ortho-kt"]},
 {id:"l-com-18", d:"com", s:"Design and certification", l:3, t:"From a coupon to a design number",
  b:[
   "You cannot design to an average, since half of all parts would be weaker. A B-basis value is one that at least 90 percent of the population exceeds, stated with 95 percent confidence. A-basis raises 90 to 99 and is used where one part failing would lose the structure.",
   "For normal data it is the mean minus k standard deviations, and k depends on sample size. Suppose 18 coupons average 600 MPa with 6 percent scatter, 36 MPa. With k = 1.97, the B-basis is 529 MPa. With only 5 coupons k is about 3.4, and the value drops to 478. Testing more buys strength without changing the material.",
   "That is only the bottom of the pyramid. Above it come elements, then details, subcomponents and one full article. Each level finds failure modes that the level below could not show. Coupons never reveal a stringer peeling from a skin.",
   "Damage tolerance adds the last cut. Barely visible impact damage must hold ultimate load. That often sets the strain limit for the whole structure, below 0.5 percent in compression."
  ],
  key:"Allowables pay for scatter and small samples, and impact damage usually costs more than both.",
  eq:["b-basis", "margin-of-safety", "strain-allowable", "knockdown"]}
];
