const bcrypt = require('bcryptjs');

function seed(db) {
  const { count } = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (count > 0) return;

  const hash = bcrypt.hashSync('password123', 8);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, passwordHash, role, skills, bio, projectCount)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const users = [
    ['Marcus Rodriguez', 'marcus@example.com', hash, 'Contractor',
      JSON.stringify(['Electrical', 'Low Voltage', 'Solar']),
      'Licensed master electrician with 15 years of commercial and residential experience across the Chicago metro area.', 42],
    ['Sarah Chen', 'sarah@example.com', hash, 'Engineer',
      JSON.stringify(['Structural Engineering', 'Steel Design', 'Seismic Analysis']),
      'PE-licensed structural engineer specializing in commercial high-rises and industrial facilities.', 28],
    ['James O\'Brien', 'james@example.com', hash, 'Architect',
      JSON.stringify(['Commercial Design', 'Historic Preservation', 'Sustainable Design']),
      'Registered architect with a focus on adaptive reuse and historic preservation projects in the Northeast.', 35],
    ['Tanya Williams', 'tanya@example.com', hash, 'Contractor',
      JSON.stringify(['Plumbing', 'Fire Suppression', 'Hydronic Heating']),
      'Master plumber with expertise in commercial buildouts, medical facilities, and large residential developments.', 58],
    ['David Kim', 'david@example.com', hash, 'Engineer',
      JSON.stringify(['Civil Engineering', 'Site Development', 'Drainage']),
      'Civil engineer specializing in site development, grading, and underground utilities for mixed-use projects.', 31],
    ['Patricia Torres', 'patricia@example.com', hash, 'Contractor',
      JSON.stringify(['HVAC', 'Building Automation', 'Refrigeration']),
      'HVAC contractor with 20 years designing and installing systems for healthcare, retail, and office environments.', 67],
    ['Robert Johnson', 'robert@example.com', hash, 'Architect',
      JSON.stringify(['Residential Design', 'Interior Architecture', 'Custom Homes']),
      'Award-winning residential architect known for blending modern aesthetics with functional family living spaces.', 22],
    ['Emily Parker', 'emily@example.com', hash, 'Contractor',
      JSON.stringify(['Carpentry', 'Millwork', 'Finish Carpentry']),
      'Custom carpentry and millwork specialist with a portfolio spanning luxury condos, hotels, and corporate offices.', 47],
    ['Carlos Mendez', 'carlos@example.com', hash, 'Contractor',
      JSON.stringify(['Concrete', 'Formwork', 'Shotcrete']),
      'Concrete subcontractor with deep expertise in foundations, tilt-up construction, and decorative concrete finishes.', 53],
    ['Lisa Anderson', 'lisa@example.com', hash, 'Engineer',
      JSON.stringify(['MEP Engineering', 'Electrical Systems', 'Lighting Design']),
      'MEP engineer providing full-service mechanical, electrical, and plumbing design for commercial and institutional projects.', 39],
  ];

  const insertedUsers = users.map(u => {
    const info = insertUser.run(...u);
    return info.lastInsertRowid;
  });

  const [marcusId, sarahId, jamesId, tanyaId, davidId, patriciaId, robertId, emilyId, carlosId, lisaId] = insertedUsers;

  const insertJob = db.prepare(`
    INSERT INTO jobs (ownerId, title, description, trade, city, budgetMin, budgetMax, deadline, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const jobs = [
    [marcusId,
      'Commercial Electrical Rewiring — Downtown Office Tower',
      'Full electrical system upgrade for a 12-story office building in the Loop. Scope includes panel replacement, new distribution boards, LED retrofit throughout all common areas, and installation of EV charging stations in the parking garage. Must coordinate with active tenants and work primarily after hours.',
      'Electrical', 'Chicago', 18000, 28000, '2026-07-15', 'open'],
    [tanyaId,
      'Bathroom Addition & Full Plumbing Overhaul — Residential',
      'Adding a primary suite with en-suite bathroom to a 1970s ranch home. Scope includes running new supply and drain lines, installing a soaking tub, dual vanity, steam shower, and upgrading the water heater to a tankless unit. Home is occupied so weekend work preferred.',
      'Plumbing', 'Houston', 9500, 14000, '2026-06-30', 'open'],
    [sarahId,
      'Steel Frame Installation — Distribution Warehouse',
      'Erection of a pre-engineered steel building frame for a 40,000 sq ft distribution warehouse. Includes anchor bolt installation, column erection, roof framing, and bracing per structural drawings. Site is graded and concrete slab is ready.',
      'Steel Fabrication', 'Dallas', 48000, 72000, '2026-08-01', 'open'],
    [patriciaId,
      'HVAC System Replacement — Medical Clinic Expansion',
      'Complete replacement of rooftop units and interior air handlers for a 6,000 sq ft medical clinic. New system must meet ASHRAE 170 ventilation standards for healthcare. Includes new controls integration with the existing BAS and commissioning documentation.',
      'HVAC', 'Phoenix', 22000, 35000, '2026-07-01', 'open'],
    [jamesId,
      'Foundation Repair & Waterproofing — Historic Commercial Block',
      'Structural repair of deteriorated foundation walls in a 1910 brick commercial building. Scope includes crack injection, carbon fiber reinforcement straps, interior drainage system, and full exterior waterproofing membrane. Building is on the historic register — all work must comply.',
      'Concrete', 'Boston', 38000, 58000, '2026-09-01', 'open'],
    [davidId,
      'Roof Replacement — 48-Unit Apartment Complex',
      'Complete tear-off and replacement of existing built-up roofing system on a 3-building apartment complex. New TPO membrane over rigid insulation, new flashing, gutters, and downspouts. All units must remain occupied. Phased approach required.',
      'Roofing', 'Miami', 85000, 130000, '2026-10-15', 'open'],
    [emilyId,
      'Luxury Finish Carpentry — High-Rise Condo Unit',
      'Custom millwork package for a 3,200 sq ft penthouse condo. Scope includes floor-to-ceiling built-in library, custom kitchen cabinetry, coffered ceiling in the primary suite, and all door/window trim. Materials: white oak veneer with brushed brass hardware.',
      'Carpentry', 'Seattle', 16000, 24000, '2026-06-15', 'open'],
    [carlosId,
      'Parking Structure Concrete Repair — Level 3 Deck',
      'Repair of spalled and delaminated concrete on Level 3 of a 5-story parking garage. Scope includes saw-cut removal of deteriorated concrete, rebar replacement and epoxy coating, patching with high-strength concrete, and application of penetrating sealer to the full deck.',
      'Concrete', 'Denver', 42000, 65000, '2026-07-30', 'open'],
    [lisaId,
      'Commercial Kitchen Electrical Fit-Out — Restaurant',
      'Full electrical fit-out for a new 2,400 sq ft restaurant opening in a converted retail space. Scope includes 3-phase service upgrade, hood exhaust fan wiring, walk-in cooler/freezer circuits, POS and audio/video rough-in, and code compliance inspection.',
      'Electrical', 'Atlanta', 13000, 19000, '2026-06-01', 'open'],
    [jamesId,
      'Masonry Restoration — Victorian Church Facade',
      'Full tuckpointing and masonry restoration of the front facade of a 130-year-old stone church. Scope includes mortar analysis and matching, joint repointing, stone consolidant treatment, and reattachment of two ornamental keystones. SHPO documentation required.',
      'Masonry', 'Portland', 27000, 44000, '2026-08-15', 'active'],
    [marcusId,
      'Solar PV Installation — Corporate Office Campus',
      'Design and installation of a 500 kW rooftop solar array across 3 buildings on a corporate campus. Includes structural assessment, new switchgear, net metering interconnection with the utility, and a monitoring dashboard. Must achieve IQ-8 microinverter topology per spec.',
      'Electrical', 'Phoenix', 55000, 85000, '2026-11-01', 'open'],
    [davidId,
      'Underground Utility Installation — Mixed-Use Development',
      'Installation of water, sewer, gas, and telecommunications conduit for a 2-acre mixed-use development site. Approximately 800 linear feet of trenching. Must coordinate with the city inspector and utility companies for connections at the street.',
      'Civil', 'Chicago', 32000, 52000, '2026-09-15', 'active'],
  ];

  const insertedJobs = jobs.map(j => {
    const info = insertJob.run(...j);
    return info.lastInsertRowid;
  });

  const insertBid = db.prepare(`
    INSERT INTO bids (jobId, bidderId, price, timeline, pitch, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const bids = [
    [insertedJobs[0], tanyaId, 22500, '6 weeks', 'We\'ve rewired three comparable Loop towers in the past two years. Our crew of 8 works exclusively after 6pm to minimize tenant disruption. Fully licensed and insured in Illinois.', 'pending'],
    [insertedJobs[0], carlosId, 26000, '8 weeks', 'Competitive bid with full project management included. We source all materials through our preferred supplier for a 10% cost advantage. Happy to provide three references from similar scope.', 'pending'],
    [insertedJobs[1], marcusId, 11200, '3 weeks', 'Specializing in occupied residential plumbing. I keep a spotless jobsite and communicate daily updates to homeowners. All work to code with permit pulled before demo.', 'pending'],
    [insertedJobs[1], emilyId, 13500, '4 weeks', 'Full-service plumbing and tile package. I can coordinate the finish work so you deal with one contractor, not two. Tankless unit supply and installation included.', 'pending'],
    [insertedJobs[2], carlosId, 58000, '10 weeks', 'Our crew of 12 has erected over 2 million sq ft of pre-engineered steel. We carry our own crane, reducing your coordination burden significantly.', 'pending'],
    [insertedJobs[2], davidId, 65000, '12 weeks', 'Full-service structural erection with PE-stamped as-built drawings included. We\'ve worked with this building manufacturer before and know their connection details.', 'pending'],
    [insertedJobs[3], lisaId, 28000, '5 weeks', 'We designed and installed the HVAC for the Banner Urgent Care on Bell Rd — happy to connect you with their facilities manager. All healthcare commissioning documentation provided.', 'pending'],
    [insertedJobs[4], sarahId, 44000, '7 weeks', 'Structural PE on staff to oversee all repair work and provide stamped drawings for the historic commission. We\'ve done three similar projects in the Back Bay.', 'pending'],
    [insertedJobs[5], marcusId, 95000, '14 weeks', 'Roofing division of our commercial GC firm. 20-year NDL warranty available through Carlisle. We have experience phasing occupied multi-family re-roofs — 24 projects completed.', 'pending'],
    [insertedJobs[6], sarahId, 19500, '5 weeks', 'Custom millwork studio in Georgetown. We can match any profile and source FSC-certified white oak. Shop drawings within 5 days of contract signing.', 'pending'],
    [insertedJobs[7], emilyId, 52000, '8 weeks', 'Parking structure concrete restoration is our specialty. We carry ICRI certifications and use Sika repair systems with a 10-year material warranty.', 'pending'],
    [insertedJobs[8], patriciaId, 15800, '3 weeks', 'Commercial electrical for restaurants is 40% of our annual revenue. We know the health inspector\'s requirements cold and have never failed a final inspection.', 'pending'],
    // Accepted bids for 'active' jobs
    [insertedJobs[9], carlosId, 34000, '6 weeks', 'Stone masonry restoration is our heritage work — literally. Third generation masons. We\'ll have a mortar sample approved by SHPO within two weeks of contract.', 'accepted'],
    [insertedJobs[11], sarahId, 42000, '10 weeks', 'Civil utility installation is our primary scope. We own all our excavation equipment and can self-perform every trade on this scope. One call, one contract.', 'accepted'],
  ];

  bids.forEach(b => insertBid.run(...b));

  const insertMessage = db.prepare(`
    INSERT INTO messages (jobId, senderId, body, attachmentUrl)
    VALUES (?, ?, ?, ?)
  `);

  const messages = [
    [insertedJobs[9], jamesId, 'Carlos, contracts are signed and NTP is issued. Confirming your mobilization date of June 2nd. The church administrator is expecting your crew at 7am.', null],
    [insertedJobs[9], carlosId, 'Confirmed. We\'ll have 4 masons on-site Monday the 2nd. I\'ve already ordered the mortar analysis kit from the lab — results back by the 5th.', null],
    [insertedJobs[9], jamesId, 'The SHPO liaison asked if we can photograph all four facade elevations before demo begins. Can your crew do a photo walkdown Friday afternoon?', null],
    [insertedJobs[9], carlosId, 'Absolutely. Here are the pre-work photos from the north and west elevations.', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'],
    [insertedJobs[9], jamesId, 'Perfect, those are exactly what they need. I\'ll forward to SHPO this afternoon.', null],
    [insertedJobs[9], carlosId, 'Mortar analysis came back. It\'s a lime-based mix, approx 1:2:9 cement/lime/sand. I\'ve sourced a matching pre-mixed mortar from Edison Coatings. Sending samples to your office Monday.', null],
    [insertedJobs[9], jamesId, 'Samples approved — color and texture are spot on. You\'re cleared to proceed with full tuckpointing. What\'s the projected completion for the north bay?', null],
    [insertedJobs[11], davidId, 'Sarah, quick update — permitting approved today. We\'re pulling the right-of-way permit tomorrow and plan to mobilize excavation equipment on the 8th.', null],
    [insertedJobs[11], sarahId, 'Great news. The civil drawings are finalized and stamped — I\'ll upload them here. The water/sewer tie-in location moved 12 feet east per the city\'s request; all my sheets are updated.', 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800'],
    [insertedJobs[11], davidId, 'Got the sheets, thank you. I noticed a potential conflict at station 4+50 where the gas line may cross the proposed storm drain. Can we schedule a utility locating service before we open the trench?', null],
    [insertedJobs[11], sarahId, 'Yes, good catch. I\'ll coordinate with JULIE today. We should also add a note in the spec about vacuum excavation within 2 feet of the existing water main.', null],
    [insertedJobs[11], davidId, 'JULIE locate is scheduled for the 6th. Vacuum excavation equipment is on our equipment list — no issue there. Attached is the updated schedule.', null],
  ];

  messages.forEach(m => insertMessage.run(...m));

  console.log('Database seeded with sample data.');
}

module.exports = { seed };
