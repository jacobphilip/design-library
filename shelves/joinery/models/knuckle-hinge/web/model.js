// M15 — Three-knuckle hinge; INDEX A5-19 / A2-22; no seed. mm, 2026-09-16.
// Choice: two 40 × 20 × 4 leaves, vertical hinge axis, headed smooth Ø5 pin.
// Leaf A owns the end knuckles; B owns the middle. No screw holes in this coupon.
// Defaults: Ø5 pin / Ø5.40 bore, 0.20 radial and knuckle end gaps.
// Barrel wall 2.30; leaf-to-opposite-barrel gap 0.20; head end gap 0.20.
// Open withdraws only the pin; remove it fully before separating the leaves.
(function () {
  const A = Atlas, TAU = 2*Math.PI;
  const P = { len: 40, width: 20, thick: 4, barrel_r: 5, pin_d: 5,
    head_r: 4.5, head_h: 3, tip: 2, clr: 0.20, angle: 0, open: 0 };
  const circle = r => Array.from({ length: 64 }, (_, i) => [r*Math.cos(i*TAU/64), r*Math.sin(i*TAU/64)]);
  function derive(P) {
    const bore = P.pin_d/2+P.clr, knuckle = (P.len-2*P.clr)/3;
    const middle = knuckle+P.clr, last = 2*middle, edge = P.barrel_r+P.clr;
    const wall = P.barrel_r-bore, pinTop = P.len+P.clr;
    const angle = P.angle*Math.PI/180;
    return { bore, knuckle, middle, last, edge, wall, pinTop, angle,
      good: wall >= 2 && P.thick >= 2 && knuckle >= 2 && bore < P.head_r,
      bearing: P.pin_d*knuckle };
  }
  function leaf(P, D, side, starts) {
    const x = side < 0 ? -D.edge-P.width : D.edge;
    const g = [A.cube(P.width, P.thick, P.len, x, -P.thick/2, 0)];
    for (const z of starts) {
      const s = A.poly(circle(P.barrel_r));
      s.holes.push(A.poly(circle(D.bore)));
      g.push(A.extrude(s, D.knuckle, z));
      g.push(A.cube(D.edge-D.bore, P.thick, D.knuckle,
        side < 0 ? -D.edge : D.bore, -P.thick/2, z));
    }
    return g;
  }
  function pieces(P, D) {
    return [
      { part: 1, stage: 1, tag: 'leaf A, end knuckles', geos: leaf(P,D,-1,[0,D.last]), at: [0,0,0], explode: [0,0,0] },
      { part: 2, stage: 1, tag: 'leaf B, middle knuckle', geos: leaf(P,D,1,[D.middle]).map(g => g.rotateZ(D.angle)),
        at: [0,0,0], explode: [P.width*Math.cos(D.angle),P.width*Math.sin(D.angle),0] },
      { part: 3, stage: 0, tag: 'headed pin', geos: [A.extrude(A.poly(circle(P.pin_d/2)), D.pinTop+P.tip, -P.tip),
        A.extrude(A.poly(circle(P.head_r)), P.head_h, D.pinTop)],
        at: [0,0,P.open], explode: [0,0,P.len+P.tip+P.head_h] }
    ];
  }
  function elevation(svg, P, D) {
    const bits = [], extent = D.edge+P.width, top = D.pinTop+P.head_h+P.open;
    svg.setAttribute('viewBox', `${-extent-5} ${-top-8} ${2*extent+10} ${top+P.tip+19}`);
    const rect = (x,z,w,h,tok) => bits.push(`<rect x="${x}" y="${-z-h}" width="${w}" height="${h}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".18"/>`);
    rect(-extent,0,P.width,P.len,'--p3');
    rect(D.edge,0,P.width,P.len,'--p4');
    for (const [z,tok,side] of [[0,'--p3',-1],[D.last,'--p3',-1],[D.middle,'--p4',1]]) {
      rect(-P.barrel_r,z,D.wall,D.knuckle,tok);
      rect(D.bore,z,D.wall,D.knuckle,tok);
      rect(side < 0 ? -D.edge : D.bore,z,D.edge-D.bore,D.knuckle,tok);
    }
    rect(-P.pin_d/2,-P.tip+P.open,P.pin_d,D.pinTop+P.tip,'--p5');
    rect(-P.head_r,D.pinTop+P.open,2*P.head_r,P.head_h,'--p5');
    bits.push(`<text x="${-extent}" y="9" font-size="2.4" fill="var(--ink)">XZ SECTION · leaves laid flat · end gaps ${P.clr.toFixed(2)}</text>`);
    svg.innerHTML = bits.join('');
  }
  const how = [
    '<b>For a moving joint.</b> The three knuckles share radial load through the pin while the leaves rotate. The pin head stops it falling through one way; there is no second retainer and no hold-open feature.',
    '<b>Assembly.</b> Nest the middle knuckle between the two end knuckles, then insert the pin along −z. Remove the pin along +z before separating the leaves radially. Explode shows those two directions; Open withdraws just the pin.',
    '<b>Fit.</b> Clearance grows the bore radius, the two knuckle end gaps and the distance from each plate to the other barrel. The angle slider rotates leaf B around the actual pin axis.',
    '<b>PETG and pine.</b> Print each leaf standing on its lower end so the bores run vertically, with a brim for stability. Print the pin on its side with support under the head; a vertical pin can shear along layers. These thin printed knuckle webs are not a substitute for a metal hinge on a pine door.',
    '<b>Colour.</b> Leaf A is Overture red PETG (<code>--p3</code>), leaf B Overture white (<code>--p4</code>), pin Overture green (<code>--p5</code>). The third colour identifies the removable fastener.'
  ];
  const howPub = how.map(h => h.startsWith('<b>Colour.</b>') ? '<b>Colour.</b> Each leaf in its own colour and the pin in a third — the third colour marks the removable fastener.' : h);  // site copy: roles, not filaments
  Atlas.run({
    title: 'Three-knuckle hinge', eyebrow: 'projects / shop / joinery-catalogue / knuckle-hinge',
    blurb: 'Two end knuckles in red, one middle knuckle in white, and a separate green pin. The leaves begin flat.',
    meta: [['Index','A5-19 / A2-22'],['Leaves','40 × 20 × 4 mm'],['State','design · display geometry']], how,
    public: { title: 'Three-knuckle hinge', eyebrow: 'Moraine Works / joinery / knuckle hinge',
      blurb: 'Three hollow barrels interleave around a removable pin. Each leaf can turn while the pin keeps the joint together.',
      meta: [['Joint','Two leaves and a pin'],['Coupon','40 mm hinge'],['Fit','0.20 mm radial and axial']], how: howPub },
    params: P,
    controls: [
      { key:'len', label:'Leaf length', min:30, max:60, step:1, unit:' mm', affects:'all', note:'Divides the length into three knuckles with two clearance gaps.' },
      { key:'width', label:'Leaf width', min:14, max:28, step:1, unit:' mm', affects:'all', note:'Width of each flat plate, beyond the barrel web.' },
      { key:'thick', label:'Leaf thickness', min:2, max:5, step:0.5, unit:' mm', affects:'all', note:'Plate and knuckle web thickness.' },
      { key:'pin_d', label:'Pin diameter', min:4, max:6, step:0.5, unit:' mm', affects:'all', note:'Bore follows by twice the clearance; a large pin thins the barrel.' },
      { key:'clr', label:'Clearance', min:0, max:0.6, step:0.05, unit:' mm', affects:'all', note:'Radial bore gap and axial gap between adjacent knuckles.' },
      { key:'angle', label:'Leaf B angle', min:0, max:120, step:5, unit:'°', affects:'all', note:'Rotates the complete leaf about the pin; 0° is laid flat.' },
      { key:'open', label:'Withdraw pin — view only', min:0, max:64, step:1, unit:' mm', affects:'all', note:'Moves only the pin along +z. Remove it before parting the leaves.' }
    ],
    derive, pieces,
    readouts: (P,D) => [
      ['Fit per face',P.clr.toFixed(2)+' mm',P.clr === 0 ? 'warn' : 'ok'],
      ['Pin / bore Ø',P.pin_d.toFixed(2)+' / '+(2*D.bore).toFixed(2)+' mm','ok'],
      ['Knuckle end gaps',P.clr.toFixed(2)+' mm each','ok'],
      ['Remaining barrel wall',D.wall.toFixed(2)+' mm',D.good ? 'ok' : 'warn'],
      ['Middle bearing area',D.bearing.toFixed(1)+' mm² projected'],
      ['Assembles along','leaves nest radially; pin −z',D.good ? 'ok' : 'warn']
    ],
    parts: [
      { n:1, name:'leaf A (2 knuckles)', dims:'two end barrels and plate', qty:1, status:'design', tok:'--p3' },
      { n:2, name:'leaf B (1 knuckle)', dims:'middle barrel and plate', qty:1, status:'design', tok:'--p4' },
      { n:3, name:'pin', dims:'smooth headed pin', qty:1, status:'design', tok:'--p5' }
    ],
    view: (P,D) => ({ center:[0,0,P.len/2], span:Math.max(2*(D.edge+P.width),P.len)*1.45, theta:-1.05, phi:1.1 }),
    elevation, elevationBox:'-31 -52 62 66'
  });
})();
