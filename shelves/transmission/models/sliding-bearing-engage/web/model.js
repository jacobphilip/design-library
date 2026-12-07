// @lib ../sliding-bearing-engage.mesh.js
// @lib ../sliding-bearing-engage.section.js
// T1-24 sliding bearing block — a lantern slid out of mesh along the wheel's axis. SOLID-SPEC page. mm. 2026-10-17 (round 2).
// Every mesh is exported from sliding-bearing-engage.scad (tools/scad2js.py) at POSE 0 and moved RIGIDLY here by the SCAD's own
// kinematics, quoted from DERIVED. Drive s = POSE: 0 engaged and locked (running); 0–0.3 the locking wedge lifts out (+Z); 0.3–1
// the lever, turning on its pin (+X axis), SLIDES block, shaft, lantern and cap 7.5 mm along +Y — the wheel's axis — so the rounds
// withdraw axially out of the cog field to 3.0 mm past the cog tips. The wheel never moves: the record says only with it stopped.
// Frame as in the mill: wheel on edge (axis +Y, face at y 0), lantern's axis +X at z 0. Round 1 lifted the block; the record says
// it slides (sheet 6: "the bearing block would then slide forward and engage the wallower") — corrected 2026-10-17.
// Load, running: the mesh's separating force -> lantern -> shaft -> block -> wedge -> the stop's 1:10 face.
// The elevation is cut FROM THE SOLID (OpenSCAD projection at z -2, through shaft and peg), engaged and thrown out.
// Explode (staged): pin, lever, wedge, wheel, then lantern with cap and shaft along -X off the block, then the block.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, V = MESH.data.variants.default, SEC = G.SBE_SECTION;
  const cache = {}, part = p => cache[p] || (cache[p] = MESH.geo(V.parts[p]));
  const num = k => { const m = new RegExp('(?:^|\\s)' + k + '=([-\\d.]+)').exec(V.derived); return m ? +m[1] : 0; };
  const rad = Math.PI / 180;
  const params = { s: 0, focus: 'whole', clr: V.manifest.clr };

  function derive() {
    const D = {};
    for (const k of ['slide', 'clear', 'b0', 'b1', 'lever_a', 'lever_h', 'lever_ratio', 'handle_travel', 'wedge_lift', 'wedge_taper',
      'W1', 'R', 'r', 'zL', 'yp', 'zp', 'lx0', 'ratio', 'clr']) D[k] = num(k);
    D.engaged_depth = D.slide - D.clear;                         // how far the rounds sit in the cog field when running
    return D;
  }
  function motion(P, D) {                                        // the SCAD's kinematics, from its DERIVED numbers
    const s = P.s, W = D.W1, lf = s <= W ? 0 : (s - W) / (1 - W), b = D.b0 + (D.b1 - D.b0) * lf;
    return { up: s <= W ? D.wedge_lift * s / W : D.wedge_lift, b, slide: D.lever_a * (Math.sin(b * rad) - Math.sin(D.b0 * rad)) };
  }
  function pieces(P, D) {
    const q = motion(P, D), sl = n => part(n).clone().translate(0, q.slide, 0);
    const lever = part('lever').clone().translate(0, -D.yp, -D.zp).rotateX(-(q.b - D.b0) * rad).translate(0, D.yp, D.zp);
    const pc = (n, tag, geo, stage, explode) => ({ part: n, tag, geos: [geo], at: [0, 0, 0], stage, explode });
    return [
      pc(1, 'face wheel — stopped', part('wheel').clone(), 3, [0, -40, 0]),
      pc(2, 'lantern — 12 rounds', sl('lantern'), 4, [-60, 0, 0]),
      pc(2, 'second disc cap', sl('cap'), 4, [-60, 0, 0]),
      pc(6, 'shaft — 5 mm rod, bought', sl('shaft'), 4, [-60, 0, 0]),
      pc(3, 'bearing block', sl('block'), 5, [0, 0, 30]),
      pc(4, 'guide — the spur frame, fixed', part('guide').clone(), 0, [0, 0, 0]),
      pc(5, 'locking wedge', part('wedge').clone().translate(0, 0, q.up), 2, [0, 0, 40]),
      pc(5, 'lever', lever, 1, [40, 0, 0]),
      pc(6, 'fulcrum pin — M3, bought', part('pin').clone(), 0, [30, 0, 0]),
    ];
  }

  A.run({
    title: 'Sliding bearing block', eyebrow: 'design-library / transmission / sliding-bearing-engage',
    blurb: 'How a mill threw one pair of stones out of gear: the lantern\'s shaft runs in a block that slides along the master wheel\'s ' +
           'axis, a wedge dropped in behind locks it in mesh, and a lever slides it back out — with the water wheel stopped.',
    meta: [['INDEX', 'T1-24'], ['SOURCE', 'sliding-bearing-engage.scad · uses T1-15'], ['GATE', 'solid.sh 121 poses ✓ · gate 7 ✓']],
    how: [
      '<b>What it is for.</b> One water wheel, two pairs of stones, and a miller who grinds on one at a time. At Betz\'s Mill (HAER PA-64, ' +
      'c.1770) each wallower\'s shaft runs in a wooden bearing block in a trench in the spur block: "pushed forward. The bearing block ' +
      'would then slide forward and engage the wallower to the master cog-wheel." Done only with the wheel stopped, so it never moves here.',
      '<b>How it goes together.</b> Spur block on the bench; the block into its trench; the shaft through the lantern into the block\'s ' +
      'open bearing; slide it forward until the rounds sit in the cog field; drop the wedge in behind it (1:10 against the stop, so it ' +
      'jams); the lever\'s peg into the block\'s slot and the M3 through lever and spur block.',
      '<b>What to watch.</b> The order is the physics: the wedge holds the block forward, so it lifts out first (Drive 0–0.3), and only ' +
      'then can the lever slide the block back (0.3–1). The slide is along the wheel\'s axis, so the rounds come straight out from between ' +
      'the cogs: 4.5 mm of engagement plus a declared 3.0 mm clear, 7.5 mm in all. The coupon\'s shaft moves whole; the mill\'s pivots on ' +
      'its far bearing. Fits UNVERIFIED.',
      '<b>Colour.</b> Wheel red PETG, lantern and cap white, block green, spur block black, wedge and lever in the clear, bought shaft ' +
      'and screw neutral. Print spur block, block and wedge on their bottoms, the lever on its outer face with the peg up, the wheel on ' +
      'its back. The pin hole is a teardrop so its roof prints. The 5 mm rod is a purchase; the M3 is stock.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / sliding bearing block', title: 'Sliding bearing block',
      blurb: 'A pair of millstones taken out of gear by sliding the bearing of the lantern\'s shaft along the master wheel\'s axis.',
      meta: [['Slide', '7.5 mm'], ['Lever', '3.75 : 1'], ['Wedge', '1 in 10']],
      how: [
        '<b>What it is for.</b> A colonial mill ran two pairs of stones from one water wheel, one pair at a time. Each lantern\'s shaft ran ' +
        'in a wooden block that slid in a trench: forward, the lantern\'s staves went in among the master wheel\'s cogs; back, they came out. ' +
        'The wheel had to be stopped first.',
        '<b>How it goes together.</b> The block slides in a fixed beam, carrying the end of the shaft. A wedge dropped in behind it holds it ' +
        'forward while the mill runs, and a lever with a peg in the block slides it.',
        '<b>What to watch.</b> The wedge has to come out before the lever can move the block: the drive does them in that order. Because the ' +
        'block slides along the wheel\'s axis, the staves come straight out from between the cogs.',
        '<b>Making it.</b> Each colour is one printed part; the shaft and the pin are bought. The fits are this library\'s and untested.',
      ],
    },
    params, derive, pieces,
    controls: [
      { key: 's', label: 'Throw out', min: 0, max: 1, step: 0.005, affects: 'all',
        note: '0: in mesh and locked. To 0.3 the wedge lifts out; to 1 the lever slides the lantern 7.5 mm back along the wheel\'s axis. Rigid transforms of the exported meshes — a motion control.' },
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'whole' } }, { label: 'block and wedge', set: { focus: 'block' } }],
        note: 'Camera only.' },
    ],
    readouts: (P, D) => {
      const q = motion(P, D), past = q.slide - D.engaged_depth;
      return [
        ['State', P.s === 0 ? 'in mesh, wedge in — running' : P.s <= D.W1 ? 'wedge coming out — still in mesh' :
          past < 0 ? 'sliding — rounds still among the cogs' : 'thrown out', 'ok'],
        ['Wedge', q.up.toFixed(1) + ' of ' + D.wedge_lift + ' mm up (1 in ' + (1 / D.wedge_taper).toFixed(0) + ')', 'ok'],
        ['Slide', q.slide.toFixed(2) + ' of ' + D.slide + ' mm — rounds ' + (past < 0 ? (-past).toFixed(1) + ' mm in the cog field' : past.toFixed(1) + ' mm past the cog tips'), past < 0 && q.slide > 0 ? 'warn' : 'ok'],
        ['Lever', (q.b - D.b0).toFixed(1) + '° of ' + (D.b1 - D.b0).toFixed(1) + '° · ' + D.lever_h + ' : ' + D.lever_a + ' = ' + D.lever_ratio.toFixed(2) + ' : 1', 'ok'],
        ['Handle travel', D.handle_travel.toFixed(1) + ' mm for ' + D.slide + ' mm of slide', 'ok'],
        ['Declared clear', D.clear + ' mm past the cog tips, thrown out', 'ok'],
        ['Gate', '9 solids, 121 poses, no overlap; 10 bearing pairs; held parts held in their windows', 'ok'],
      ];
    },
    parts: [
      { n: 1, name: 'face wheel (stopped)', tok: '--p3', status: 'print' },
      { n: 2, name: 'lantern and its cap', tok: '--p4', status: 'print' },
      { n: 3, name: 'sliding bearing block', tok: '--p5', status: 'print' },
      { n: 4, name: 'spur block, its trench, rails and stop', tok: '--p6', status: 'print' },
      { n: 5, name: 'the miller\'s controls: locking wedge and lever', tok: '--p1', status: 'print' },
      { n: 6, name: 'bought: 5 mm shaft, M3 pin', tok: '--p7', status: 'buy' },
    ],
    works: { touch: [['wheel', 'lantern'], ['lantern', 'cap'], ['lantern', 'shaft'], ['shaft', 'bearing block'], ['bearing block', 'guide'],
      ['bearing block', 'wedge'], ['wedge', 'guide'], ['lever', 'bearing block'], ['lever', 'fulcrum pin'], ['fulcrum pin', 'guide']],
      moves: ['wedge', 'bearing block', 'lantern', 'cap', 'shaft', 'lever'], stays: ['wheel', 'guide', 'fulcrum pin'] },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'block'
      ? { center: [D.R + 18, D.zL + 6, 0], span: 75, theta: 0.5, phi: 0.95 }
      : { center: [D.R * 0.55, D.zL * 0.6, 0], span: 165, theta: -0.45, phi: 1.05 },
    elevationBox: '-58 -60 136 134',
    elevation: (svg, P, D) => {
      // ⭐ CUT FROM THE SOLID (SOLID-SPEC): OpenSCAD's own projection(cut=true) at z = -2, through the shaft and the lever's peg, seen
      // from above (x right, y up — the slide runs up the page). Engaged on top, thrown out below, 64 apart.
      const at = (k, dy) => `<g transform="translate(0 ${dy})"><path d="${SEC[k].d}" fill="var(--p5)" fill-rule="evenodd" stroke="var(--ink)" stroke-width="0.2"/></g>`;
      svg.innerHTML = at('0', 0) + at('1', 64) +
        `<text x="-56" y="-54" font-size="3.2" fill="var(--ink)">Cut from the solid at the shaft's height, seen from above; the wheel's axis runs up the page.</text>` +
        `<text x="-56" y="-50" font-size="3.2" fill="var(--ink)">Top: in mesh, wedge in. Bottom: wedge out, block slid ${D.slide} mm back, rounds ${D.clear} mm past the cogs.</text>`;
      svg.setAttribute('viewBox', '-58 -60 136 134');
    },
  });
})();
