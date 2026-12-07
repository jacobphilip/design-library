// @lib ../spur-wheel-stone-nuts.mesh.js
// T1-16 great spur wheel and two stone nuts — a SOLID-SPEC page. mm. 2026-10-17.
// The geometry is NOT drawn here: the wheel and the two nuts are the meshes tools/scad2js.py exported from spur-wheel-stone-nuts.scad,
// the same solids tools/solid.sh gated (97 poses, no intersection, both meshes bearing 0.190 mm). This file owns camera, colour, motion
// and copy. Drive (s, a MOTION control) turns the wheel 3 of its pitches (24°) about +Z; each nut turns −4.5 times as far about its own
// centre — rigid transforms of the exported meshes, the sweep the gate covered. Load: the wheel's tooth flank → each nut's flank → the
// nut's square bore → its stone spindle; both nuts are driven at once. Source: Peirce Mill, HABS DC-22 (1990) sheet 3, the reflected
// ceiling plan: a six-armed spur wheel of 85 cogs driving two 19-tooth nuts (4.47 : 1). The coupon is 45 : 10, the nuts a whole number
// of wheel pitches apart (144°) so both mesh in the same phase. The involute is BOSL2's; the mill's dressed wooden cogs are UNVERIFIED.
// Explode: the nuts lift off their spindles' places, the wheel drops.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, V = MESH.data.variants.default, cache = {}, rad = Math.PI / 180;
  const part = p => cache[p] || (cache[p] = MESH.geo(V.parts[p]));
  const num = k => { const m = new RegExp('(?:^|\\s)' + k + '=([-\\d.]+)').exec(V.derived); return m ? +m[1] : 0; };
  const params = { s: 0, focus: 'whole', clr: V.manifest.clr };
  function derive() {
    const D = {};
    for (const k of ['N', 'n', 'ratio', 'module', 'd', 'gapdeg', 'th_b', 'od_wheel', 'od_nut', 'width', 'backlash', 'sweep_deg',
      'nut_sweep_deg', 'mill_N', 'mill_n', 'mill_ratio', 'mill_gapdeg', 'arms']) D[k] = num(k);
    D.nuts = [[D.d, 0], [D.d * Math.cos(D.th_b * rad), D.d * Math.sin(D.th_b * rad)]];
    return D;
  }
  const about = (g, c, a) => g.translate(-c[0], -c[1], 0).rotateZ(a).translate(c[0], c[1], 0);
  function pieces(P, D) {
    const w = P.s * D.sweep_deg * rad, k = P.s * D.nut_sweep_deg * rad;
    return [
      { part: 1, tag: 'wheel — ' + D.N + ' teeth on a six-armed rim', geos: [part('wheel').clone().rotateZ(w)], at: [0, 0, 0], explode: [0, 0, -18] },
      { part: 2, tag: 'nut_a — ' + D.n + ' teeth, square bore', geos: [about(part('nut_a').clone(), D.nuts[0], k)], at: [0, 0, 0], explode: [0, 0, 18] },
      { part: 3, tag: 'nut_b — ' + D.n + ' teeth, square bore', geos: [about(part('nut_b').clone(), D.nuts[1], k)], at: [0, 0, 0], explode: [0, 0, 18] },
    ];
  }
  Atlas.run({
    title: 'Great spur wheel and stone nuts', eyebrow: 'design-library / transmission / spur-wheel-stone-nuts',
    blurb: 'One big wheel on the upright shaft drives a stone nut on each side of it: the English mill\'s way of turning two pairs of stones from one water wheel.',
    meta: [['INDEX', 'T1-16'], ['SOURCE', 'spur-wheel-stone-nuts.scad · BOSL2 spur_gear'], ['GATE', 'solid.sh 97 poses ✓ · gate 7 ✓']],
    how: [
      '<b>What it is for.</b> Taking one shaft\'s turning off to several machines at once, each faster. At Peirce Mill (HABS DC-22, sheet 3) the great spur wheel on the upright shaft, 85 cogs on six arms, drives two stone nuts of 19 teeth, one under each pair of millstones: 4.47 turns of the stone for one of the wheel. This coupon is 45 : 10.',
      '<b>How it goes together.</b> The wheel is wedged on the upright shaft; each nut sits on its stone\'s spindle, which stands on a bridge tree. The nuts are set where the wheel\'s teeth fall into their gaps — here 144° apart, eighteen of the wheel\'s pitches, so both mesh in the same phase.',
      '<b>What to watch.</b> Both nuts are driven at once and both reverse. The wheel\'s teeth on the mill were wooden cogs mortised through its rim (row A6-94) and dressed by hand; this coupon uses BOSL2\'s involute, so the tooth shape is UNVERIFIED against the mill. A nut is usually thrown out of gear by lifting it on its spindle; Peirce Mill\'s sheets do not draw how.',
      '<b>Colour.</b> Wheel red PETG, nuts white and black. Print all three flat. The wheel\'s round bore takes an 8 mm shaft, the nuts\' square bores a 5 mm square: bought, not printed.',
    ],
    public: {
      eyebrow: 'Moraine Works / transmission / great spur wheel and stone nuts', title: 'Great spur wheel and stone nuts',
      blurb: 'One large gear driving two small ones round its rim — the way an English-pattern gristmill runs two pairs of millstones from one water wheel.',
      meta: [['Ratio', '4.5 : 1 to each nut'], ['Module', '1.5 mm'], ['Source', 'Peirce Mill, Washington DC (HABS DC-22)']],
      how: [
        '<b>What it is for.</b> Running several machines from one shaft, each faster. In Peirce Mill the great spur wheel on the upright shaft has 85 cogs and drives two stone nuts of 19 teeth, so each pair of millstones turns about four and a half times for every turn of the shaft.',
        '<b>How it goes together.</b> The wheel is fixed to the upright shaft, and each nut sits on the spindle of its millstone. The nuts are placed where the wheel\'s teeth fall exactly into their gaps, so both mesh at once.',
        '<b>What to watch.</b> Both nuts turn the opposite way to the wheel. In the mill the wheel\'s teeth are separate wooden cogs set into its rim; this model uses a standard tooth shape instead.',
        '<b>Making it.</b> Print the three parts flat. Each colour is one part; the shafts are bought.',
      ],
    },
    params, derive, pieces,
    controls: [
      { key: 's', label: 'Drive', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'Turns the wheel three of its pitches (24°); each nut follows 108° the other way. A rigid transform of the exported meshes — a motion control.' },
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'whole' } }, { label: 'a mesh', set: { focus: 'mesh' } }], note: 'Camera only.' },
    ],
    readouts: (P, D) => [
      ['Ratio', D.N + ' : ' + D.n + ' = ' + D.ratio.toFixed(2) + ' : 1 to each nut (the mill\'s ' + D.mill_N + ' : ' + D.mill_n + ' = ' + D.mill_ratio.toFixed(2) + ')', 'ok'],
      ['Nuts', 'two, ' + D.gapdeg + '° apart — ' + (D.gapdeg / (360 / D.N)).toFixed(0) + ' wheel pitches (the mill\'s ' + D.mill_gapdeg + '°)', 'ok'],
      ['Centre distance', D.d.toFixed(2) + ' mm at module ' + D.module, 'ok'],
      ['Wheel now', (P.s * D.sweep_deg).toFixed(1) + '° · nuts ' + (P.s * D.nut_sweep_deg).toFixed(1) + '°', 'ok'],
      ['Gate', 'no intersection at 97 poses; both meshes bearing 0.190 mm; prints ✓', 'ok'],
    ],
    parts: [{ n: 1, name: 'great spur wheel (driver)', tok: '--p3', status: 'print' }, { n: 2, name: 'stone nut A', tok: '--p4', status: 'print' },
      { n: 3, name: 'stone nut B', tok: '--p5', status: 'print' }],
    works: { touch: V.manifest.bear, moves: V.manifest.moves, stays: V.manifest.stays },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'mesh'
      ? { center: [D.d * 0.78, 0, 2], span: 28, theta: -0.9, phi: 0.75 }
      : { center: [D.d * 0.15, -D.d * 0.1, 0], span: D.od_wheel * 1.75, theta: -0.7, phi: 0.55 },
    elevationBox: '-60 -60 140 120',
    elevation: (svg, P, D) => {
      const R = D.od_wheel / 2, r = D.od_nut / 2, w = (P.s * D.sweep_deg) * rad, k = (P.s * D.nut_sweep_deg) * rad;
      let o = `<circle cx="0" cy="0" r="${R}" fill="none" stroke="var(--p3)"/><path d="M 0 0 l ${R * Math.cos(w)} ${-R * Math.sin(w)}" stroke="var(--p3)"/>`;
      D.nuts.forEach(([x, y], i) => { o += `<circle cx="${x}" cy="${-y}" r="${r}" fill="none" stroke="var(--p${4 + i})"/><path d="M ${x} ${-y} l ${r * Math.cos(k)} ${-r * Math.sin(k)}" stroke="var(--p${4 + i})"/>`; });
      o += `<text x="-58" y="50" font-size="4" fill="var(--ink)">Plan: the wheel and its two nuts, ${D.gapdeg}° apart. A rotation diagram,</text>`;
      o += `<text x="-58" y="56" font-size="4" fill="var(--ink)">not a section: the circles are tip circles, not mesh verification.</text>`;
      svg.setAttribute('viewBox', '-60 -60 140 120'); svg.innerHTML = o;
    },
  });
})();
