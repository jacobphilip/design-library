// @lib ../spur-pair.mesh.js
// T1-01 spur pair — THE FIRST SOLID-SPEC PAGE. mm. 2026-09-22.
// ⭐ The geometry here is NOT drawn in JavaScript. Every mesh is exported from the authoritative
// spur-pair.scad by tools/scad2js.py, so the page shows what tools/solid.sh checked and what the
// printer would slice. This file owns the camera, the colours, the motion and the copy — nothing else.
// Load: tangential force at the pitch circle, through the tooth flank, into the bore and its shaft.
// Drive: the pinion turns one tooth pitch; the wheel follows at -N1/N2 — a RIGID transform of the
// exported mesh, which is why the pose is free and a tooth-count slider is not (SOLID-SPEC).
// MEASURED, not assumed: gear_dist() = 42.57 at m=2 12:30 (BOSL2 profile-shifts a pinion under 17
// teeth); the mating phase is 0, NOT the textbook 180/n2 — that buried them by 100.2 mm3.
// Gate, 8 poses: zero intersection; teeth bearing at 0.186 mm against 0.20 declared backlash.
// TIMING MARKS are cut in the SCAD: a gear turned one pitch is indistinguishable without one.
// Module is a CHOICE of prebuilt exports (2 and 1.5), never a slider — scaling cached teeth is wrong.
// Printing: module >= 1 in PETG; the tooth root across layers is the failure. Pinion bore 5 mm for
// the recorded NEMA 17 D-shaft; the wheel's 8 mm shaft is NOT recorded — a purchase.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, DATA = MESH.data;
  const V = name => DATA.variants[name] || DATA.variants.default;
  const num = (d, k) => { const m = new RegExp(k + '=([-\\d.]+)').exec(d || ''); return m ? +m[1] : 0; };
  const geoCache = {};
  function part(vname, p) {                                   // decode once, reuse every frame
    const k = vname + '/' + p;
    return geoCache[k] || (geoCache[k] = MESH.geo(V(vname).parts[p]));
  }

  // ⚠ the drive slider is `s`, the library-wide stroke key: works.js sweeps it and looks.py
  // rewrites it. A private name (`pose`) made works.js report the pinion as motionless.
  const params = { variant: 'default', s: 0 };

  function derive(P) {
    const v = V(P.variant), d = v.derived, M = v.manifest;
    const n1 = 12, n2 = 30;                                   // the SCAD's tooth counts for both variants
    return { dist: num(d, 'dist') || M.dist, ratio: num(d, 'ratio') || M.ratio,
             od1: num(d, 'od1'), od2: num(d, 'od2'), step1: num(d, 'step1'),
             clr: M.clr, n1, n2, mod: P.variant === 'fine' ? 1.5 : 2 };
  }

  function pieces(P, D) {
    // ⚠ the PAGE sweeps a quarter turn of the pinion (90°), not the SCAD's one tooth pitch (30°).
    // The gate wants a fine step to catch a tooth-to-tooth clash; a reader needs a rotation they can
    // SEE — the vision gate failed the first version with "the three frames look identical", and it
    // was right: one pitch on a rotationally symmetric gear is invisible without a timing mark, and
    // barely visible with one.
    const a1 = P.s * Math.PI / 2;                             // quarter turn of the pinion
    const a2 = -a1 / D.ratio;                                 // wheel follows at the real ratio
    const gp = part(P.variant, 'pinion').clone().rotateZ(a1);
    const gw = part(P.variant, 'wheel').clone();
    gw.translate(-D.dist, 0, 0); gw.rotateZ(a2); gw.translate(D.dist, 0, 0);
    return [
      { part: 1, tag: 'pinion — ' + D.n1 + 'T, bore 5 mm', geos: [gp], at: [0, 0, 0],
        explode: [0, 0, 26] },
      { part: 2, tag: 'wheel — ' + D.n2 + 'T, bore 8 mm', geos: [gw], at: [0, 0, 0],
        explode: [0, 0, -26] },
    ];
  }

  A.run({
    title: 'Spur pair', eyebrow: 'design-library / transmission / spur-pair',
    blurb: 'A spur gear pair on fixed centres. The meshes on this page are exported from the ' +
           'OpenSCAD source, not redrawn — the same geometry the gate checked and a printer would slice.',
    meta: [['INDEX', 'T1-01'], ['SOURCE', 'spur-pair.scad · BOSL2'], ['GATE', 'solid.sh, 8 poses ✓']],
    how: [
      '<b>What it is for.</b> The reduction between a motor and a shaft: 12 teeth in, 30 out, so the ' +
      'output turns at 0.4× the input speed and 2.5× the torque, minus losses this page does not model.',
      '<b>How it goes together.</b> Two bores on two shafts at a fixed centre distance — and that ' +
      'distance is <b>42.57 mm, not 42.00</b>, because BOSL2 profile-shifts a pinion under 17 teeth. ' +
      'Set the centres from <code>gear_dist()</code>; never from (N1+N2)·m/2.',
      '<b>What to watch.</b> The mating phase is <b>0</b>, not the half tooth pitch the textbook gives. ' +
      'The textbook value buried these two gears in each other by 100.2 mm³ and the mesh gate caught it; ' +
      'a render never would have.',
      '<b>Colour.</b> The pinion is the driver, the wheel the driven. On the bench: red PETG pinion, ' +
      'white PETG wheel, so you can see the ratio turn. Print flat on the bed, module ≥ 1, and expect ' +
      'the tooth root to be the weak direction because it runs across the layers.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / spur pair', title: 'Spur pair',
      blurb: 'A spur gear pair on fixed centres — the meshes shown are the manufacturing geometry itself.',
      meta: [['Ratio', '2.5:1'], ['Module', '2 mm'], ['Centres', '42.57 mm']],
      how: [
        '<b>What it is for.</b> Trading speed for torque between two parallel shafts: twelve teeth ' +
        'driving thirty turns the output at two-fifths the speed.',
        '<b>The number that is not what you expect.</b> The centre distance is 42.57 mm, not the 42.00 ' +
        'the simple formula gives. A pinion with fewer than seventeen teeth is profile-shifted so its ' +
        'teeth are not undercut, and that shift moves the centres. Read the distance from the generator.',
        '<b>How the pair is phased.</b> A tooth of one must sit in a gap of the other. Assuming half a ' +
        'tooth pitch is a common way to get that wrong; the phase here was measured against the solid.',
        '<b>Making it.</b> Printed in two colours so the ratio is visible as it turns. The tooth root ' +
        'runs across the print layers and is the direction that fails first.',
      ],
    },
    params,
    controls: [
      { type: 'choice', key: 'variant', label: 'Module', affects: 'all',
        options: [{ label: '2 mm', set: { variant: 'default' } }, { label: '1.5 mm', set: { variant: 'fine' } }],
        note: 'A prebuilt export, not a slider — a tooth count is not a scale factor, so each value is ' +
              'its own run of the OpenSCAD source.' },
      { key: 's', label: 'Drive', min: 0, max: 1, step: 0.01, affects: 'all',
        note: 'Turns the pinion one tooth pitch; the wheel follows at the real ratio. A rigid transform ' +
              'of the exported mesh — nothing is re-cut. A quarter turn of the pinion, so the timing marks move ' +
              'far enough to read; the mesh gate steps a single tooth pitch instead.' },
    ],
    derive,
    readouts: (P, D) => [
      ['Ratio', D.n2 + ':' + D.n1 + ' = ' + D.ratio.toFixed(2) + ':1', 'ok'],
      ['Centre distance', D.dist.toFixed(2) + ' mm', 'ok'],
      ['Naive (N1+N2)·m/2', ((D.n1 + D.n2) * D.mod / 2).toFixed(2) + ' mm — wrong by ' +
        (D.dist - (D.n1 + D.n2) * D.mod / 2).toFixed(2), 'warn'],
      ['Outside Ø', D.od1.toFixed(1) + ' / ' + D.od2.toFixed(1) + ' mm', 'ok'],
      ['Backlash per flank', D.clr.toFixed(2) + ' mm', 'ok'],
      ['Drive sweep', '90° pinion → ' + (90 / 2.5).toFixed(0) + '° wheel', 'ok'],
      ['Gate', 'zero intersection, 8 poses; bearing 0.186 mm', 'ok'],
    ],
    parts: [
      { n: 1, name: 'pinion (driver)', tok: '--p3', status: 'print' },
      { n: 2, name: 'wheel (driven)', tok: '--p4', status: 'print' },
    ],
    pieces,
    works: { touch: [['pinion', 'wheel']], moves: ['pinion', 'wheel'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => ({ center: [D.dist / 2, 0, 0], span: D.od2 * 1.9, theta: -0.9, phi: 0.75 }),
    elevationBox: '-60 -45 150 95',
    elevation: (svg, P, D) => {
      // ⚠ SOLID-SPEC: a section drawn from the same numbers proves self-consistency, not geometry.
      // This is a PITCH DIAGRAM, labelled as such — the tooth truth is the mesh above and the gate.
      const o = [], r1 = D.mod * D.n1 / 2, r2 = D.mod * D.n2 / 2, cx = D.dist;
      o.push(`<circle cx="0" cy="0" r="${r1.toFixed(2)}" fill="none" stroke="var(--p3)" stroke-width="1.2"/>`);
      o.push(`<circle cx="${cx.toFixed(2)}" cy="0" r="${r2.toFixed(2)}" fill="none" stroke="var(--p4)" stroke-width="1.2"/>`);
      o.push(`<circle cx="0" cy="0" r="${(D.od1 / 2).toFixed(2)}" fill="none" stroke="var(--p3)" stroke-width="0.5" stroke-dasharray="2 2"/>`);
      o.push(`<circle cx="${cx.toFixed(2)}" cy="0" r="${(D.od2 / 2).toFixed(2)}" fill="none" stroke="var(--p4)" stroke-width="0.5" stroke-dasharray="2 2"/>`);
      o.push(`<line x1="-6" y1="0" x2="${(cx + 6).toFixed(2)}" y2="0" stroke="var(--ink)" stroke-width="0.4" stroke-dasharray="6 2 1 2"/>`);
      o.push(`<circle cx="0" cy="0" r="1.4" fill="var(--ink)"/><circle cx="${cx.toFixed(2)}" cy="0" r="1.4" fill="var(--ink)"/>`);
      o.push(`<text x="${(cx / 2).toFixed(2)}" y="-4" text-anchor="middle" fill="var(--ink)" font-size="4">centres ${D.dist.toFixed(2)}</text>`);
      o.push(`<text x="-55" y="42" fill="var(--ink)" font-size="3.6">pitch circles — a diagram, not a section. The teeth are the exported mesh.</text>`);
      svg.setAttribute('viewBox', '-60 -45 150 95');
      svg.innerHTML = o.join('');
    },
  });
})();
