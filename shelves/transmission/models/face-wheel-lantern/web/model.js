// @lib ../face-wheel-lantern.mesh.js
// @lib ../face-wheel-lantern.section.js
// T1-15 face wheel and lantern (cog and rung) — a SOLID-SPEC page. mm. 2026-10-17.
// The geometry is NOT drawn here: wheel, lantern and cap are the meshes tools/scad2js.py exported from
// face-wheel-lantern.scad, the same solids tools/solid.sh gated. This file owns camera, colour, motion and copy.
// Load: the wheel cog's leading flank -> the round in front of it -> the lantern's discs and hub -> its shaft.
// Drive (s, a MOTION control): the wheel turns 60° about +Z; the lantern and its cap follow 2.5 times as far about the
// lantern's own axis (+X at y 0, z zL) — rigid transforms of the exported meshes. The gate swept 3 cog pitches (36°) at
// 0.2° steps; the mesh repeats every pitch (12°), so the page's longer sweep shows no pose the gate did not cover.
// MEASURED by the gate, quoted from DERIVED: running clearance 0.20–0.78 mm against a nominal 1.25 mm a side, tightest
// on the leading flank at the cog's outer end, 8° of wheel past cog-on-axis — the rest pose.
// Source: Betz's Mill, HAER PA-64 (c.1770): 60 cogs to 24 rounds and 54 to 13, oak. The profile is UNVERIFIED (no
// BOSL2 generator for a lantern). Explode: the cap pulls off the tenons along -X while the lantern lifts off the wheel.
(function () {
  const A = Atlas, G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, DATA = MESH.data, V = DATA.variants.default;
  const cache = {}, part = p => cache[p] || (cache[p] = MESH.geo(V.parts[p]));
  const num = k => { const m = new RegExp('(?:^|\\s)' + k + '=([-\\d.]+)').exec(V.derived); return m ? +m[1] : 0; };
  const SWEEP = 60;                                               // page sweep, degrees of wheel
  const params = { s: 0, focus: 'whole', clr: V.manifest.clr };

  function derive() {
    const D = {};
    for (const k of ['N', 'n', 'ratio', 'pitch', 'R', 'r', 'zL', 'backlash_nominal', 'clr_min', 'clr_max', 'clr_min_at',
      'phase', 'od_wheel', 'od_lantern', 'lantern_len', 'sweep_deg', 'cog_h', 'cog_l', 'cog_t', 'round_d', 'mill_54_13', 'mill_total']) D[k] = num(k);
    return D;
  }
  const aboutLantern = (g, a, D) => g.translate(0, 0, -D.zL).rotateX(a).translate(0, 0, D.zL);

  function pieces(P, D) {
    const w = P.s * SWEEP * Math.PI / 180, l = w * D.ratio;
    return [
      { part: 1, tag: 'face wheel — ' + D.N + ' cogs', geos: [part('wheel').clone().rotateZ(w)], at: [0, 0, 0], explode: [0, 0, -26] },
      { part: 2, tag: 'lantern — ' + D.n + ' rounds on its hub', geos: [aboutLantern(part('lantern').clone(), l, D)], at: [0, 0, 0], explode: [0, 0, 26] },
      { part: 3, tag: 'cap — the second disc, on the tenons', geos: [aboutLantern(part('cap').clone(), l, D)], at: [0, 0, 0], explode: [-20, 0, 26] },
    ];
  }

  A.run({
    title: 'Face wheel and lantern', eyebrow: 'design-library / transmission / face-wheel-lantern',
    blurb: 'Cog and rung: a wheel whose cogs stand out of its face drives a lantern of round staves on an axis at right ' +
           'angles — the oldest way round a corner, and the whole gear train of a colonial gristmill.',
    meta: [['INDEX', 'T1-15'], ['SOURCE', 'face-wheel-lantern.scad · BOSL2 primitives'], ['GATE', 'solid.sh 181 poses ✓ · gate 7 ✓']],
    how: [
      '<b>What it is for.</b> Turning a corner and stepping the speed up at once. At Betz\'s Mill (HAER PA-64, c.1770) the ' +
      'water wheel\'s 60-cog master wheel drives a 24-round wallower (2.50:1), and a 54-cog wheel on the wallower\'s shaft drives a ' +
      '13-round trundle under the stones (4.15:1): 10 rpm at the wheel is about 104 at the runner. This coupon is the 60:24 ' +
      'ratio at half the counts, 30:12.',
      '<b>How it goes together.</b> The lantern\'s axis crosses the wheel\'s: set it so its lowest rounds ride ' +
      '4.5 mm over the face, centred on the cog circle. The cap goes on last, over the rounds\' tenons — the way a wooden ' +
      'lantern is framed, and the way this one prints without a ledge.',
      '<b>What to watch.</b> A round\'s travel along a straight cog is r·sin, the cog\'s is ρ·θ: they match only at the pitch ' +
      'radius. So the running clearance is not the 1.25 mm a side the sizes suggest — the gate measured <b>0.20 to 0.78 mm</b>, ' +
      'tightest at the cog\'s outer end 8° past centre. Shorter cogs, or rounds that taper, buy it back. Profile UNVERIFIED.',
      '<b>Colour.</b> Wheel red PETG, lantern white PETG, cap black, so the ratio reads as it turns. Print the wheel on its ' +
      'back, cogs up; the lantern standing on its outer disc, rounds vertical; the cap flat. The shafts (8 and 5 mm) are a purchase.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / face wheel and lantern', title: 'Face wheel and lantern',
      blurb: 'A cog wheel and a lantern pinion of round staves, meshing at right angles — the gearing of a water mill.',
      meta: [['Ratio', '2.5 : 1'], ['Pitch', '10 mm'], ['Running clearance', '0.20–0.78 mm']],
      how: [
        '<b>What it is for.</b> Turning a drive through a right angle and speeding it up in one step. In an eighteenth-century ' +
        'Pennsylvania mill the water wheel\'s master cog wheel drives a lantern, and a second pair drives the millstone: ten turns ' +
        'a minute at the wheel become about a hundred at the stone.',
        '<b>How it goes together.</b> The lantern\'s axis crosses the wheel\'s. Its lowest staves ride just above the wheel\'s face, ' +
        'centred over the ring of cogs. The second disc is a separate cap pressed over the staves\' tenons, as a wooden lantern is framed.',
        '<b>What to watch.</b> A stave and a straight cog only move together exactly at one radius, so the clearance between them ' +
        'changes as they mesh: here from 0.20 to 0.78 mm, tightest at the outer end of the cog. The tooth shape is this library\'s ' +
        'own and has not been tested in use.',
        '<b>Making it.</b> The wheel prints on its back with the cogs standing up, the lantern on its outer disc with the staves ' +
        'vertical, and the cap flat. Each colour is one part.',
      ],
    },
    params, derive, pieces,
    controls: [
      { key: 's', label: 'Drive', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Turns the wheel 60°; the lantern follows 150° at the real ratio. A rigid transform of the exported meshes — a motion control.' },
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'whole' } }, { label: 'the mesh', set: { focus: 'mesh' } }],
        note: 'Camera only: the mesh view looks along the lantern at the cogs between its rounds.' },
    ],
    readouts: (P, D) => [
      ['Ratio', D.N + ' cogs : ' + D.n + ' rounds = ' + D.ratio.toFixed(2) + ' : 1 (the mill\'s 60 : 24)', 'ok'],
      ['Pitch / radii', D.pitch + ' mm · wheel R ' + D.R.toFixed(2) + ' · lantern r ' + D.r.toFixed(2) + ' mm', 'ok'],
      ['Running clearance', D.clr_min.toFixed(2) + '–' + D.clr_max.toFixed(2) + ' mm (nominal ' + D.backlash_nominal + ' a side)', 'ok'],
      ['Tightest', 'leading flank, cog\'s outer end, ' + D.clr_min_at + '° past centre — the rest pose', 'ok'],
      ['The mill\'s train', '60:24 × 54:13 = ' + D.mill_total.toFixed(2) + ' : 1 — 10 rpm wheel → ' + (10 * D.mill_total).toFixed(0) + ' rpm stone', 'ok'],
      ['Wheel now', (P.s * SWEEP).toFixed(1) + '° · lantern ' + (P.s * SWEEP * D.ratio).toFixed(1) + '°', 'ok'],
      ['Gate', 'no overlap at 181 poses over 3 pitches; bearing 0.197 mm; prints ✓', 'ok'],
    ],
    parts: [
      { n: 1, name: 'face wheel (driver)', tok: '--p3', status: 'print' },
      { n: 2, name: 'lantern (driven)', tok: '--p4', status: 'print' },
      { n: 3, name: 'lantern cap', tok: '--p5', status: 'print' },
    ],
    works: { touch: [['wheel', 'lantern'], ['lantern', 'cap']], moves: ['wheel', 'lantern', 'cap'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'mesh'
      ? { center: [D.R, 0, 5], span: 44, theta: -1.25, phi: 1.2 }
      : { center: [D.R * 0.45, 0, 8], span: D.od_wheel * 1.35, theta: -0.75, phi: 0.62 },
    elevationBox: '-30 -48 110 66',
    elevation: (svg, P, D) => {
      // ⭐ CUT FROM THE SOLID (SOLID-SPEC): face-wheel-lantern.section.js is OpenSCAD's own projection(cut=true) of all three
      // parts on the lantern's mid-plane at rest — not redrawn here. Turned upright: screen right = +y, up = +z.
      const S = G.FWL_SECTION, o = [];
      o.push(`<g transform="matrix(0 1 -1 0 0 0)"><path d="${S.d}" fill="var(--p4)" fill-rule="evenodd" stroke="var(--ink)" stroke-width="0.15"/></g>`);
      o.push(`<line x1="-28" y1="${-D.zL}" x2="28" y2="${-D.zL}" stroke="var(--ink)" stroke-width="0.25" stroke-dasharray="4 1.5 1 1.5"/>`);
      o.push(`<text x="29" y="${-D.zL + 1}" font-size="2.6" fill="var(--ink)">lantern axis</text>`);
      o.push(`<text x="29" y="-2" font-size="2.6" fill="var(--ink)">wheel face (z 0); cogs ${D.cog_h} mm proud</text>`);
      o.push(`<text x="29" y="-40" font-size="2.6" fill="var(--ink)">Cut from the solid on the lantern's</text><text x="29" y="-36.5" font-size="2.6" fill="var(--ink)">mid-plane, at rest: rounds as circles,</text>`);
      o.push(`<text x="29" y="-33" font-size="2.6" fill="var(--ink)">cogs as their sections. Tightest gap</text><text x="29" y="-29.5" font-size="2.6" fill="var(--ink)">${D.clr_min} mm, on a cog\'s leading flank.</text>`);
      svg.setAttribute('viewBox', '-30 -48 110 66'); svg.innerHTML = o.join('');
    },
  });
})();
