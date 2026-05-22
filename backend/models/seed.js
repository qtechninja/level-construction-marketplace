// Populates the database with realistic sample data on first run.
// Only seeds when the users table is empty so restarts don't duplicate rows.
function seed(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (count > 0) return;

  const insertUser = db.prepare(
    `INSERT INTO users (name, role, trade, location, bio, createdAt)
     VALUES (@name, @role, @trade, @location, @bio, @createdAt)`
  );
  const insertJob = db.prepare(
    `INSERT INTO jobs (userId, title, description, trade, budget, location, status, createdAt)
     VALUES (@userId, @title, @description, @trade, @budget, @location, @status, @createdAt)`
  );
  const insertBid = db.prepare(
    `INSERT INTO bids (jobId, userId, amount, timeline, note, status, createdAt)
     VALUES (@jobId, @userId, @amount, @timeline, @note, @status, @createdAt)`
  );
  const insertMessage = db.prepare(
    `INSERT INTO messages (jobId, senderId, body, createdAt)
     VALUES (@jobId, @senderId, @body, @createdAt)`
  );

  const daysAgo = (d) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - d);
    return dt.toISOString().slice(0, 19).replace('T', ' ');
  };

  const seedAll = db.transaction(() => {
    const users = [
      { name: 'Marcus Hale', role: 'contractor', trade: 'General Contracting', location: 'Austin, TX', bio: 'Commercial GC with 18 years building retail and mixed-use sites across central Texas.', createdAt: daysAgo(120) },
      { name: 'Priya Raman', role: 'engineer', trade: 'Structural Engineering', location: 'Austin, TX', bio: 'PE specializing in steel and reinforced-concrete frames for mid-rise construction.', createdAt: daysAgo(95) },
      { name: 'Diego Fuentes', role: 'contractor', trade: 'Concrete & Foundations', location: 'San Antonio, TX', bio: 'Foundation specialist running crews on residential and light-commercial pours.', createdAt: daysAgo(80) },
      { name: 'Hannah Whitfield', role: 'engineer', trade: 'Civil Engineering', location: 'Dallas, TX', bio: 'Civil engineer focused on site grading, drainage, and stormwater compliance.', createdAt: daysAgo(70) },
      { name: 'Theo Nakamura', role: 'engineer', trade: 'MEP Engineering', location: 'Houston, TX', bio: 'Mechanical/electrical/plumbing design for commercial fit-outs and retrofits.', createdAt: daysAgo(60) },
      { name: 'Carla Mendez', role: 'contractor', trade: 'Electrical', location: 'Houston, TX', bio: 'Licensed master electrician handling commercial wiring and panel upgrades.', createdAt: daysAgo(55) },
      { name: 'Owen Bradshaw', role: 'engineer', trade: 'Architecture', location: 'Dallas, TX', bio: 'Registered architect designing adaptive-reuse and tenant-improvement projects.', createdAt: daysAgo(45) },
      { name: 'Lena Sørensen', role: 'engineer', trade: 'Geotechnical Engineering', location: 'San Antonio, TX', bio: 'Geotech consultant for soil reports, slope stability, and foundation design.', createdAt: daysAgo(40) },
      { name: 'Ray Coleman', role: 'contractor', trade: 'Roofing', location: 'Austin, TX', bio: 'Commercial roofing contractor — TPO, EPDM, and standing-seam metal systems.', createdAt: daysAgo(30) },
      { name: 'Aisha Bello', role: 'engineer', trade: 'Structural Engineering', location: 'Houston, TX', bio: 'Structural engineer with a focus on seismic retrofits and timber framing.', createdAt: daysAgo(25) },
    ];

    const userIds = users.map((u) => Number(insertUser.run(u).lastInsertRowid));

    const jobs = [
      { userId: userIds[0], title: 'Structural review for 4-story mixed-use frame', description: 'Need a PE to review and stamp structural drawings for a 4-story mixed-use building in East Austin. Steel frame over concrete podium. Drawings 70% complete; looking for review, calcs, and sealed set.', trade: 'Structural Engineering', budget: 14000, location: 'Austin, TX', status: 'awarded', createdAt: daysAgo(18) },
      { userId: userIds[0], title: 'Roof replacement — 22,000 sq ft retail center', description: 'Tear-off and TPO replacement on an aging retail center. Need bids covering material, labor, and tapered insulation. Tight occupancy schedule, weekend work likely.', trade: 'Roofing', budget: 96000, location: 'Austin, TX', status: 'open', createdAt: daysAgo(6) },
      { userId: userIds[2], title: 'Foundation design for hillside residence', description: 'Geotechnical and foundation design for a custom home on a sloped lot with expansive clay. Need soil report interpretation and a pier-and-beam design.', trade: 'Geotechnical Engineering', budget: 8500, location: 'San Antonio, TX', status: 'open', createdAt: daysAgo(4) },
      { userId: userIds[2], title: 'Slab-on-grade for 12,000 sq ft warehouse', description: 'Concrete crew needed for a warehouse slab pour with vapor barrier and rebar mat. Site is graded and ready. Looking for schedule and price.', trade: 'Concrete & Foundations', budget: 41000, location: 'San Antonio, TX', status: 'open', createdAt: daysAgo(9) },
      { userId: userIds[5], title: 'Electrical service upgrade — office retrofit', description: 'Upgrade 400A service and re-feed panels for a downtown office retrofit. Coordination with MEP design required. Permitting in progress.', trade: 'Electrical', budget: 27500, location: 'Houston, TX', status: 'awarded', createdAt: daysAgo(14) },
      { userId: userIds[5], title: 'MEP design for restaurant tenant fit-out', description: 'Full MEP design package for a 3,200 sq ft restaurant build-out. Kitchen ventilation, grease interceptor coordination, and electrical load calcs needed.', trade: 'MEP Engineering', budget: 19000, location: 'Houston, TX', status: 'open', createdAt: daysAgo(3) },
      { userId: userIds[8], title: 'Civil site plan & drainage for retail pad', description: 'Need civil engineering for a new retail pad site: grading plan, drainage, and stormwater detention to meet city compliance. Survey available.', trade: 'Civil Engineering', budget: 16500, location: 'Austin, TX', status: 'open', createdAt: daysAgo(2) },
      { userId: userIds[0], title: 'Architectural drawings for adaptive reuse', description: 'Converting a 1960s warehouse into creative office space. Need an architect for permit-set drawings, code analysis, and accessibility compliance.', trade: 'Architecture', budget: 33000, location: 'Austin, TX', status: 'open', createdAt: daysAgo(7) },
      { userId: userIds[2], title: 'Seismic retrofit assessment — older masonry building', description: 'Structural assessment and retrofit recommendations for an unreinforced masonry building being brought up to current code.', trade: 'Structural Engineering', budget: 12000, location: 'San Antonio, TX', status: 'open', createdAt: daysAgo(1) },
      { userId: userIds[8], title: 'Standing-seam metal roof for community center', description: 'New standing-seam metal roof on a single-story community center, roughly 9,500 sq ft. Need a contractor for supply and install with a 2-week window.', trade: 'Roofing', budget: 58000, location: 'Austin, TX', status: 'open', createdAt: daysAgo(11) },
    ];

    const jobIds = jobs.map((j) => Number(insertJob.run(j).lastInsertRowid));

    const bids = [
      // Job 0 (awarded structural review) — Priya accepted, Aisha rejected
      { jobId: jobIds[0], userId: userIds[1], amount: 13200, timeline: '3 weeks', note: 'Can turn the review around in three weeks including sealed calcs. I have done several podium-frame projects in Austin.', status: 'accepted', createdAt: daysAgo(16) },
      { jobId: jobIds[0], userId: userIds[9], amount: 15500, timeline: '4 weeks', note: 'Available to take this on; would need the full Revit model to start.', status: 'rejected', createdAt: daysAgo(15) },
      // Job 1 (roof replacement) — open, two pending
      { jobId: jobIds[1], userId: userIds[8], amount: 91000, timeline: '5 weeks', note: 'Weekend tear-offs are no problem. Price includes tapered ISO and a 20-year NDL warranty.', status: 'pending', createdAt: daysAgo(5) },
      // Job 2 (foundation hillside) — pending
      { jobId: jobIds[2], userId: userIds[7], amount: 8200, timeline: '2 weeks', note: 'I can interpret the existing soil report and design a pier-and-beam system for the expansive clay.', status: 'pending', createdAt: daysAgo(3) },
      { jobId: jobIds[2], userId: userIds[1], amount: 9000, timeline: '2.5 weeks', note: 'Happy to handle the structural side of the foundation once geotech parameters are set.', status: 'pending', createdAt: daysAgo(2) },
      // Job 3 (warehouse slab) — pending
      { jobId: jobIds[3], userId: userIds[2], amount: 39500, timeline: '3 weeks', note: 'My crew can pour this in two days once forms are set. Price includes vapor barrier and rebar.', status: 'pending', createdAt: daysAgo(8) },
      // Job 4 (electrical upgrade, awarded) — Theo accepted
      { jobId: jobIds[4], userId: userIds[4], amount: 26000, timeline: '4 weeks', note: 'Can coordinate the MEP design alongside the service upgrade and schedule around tenant hours.', status: 'accepted', createdAt: daysAgo(13) },
      { jobId: jobIds[4], userId: userIds[6], amount: 28500, timeline: '5 weeks', note: 'Available but would push some of the work to evenings.', status: 'rejected', createdAt: daysAgo(12) },
      // Job 5 (MEP restaurant) — pending
      { jobId: jobIds[5], userId: userIds[4], amount: 18000, timeline: '3 weeks', note: 'Restaurant MEP is my bread and butter — kitchen exhaust and grease interceptor coordination included.', status: 'pending', createdAt: daysAgo(2) },
      // Job 6 (civil site plan) — pending
      { jobId: jobIds[6], userId: userIds[3], amount: 15800, timeline: '4 weeks', note: 'I can deliver grading, drainage, and a detention design that will clear city review.', status: 'pending', createdAt: daysAgo(1) },
      // Job 7 (architecture adaptive reuse) — pending
      { jobId: jobIds[7], userId: userIds[6], amount: 31500, timeline: '6 weeks', note: 'Adaptive reuse is my specialty. Permit set, code analysis, and ADA compliance all covered.', status: 'pending', createdAt: daysAgo(6) },
      // Job 8 (seismic retrofit) — pending
      { jobId: jobIds[8], userId: userIds[9], amount: 11500, timeline: '2 weeks', note: 'I can assess the URM building and provide a phased retrofit recommendation.', status: 'pending', createdAt: daysAgo(1) },
    ];

    bids.forEach((b) => insertBid.run(b));

    const messages = [
      // Job 0 — contractor Marcus + awarded Priya
      { jobId: jobIds[0], senderId: userIds[0], body: 'Welcome aboard, Priya. I just shared the 70% drawing set in the project files.', createdAt: daysAgo(15) },
      { jobId: jobIds[0], senderId: userIds[1], body: 'Got them, thanks. The podium-to-frame connection detail needs a second look — I will mark it up.', createdAt: daysAgo(15) },
      { jobId: jobIds[0], senderId: userIds[0], body: 'Sounds good. The GC wants the sealed set before the next owner meeting on the 30th.', createdAt: daysAgo(14) },
      { jobId: jobIds[0], senderId: userIds[1], body: 'That is doable. I will have calcs to you mid next week and the stamped set a few days after.', createdAt: daysAgo(13) },
      // Job 4 — contractor Carla (owner) + awarded engineer Theo
      { jobId: jobIds[4], senderId: userIds[5], body: 'Permit is in the city queue. As soon as it clears we can pull the service.', createdAt: daysAgo(11) },
      { jobId: jobIds[4], senderId: userIds[4], body: 'Understood. I will stage the gear so we are ready the day it is approved.', createdAt: daysAgo(10) },
    ];

    messages.forEach((m) => insertMessage.run(m));
  });

  seedAll();
  console.log('Database seeded with sample data.');
}

module.exports = { seed };
