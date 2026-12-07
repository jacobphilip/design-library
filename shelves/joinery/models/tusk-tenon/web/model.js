// M31 tusk-tenon — INDEX A2-08 / A2-21. Atlas display, mm, Z up. No seed.
// Knockdown: through tenon proud of the post, 1:8 tapered tusk dropped through
// a slot in the proud, inner face bearing on the post. Choices: post/rail
// 20×40×70, tenon 16 Y × 20 Z, proud 16, tusk head 7, slot 8 Y, walls 4.
// Slot starts at the post face. clr 0.20/face. Tusk via A.extrude(A.poly).
// Self-check defaults: tenon 16.00×20.00 in 16.40×20.40; tusk 7.60 Y in 8.00;
// head 7.00 in 7.40 X (0.20 to post, 0.20 to slot outer); stub 8.60; cheeks 11.80.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    stock: 20, width: 40, len: 70, tenon_y: 16, proud: 16,
    tusk_head: 7, clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };
  function xz(pts, y0, y1) {
    const h = y1 - y0;
    if (h < 0.05) return null;
    return A.extrude(A.poly(pts), h, 0).rotateX(Math.PI / 2).translate(0, y1, 0);
  }

  function derive(P) {
    const c = P.clr, S = P.stock, W = P.width, L = P.len, T = S;
    const tenY = P.tenon_y, tenL = S + P.proud, body = L - tenL, zR = (L - T) / 2;
    const tp = 6, tuskH = T + 2 * tp, taper = tuskH / 8, head = P.tusk_head, tip = head - taper;
    const slotW = head + 2 * c, slotX0 = S, slotX1 = S + slotW, stub = tenL - slotX1;
    const slotY = tenY - 8, wallY = (tenY - slotY) / 2, tuskY = slotY - 2 * c;
    const mW = tenY + 2 * c, mH = T + 2 * c, cheek = (W - mW) / 2, horn = zR - c;
    const over = body < 0.05 || stub < 0.05 || tip < 0.05 || tuskY < 0.05 ||
      wallY < 0.05 || cheek < 0.05 || horn < 0.05 || slotY < 0.05 || tenL > L;
    return {
      tenY, T, tenL, body, zR, tuskH, taper, head, tip, slotW, slotX0, slotX1,
      stub, slotY, wallY, tuskY, mW, mH, cheek, horn, tp,
      xInner: S + c, z0: zR - tp, z1: zR + T + tp,
      mY0: -mW / 2, mY1: mW / 2, mZ0: zR - c, mZ1: zR + T + c,
      glue: 2 * S * tenY + (W - tenY) * T,
      fit: tenY <= mW - 2 * c + 1e-9,
      thin: wallY < 3 || cheek < 3 || stub < 3,
      over, assembles: '+x tenon through the post, then −z tusk into the slot'
    };
  }

  function railGeos(P, D) {
    const g = [], W = P.width, T = D.T, y0 = -D.tenY / 2, z = D.zR;
    const sY0 = -D.slotY / 2, sY1 = D.slotY / 2;
    add(g, D.body, W, T, -D.body, -W / 2, z);
    add(g, D.slotX0, D.tenY, T, 0, y0, z);
    add(g, D.tenL - D.slotX1, D.tenY, T, D.slotX1, y0, z);
    add(g, D.slotX1 - D.slotX0, sY0 - y0, T, D.slotX0, y0, z);
    add(g, D.slotX1 - D.slotX0, y0 + D.tenY - sY1, T, D.slotX0, sY1, z);
    return g;
  }
  function postGeos(P, D) {
    const g = [], S = P.stock, W = P.width, H = P.len;
    add(g, S, W, D.mZ0, 0, -W / 2, 0);
    add(g, S, W, H - D.mZ1, 0, -W / 2, D.mZ1);
    add(g, S, D.mY0 + W / 2, D.mH, 0, -W / 2, D.mZ0);
    add(g, S, W / 2 - D.mY1, D.mH, 0, D.mY1, D.mZ0);
    return g;
  }
  function tuskGeos(P, D) {
    const g = xz([
      [D.xInner, D.z0], [D.xInner + D.tip, D.z0],
      [D.xInner + D.head, D.z1], [D.xInner, D.z1]
    ], -D.tuskY / 2, D.tuskY / 2);
    return g ? [g] : [];
  }

  function pieces(P, D) {
    const ex = Math.max(D.body * 0.8, 28);
    return [
      { part: 1, stage: 1, tag: 'rail', geos: railGeos(P, D), at: [-P.open, 0, 0], explode: [-ex, 0, 0] },
      { part: 2, stage: 1, tag: 'post', geos: postGeos(P, D), at: [0, 0, 0], explode: [0, 0, 0] },
      { part: 3, stage: 0, tag: 'tusk', geos: tuskGeos(P, D), at: [0, 0, P.open], explode: [0, 0, 32] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, Y', D.tenY.toFixed(2) + ' / ' + D.mW.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Tenon / mortise, Z', D.T.toFixed(2) + ' / ' + D.mH.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Tusk / slot, Y', D.tuskY.toFixed(2) + ' / ' + D.slotY.toFixed(2) + ' mm', D.tuskY < 0.05 || D.over ? 'warn' : 'ok'],
      ['Tusk head in slot X', D.head.toFixed(2) + ' in ' + D.slotW.toFixed(2) + ' mm', D.over ? 'warn' : 'ok'],
      ['Remaining slot walls', mm(D.wallY), D.wallY < 3 || D.over ? 'warn' : 'ok'],
      ['Post cheeks / stub', mm(D.cheek) + ' / ' + mm(D.stub), D.thin || D.over ? 'warn' : 'ok'],
      ['Glue area (shoulders + cheeks)', D.glue.toFixed(0) + ' mm²', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 180;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const xMin = -D.body - 6, xMax = D.tenL + 8, zMax = P.len + 6;
    const k = Math.min(290 / (xMax - xMin), 140 / (zMax + 4));
    const X = x => 16 + (x - xMin) * k, Z = z => 158 - z * k;
    const r = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * k}" height="${h * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const tusk = `<polygon points="${[
      [D.xInner, D.z0], [D.xInner + D.tip, D.z0],
      [D.xInner + D.head, D.z1], [D.xInner, D.z1]
    ].map(p => X(p[0]) + ',' + Z(p[1])).join(' ')}" fill="var(--p5)" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    svg.innerHTML = `<g>
      ${r(-D.body, D.zR, D.body, D.T, '--p3')}
      ${r(0, D.zR, D.slotX0, D.T, '--p3')}
      ${r(D.slotX1, D.zR, D.tenL - D.slotX1, D.T, '--p3')}
      ${r(0, 0, P.stock, D.mZ0, '--p4')}
      ${r(0, D.mZ1, P.stock, P.len - D.mZ1, '--p4')}
      ${tusk}
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ AT y=0 · TUSK DROPS −z, BEARS ON THE POST FACE</text>
      <text x="10" y="172" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">tenon ${D.tenY.toFixed(1)} in ${D.mW.toFixed(1)} · tusk ${D.head.toFixed(1)}→${D.tip.toFixed(1)} · stub ${D.stub.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / tusk-tenon',
    title: 'Tusk tenon',
    blurb: 'A through tenon that <b>projects past the post</b>, locked by a tapered tusk dropped through a slot in the proud. Driving the tusk bears on the post face and pulls the shoulder home — knockdown, no glue. German <i>Keilzapfen</i>. Explode: tenon out, tusk up. Rail red, post white, tusk green.',
    meta: [['Catalogue', 'A2-08 / A2-21'], ['Coupon', '20 × 40 × 70 mm post and rail'], ['Tenon', '16 × 20 · proud 16'], ['Tusk', 'head 7 · 1:8 · slot 8 Y'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Shoulders bear (compression). The tenon takes shear. The <b>tusk turns it into tension</b> — it cannot walk out, and you can knock the tusk back out and take the frame apart. A plain through tenon is not a knockdown. It does not take racking like a brace.',
      '<b>How it goes together.</b> Tenon slides +x through the mortise until the shoulder hits. Tusk then drops −z through the slot; the vertical inner face bears on the post, the taper bears on the outer slot wall. Explode is that sequence reversed. 1:8 is the usual slope — too steep walks out, too shallow will not draw.',
      '<b>Pine.</b> Saw the tenon, drill and chisel the slot — <b>GAP: chisels, mallet</b>. Grain along the rail; the stub past the slot is short-grain at the outer wall. A tusk that splits the stub is greedy head or a short proud. Pine tusk for a real joint.',
      '<b>PETG.</b> 0.20 mm/face. Print the rail on its side so the tenon is roads along its length, the post on its foot, the tusk on its inner face so the taper is a wall, not a stack. A standing tusk shears on a layer when you drive it. Printed tusk is a fit coupon — PETG creeps.',
      '<b>Colour.</b> Rail <code>--p3</code> → Overture red PETG. Post <code>--p4</code> → Overture white. Tusk <code>--p5</code> → Overture green. The third spool is the fastener; two-colour without it is just an unlocked through tenon.',
      '<b>Watch.</b> Slot walls under 3 mm peel. Stub under 3 mm blows out when you drive the tusk. At <code>clr = 0</code> faces touch. This page does not model the wood crushing as the tusk is driven past the teaching seat.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / tusk tenon',
      title: 'Tusk tenon',
      blurb: 'A rail tenon that goes right through a post and sticks out the other side. A tapered wedge — the tusk — drops through a slot in that projecting bit and bears on the post, pulling the joint tight. Knock the tusk out and the frame comes apart. That is why trestle tables and knockdown benches use it. The German trade name is <i>Keilzapfen</i>. Turn it, then explode: tusk up first, then tenon out.',
      meta: [['Joint', 'Tusk tenon · Keilzapfen · keyed through tenon'], ['Takes', 'shear, shoulder bearing, tension (the tusk)'], ['Does not take', 'racking like a brace; a tusk is not a knee'], ['Coupon', '20 × 40 mm · 1:8 tusk · 16 mm proud']],
      how: [
        '<b>What it is for.</b> A frame you want to take apart: a trestle, a knockdown bench, any rail through a post that must not walk out and must not be glued. The tenon locates; the tusk is the lock.',
        '<b>The name.</b> English <i>tusk tenon</i> (also tusked, or keyed through tenon). German <i>Keilzapfen</i>. Ordinary trade names, not a reconstruction.',
        '<b>Putting it together.</b> Slide the tenon through until the shoulder hits, then drop the tusk into the slot from above. The taper draws the shoulder closed as it goes down. Explode on this page is that path run backwards.',
        '<b>Cutting and printing.</b> In pine keep wood past the slot — that stub is what the tusk bears on. Printed parts: lay the tusk on its inner face so the taper is a wall of plastic, and treat a printed tusk as a fit piece, not the oak wedge.',
        '<b>Colour.</b> Rail, post and tusk each in their own colour. The third colour is the wedge, so you can see it bear on the post.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'stock', label: 'Stock thickness', min: 16, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Post depth and rail thickness. Mortise height is this plus 2·clr.' },
      { key: 'width', label: 'Stock width', min: 32, max: 48, step: 1, unit: ' mm', affects: 'all', note: 'Post and rail in Y. Cheeks beside the mortise are (width − tenon − 2·clr) / 2.' },
      { key: 'len', label: 'Member length', min: 60, max: 90, step: 1, unit: ' mm', affects: 'all', note: 'Post height and rail length including the tenon. Horns are (length − stock) / 2.' },
      { key: 'tenon_y', label: 'Tenon width (Y)', min: 12, max: 28, step: 0.5, unit: ' mm', affects: 'all', note: 'Slot walls are this minus 8 mm, split either side. Wider eats the post cheeks.' },
      { key: 'proud', label: 'Tenon proud', min: 12, max: 24, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the tenon sticks past the post. Slot + stub must fit in this.' },
      { key: 'tusk_head', label: 'Tusk head', min: 6, max: 10, step: 0.5, unit: ' mm', affects: 'all', note: 'Thick end of the 1:8 taper. Tip = head − height/8. Slot X is head + 2·clr.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr. At 0 the faces touch. Display fit, not oak crush.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the rail and tusk on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'Rail, post, tusk',
    parts: [
      { n: 1, name: 'rail', dims: 'through tenon · tusk slot', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'post', dims: 'through mortise', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'tusk', dims: '1:8 wedge', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P, D) => ({ center: [P.stock / 2, 0, P.len / 2], span: Math.max(P.len, D.body + D.tenL) + 28, theta: -0.7, phi: 1.05 }),
    elevation, elevationBox: '0 0 320 180'
  });
})();
