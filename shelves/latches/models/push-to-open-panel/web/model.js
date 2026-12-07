// L1-19 — push-to-open panel button; Southco 93 vocabulary, not a teardown.
// Frame: panel in XZ at +Y, door opens +Y. The housing sits BEHIND the panel; the frame jamb stands
// beside the door at +X and its strike lip reaches through a WINDOW in the housing's +X wall.
// Hold: the cam tongue (radial +X at rest) sits behind the lip — tongue +Y face on lip −Y face.
// Stroke 0–.55 presses the flush button −Y; a round pin on the cam rides in the button fork (scotch
// yoke), the cam turns and the tongue swings clear of the lip. .55–1 translates the door +Y — the
// kick, standing in for the optional ejector. Button-return spring: back wall → rear rail, −X of the hub.
// Click: cam catching the keeper on close (L5-11), at s=0, after overlap is restored at overlapAt.
// Housing = solid floor, +X wall WITH the keeper window (header kept), back and −X walls SECTIONED to
// the spring axis, roof off — the near walls are cut so cam, pin, fork and lip read from −X/−Y.
// The lip rides above the floor, so the window is the only opening the kick needs. No flexure.
// Mould: M0 separate cam, peripheral split, side action N (window pulls +X). Force unknown.
(function () {
  const A = Atlas, PUB = A.public, PI = Math.PI;
  const P = { s: 0, clr: 0.20, W: 44, back: -19, panelY: 18, pt: 3.2, H: 14, wall: 2.4, floor: 2.4,
    hubR: 6, camZ: 2.6, camH: 3.2, pivotR: 2.4, tongue: 12, tw: 4, pinR: 10, pinS: 2.4, pinH: 5.6,
    rail: 2.4, forkX: 12, btnR: 6, btnZ: 9, travel: 3.5, pressEnd: 0.55, kick: 8,
    keepX: 15, keepY0: 2, keepY1: 8, keepH: 6.4, doorGap: 1.5, jambT: 4, sprR: 2.4, wireR: 0.7, turns: 6 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const box = (x0, x1, y0, y1, z0, z1) => A.cube(x1 - x0, y1 - y0, z1 - z0, x0, y0, z0);
  function helix(r, wr, h, turns, cx, cy, z0) {   // compression spring as wire segments along +Z; pitch tracks the stroke
    const out = [], N = turns * 10, pt = i => [cx + r * Math.cos(2 * PI * i / 10), cy + r * Math.sin(2 * PI * i / 10), z0 + h * i / N];
    for (let i = 0; i < N; i++) {
      const a = pt(i), b = pt(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
      out.push(A.cyl(wr, wr, len + wr, 0, 0, -wr / 2, 10).rotateY(Math.acos(dz / len)).rotateZ(Math.atan2(dy, dx)).translate(a[0], a[1], a[2]));
    }
    return out;
  }
  function derive(p) {
    const c = Math.max(0.05, p.clr), press = p.travel * clamp(p.s / p.pressEnd);
    const openY = p.kick * clamp((p.s - p.pressEnd) / (1 - p.pressEnd));
    const th = -Math.acos(Math.max(-1, Math.min(1, 1 - press / p.pinR)));      // scotch yoke: pin y = pinR·cos th = pinR − press
    const tipR = p.hubR + p.tongue, tipX = tipR * Math.cos(th);
    const aHold = Math.acos(Math.max(-1, Math.min(1, p.keepX / tipR)));
    const overlapAt = p.pressEnd * p.pinR * (1 - Math.cos(aHold)) / p.travel;
    const pinZ = p.camZ + p.camH, gap = p.pinS / 2 + c, rail0 = p.pinR - gap - p.rail;   // rear rail −Y face, fork at rest
    const ySpr0 = p.back + p.wall + c, spring = rail0 - press - c - ySpr0;
    const sprX = -(p.hubR + p.sprR + 2 * c), sprZ = pinZ + p.sprR + c;
    return { c, press, openY, th, tipR, tipX, overlapAt, clickAt: 0, falseClick: overlapAt <= 0,
      holding: tipX > p.keepX + 0.05, yPin: p.pinR * Math.cos(th), pinZ, gap, rail0, ySpr0, spring, sprX, sprZ,
      sectZ: sprZ, keepZ0: p.floor + c, keepZ1: p.floor + c + p.keepH, jambX: p.W / 2 + p.doorGap };
  }
  function housing(p, d) {
    const t = p.wall, x0 = -p.W / 2, x1 = p.W / 2, y0 = p.back, y1 = p.panelY, H = p.H, f = p.floor, zs = d.sectZ;
    const wy0 = p.keepY0 - p.kick - d.c, wy1 = p.keepY1 + d.c, wz1 = d.keepZ1 + d.c;   // keeper window: lip travel + fit
    return [
      box(x0, x1, y0, y1, 0, f),                                  // floor — solid; the lip rides above it
      box(x0, x0 + t, y0, y1, f, zs),                             // −X wall, SECTIONED to the spring axis (near wall)
      box(x0 + t, x1 - t, y0, y0 + t, f, zs),                     // back wall, sectioned likewise — the spring seat is the half bore
      box(x1 - t, x1, y0, wy0, f, H),                             // +X wall behind the window
      box(x1 - t, x1, wy1, y1, f, H),                             // +X wall ahead of the window
      box(x1 - t, x1, wy0, wy1, wz1, H),                          // window header — the wall misses the lip's void
      A.cyl(p.pivotR, p.pivotR, d.pinZ + 0.2, 0, 0, 0)            // cam pivot post, from the floor
    ];
  }
  function pieces(p, d) {
    const c = d.c, spin = g => g.rotateZ(d.th), ps = p.pinS, z0 = p.camZ, z1 = p.camZ + p.camH;
    const cam = [A.tube(p.hubR, p.pivotR + c, p.camH, 0, 0, z0),
      box(p.hubR - 0.2, p.hubR + p.tongue, -p.tw / 2, p.tw / 2, z0, z1),               // tongue, radial +X
      box(-ps / 2, ps / 2, p.hubR - 0.2, p.pinR + ps / 2, z0, z1),                       // crank arm, radial +Y
      A.cyl(ps / 2, ps / 2, p.pinH, 0, p.pinR, d.pinZ)].map(spin);                       // round yoke pin — rotation-safe in the slot
    const r0 = d.rail0, r1 = p.pinR + d.gap, fx = p.forkX, fz0 = d.pinZ + 0.4, fz1 = d.pinZ + p.pinH - 0.2;
    const fork = [box(-fx, fx, r0, r0 + p.rail, fz0, fz1), box(-fx, fx, r1, r1 + p.rail, fz0, fz1),
      box(-2.2, 2.2, r1 + p.rail - 0.2, p.panelY + 0.2, p.btnZ - 1.8, p.btnZ + 2.2),
      A.cyl(p.btnR, p.btnR, p.pt).rotateX(-PI / 2).translate(0, p.panelY, p.btnZ)];
    const lip = box(p.keepX, d.jambX + 1, p.keepY0, p.keepY1, d.keepZ0, d.keepZ1);
    const jamb = box(d.jambX, d.jambX + p.jambT, p.back - 3, p.panelY + p.pt, -3, p.H + 3);
    const pan = A.poly([[-p.W / 2, 0], [p.W / 2, 0], [p.W / 2, p.H + 2], [-p.W / 2, p.H + 2]]);
    pan.holes.push(A.circ(p.btnR + c, 0, p.btnZ));
    const sprL = Math.max(3 * p.wireR, d.spring);
    const spring = helix(p.sprR - p.wireR, p.wireR, sprL - 2 * p.wireR, p.turns, d.sprX, -d.sprZ, d.ySpr0 + p.wireR).map(g => g.rotateX(-PI / 2));
    return [
      { part: 1, tag: 'housing / floor, keeper window, sectioned near walls, pivot', geos: housing(p, d),
        at: [0, d.openY, 0], explode: [0, 0, 0] },
      { part: 2, tag: 'flush button / yoke fork', geos: fork, at: [0, d.openY - d.press, 0],
        explode: [0, p.kick + 8, 0], stage: 1 },
      { part: 3, tag: 'cam / tongue, crank, yoke pin', geos: cam, at: [0, d.openY, 0],
        explode: [[0, 0, p.H + 4], [16, 0, 0]], stage: 1 },
      { part: 4, tag: 'frame jamb and strike lip / keeper', geos: [jamb, lip], at: [0, 0, 0], explode: [26, 0, 0] },
      { part: 5, tag: 'button-return spring — bought', geos: spring, at: [0, d.openY, 0], explode: [0, 0, p.H + 6], stage: 2 },
      { part: 6, tag: 'door panel / button bore', geos: [A.extrude(pan, p.pt).rotateX(PI / 2).translate(0, p.panelY + p.pt, 0)],
        at: [0, d.openY, 0], explode: [0, p.kick + 28, 0] }
    ];
  }
  function elevation(svg, p, d) {
    const k = 2.2, X = x => 148 + x * k, Y = y => 124 - y * k, o = d.openY;
    const R = (x0, x1, y0, y1, tok) => `<rect x="${X(x0).toFixed(1)}" y="${Y(y1).toFixed(1)}" width="${((x1 - x0) * k).toFixed(1)}" height="${((y1 - y0) * k).toFixed(1)}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const poly = (pts, tok) => `<polygon points="${pts.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}" fill="var(${tok})" stroke="var(--ink)" stroke-width=".35"/>`;
    const C = Math.cos(d.th), S = Math.sin(d.th), rot = (x, y) => [x * C - y * S, x * S + y * C + o];
    const tongue = [rot(p.hubR, -p.tw / 2), rot(p.hubR + p.tongue, -p.tw / 2), rot(p.hubR + p.tongue, p.tw / 2), rot(p.hubR, p.tw / 2)];
    const pin = rot(0, p.pinR), t = p.wall, x0 = -p.W / 2, x1 = p.W / 2, y0 = p.back + o, y1 = p.panelY + o, pr = d.press;
    const wy0 = p.keepY0 - p.kick - d.c + o, wy1 = p.keepY1 + d.c + o;
    svg.setAttribute('viewBox', '0 0 340 210');
    svg.innerHTML = R(x0, x1, y0, y1, '--p3') + R(x0 + t, x1 - t, y0 + t, y1, '--stage') + R(x1 - t, x1, wy0, wy1, '--stage')
      + R(-p.W / 2, p.W / 2, y1, y1 + p.pt, '--p7')
      + R(d.jambX, d.jambX + p.jambT, p.back - 3, p.panelY + p.pt, '--p6') + R(p.keepX, d.jambX + 1, p.keepY0, p.keepY1, '--p6')
      + R(d.sprX - p.sprR, d.sprX + p.sprR, d.ySpr0 + o, d.ySpr0 + d.spring + o, '--p1')
      + R(-p.forkX, p.forkX, d.rail0 - pr + o, d.rail0 + p.rail - pr + o, '--p4') + R(-p.forkX, p.forkX, p.pinR + d.gap - pr + o, p.pinR + d.gap + p.rail - pr + o, '--p4')
      + R(-2.2, 2.2, p.pinR + d.gap + p.rail - pr + o, p.panelY - pr + o, '--p4') + R(-p.btnR, p.btnR, p.panelY - pr + o, p.panelY + p.pt - pr + o, '--p4')
      + poly(tongue, '--p5') + `<circle cx="${X(0)}" cy="${Y(o)}" r="${p.hubR * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".35"/>`
      + `<circle cx="${X(pin[0])}" cy="${Y(pin[1])}" r="${(p.pinS / 2) * k}" fill="var(--p5)" stroke="var(--ink)" stroke-width=".35"/>`
      + '<text x="8" y="14" font-size="9" fill="var(--ink)">PLAN · roof off · press −Y · door opens +Y · lip enters the +X window</text>'
      + `<text x="8" y="202" font-size="9" fill="var(--ink)">${d.holding ? 'HOLDING — tongue behind the lip' : 'TONGUE CLEAR'}${o > 0 ? ' · DOOR +Y ' + o.toFixed(1) + ' mm' : ''} · cam ${(d.th * 180 / PI).toFixed(0)}° · press ${pr.toFixed(1)} mm</text>`;
  }
  Atlas.run({
    title: 'Push-to-open panel', eyebrow: 'design-library / latches / push-to-open-panel',
    blurb: 'A flush button turns a cam behind the panel. The cam tongue leaves the frame\'s strike lip and the door is pushed off. Roof off and the two near walls cut down so the mechanism reads.',
    meta: [['Row', 'L1-19'], ['Exemplar', 'Southco 93'], ['Force', 'unknown']],
    how: [
      '<b>Load.</b> Door opening (+Y). The tongue\'s +Y face bears on the strike lip\'s −Y face; the lip is part of the frame jamb beside the door and reaches in through a window in the housing\'s +X wall. The hub sits on the housing floor round a pivot post. Force unknown.',
      '<b>Stroke.</b> 0–0.55 presses the flush button −Y. A round pin on the cam\'s crank rides between the two rails of the button fork (scotch yoke), so the press rotates the cam and the tongue swings clockwise, off the lip. 0.55–1 translates the door +Y — the kick, standing in for the optional ejector spring; the lip slides back along the window as the door leaves.',
      '<b>Click.</b> Cam catching the keeper on close (L5-11), at s=0, after overlap is restored at the overlap readout. Press is the unlatch; the slam is the click.',
      '<b>Teaching pose.</b> Roof off, and the −X and back walls (the near ones from the default camera) cut down to the spring axis — the back wall keeps a half bore as the spring seat. The +X wall stays full so the window and its header read as a window with the lip in it. The lip rides above the floor, so the floor is solid and the door can kick without the housing hitting the keeper.',
      '<b>Print and mould.</b> Housing floor on the bed, the window pulls +X (side action N); cam flat on its plate; panel flat. M0 separate cam, peripheral split. Housing --p3 Overture red PETG; button --p4 Overture white PETG; cam --p5 Overture green PETG; keeper --p6 Anycubic clear PETG; spring --p1 Anycubic grey PETG stand-in; panel --p7 Overture black PETG. Buy the working spring.'
    ],
    public: {
      title: 'Push-to-open panel', eyebrow: 'Moraine Works / latches / push-to-open panel',
      blurb: 'Press a flush button. A cam behind the panel turns off the frame\'s strike lip and the door is pushed open.',
      meta: [['Mechanism', 'button to rotating cam'], ['Click', 'cam catching the keeper'], ['Force', 'unmeasured']],
      how: [
        '<b>What it is for.</b> A flush panel latch: press to open, slam to close. The whole mechanism sits behind the panel, so the housing is shown with its roof off and its two near walls cut down.',
        '<b>How it holds.</b> A strike lip on the frame reaches through a window in the housing wall. A cam tongue sits behind that lip and stops the door opening. The button drives a pin on the cam; that rotation swings the tongue clear of the lip, then the door moves off.',
        '<b>Click.</b> Closing slams the cam back behind the lip. That catch is the click. It is not the button bottoming.',
        '<b>Making it.</b> Separate cam, housing with a windowed wall and a pivot post. Print the housing on its floor and the cam on its plate. A working coupon wants a bought return spring.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 's', label: 'Stroke — press then kick', min: 0, max: 1, step: 0.01, note: '0–0.55 presses the button and turns the cam; 0.55–1 pushes the door off the keeper.', affects: 'all' },
      { key: 'tongue', label: 'Tongue length', min: 8, max: 13, step: 0.5, unit: ' mm', note: 'Reach past the strike lip at x 15. Under 9.5 the tip never gets behind the lip and nothing holds.', affects: 'all' },
      { key: 'kick', label: 'Door kick', min: 4, max: 10, step: 1, unit: ' mm', note: 'How far the door is pushed off once the tongue is clear. The window is cut to this travel.', affects: 'all' },
      { key: 'clr', label: 'Clearance per face', min: 0.05, max: 0.45, step: 0.05, unit: ' mm', note: 'Pivot, fork slot, panel bore and window. The loaded tongue face touches the lip.', affects: 'all' }
    ],
    derive, pieces, elevation, elevationBox: '0 0 340 210',
    readouts: (p, d) => [
      ['Cam', (d.th * 180 / PI).toFixed(1) + '° · tip x ' + d.tipX.toFixed(2) + ' mm · lip at ' + p.keepX.toFixed(1), d.tipR <= p.keepX ? 'warn' : 'ok'],
      ['Tongue / lip', d.holding ? 'HOLDING — behind the lip' : (d.openY > 0 ? 'clear · door moving' : 'TONGUE CLEAR'), p.s === 1 && d.holding ? 'warn' : 'ok'],
      ['Click vs overlap', 'close: overlap ' + d.overlapAt.toFixed(2) + ', click ' + d.clickAt.toFixed(2), d.falseClick ? 'warn' : 'ok'],
      ['Cam catch', d.falseClick ? 'FALSE CLICK — tongue never reaches the lip' : (p.s === 0 ? 'CLICK — cam catching the keeper' : 'quiet on press; catch at 0'), d.falseClick ? 'warn' : 'ok'],
      ['Door kick', d.openY.toFixed(2) + ' mm +Y', 'ok'],
      ['Return spring', d.spring.toFixed(2) + ' mm free length in the well; rate unknown', d.spring <= 3 * p.wireR ? 'warn' : 'ok'],
      ['Fit per face', d.c.toFixed(2) + ' mm', 'ok']
    ],
    works: { touch: [['cam /', 'frame jamb'], ['cam /', 'flush button'], ['cam /', 'housing /']], moves: ['flush button', 'cam /', 'door panel', 'housing /'], stays: ['frame jamb'] },
    parts: [
      { n: 1, name: 'Housing — window in the +X wall, near walls sectioned', tok: '--p3' },
      { n: 2, name: 'Flush button and yoke fork', tok: '--p4' },
      { n: 3, name: 'Cam — tongue, crank, pin (catch)', tok: '--p5' },
      { n: 4, name: 'Frame jamb with strike lip (keeper)', tok: '--p6' },
      { n: 5, name: 'Button-return spring — bought', tok: '--p1' },
      { n: 6, name: 'Door panel', tok: '--p7' }
    ].map(x => ({ qty: 1, status: 'design', dims: 'coupon mm', ...x })),
    view: { center: [2, 2, 5], span: 72, theta: -2.3, phi: 0.8 }
  });
})();
