// M14 — Annular snap lid; INDEX A5-07; no seed. mm, 2026-09-16.
// Choice: closed cup and lid, full 360° lathed rings; relaxed seated geometry.
// Batch 2 explicitly permits tube/lathe for rings. Snap flex is described, not animated.
// Defaults: body Ø32, lip Ø33.60, lid cavity Ø34.00, bead throat Ø32.40.
// Radial seated gaps 0.20; lip-to-bead and rim-to-crown gaps 0.20.
// Retaining overlap / required radial flex 0.60; shell wall 2.40, base/crown 3.
(function () {
  const A = Atlas, TAU = 2 * Math.PI;
  const P = { radius: 16, height: 18, wall: 2.4, base: 3, crown: 3,
    lip: 0.8, lip_h: 2, bead_h: 2, lead: 1, clr: 0.20, open: 0 };
  const circle = r => Array.from({ length: 96 }, (_, i) => [r*Math.cos(i*TAU/96), r*Math.sin(i*TAU/96)]);
  function derive(P) {
    const ri = P.radius-P.wall, lipR = P.radius+P.lip, cavity = lipR+P.clr;
    const throat = P.radius+P.clr, ro = cavity+P.wall, top = P.height+P.clr;
    const lipZ = P.height-P.lip_h, beadTop = lipZ-P.clr, bottom = beadTop-P.bead_h;
    const overlap = lipR-throat, wall = Math.min(P.wall, P.base, P.crown, P.bead_h);
    const crossing = P.open > P.clr && bottom+P.open < P.height && overlap > 0;
    return { ri, lipR, cavity, throat, ro, top, lipZ, beadTop, bottom, overlap, wall, crossing,
      good: wall >= 2 && bottom > P.base && P.lead < P.bead_h && overlap > 0 };
  }
  function profiles(P, D) {
    return {
      body: [[D.ri, P.base], [P.radius, P.base], [P.radius, D.lipZ],
        [D.lipR, D.lipZ], [D.lipR, P.height-P.lip], [P.radius, P.height],
        [D.ri, P.height], [D.ri, P.base]],
      lid: [[D.ro, D.bottom], [D.ro, D.top], [D.cavity, D.top],
        [D.cavity, D.beadTop], [D.throat, D.beadTop], [D.throat, D.bottom+P.lead],
        [D.cavity, D.bottom], [D.ro, D.bottom]]
    };
  }
  function pieces(P, D) {
    const s = profiles(P, D);
    return [
      { part: 1, tag: 'lid with inward bead', geos: [A.lathe(s.lid, 96),
        A.extrude(A.poly(circle(D.ro)), P.crown, D.top)], at: [0, 0, P.open], explode: [0, 0, P.height*2] },
      { part: 2, tag: 'cup with outward lip', geos: [A.lathe(s.body, 96),
        A.extrude(A.poly(circle(P.radius)), P.base)], at: [0, 0, 0], explode: [0, 0, 0] }
    ];
  }
  function elevation(svg, P, D) {
    const s = profiles(P, D), bits = [];
    svg.setAttribute('viewBox', `${-D.ro-4} ${-D.top-P.crown-P.open-7} ${2*D.ro+8} ${D.top+P.crown+P.open+17}`);
    const polygon = (pts, tok) => bits.push(`<polygon points="${pts.map(([x,z]) => x+','+-z).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".15"/>`);
    for (const sign of [-1, 1]) {
      polygon(s.body.map(([r,z]) => [sign*r,z]), '--p4');
      polygon(s.lid.map(([r,z]) => [sign*r,z+P.open]), '--p3');
    }
    polygon([[-P.radius,0],[P.radius,0],[P.radius,P.base],[-P.radius,P.base]], '--p4');
    polygon([[-D.ro,D.top+P.open],[D.ro,D.top+P.open],[D.ro,D.top+P.open+P.crown],[-D.ro,D.top+P.open+P.crown]], '--p3');
    bits.push(`<text x="${-D.ro}" y="6" font-size="2.2" fill="var(--ink)">SECTION · seated gap ${P.clr.toFixed(2)} · flex ${Math.max(0,D.overlap).toFixed(2)}</text>`);
    svg.innerHTML = bits.join('');
  }
  const how = [
    '<b>For a push-on cover.</b> The inward bead catches below the outward lip and resists axial withdrawal. It does not stop rotation or make a watertight seal.',
    '<b>Assembly.</b> Push the lid down along −z. The lead-in spreads the skirt over the lip; the bead springs inward below it. In the seated pose the crown and bead each have clearance to the body.',
    '<b>Release.</b> Pull along +z while flexing the skirt. Open and Explode move rigid pieces along that axis; they do not simulate the temporary expansion. A warning marks positions where a real lid must flex past the lip.',
    '<b>PETG.</b> Print the lid crown down and cup base down. The body lip has a small unsupported ledge; tune cooling and inspect its underside. Elephant foot and a rough seam change the snap force. Repeated bending and creep need a physical coupon. Pine will not flex like this ring.',
    '<b>Colour.</b> Lid is Overture red PETG (<code>--p3</code>); body is Overture white PETG (<code>--p4</code>). Separate colours make the two opposed retaining edges easy to follow in section.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Lid and body each in their own colour, so the two opposed retaining edges are easy to follow in section.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title: 'Annular snap lid', eyebrow: 'projects / shop / joinery-catalogue / annular-snap-lid',
    blurb: 'A complete red lid ring snaps over a complete white cup lip. The default view is <b>seated and relaxed</b>.',
    meta: [['Index', 'A5-07'], ['Seated fit', '0.20 mm per face'], ['State', 'design · display geometry']], how,
    public: { title: 'Annular snap lid', eyebrow: 'Moraine Works / joinery / annular snap lid',
      blurb: 'A lid that clicks onto a cup. Its inner bead stretches over the rim, then springs back underneath to hold the cover on.',
      meta: [['Joint', 'Full-ring snap'], ['Material', 'PETG coupon'], ['Motion', 'Push down; flex to release']], how: howPub },
    params: P,
    controls: [
      { key: 'radius', label: 'Body radius', min: 12, max: 22, step: 1, unit: ' mm', affects: 'all', note: 'Changes both complete rings while preserving the seated gaps.' },
      { key: 'height', label: 'Cup height', min: 12, max: 26, step: 1, unit: ' mm', affects: 'all', note: 'Moves the lip and lid together above the cup floor.' },
      { key: 'wall', label: 'Shell wall', min: 1.5, max: 4, step: 0.1, unit: ' mm', affects: 'all', note: 'Thicker skirts need more force to expand; under 2 mm warns.' },
      { key: 'lip', label: 'Lip projection', min: 0.4, max: 1.4, step: 0.1, unit: ' mm', affects: 'all', note: 'Projection minus clearance is the radial snap overlap.' },
      { key: 'clr', label: 'Seated clearance', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Added to the cavity and throat radii and axial seated gaps; excessive clearance loses capture.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 32, step: 1, unit: ' mm', affects: 'all', note: 'Lifts the relaxed lid. Crossing the lip requires flex that this view does not animate.' }
    ],
    derive, pieces,
    readouts: (P, D) => [
      ['Fit per face, seated', P.clr.toFixed(2)+' mm'+(P.clr === 0 ? ' · contact fit, may bind' : ''), P.clr === 0 ? 'warn' : 'ok'],
      ['Lip / cavity Ø', (2*D.lipR).toFixed(2)+' / '+(2*D.cavity).toFixed(2)+' mm', 'ok'],
      ['Stem / bead throat Ø', (2*P.radius).toFixed(2)+' / '+(2*D.throat).toFixed(2)+' mm', 'ok'],
      ['Remaining wall', D.wall.toFixed(2)+' mm', D.good ? 'ok' : 'warn'],
      ['Radial retaining overlap', D.overlap.toFixed(2)+' mm', D.overlap > 0 ? 'ok' : 'warn'],
      ['Assembles along', '−z with skirt expansion; releases +z', D.good ? 'ok' : 'warn'],
      ['View pose', D.crossing ? 'lip crossing: flex required' : P.open ? 'separated' : 'seated, relaxed', D.crossing ? 'warn' : 'ok']
    ],
    parts: [
      { n: 1, name: 'lid', dims: 'crown and full inward bead', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'body', dims: 'cup and full outward lip', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P, D) => ({ center: [0, 0, P.height/2], span: Math.max(2*D.ro,P.height)*1.6, theta: -0.8, phi: 1.05 }),
    elevation, elevationBox: '-24 -32 48 42'
  });
})();
