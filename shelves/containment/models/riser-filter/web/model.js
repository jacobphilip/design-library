// @lib scadlive.js
// @lib ./strainer.js
// C6-29 riser-filter — LIVE: OpenSCAD runs in the page (SOLID-SPEC). mm. 2026-10-31.
// The strainer, the riser's female fitting and the head's bearing are the meshes riser-filter.scad renders in the browser; every size
// slider re-runs it. The page opens cut in half (y = 0) to show the cone. The water is drawn in that plane: up the riser, round the
// cone, in through real holes (the SCAD's own rows, from DERIVED) and on up to the head. A dark lump is debris or an animal covering
// part of the cone; the numbers say what is left. TWO STAGES (the owner: "Would also be interesting to see two stacked up. multiple
// filters with multiple levels of filtration"): a second copy of the SCAD renders as ROLE "coarse" (big holes, to hold a mouse or a
// pebble off the fine stage), and the fine stage screws into its top; each stage is its own OpenSCAD worker. ESTIMATED; nothing printed
// or tested. Beside the page when built: scad-worker.js, openscad.js + openscad.wasm (OpenSCAD 2026.11-RC0 WebAssembly), libraries.json
// (tools/scad_libs.py), riser-filter.scad, ../npt.scad.
(function () {
  const A = Atlas, S = Strainer;
  const GEO = ['HOLE_D', 'CONE_HALF', 'CH_D', 'SUMP', 'WALL'];
  const open = keys => A.scad.open({ src: 'riser-filter.scad', files: ['riser-filter.scad', '../npt.scad'], parts: ['filter', 'riser', 'head', 'oring'],
                                     keys, libs: 'libraries.json' });
  const liveF = open(GEO), liveC = open(GEO.concat(['ROLE', 'WEB']));
  const num = (d, k) => { const m = new RegExp('(?:^| )' + k + '=([-\\d.e]+)').exec(d || ''); return m ? +m[1] : NaN; };
  const word = (d, k) => { const m = new RegExp('(?:^| )' + k + '=(\\S+)').exec(d || ''); return m ? m[1] : ''; };
  const params = { stack: 'One stage', HOLE_D: 2.8, HOLE_C: 5, CONE_HALF: 45, CH_D: 68, SUMP: 3, WALL: 4,
                   gpm: 9.1, psi: 50, blocked: 0.3, blockedF: 0, s: 0 };
  const WEB_C = 1.6;                                    // mm between a coarse stage's rows of holes
  const SLOWER = 25;                                    // the water is drawn this many times slower than it runs
  const KEYS = ['holes', 'open_mm2', 'pipe_mm2', 'open_ratio', 'z_apex', 'z_base', 'z_sump', 'z_sb', 'r_tube', 'r_tube_b', 'sock_g', 'top_d', 'z_top', 'r_thr', 'cone_t', 'tip',
                'wall', 'pitch', 'turns', 'ch_d', 'cone_half', 'hole_d', 'od', 'length', 'z_body', 'r_bore', 'r_nip', 'wrench_turns', 'l1',
                'hoop_mpa', 'psi_max', 'pull_mpa', 'stack_z', 'neck_d', 'grip_n', 'nip_z', 'nip_z_was', 'nip_wall', 'stone_d',
                'throat_mm2', 'p_hit', 'nose_mpa', 'row_mpa', 'hit_pull_mpa', 'cup_ml', 'tap_max', 'head_turns'];

  // one stage, from its render: its numbers, its rows of holes, its meshes
  function stage(live, P, role) {
    const r = live.get(P), d = r && r.echo.DERIVED, L = { r, d, role, fresh: live.current(P), live };
    if (!d) return L;
    for (const k of KEYS) L[k] = num(d, k);
    L.rowS = S.list(word(d, 'row_s')); L.rowN = S.list(word(d, 'row_n'));
    return L;
  }

  function derive(P) {
    const two = P.stack === 'Two stages';
    const F = stage(liveF, P, 'fine');
    const C = two ? stage(liveC, Object.assign({}, P, { ROLE: 'coarse', HOLE_D: P.HOLE_C, WEB: WEB_C }), 'coarse') : null;
    // bottom to top: the coarse stage on the riser, the fine stage SEATED in its top (shoulder on its top face, the O-ring between),
    // the head in the top one. On the riser the bottom stage is drawn hand-tight; two more turns bring its shoulder down on the fitting
    const levels = two ? [C, F] : [F];
    let z = 0;
    for (const L of levels) { L.z0 = z; if (L.d) z += L.z_top - L.z_body; }
    const D = { two, F, C, levels, ready: levels.every(L => L.d), bottom: levels[0], top: levels[levels.length - 1], on: P.s < 0.02 };
    if (!D.ready) return D;
    // the debris: the bottom stage holds what is big; what is between the two stages' hole sizes reaches the fine one (its own slider)
    for (const L of levels) { L.blocked = L === D.bottom ? P.blocked : (two ? P.blockedF : 0); L.flow = S.through(P.gpm, L.open_mm2, L.blocked); }
    for (const L of levels) L.boreLoss = S.bore(P.gpm, 2 * L.r_bore).psi;
    D.loss = levels.reduce((a, L) => a + L.flow.psi + L.boreLoss, 0);
    D.raise = levels.reduce((a, L) => a + L.z_top - L.z_body, 0) + (D.bottom.z_body - D.bottom.l1);   // seated stages; the bottom one hand-tight
    D.seated = levels.reduce((a, L) => a + L.z_top - L.z_body, 0);                                    // installed: its shoulder on the fitting
    D.hoop = S.hoop(P.psi, F.ch_d / 2, F.ch_d / 2 + F.wall);
    return D;
  }

  const up = (g, z) => { const c = g.clone(); c.translate(0, 0, z); return c; };
  function pieces(P, D) {
    if (!D.ready || !D.levels.every(L => L.r.geo.filter)) return [];
    const T = D.top, head = up(T.r.geo.head, T.z0);
    if (isFinite(T.turns)) { head.rotateZ(2 * Math.PI * T.turns * P.s); head.translate(0, 0, T.pitch * T.turns * P.s); }   // unscrewing
    const out = D.levels.map((L, i) => ({ part: L.role === 'coarse' ? 5 : 1, tag: L.role === 'coarse' ? 'coarse stage' : 'fine stage',
                                          geos: [up(L.r.geo.filter, L.z0)], at: [0, 0, 0] }));
    out.push({ part: 2, tag: "riser's fitting", geos: [D.bottom.r.geo.riser], at: [0, 0, 0] });
    out.push({ part: 3, tag: "head's bearing", geos: [head], at: [0, 0, 0] });
    for (const L of D.levels.slice(1)) if (L.r.geo.oring) out.push({ part: 6, tag: 'O-ring between the stages', geos: [up(L.r.geo.oring, L.z0)], at: [0, 0, 0] });
    for (const L of D.levels) {
      const g = debris(L.blocked, L);
      if (g) out.push({ part: 4, tag: 'debris (a pebble, a mouse)', geos: [g], at: [0, 0, 0], annot: true });
    }
    return out;
  }

  // the water, just behind the cut (y = 0.5 mm: inside the holes, in the half the cut keeps), stage by stage: up into the stage, out
  // round its cone, in through a hole in an even row (whose first hole sits at azimuth 0, and at 180 when the row's count is even),
  // then into the head's socket hung inside the cone: from a row beside it, down the channel round it and in under its foot; from a
  // row below it, straight in; and up the socket and out of the top. The +x side (azimuth 0) of the bottom stage is where the debris lies: no water there while it is.
  function air(P, D) {
    if (!D.ready || !D.on) return null;
    const out = [{ points: [[0, 0, -30], [0, 0, -29.5]], widths: [0, 0], loopSeconds: 1, count: 1, size: 0.2, tok: '--water' }];
    D.levels.forEach((L, li) => {
      const h = L.cone_half * Math.PI / 180, sh = Math.sin(h), ch = Math.cos(h), z0 = L.z0, last = li === D.levels.length - 1;
      const v = Math.max(0.05, L.flow.vPipe);
      const flareR = z => z < L.z_body ? L.r_bore : Math.min(L.ch_d / 2, L.r_bore + (z - L.z_body));
      for (const side of [-1, 1]) {
        if (side > 0 && L.blocked > 0) continue;
        L.rowS.forEach((s, k) => {
          if (k % 2 || (side < 0 && L.rowN[k] % 2)) return;
          const x = r => side * r, ro = s * sh, zo = L.z_apex + s * ch, ri = ro - L.cone_t * ch, zi = zo + L.cone_t * sh, Y = 0.5;
          const rinSb = L.r_tube_b + L.sock_g / ch;                                     // the cone's inner face at the socket's foot
          const inner = zi > L.z_sb - 1 ? [[x((L.r_tube_b + rinSb) / 2), Y, L.z_sb - 1 + z0], [x(L.r_thr - 4), Y, L.z_sb - 4 + z0]]
                                        : [[x(Math.max(L.r_thr - 4, ri - 4)), Y, Math.min(zi + 4, L.z_sb - 4) + z0]];
          const pts = [[x(2), Y, (li ? -6 : -28) + z0], [x(4), Y, L.z_body - 4 + z0], [x(Math.min(ro + 7, flareR(zo - 9) - 2)), Y, zo - 9 + z0],
                       [x(ro + 1.5), Y, zo - 0.9 + z0], [x(ro), Y, zo + z0], [x(ri), Y, zi + z0], ...inner,
                       [x(4), Y, L.z_sb + 4 + z0], [x(3), Y, L.z_top - 4 + z0], [x(2), Y, L.z_top + (last ? 22 : 2) + z0]];
          let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(...pts[i].map((q, j) => q - pts[i - 1][j]));
          out.push({ points: pts, widths: pts.map(() => 0.5), loopSeconds: len / 1000 / v * SLOWER, count: 18, size: 1.4, tok: '--water' });
        });
      }
    });
    return out;
  }

  // the debris: a lump (a pebble's worth, or a mouse) lying on a stage's cone at azimuth 0, straddling the cut so the cut shows it in
  // section: an ellipse of the covered share of the holed band, held inside the chamber. Drawn as a piece (an illustration): the
  // context is built before the SCAD's numbers land.
  function debris(blocked, L) {
    if (!L || !L.rowS || !L.rowS.length || blocked <= 0) return null;
    const h = L.cone_half * Math.PI / 180, sh = Math.sin(h), ch = Math.cos(h), R = L.ch_d / 2;
    const s0 = L.rowS[0] - L.hole_d / 2, s1 = L.rowS[L.rowS.length - 1] + L.hole_d, band = Math.PI * sh * (s1 * s1 - s0 * s0);
    const sm = (s0 + s1) / 2, th = 6, rc = sm * sh + th / 2 * ch;
    const area = band * blocked, a = Math.min(s1 - s0, Math.sqrt(area * 1.6));
    const b = Math.min(4 * area / (Math.PI * a), 2 * Math.sqrt(Math.max(0, (R - 1) * (R - 1) - rc * rc)));
    const g = new THREE.SphereGeometry(1, 28, 18);
    g.scale(th / 2, b / 2, a / 2); g.rotateY(h);
    g.translate(sm * sh + th / 2 * ch, 0, L.z0 + L.z_apex + sm * ch - th / 2 * sh);
    return g;
  }

  const f = (x, n = 2) => isFinite(x) ? x.toFixed(n) : '—';
  function readouts(P, D) {
    for (const L of D.levels) if (L.live.status === 'error') return [['OpenSCAD', L.live.error, 'warn']];
    const fresh = D.levels.every(L => L.fresh), any = D.levels.every(L => L.r);
    const out = [['OpenSCAD', !any ? 'loading the engine (11 MB), then rendering…' : fresh ? `rendered (${D.levels.map(L => (L.r.ms / 1000).toFixed(1) + ' s').join(' + ')})` : 'rendering…',
                  any && fresh ? 'ok' : 'warn']];
    if (!D.ready) return out;
    for (const L of D.levels) {
      const coarse = L.role === 'coarse', left = L.open_ratio * (1 - L.blocked);
      const name = D.two ? (coarse ? 'Coarse stage' : 'Fine stage') : 'Strainer';
      out.push([name, `${f(L.holes, 0)} holes of ${f(L.hole_d, 1)} mm: ${f(L.open_ratio, 1)} × the pipe's bore open` + (L.blocked > 0 ? `, ${f(left, 1)} × with ${f(L.blocked * 100, 0)} % covered` : ''),
                left >= 1.5 ? 'ok' : 'warn',
                coarse ? 'holds what is big (a mouse, a frog, a pebble) off the fine stage; what is between the two hole sizes reaches the fine one. A coarse stage protects no nozzle by itself'
                       : 'anything through a round hole is under its size both ways, so it passes the 1/8 in (3.175 mm) spreader nozzle and the main nozzle\'s vanes']);
    }
    out.push(
      ['Water lost', `${f(D.loss, 2)} psi through ${D.two ? 'both stages' : 'the strainer'} at ${P.gpm} gal/min`, 'ok',
       `${f(D.levels.reduce((a, L) => a + L.boreLoss, 0), 2)} of it in the nipple's ${f(2 * D.bottom.r_bore, 1)} mm bore (ESTIMATED: the water squeezes in and leaves as a jet), the rest in the holes, each a sharp-edged orifice, Cd 0.61 (ASSUMED). About ${f(D.loss / P.psi * 50, 0)} % less flow at the head`],
      ['Nipple', `${f(D.bottom.nip_z / D.bottom.nip_z_was, 1)} × the bending strength at its first thread root`, 'ok',
       `where a side hit on the head bends it hardest (the section modulus there, against the 2 mm wall of before). The bore is ${f(2 * D.bottom.r_bore, 1)} mm, under the riser's 21, so ${f(D.bottom.nip_wall, 1)} mm of plastic lies under the roots a 3/4 NPT die cuts, and the last thread groove at the shoulder is filled with a 45° fillet that fits the countersink in a fitting's mouth. A pebble that passes the bore stops on the cone; a stone too big for it stops in the nipple's mouth and cuts off the head. Still plastic across its layers: a boom hit that would bend an aluminium riser breaks it`],
      ['Cone', `${f(D.bottom.cone_t, 1)} mm thick, its nose solid and round over the bore`, 'ok',
       `sized for the blow of the biggest round stone the bore passes, at the speed the water reaches while a drained riser fills (the air ahead of it leaving through the nozzles): about ${f(D.bottom.p_hit / 1000, 1)} kN on the nose. That is ${f(D.bottom.nose_mpa, 1)} MPa at the nose and ${f(D.bottom.row_mpa, 1)} at most where the holes are, within 20 (half the ASA sheet's 40 MPa bending strength across its layers), and it pulls the nipple ${f(D.bottom.hit_pull_mpa, 1)} MPa across its layers with the surge, within 15.5 (half the sheet's 31 MPa tensile); the SCAD will not render a cone that fails these (ESTIMATED; drop a steel ball on a print to know). Each hit dents the nose, a pea-size pebble 0.6 to 0.7 mm; no hole lies within 1 mm of the bore's shadow, where a stone strikes. A ${f(D.bottom.stone_d, 0)} mm pebble held on the nose leaves ${f(D.bottom.throat_mm2, 0)} mm² round it, so the head keeps its flow. Not carried: a stone over about 11 mm, bigger than any found in these heads, closes the bore against the nose, and the hammer of the water it stops is more than the cone is sized for`],
      ['Drains', `everything falls to the bore: ${f(D.levels.reduce((a, L) => a + L.cup_ml, 0), 1)} mL stands when the riser drains`, 'ok',
       'risers are drained before a frost. Below the cone every face falls at 45° to the bore, so the water goes back down the riser and takes with it what the cone held. The water left is in the cup inside the solid nose, open above, so ice rises out of it rather than splitting the part; and, as in any pipe joint, a few drops in the threads' + (D.two ? ' (between the stages, about 0.2 mL inside the O-ring, which gives)' : '')],
      ['Height', `raises the head about ${f(D.seated, 0)} mm (${f(D.seated / 25.4, 1)} in)`, D.two ? 'warn' : 'ok',
       D.two ? 'two stages are twice the height: a boom has that much less room over the heads' : `screwed down until its shoulder meets the riser's fitting, the nipple ${f(D.bottom.z_body, 1)} mm into it (drawn hand-tight, ${f(D.bottom.l1, 1)} mm in); kept as short as it prints, so the boom clears it`],
      ['Start-up surge', `${f(D.top.psi_max, 0)} psi: chamber wall ${f(D.top.hoop_mpa, 1)} MPa, nipple pulled ${f(D.top.pull_mpa, 1)} MPa`, 'ok',
       `checked at ${f(D.top.psi_max, 0)} psi, ASSUMED 3 × a 50 psi line (no surge was measured; a max-needle gauge at a line\'s end would tell). Lamé\'s hoop stress at the bore, and the pressure\'s pull across the nipple\'s layers, each under the 10 MPa allowed in ASA. At ${P.psi} psi running, the wall sees ${f(D.hoop, 1)} MPa`],
      ['Joints', D.two ? 'shoulder to shoulder: the stages screw down until their faces meet, an O-ring sealing them' : 'the shoulder comes down on the riser\'s fitting 2 turns past hand-tight', 'ok',
       'the shoulder lands where the tapered threads are snug, not jammed, so the faces close; an AS568-124 O-ring (EPDM, 31.4 × 2.6 mm) in a groove in the shoulder seals face to face'],
      ['Material', 'ASA, with a 0.6 mm nozzle', 'ok',
       'the ASA maker\'s sheet: heat deflection 100 °C at 0.45 MPa, notched impact 19.6 kJ/m² (4.9 across layers), rated for UV and weather; PETG softens at 66–69 °C, near what a part in the sun reaches. No sheet gives creep or life under pressure in sun: print one and run it'],
      ['Threads', `printed; the head goes in hand-tight and ${f(D.top.head_turns, 0)} turn more`, 'ok',
       `the riser's aluminium and the head's brass finish theirs as they go in, and tape or pipe putty seals those two. A brass taper wedges the printed thread apart for as long as it is in: ${f(D.top.head_turns, 0)} turn past hand-tight keeps that under what the plastic holds for years; two, the usual into metal, does not. Between stages the printed threads only clamp, and the O-ring seals. Or print the blank and cut them with a 3/4 NPT die and tap; run the tap no deeper than ${f(D.top.tap_max, 0)} mm, or its tip reaches the cone under the socket`],
      ['Grip', `${f(D.top.grip_n, 0)} finger grooves round a ${f(D.top.od, 0)} mm body`, 'ok',
       `screwed on and off by hand. The bottom necks down to ${f(D.top.neck_d, 0)} mm and the top is ${f(D.top.top_d, 0)} mm across, each tapering out at 45° to the band, so the outside follows the inside; the grooves are cut into lands outside the wall, so the wall stays its full thickness`],
      ['Printing', 'upside down, no supports, solid (100 % infill), on an enclosed printer', 'ok', 'every strength here is for solid plastic: sparse infill would leave the cone about half hollow. The cone and the outside tapers are 45°, the steepest overhang that prints; webs and walls are at least two 0.6 mm lines, and the nose is the last few small layers (slow them, or print two at once)'],
    );
    if (!D.on) out.push(['Head', 'unscrewed: no water', 'warn']);
    return out;
  }

  function elevation(svg, P, D) {   // no WebGL: a section through the stages, from their numbers
    if (!D.ready) { svg.innerHTML = '<text x="0" y="0" font-size="10" fill="var(--ink)">rendering…</text>'; return; }
    const ro = Math.max(...D.levels.map(L => L.ch_d / 2 + L.wall)), top = D.raise + D.top.l1;
    svg.setAttribute('viewBox', `${-ro - 10} ${-top - 30} ${2 * ro + 20} ${top + 70}`);
    const y = z => -z;
    svg.innerHTML = D.levels.map(L => {
      const R = L.ch_d / 2, z0 = L.z0;
      const side = sg => `<polyline fill="none" stroke="var(--ink)" stroke-width="0.8" points="${[[L.r_bore, 0], [L.r_bore, L.z_body], [R, L.z_sump], [R, L.z_base], [L.r_tube, L.z_base], [L.r_tube_b, L.z_sb], [L.r_thr, L.z_sb], [L.r_thr, L.z_top]].map(([r, z]) => `${sg * r},${y(z + z0)}`).join(' ')}"/>`;
      const h = L.cone_half * Math.PI / 180, rr = R - L.cone_t / Math.cos(h), zi = L.z_apex + L.cone_t / Math.sin(h);   // its inner face
      return side(-1) + side(1) + `<polyline fill="none" stroke="var(--p3)" stroke-width="1.6" points="${-R},${y(L.z_base + z0)} 0,${y(L.z_apex + z0)} ${R},${y(L.z_base + z0)}"/>` +
             `<polyline fill="none" stroke="var(--p3)" stroke-width="1" points="${-rr},${y(L.z_base + z0)} 0,${y(zi + z0)} ${rr},${y(L.z_base + z0)}"/>`;
    }).join('');
  }

  const twoCtl = P => P.stack === 'Two stages';
  A.run({
    title: 'Riser strainer', eyebrow: 'design-library / containment / riser-filter',
    blurb: 'A printed strainer between an irrigation riser and its sprinkler head, one stage or two.',
    params,
    controls: [
      { type: 'choice', key: 'stack', label: 'Stages', affects: 'all', options: ['One stage', 'Two stages'].map(l => ({ label: l, set: { stack: l } })),
        note: 'Two: a coarse stage on the riser holds a mouse or a pebble off the fine stage above it.' },
      { key: 'blocked', label: 'Holes covered', min: 0, max: 0.75, step: 0.05, unit: ' of the bottom cone', affects: 'all',
        note: 'Debris or an animal held against the cone: it closes only the holes under it.' },
      { key: 'blockedF', label: 'Fine stage covered', min: 0, max: 0.75, step: 0.05, unit: ' of its cone', affects: 'all', when: twoCtl,
        note: 'By what is smaller than the coarse holes and bigger than the fine ones.' },
      { key: 'gpm', label: 'Flow', min: 2, max: 15, step: 0.5, unit: ' gal/min', affects: 'all', note: 'The RK-32 impact head with its stock nozzles runs 9.1 at 50 psi.' },
      { key: 'psi', label: 'Line pressure', min: 20, max: 80, step: 5, unit: ' psi', affects: 'all' },
      { key: 'HOLE_D', label: 'Fine holes', min: 2.8, max: 3.1, step: 0.1, unit: ' mm', affects: 'all', note: 'Under 3.175 mm, the 1/8 in spreader, so what passes a hole passes the nozzles. Smaller holes leave under 3 × the pipe open.' },
      { key: 'HOLE_C', label: 'Coarse holes', min: 3.5, max: 8, step: 0.5, unit: ' mm', affects: 'all', when: twoCtl },
      { key: 'CONE_HALF', label: 'Cone half-angle', min: 38, max: 45, step: 1, unit: '°', affects: 'all', note: '45° is the flattest that prints, and the shortest. Steeper, the tops of the holes lean past 45°, small enough to bridge.' },
      { key: 'CH_D', label: 'Chamber', min: 68, max: 72, step: 1, unit: ' mm', affects: 'all', note: 'Wider gives the cone more holes; under 68 mm a cone this thick has under 3 × the pipe in holes.' },
      { key: 'SUMP', label: 'Cone tip above the flare', min: 3, max: 10, step: 1, unit: ' mm', affects: 'all', note: 'Lower is shorter.' },
      { key: 'WALL', label: 'Chamber wall', min: 4, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'Sized for the start-up surge.' },
      { key: 's', label: 'Unscrew the head', min: 0, max: 1, step: 0.01, affects: 'all' },
    ],
    derive, readouts, pieces, air, airLabel: 'Water', elevation, elevationBox: '-40 -200 80 240',
    explode: false, shadows: false,
    section: { axis: 'y', at: 0 },
    parts: [
      { n: 1, name: 'strainer (fine stage) — printed in ASA, 0.6 mm nozzle; 3/4 NPT', tok: '--p3', status: 'design' },
      { n: 5, name: 'coarse stage — printed in ASA, under the fine one', tok: '--p1', status: 'design' },
      { n: 2, name: "riser's fitting, 3/4 in NPT female (aluminium) — on the riser", tok: '--p4', status: 'design', opacity: 0.55 },
      { n: 3, name: "impact head's bearing, 3/4 in NPT male (brass) — bought", tok: '--p5', status: 'design', opacity: 0.55 },
      { n: 4, name: 'debris held on a cone (drawn to the share of holes covered)', tok: '--ink', status: 'design', opacity: 0.85 },
      { n: 6, name: 'O-ring between stages, AS568-124 EPDM — bought', tok: '--p2', status: 'design' },
    ],
    at: [0, 0, 0],
    view: (P, D) => { const H = D && D.ready ? D.raise + D.top.l1 : 72; return { center: [0, 0, H / 2 - 6], span: H * 1.5 + 20, theta: -1.2, phi: 1.3 }; },
    meta: [['INDEX', 'C6-29'], ['SOURCE', 'riser-filter.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓ 0.6 mm'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
    public: {
      title: 'Riser strainer',
      eyebrow: 'Containment · C6 flow control · C6-29',
      blurb: 'A short strainer you print and screw in between an irrigation riser and its sprinkler head, one stage or two stacked. A ' +
             'cone full of small round holes points down into the flow: pebbles that would plug a nozzle stop on it, and a mouse or frog ' +
             'held against it closes only the holes it covers. Every size is a slider: the OpenSCAD file renders again in your browser.',
      meta: [['INDEX', 'C6-29'], ['SOURCE', 'riser-filter.scad · BOSL2'], ['GATES', 'solid ✓ 12 poses · prints ✓ 0.6 mm'], ['ENGINE', 'OpenSCAD 2026.11-RC0 · WebAssembly']],
      how: [
        '<b>The part.</b> A 3/4 in pipe-thread nipple at the bottom screws into the riser\'s fitting where the head was, and the head ' +
        'screws into its top. Between them a chamber holds a cone that points down into the water. The water flows up round the cone ' +
        'and in through its holes, then up to the head. What the water carries is pushed against the outside of the cone. It is kept ' +
        'as short as it will print, about 60 mm, so a spray boom has as much room over the heads as it can: the cone is at 45°, the ' +
        'flattest a printer holds, its tip sits down in the flare, and the head\'s socket hangs down inside the cone, the water from ' +
        'the top holes running down round it and in under its foot. With the water off, what it caught falls back down the riser ' +
        'and is brought back to the cone at the next start; unscrew it and rinse it to clean it.',
        '<b>Stones.</b> While a drained riser fills, the air ahead of the water can only leave through the nozzles, and the water ' +
        'rises at about 13 m/s, more for a moment as the air ahead compresses, so any stone that fits the riser can come up it. The ' +
        'cone is 5.4 mm thick with a solid, rounded nose over the bore, sized for the blow of the biggest round stone the 15.5 mm bore ' +
        'passes; each hit dents the nose, and no hole lies where a stone leaving the bore would strike. A pea-size pebble held on the ' +
        'nose still leaves the water its way round; a stone over about 11 mm would close the bore against it. Below the cone every ' +
        'face falls to the bore, so when the riser is drained before a frost the strainer drains with it.',
        '<b>Why round holes.</b> Anything that gets through a round hole is smaller than the hole both ways, so it also gets through a ' +
        'round nozzle bore wider than the hole. The fine holes are 2.8 mm, under the 1/8 in (3.2 mm) spreader nozzle, the smallest bore ' +
        'in the head. A printer with a 0.6 mm nozzle makes holes down to about 2 mm well; sand is finer than that, and only a woven ' +
        'wire screen stops it.',
        '<b>Two stages.</b> The nipple of one screws into the top of the next until the faces meet: a shoulder on each stage lands ' +
        'where the tapered threads are snug, and an O-ring in it seals the faces, so the two make one solid piece. A coarse stage at ' +
        'the bottom, with big holes, holds a mouse or a pebble off the fine stage above it. It doubles the height.',
        '<b>Material, threads and pressure.</b> Printed in ASA: its maker\'s sheet gives a heat deflection of 100 °C, above what a part ' +
        'in summer sun reaches, rates it for sun and weather, and gives it about three times PETG\'s notched impact strength, though ' +
        'far less across its layers. No sheet says how long it holds under pressure in the sun; print one and run it. The threads are ' +
        'printed: the riser\'s aluminium and the head\'s brass finish theirs as they go in, with tape or pipe putty. The chamber and ' +
        'the joints are checked at 150 psi, an assumed start-up surge of three times a 50 psi line. It prints upside down, so the cone ' +
        'grows up from where it meets the wall and nothing needs support. The outside follows the inside: a narrow neck at the bottom, ' +
        '45° tapers, and a band of finger grooves round the chamber, to turn it by hand.',
        '<b>The numbers.</b> The open area of the holes, counted from the OpenSCAD file, against a 3/4 in pipe\'s bore; with some of ' +
        'it covered, what is left. The loss through the holes treats each as a sharp-edged orifice (estimated). The chamber\'s wall is ' +
        'checked with the thick-wall hoop stress at the line\'s pressure. The page opens cut in half; untick Section to see it whole. ' +
        'Nothing has been printed or tested.',
      ],
    },
  });
})();
