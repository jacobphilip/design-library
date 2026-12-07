// A6-08 · Clasped-purlin seat · ✅ Vernacular Architecture Group: "supported by a collar, queen post or
// raking strut and resting against the soffit of a principal." Choice: the collar (not a queen post or
// strut); a square plumb purlin; soffit cut as a level ceiling plus a plumb cheek (the diminished
// section). LOAD −z stops on the collar's level seat. LOAD downslope (+x, toward the eaves) stops on
// that plumb cheek. Ridge-side shoulder only — the eaves side of the seat is open, so two pieces cannot
// clasp. Collar end splayed to the soffit; no tenon, no peg. Sizes typical, not a measured frame:
// purlin = stock, collar 0.85×, principal back 1.5×. Defaults stock 16, pitch 10/12, cheek over 70% of
// the outer face, 0.20 mm on every bearing face. Explode reverses the raising: purlin +y along its
// length (stage 0, the only way out), then principal +z off the splay (stage 1); the collar stays.
// Pitch, stock, cheek and clearance rebuild; open is view-only.
(function () {
  const A = Atlas;
  const P = { stock: 16, rise: 10, cheek: 0.7, clr: 0.2, open: 0 };
  const area = Q => { let s = 0; for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length]; s += a * d - c * b; } return s / 2; };
  const ccw = Q => area(Q) < 0 ? Q.slice().reverse() : Q;
  const xz = (pts, y, Y) => A.extrude(A.poly(ccw(pts)), Y - y, 0).rotateX(Math.PI / 2).translate(0, Y, 0);
  const box = (x, X, y, Y, z, Z) => A.cube(X - x, Y - y, Z - z, x, y, z);
  function derive(P) {
    const c = P.clr, s = P.stock, tn = P.rise / 12, th = Math.atan(tn), sn = Math.sin(th), cs = Math.cos(th);
    const pw = s, ph = s, Hc = 0.85 * s, sh = 0.38 * s, thick = s, Lu = 1.6 * s, plen = 3.2 * s;
    const zs = Hc + c, zt = zs + ph, zTop = zt + c, xSh = -c, xCheek = pw + c, zFace = zt - P.cheek * ph;
    const U = [xSh, zTop], C = [xCheek, zTop], F = [xCheek, zFace];
    const S0 = [U[0] - Lu * cs, U[1] + Lu * sn];
    const dC = (pw + 2 * c) * sn, rd = Math.max(1.5 * s, dC + 4);
    const T0 = [S0[0] + rd * sn, S0[1] + rd * cs];
    const Bc = [C[0] + (rd - dC) * sn, C[1] + (rd - dC) * cs];
    const Ld = Math.min(1.35 * s, Math.max(8, (zFace - 2) / sn));
    const F2 = [F[0] + Ld * cs, F[1] - Ld * sn];
    const a = (T0[0] - F2[0]) * sn + (T0[1] - F2[1]) * cs;
    const T2 = [F2[0] + a * sn, F2[1] + a * cs];
    const qH = (zFace - Hc - c * cs) / sn, q0 = (zFace - c * cs) / sn;
    const xSplay = F[0] + qH * cs - c * sn, xBot = F[0] + q0 * cs - c * sn, xL = xSh - 1.35 * s, zSh = Hc + sh;
    const shoulder = [[xL, 0], [xSh, 0], [xSh, zSh], [xL, zSh]];
    const seat = [[xSh, 0], [xSh, Hc], [xSplay, Hc], [xBot, 0]];
    const upper = [S0, U, C, Bc, T0], toe = [C, F, F2, T2, Bc];
    return { c, s, sn, cs, pw, ph, Hc, sh, thick, plen, zs, zt, zTop, zFace, xCheek, xSh, xL, xSplay, xBot, rd, Ld, a, S0, T0, T2, F2, Bc, shoulder, seat, upper, toe,
      rem: rd - dC, bear: P.cheek * ph, deepened: rd > 1.5 * s + 1e-6 };
  }
  function pieces(P, D) {
    const y0 = -D.thick / 2, y1 = D.thick / 2, out = [];
    const pc = (part, tag, geos, stage, explode, at) => out.push({ part, tag, geos, at: at || [0, 0, 0], stage, explode });
    pc(1, 'collar', [xz(D.shoulder, y0, y1), xz(D.seat, y0, y1)], 0, [0, 0, 0]);
    pc(2, 'purlin', [box(0, D.pw, -D.plen / 2, D.plen / 2, D.zs, D.zt)], 0, [0, D.plen + D.thick, 0], [0, P.open, 0]);
    pc(3, 'principal', [xz(D.upper, y0, y1), xz(D.toe, y0, y1)], 1, [0, 0, D.rd + D.ph]);
    return out;
  }
  function elevation(svg, P, D) {
    const o = [], poly = (pts, tok) => o.push('<polygon points="' + pts.map(([x, z]) => x.toFixed(2) + ',' + (-z).toFixed(2)).join(' ') + '" fill="var(' + tok + ')" stroke="var(--ink)" stroke-width=".15"/>');
    poly(D.shoulder, '--p3'); poly(D.seat, '--p3');
    poly([[0, D.zs], [D.pw, D.zs], [D.pw, D.zt], [0, D.zt]], '--p4');
    poly(D.upper, '--p5'); poly(D.toe, '--p5');
    const x = D.pw * 0.45, z1 = D.zt + 11, z2 = D.Hc + 0.6, zm = (D.zFace + D.zt) / 2, x0 = D.pw * 0.28, x1 = D.pw - 0.6;
    o.push('<path d="M' + x.toFixed(1) + ',' + (-z1).toFixed(1) + ' L' + x.toFixed(1) + ',' + (-z2).toFixed(1) + ' m-1.6,-2.4 l1.6,3.2 1.6,-3.2" fill="none" stroke="var(--ink)" stroke-width=".35"/>');
    o.push('<path d="M' + x0.toFixed(1) + ',' + (-zm).toFixed(1) + ' L' + x1.toFixed(1) + ',' + (-zm).toFixed(1) + ' m-2.6,-1.5 l3.2,1.5 -3.2,1.5" fill="none" stroke="var(--ink)" stroke-width=".35"/>');
    o.push('<text x="' + (D.xL).toFixed(1) + '" y="8" font-size="3.1">Load ↓ purlin onto the collar seat. Downslope → the principal’s plumb cheek. Purlin runs out of the page.</text>');
    const x0b = Math.min(D.xL, D.S0[0]) - 4, x1b = Math.max(D.T2[0], D.xBot) + 6, y0b = -D.T0[1] - 8;
    svg.setAttribute('viewBox', x0b.toFixed(1) + ' ' + y0b.toFixed(1) + ' ' + (x1b - x0b).toFixed(1) + ' ' + (8 - y0b + 6).toFixed(1));
    svg.innerHTML = o.join('');
  }
  const src = 'https://www.vernacularbuildingglossary.org.uk/a-z/clasped-purlin/';
  Atlas.run({
    title: 'Clasped-purlin seat', eyebrow: 'design-library / joinery / clasped-purlin',
    blurb: 'A purlin trapped between a collar and the soffit of a principal rafter: the collar holds it up, and a plumb cheek in the principal stops it sliding toward the eaves.',
    meta: [['Index', 'A6-08'], ['Reference', '✅ Vernacular Architecture Group, clasped purlin'], ['Interfaces', 'collar seat · plumb cheek · splayed collar end']],
    how: [
      'For carrying common rafters between principal frames. Their weight comes down the purlin and stops on the collar’s level seat. The purlin also tries to walk down the roof, toward the eaves; that stops on the plumb cheek cut into the principal’s soffit. The ridge-side shoulder on the collar only stops a slide back toward the ridge. Uplift is not arrested.',
      'Together: the collar and the principal already close a pocket — level seat, soffit ceiling, plumb cheek — so the purlin cannot drop in from above. It slides in along the roof, the long way, and sits 0.20 mm clear of every face. Explode reverses the raising: the purlin slides out along its length, then the principal lifts off the splayed collar end. The collar stays.',
      'The <a href="' + src + '">Vernacular Architecture Group</a> defines a clasped purlin as supported by a collar, queen post or raking strut and resting against the principal’s soffit; its plate calls the rafter diminished. This page uses the collar, and reads the diminishment as a level cut over a square purlin plus the plumb cheek. The collar end is splayed to the soffit and bears there. A tenon or a peg would only hold the frame; neither is drawn.',
      'Sizes are typical, not from one measured building: a square purlin, a collar a little under it, a principal about one and a half times as deep. GAP: framing chisels are not recorded — the printed coupon is the point. Keep the cheek plumb and the seat level; a cheek cut square to the slope would meet the purlin on a corner.',
      'Print all three on a side face so the cheek and the splay lie in the layers. The thin spot is the diminished principal, the wood left above the soffit cut.',
      'Collar --p3 Overture red PETG; purlin --p4 Overture white PETG; principal --p5 Overture green PETG. Three colours: the seat, the purlin, the rafter that clasps it.'
    ],
    public: {
      title: 'Clasped-purlin seat', eyebrow: 'Moraine Works / joinery / Clasped-purlin seat',
      blurb: 'A purlin held up by a collar and trapped against the underside of a principal rafter, so it can carry the common rafters from one principal frame to the next.',
      meta: [['Reference', '✅ Vernacular Architecture Group, clasped purlin'], ['Interfaces', 'collar seat · plumb cheek · splayed collar end']],
      how: [
        'A clasped purlin is supported from below and rests against the soffit of a principal rafter. The <a href="' + src + '">Vernacular Architecture Group</a> names the support as a collar, a queen post or a raking strut. This page uses the collar. The purlin runs along the roof, out of the page, and the common rafters that sit on it are not drawn.',
        'Weight on the purlin stops on the collar’s level seat. Movement down the roof, toward the eaves, stops on a plumb cheek in the principal’s soffit. A shoulder on the ridge side of the seat stops a slide the other way. The eaves side of the seat is open: the collar alone cannot hold the purlin, which is why the joint needs three pieces.',
        'Over the purlin the principal is diminished — its soffit is cut away, and the wood left above the cut is the remaining section. Beyond the purlin the collar’s end is splayed to that soffit and bears on it, closing the pocket. No tenon and no peg are shown; they would keep the frame together, not carry the purlin.',
        'The cheek overhangs the purlin, so it cannot drop in from above. It slides in along the roof. Explode runs that backwards: the purlin slides out, then the principal lifts off the collar.',
        'Proportions are typical of the joint, not taken from one measured building. The page shows how the faces meet, not the capacity of a particular timber.'
      ]
    },
    params: P,
    controls: [
      { key: 'rise', label: 'Pitch', min: 6, max: 14, step: 1, unit: ' /12', note: 'Rebuilds. The cheek stays plumb; the rafter and the collar splay turn with the pitch.', affects: 'all' },
      { key: 'stock', label: 'Purlin square', min: 12, max: 24, step: 1, unit: ' mm', note: 'Rebuilds. Collar, shoulder, principal and the lengths follow this size.', affects: 'all' },
      { key: 'cheek', label: 'Cheek cover', min: 0.4, max: 0.9, step: 0.05, note: 'Rebuilds. Fraction of the purlin’s outer face under the principal’s plumb cheek.', affects: 'all' },
      { key: 'clr', label: 'Clearance', min: 0.05, max: 0.4, step: 0.05, unit: ' mm', note: 'Rebuilds. Gap on the seat, the cheek, the soffit cut, the shoulder and the splay.', affects: 'all' },
      { key: 'open', label: 'Slide purlin', min: 0, max: 24, step: 1, unit: ' mm', note: 'View only. Slides the purlin along the roof; the frame stays closed.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '-50 -80 110 100',
    readouts: (P, D) => [
      ['Fit per face', P.clr.toFixed(2) + ' mm', 'ok'],
      ['Cheek on the outer face', D.bear.toFixed(1) + ' mm', D.bear < 3 ? 'warn' : 'ok'],
      ['Wood above the soffit cut', D.rem.toFixed(1) + ' mm', (D.rem < 3 || D.deepened) ? 'warn' : 'ok'],
      ['Ridge-side shoulder', D.sh.toFixed(1) + ' mm', D.sh < 2 ? 'warn' : 'ok'],
      ['Foot of the principal', D.a.toFixed(1) + ' mm', D.a < 3 ? 'warn' : 'ok'],
      ['Assembly order', 'purlin slides along the roof · principal lifts off the collar']
    ],
    works: { touch: [['purlin', 'collar'], ['purlin', 'principal'], ['collar', 'principal']], moves: ['purlin', 'principal'], stays: ['collar'] },
    parts: [
      { n: 1, name: 'collar', tok: '--p3', qty: 1, status: 'design' },
      { n: 2, name: 'purlin', tok: '--p4', qty: 1, status: 'design' },
      { n: 3, name: 'principal rafter', tok: '--p5', qty: 1, status: 'design' }
    ],
    view: (P, D) => ({ center: [D.pw * 0.4, 0, D.Hc + D.ph * 0.6], span: 0.85 * Math.hypot(D.T2[0] - D.xL, D.plen, D.T0[1]), theta: -0.62, phi: 1.02 })
  });
})();
