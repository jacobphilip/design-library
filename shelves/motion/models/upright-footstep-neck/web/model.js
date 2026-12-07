// M2-13 upright-footstep-neck — the two bearings of an English mill's upright shaft (Peirce Mill, HABS DC-22, 1990: the 1934-36
// machinery): at the foot, an iron gudgeon in the shaft's end grain stands in a brass step let into a stone; at the neck, the shaft is
// turned round and runs in a bore through a beam sawn in halves along it and bolted. Built in inches, drawn 1:4. The record draws the shaft (sheet 3: 15.6 in across; the
// isometric sheet 18: many-faced, standing in the hurst) and nothing of either bearing: EVERY bearing size here is ESTIMATED, and is the
// assembly's (assemblies/peirce-mill: footstep stone 18 x 18 x 6 there, narrowed from this row's 20 to clear the wheel shaft's inner gudgeon, gudgeon 4 in across, neck 12 in across in an 18 x 12 beam). Drawn
// as the usual practice: a pintle on the gudgeon's foot in a brass cup, an iron band on the shaft's end against splitting.
// A wood row, not SOLID-SPEC: nothing is printed; the page and its numbers are the deliverable. Travel is a rigid rotation only; the
// dimension sliders rebuild the display geometry. LOAD: the shaft's weight and both wheels' (−z) go through the gudgeon's tang into its
// pintle, onto the brass's cup, into the stone; the meshes' side thrust (±x, ±y) goes into the brass's cup wall at the foot and into
// the neck beam's bore at the top. The length of shaft between the two (about 6 ft, carrying the wallower and spur wheel) is left out:
// the page shows the two ends. Default gaps: clr per face (pintle in the cup, tang in its bore, brass in the stone, band on the shaft).
(function () {
  const A = Atlas, PI = Math.PI;
  const P = { k: 4, af: 15, faces: 16, foot_len: 12, neck_len: 24, gap_len: 8, step: 20, step_h: 6, brass_r: 3, brass_h: 1.5,
    pin_r: 1, cup: .75, proud: .5, gud_r: 2, tang: 4, band_w: 2, band_t: .5, journal: 6, beam_w: 18, beam_d: 12, beam_l: 36, rpm: 27.9, turn_deg: 90, clr: .2, s: 0 };
  const area = Q => { let s = 0; for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length]; s += a * d - c * b; } return s / 2; }, ccw = Q => area(Q) < 0 ? Q.slice().reverse() : Q;
  const box = (x0, y0, z0, x1, y1, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  const prism = (r, z0, z1, n, rot) => A.cyl(r, r, z1 - z0, 0, 0, z0, n).rotateZ(rot);
  function derive(P) {
    const k = P.k, c = P.clr, R = P.af / 2 / Math.cos(PI / P.faces) * k, sh = P.step_h * k;
    const bt = sh + P.proud * k, bb = bt - P.brass_h * k, cupB = bt - P.cup * k;   // the brass's top (proud of the stone) and bottom; the cup's floor
    const pinB = cupB + c, footZ = pinB + (P.cup + .5) * k;                    // the pintle's tip; the gudgeon's collar under the shaft
    const shB = footZ + P.gud_r * k * 0 + .5 * k, shT = shB + P.foot_len * k;
    const nB = shT + P.gap_len * k, jB = nB + (P.neck_len - P.beam_d) / 2 * k, jT = jB + P.beam_d * k, nT = nB + P.neck_len * k;
    return { k, c, R, sh, bt, bb, cupB, pinB, footZ, shB, shT, nB, jB, jT, nT, speed: PI * P.journal * P.rpm / 60, rubFoot: PI * 2 * P.pin_r * P.rpm / 60 };
  }
  function pieces(P, D) {
    const { k, c, R, sh, bt, bb, cupB, pinB, footZ, shB, shT, nB, jB, jT, nT } = D, rot = P.s * P.turn_deg * PI / 180, S = P.step * k / 2;
    const br = P.brass_r * k, pr = P.pin_r * k, gr = P.gud_r * k, jr = P.journal * k, n = P.faces, f = rot + PI / n;
    // the stone with its recess for the brass; the brass with its cup
    const stone = A.poly([[-S, -S], [S, -S], [S, S], [-S, S]]); stone.holes.push(A.circ(br + c, 0, 0));
    const stoneG = [A.extrude(stone, sh - bb, bb, 64), box(-S, -S, 0, S, S, bb)];
    const brass = [A.tube(br, pr + c, P.cup * k, 0, 0, cupB), A.cyl(br, br, cupB - bb - c, 0, 0, bb + c, 64)];
    // the gudgeon: pintle in the cup, a collar under the shaft's end, the tang up into the shaft
    const gud = [A.cyl(pr, pr, footZ - pinB, 0, 0, pinB, 48).rotateZ(rot), A.cyl(gr, gr, .5 * k - c, 0, 0, footZ, 48).rotateZ(rot),
      A.cyl(pr, pr, P.tang * k, 0, 0, shB, 32).rotateZ(rot)];
    // the shaft: its foot length bored for the tang; the neck length turned round where it runs in the beam
    const foot = A.poly(Array.from({ length: n }, (_, i) => [R * Math.cos(f + 2 * PI * i / n), R * Math.sin(f + 2 * PI * i / n)])); foot.holes.push(A.circ(pr + c, 0, 0));
    const shaft = [A.extrude(foot, P.tang * k + c, shB, 48), prism(R, shB + P.tang * k + c, shT, n, f), prism(R, nB, jB - c, n, f),
      A.cyl(jr, jr, jT - jB + 2 * c, 0, 0, jB - c, 64).rotateZ(rot), prism(R, jT + c, nT, n, f)];
    const band = [A.tube(R + c + P.band_t * k, R + c, P.band_w * k, 0, 0, shB + .25 * k).rotateZ(rot),          // its welded joint, a lug, shows it turning
      box(R + c + P.band_t * k - .1, -.4 * k, shB + .5 * k, R + c + P.band_t * k + .5 * k, .4 * k, shB + 1.75 * k).rotateZ(rot)];
    // the neck beam in two halves, sawn along its centre line through the bore and bolted: the only way it comes off a shaft that is
    // thicker above and below its neck (the bolts not drawn)
    const L = P.beam_l * k / 2, bw = P.beam_w * k / 2, hr = jr + c, a0 = Math.asin(c / 2 / hr);
    const half = sg => { const arc = Array.from({ length: 33 }, (_, i) => { const a = a0 + (PI - 2 * a0) * i / 32; return [hr * Math.cos(a), sg * hr * Math.sin(a)]; });
      const q = [[L, sg * c / 2], ...arc, [-L, sg * c / 2], [-L, sg * bw], [L, sg * bw]]; return A.extrude(A.poly(ccw(q)), P.beam_d * k, jB, 64); };
    const up = h => [0, 0, h * k];
    return [
      { part: 1, tag: 'upright shaft / its foot and its neck (the length between left out)', geos: shaft, at: [0, 0, 0], stage: 1, explode: up(16) },
      { part: 2, tag: 'foot gudgeon / iron, its tang in the end grain, its pintle in the brass', geos: gud, at: [0, 0, 0], stage: 1, explode: up(16) },
      { part: 3, tag: 'band / iron, shrunk on the shaft\'s end', geos: band, at: [0, 0, 0], stage: 1, explode: up(16) },
      { part: 4, tag: 'brass step / let into the stone, the pintle\'s cup', geos: brass, at: [0, 0, 0], stage: 2, explode: up(6) },
      { part: 5, tag: 'footstep stone / on the basement floor', geos: stoneG, at: [0, 0, 0], stage: 3, explode: [0, 0, 0] },
      { part: 6, tag: 'neck beam, NW half / round the shaft\'s neck', geos: [half(1)], at: [0, 0, 0], stage: 0, explode: [0, 20 * k, 0] },
      { part: 6, tag: 'neck beam, SE half / round the shaft\'s neck', geos: [half(-1)], at: [0, 0, 0], stage: 0, explode: [0, -20 * k, 0] },
    ];
  }
  function readouts(P, D) {
    return [['Journal surface speed', D.speed.toFixed(1) + ' in/s at ' + P.rpm + ' rpm (the assembly\'s upright at a 125-rpm runner)', 'ok'],
      ['Pintle rubbing speed', D.rubFoot.toFixed(1) + ' in/s on the brass', 'ok'],
      ['Neck in the beam', P.journal * 2 + ' in round in an ' + P.beam_w + '-in beam: ' + ((P.beam_w - 2 * P.journal) / 2).toFixed(1) + ' in of wood each side', (P.beam_w - 2 * P.journal) / 2 < 2 ? 'warn' : 'ok'],
      ['From the record', 'the shaft only (15.6 in across, sheet 3); both bearings ESTIMATED', 'ok']];
  }
  function elevation(svg, P, D) {
    const { k, R, sh, cupB, pinB, footZ, shB, shT, nB, jB, jT, nT } = D, o = [], X = x => x.toFixed(1), Z = z => (-z).toFixed(1);
    const rect = (x0, z0, x1, z1, t) => o.push(`<rect x="${X(x0)}" y="${Z(z1)}" width="${X(x1 - x0)}" height="${X(z1 - z0)}" fill="var(${t})" stroke="var(--ink)" stroke-width=".4"/>`);
    const S = P.step * k / 2, br = P.brass_r * k, pr = P.pin_r * k, jr = P.journal * k;
    rect(-S, 0, S, sh, '--p6'); rect(-br, D.bb, br, D.bt, '--p7'); rect(-pr, pinB, pr, footZ, '--p4'); rect(-P.gud_r * k, footZ, P.gud_r * k, footZ + .5 * k, '--p4');
    rect(-R, shB, R, shT, '--p3'); rect(-pr, shB, pr, shB + P.tang * k, '--p4'); rect(-R, nB, R, jB, '--p3'); rect(-jr, jB, jr, jT, '--p3'); rect(-R, jT, R, nT, '--p3');
    rect(-P.beam_l * k / 2, jB, -jr, jT, '--p1'); rect(jr, jB, P.beam_l * k / 2, jT, '--p1');
    o.push(`<text x="${X(S + 6)}" y="${Z(sh / 2)}" font-size="9" fill="var(--ink)">footstep: pintle in a brass cup on a stone</text>`);
    o.push(`<text x="${X(S + 6)}" y="${Z((jB + jT) / 2)}" font-size="9" fill="var(--ink)">neck: the shaft turned round in a bored beam</text>`);
    o.push(`<text x="${X(S + 6)}" y="${Z((shT + nB) / 2)}" font-size="9" fill="var(--ink)">(about 6 ft of shaft left out here)</text>`);
    svg.setAttribute('viewBox', `${X(-P.beam_l * k / 2 - 10)} ${Z(nT + 10)} ${X(P.beam_l * k + 260)} ${X(nT + 30)}`); svg.innerHTML = o.join('');
  }
  Atlas.run({
    title: 'Upright shaft: footstep and neck', eyebrow: 'design-library / motion / upright-footstep-neck',
    blurb: 'The two bearings of a mill\'s upright shaft: a gudgeon\'s pintle standing in a brass cup on a stone at the foot, the shaft turned round in a bored beam at the neck.',
    meta: [['INDEX', 'M2-13'], ['Reference', 'HABS DC-22 (Peirce Mill) sheets 3, 18 — the shaft only'], ['Scale', '1:4 (' + P.k + ' mm/in)'], ['Load', 'weight −z at the foot; side thrust at both']],
    how: ['<b>What it is for.</b> An upright shaft carries the wallower and the great spur wheel, a ton or more of oak, and turns about 28 times a minute. Its whole weight stands on a small iron point at the foot, so the friction is at a radius of an inch; at the top it only needs holding upright, so it runs in a plain bore.',
      '<b>How it goes together.</b> The gudgeon\'s tang is driven up into the shaft\'s end grain and an iron band shrunk on round the end so it cannot split. The brass is let into a stone set in the floor; the shaft is stood on it, and the neck beam framed round its turned neck.',
      '<b>What to watch.</b> The foot is where it wears: the brass is a replaceable cup, kept greased, and the stone is set dead level under the neck so the shaft stands plumb. The neck\'s bore is a hair larger than the journal; a split bearing with wedges (not drawn) would let it be taken up as it wears.',
      '<b>From the record.</b> Peirce Mill\'s drawings (HABS DC-22, 1990) show the upright shaft standing in the hurst and passing the floors, about 15½ in across, and draw neither bearing. Every bearing size here is estimated, and the assembly (assemblies/peirce-mill) draws the same ones.',
      '<b>Reading the model.</b> Travel turns the shaft, its gudgeon and band 90°; the brass, stone and beam stay. Explode draws the neck beam\'s two halves apart, then lifts the shaft with its gudgeon, then the brass out of the stone.'],
    public: { title: 'Upright shaft: footstep and neck', eyebrow: 'Moraine Works / motion / Upright shaft footstep and neck',
      blurb: 'How a mill\'s upright shaft stands and turns: on an iron point in a brass cup at its foot, and through a bored beam at its neck.',
      meta: [['Reference', 'Peirce Mill, Washington DC (HABS DC-22)'], ['Material', 'oak shaft and beam; iron gudgeon and band; brass; stone']],
      how: ['The upright shaft of an English-pattern mill carries the wallower and the great spur wheel, and its whole weight stands on a small iron point at its foot. The point turns in a brass cup let into a stone in the floor, so the friction acts at a radius of about an inch.',
        'The iron gudgeon is driven up into the end of the shaft, and an iron band is shrunk on round the end so the wood cannot split. At the top the shaft only needs holding upright: it is turned round there and runs in a bore through a beam.',
        'Peirce Mill\'s drawings show the shaft but not its bearings, so the sizes here are estimates of the usual practice.'] },
    params: P, controlsTitle: 'Travel and size',
    controls: [{ key: 's', label: 'Travel', min: 0, max: 1, step: 0.01, affects: 'all', note: 'MOTION: turns the shaft, gudgeon and band 0–90°; the brass, stone and beam stay.' },
      { key: 'journal', label: 'Neck radius', min: 4, max: 7, step: .25, unit: ' in', affects: 'all', note: 'DIMENSION: the turned neck and the beam\'s bore; warns when the beam is left thin.' },
      { key: 'clr', label: 'Model gap per face', min: .05, max: .5, step: .05, unit: ' mm', affects: 'all', note: 'DIMENSION: display clearance only.' }],
    works: { touch: [['foot gudgeon', 'brass step'], ['brass step', 'footstep stone'], ['foot gudgeon', 'upright shaft'], ['band', 'upright shaft'], ['upright shaft', 'neck beam, NW half'], ['upright shaft', 'neck beam, SE half']],
      moves: ['upright shaft', 'foot gudgeon', 'band'], stays: ['brass step', 'footstep stone', 'neck beam, NW half', 'neck beam, SE half'] },
    derive, readouts, pieces,
    parts: [{ n: 1, name: 'Upright shaft', dims: 'oak · 15 in, 16 faces, turned at the neck', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'Foot gudgeon', dims: 'iron · tang, collar, pintle', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'Band', dims: 'wrought iron · shrunk on', qty: 1, status: 'design', tok: '--p5' },
      { n: 4, name: 'Brass step', dims: 'brass · the pintle\'s cup', qty: 1, status: 'design', tok: '--p7' },
      { n: 5, name: 'Footstep stone', dims: 'stone · 20 × 20 × 6 in', qty: 1, status: 'design', tok: '--p6' },
      { n: 6, name: 'Neck beam', dims: 'oak · 18 × 12 in, sawn in halves round the neck, bolted', qty: 2, status: 'design', tok: '--p1' }],
    view: (P, D) => ({ center: [0, 0, D.nT * 0.32], span: 1.05 * D.nT, theta: -0.75, phi: 1.42 }),
    elevation, elevationBox: '0 0 480 420'
  });
})();
