// M48 oire-housing — INDEX A3-15; 大入 ōire; no seed.
// JAANUS: "A shallow square or rectangle is cut out of a post"
// "the cut end of a transverse beam is inserted into it."
// Choose front entry −x, into a closed face recess; full 20 mm beam width.
// Post 20 deep × 32 wide × 80 high; beam 20×20; housing 6 deep.
// Load −z meets floor; side cheeks stop ±y; back stops −x. +x remains free.
// Defaults: housing 20.40×20.40; beam 20×20; back 14, cheeks 5.80; gap .20.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { s: 20, post_w: 32, beam_w: 20, post_h: 80, beam_h: 20, beam_l: 70, house: 6, seat: 40, clr: 0.20, open: 0 };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const c = P.clr, rem = P.s - P.house, bY = P.beam_w, socketY=P.beam_w+2*c, cheek=(P.post_w-socketY)/2, dM = P.house - c;
    const below = P.seat, above = P.post_h - P.seat - P.beam_h - 2*c;
    const over = rem < 0.05 || bY < 0.05 || dM < 0.05 || below < 0.05 ||
      P.house >= P.s || above < 2 || cheek < 2;
    return {
      rem, bY, socketY, cheek, dM, below, above,
      glue: dM * bY,
      fit: bY <= socketY - 2 * c + 1e-9 && dM <= P.house - c + 1e-9,
      thin: rem < 3 || below < 8,
      over, assembles: '−x — beam slides into the front face'
    };
  }

  function postGeos(P, D) {
    const g = [], s = P.s, xF = s / 2 - P.house;
    add(g, D.rem, P.post_w, P.post_h, -s / 2, -P.post_w / 2, 0);
    add(g, P.house, P.post_w, D.below, xF, -P.post_w / 2, 0);
    const top=P.seat+P.beam_h+2*P.clr;
    add(g,P.house,P.post_w,D.above,xF,-P.post_w/2,top);
    add(g,P.house,D.cheek,P.beam_h+2*P.clr,xF,-P.post_w/2,P.seat);
    add(g,P.house,D.cheek,P.beam_h+2*P.clr,xF,D.socketY/2,P.seat);
    return g;
  }
  function beamGeos(P, D) {
    const g = [];
    add(g, D.dM + P.beam_l, D.bY, P.beam_h,
      P.s / 2 - P.house + P.clr, -D.bY / 2, P.seat + P.clr);
    return g;
  }

  function pieces(P, D) {
    return [
      { part: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], stage: 0, explode: [0, 0, 0] },
      { part: 2, tag: 'beam', geos: beamGeos(P, D), at: [P.open, 0, 0], stage: 0, explode: [36, 0, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.fit && !D.over ? 'ok' : 'warn'],
      ['Beam / housing, width Y', D.bY.toFixed(2) + ' / ' + D.socketY.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Beam / housing, depth X', D.dM.toFixed(2) + ' / ' + P.house.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Seat gap (Z)', mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Side cheeks', mm(D.cheek), D.cheek < 2 ? 'warn' : 'ok'],
      ['Remaining back wall', mm(D.rem), D.rem < 3 || D.over ? 'warn' : 'ok'],
      ['Horn below the seat', mm(D.below), D.below < 8 || D.over ? 'warn' : 'ok'],
      ['Bearing area', D.glue.toFixed(0) + ' mm² seat', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 168;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -P.s / 2 - 4, xMax = P.s / 2 + P.beam_l + 8;
    const k = Math.min(180 / (xMax - xMin), 130 / (P.post_h + 8));
    const X = x => 28 + (x - xMin) * k, Zt = z => 150 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Zt(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const xF = P.s / 2 - P.house, bZ = P.seat + P.clr;
    const ax = X(xF + P.house / 2), a0 = Zt(bZ + P.beam_h + 10), a1 = Zt(P.seat);
    svg.innerHTML = `<g>
      ${r(-P.s / 2, 0, D.rem, P.post_h, '--p3')}
      ${r(xF, 0, P.house, D.below, '--p3')}
      ${r(xF, P.seat+P.beam_h+2*P.clr, P.house, D.above, '--p3')}
      ${r(xF + P.clr + P.open, bZ, D.dM + P.beam_l, P.beam_h, '--p4')}
      <path d="M${ax} ${a0} L${ax} ${a1} m-3,-6 l3,6 l3,-6" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
      <text x="${ax + 8}" y="${(a0 + a1) / 2}" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">load −Z</text>
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · seat is the floor · closed recess · front entry −X</text>
      <text x="10" y="162" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">house ${P.house.toFixed(1)} · rem ${D.rem.toFixed(1)} · seat ${P.clr.toFixed(2)} · Y ${D.bY.toFixed(2)}/${D.socketY.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / oire-housing',
    title: 'Ōire housing',
    blurb: '<b>大入 ōire</b> — a beam slides into a shallow closed recess in a post face. Floor and side cheeks locate the full-width beam.',
    meta: [['Catalogue','A3-15'],['Post','20 × 32 × 80 mm'],['Housing','6 mm deep'],['Fit','0.20 mm/face']],
    how: [
      '<b>Load path.</b> Downward load meets the floor; side cheeks locate the beam in y and the back stops inward travel. The roof limits upward movement while seated. This unpinned housing can withdraw along +x; no structural capacity is claimed.',
      '<b>Assembly.</b> Slide the beam from the front (+x) toward −x into the closed recess. Open and Explode withdraw it +x. The housing spans the full beam width and retains post material above, below and on both sides.',
      '<b>Pine and PETG.</b> Grain follows z in the post and x in the beam. Rout or chop the recess without breaking its cheeks. Print the post on its back with the pocket upward and the beam on a long side; keep elephant foot off the seat.',
      '<b>Colour.</b> Post (--p3) is Overture red PETG; beam (--p4) white. The seam exposes the bearing floor and locating cheeks.',
      '<b>Name.</b> 大入, romanised ōire, follows the shallow face housing described by JAANUS. This example omits optional tenons and pins.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / oire-housing',title:'Ōire — housed beam',
      blurb:'A transverse beam slides into a shallow recess in the post face. The floor carries downward bearing and the side cheeks locate the beam.',
      meta:[['Name','大入 ōire'],['Reference','JAANUS · ooire'],['Assembly','Front entry −x']],
      how:[
        '<b>What it does.</b> The housing floor receives downward bearing; the cheeks prevent sideways movement while the beam is seated. Without a pin or tenon it can pull out along its length.',
        '<b>Assembly.</b> Slide the beam toward −x from the front. Explode reverses this direction. The top of the post stays intact above the recess.',
        '<b>Cut and print.</b> Keep the post grain vertical and beam grain lengthwise. Print the post back down, recess upward, and beam on its side. Thin cheeks and raised first-layer edges spoil the fit.',
        '<b>Name and colours.</b> 大入, ōire, is the shallow housing described by JAANUS. Separate post and beam colours expose the seat and side cheeks; optional pins and tenons are omitted.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stock', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Post depth in X; remaining back is stock minus housing. Beam width stays 20 mm.' },
      { key: 'house', label: 'Housing depth', min: 3, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the post from the front. This is a shallow face recess. Deeper is a thinner back wall.' },
      { key: 'seat', label: 'Seat height', min: 24, max: 56, step: 1, unit: ' mm', affects: 'all', note: 'Floor of the housing. The beam slides above this. Horn below is this value.' },
      { key: 'beam_h', label: 'Beam height', min: 12, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Housing height follows the beam plus clearance above and below.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: '2·clr in Y (centred); 1·clr at the back and the seat. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Withdraws the beam along +x on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Post and beam',
    parts: [
      { n: 1, name: 'post', dims: 'closed face recess · seat and cheeks', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'beam', dims: 'full-width · front entry −x', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.s / 2 + P.beam_l / 4, 0, P.seat + P.beam_h / 2], span: P.post_h + 24, theta: -0.85, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 168'
  });
})();
