// M20 hooked-scarf — INDEX A2-16 / A4-13. Atlas display, mm, Z up. No seed.
// Gerades Hakenblatt: halved scarf, rectangular hook. B is A rotated 180° in XZ
// about the overlap centre. Choices: 20 mm square, each half 70, lap 40, hook
// k=8, bite d=4 above/below mid. clr 0.20/face. Not the splayed (schräges) form.
// Self-check defaults: hook 7.60 in 8.00 (0.20/x-face); tip gap 0.20; lap seam
// 0.40 (0.20/face); remaining under socket 6.00; middle lap 24.00. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = { len: 70, w: 20, t: 20, lap: 40, hook: 8, hook_d: 4, clr: 0.20, open: 0 };

  function box(sx, sy, sz, x, y, z) {
    if (sx < 0.05 || sy < 0.05 || sz < 0.05) return null;
    return A.cube(sx, sy, sz, x, y, z);
  }

  function derive(P) {
    const t = P.t, L = P.lap, k = P.hook, d = P.hook_d, c = P.clr, w = P.w;
    const mid = t / 2, M = P.len - L;
    const hTop = mid + d - c, lapTop = mid - c, sockTop = mid - d, maleK = k - 2 * c;
    const over = M < 0.05 || L - 2 * k < 0.05 || maleK < 0.05 || sockTop < 0.05 ||
      hTop < 0.05 || lapTop < 0.05 || d >= mid;
    return {
      mid, M, hTop, lapTop, sockTop, maleK,
      fit: maleK <= k - 2 * c + 1e-9,
      glue: (L - 2 * k) * w + 2 * Math.max(d - c, 0) * w,
      thin: sockTop < 3 || lapTop < 3,
      over, gap: 2 * c,
      assembles: '+z — B drops onto A; hooks lock tension along x'
    };
  }

  function aRects(P, D) {
    const c = P.clr, k = P.hook, L = P.lap, M = D.M, W = P.w;
    return [
      [M, W, P.t, -M, -W / 2, 0],
      [k, W, D.sockTop, 0, -W / 2, 0],
      [L - 2 * k, W, D.lapTop, k, -W / 2, 0],
      [c, W, D.lapTop, L - k, -W / 2, 0],
      [k - 2 * c, W, D.hTop, L - k + c, -W / 2, 0]
    ];
  }
  function rotXZ(rects, L, t) {
    return rects.map(([sx, sy, sz, x, y, z]) => [sx, sy, sz, L - x - sx, y, t - z - sz]);
  }
  const geos = rects => rects.map(r => box(...r)).filter(Boolean);

  function pieces(P, D) {
    const aa = aRects(P, D);
    return [
      { part: 1, tag: 'half A', geos: geos(aa), at: [0, 0, 0], explode: [0, 0, -22] },
      { part: 2, tag: 'half B', geos: geos(rotXZ(aa, P.lap, P.t)), at: [0, 0, P.open], explode: [0, 0, 36] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && !D.over ? 'ok' : 'warn'],
      ['Hook male / female, length', D.maleK.toFixed(2) + ' / ' + P.hook.toFixed(2) + ' mm', D.fit && !D.over ? 'ok' : 'warn'],
      ['Hook bite above/below mid', P.hook_d.toFixed(2) + ' mm · tip gap ' + mm(P.clr), D.over ? 'warn' : 'ok'],
      ['Remaining under socket', mm(D.sockTop), D.sockTop < 3 || D.over ? 'warn' : 'ok'],
      ['Lap seam', mm(2 * P.clr) + ' (0.20/face at default)', D.lapTop < 3 ? 'warn' : 'ok'],
      ['Glue area', D.glue.toFixed(0) + ' mm² lap floor + hook bearings', ''],
      ['Assembles along', D.assembles, D.over ? 'warn' : 'ok']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 320, vbH = 160;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const L = P.lap, t = P.t, M = D.M;
    const k = Math.min(290 / (L + 2 * M + 8), 110 / (t + 10));
    const X = x => 16 + (x + M) * k, Z = z => 128 - z * k;
    const r = (x, z, sx, sz, tok) => {
      if (sx < 0.05 || sz < 0.05) return '';
      return `<rect x="${X(x)}" y="${Z(z + sz)}" width="${sx * k}" height="${sz * k}" fill="var(${tok})" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>`;
    };
    const aa = aRects(P, D), bb = rotXZ(aa, L, t);
    svg.innerHTML = `<g>
      ${aa.map(q => r(q[3], q[5], q[0], q[2], '--p3')).join('')}
      ${bb.map(q => r(q[3], q[5], q[0], q[2], '--p4')).join('')}
      <text x="14" y="16" font-size="9" font-family="var(--f-mono)" fill="var(--muted)">XZ · GERADES HAKENBLATT · B = A ROTATED 180°</text>
      <text x="10" y="152" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">hook ${D.maleK.toFixed(2)} in ${P.hook.toFixed(1)} · bite ${P.hook_d.toFixed(1)} · rem ${D.sockTop.toFixed(1)}</text>
    </g>`;
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / hooked-scarf',
    title: 'Hooked scarf',
    blurb: 'A halved scarf that ends in a hook — German <i>gerades Hakenblatt</i>. Each half keeps half the depth over the overlap; the hook is what takes <b>tension along the beam</b>. A plain splayed scarf does not. Explode lifts B off A — that drop is how it goes together. A red, B white.',
    meta: [['Catalogue', 'A2-16 / A4-13'], ['Coupon', '20 × 20 × 70 mm, lap 40'], ['Hook', '8 mm long · 4 mm bite'], ['Fit', '0.20 mm/face']],
    how: [
      '<b>What it takes.</b> Tension along the member at the hook faces, compression on the meeting shoulders, shear in the lap. A plain scarf (sogi / splayed) only compresses — that is why the hook exists. It does not take bending like a long bolted scarf, and the hook in wood fails short-grain.',
      '<b>How it goes together.</b> B drops onto A along +z. The profile is constant in y, so a side-slide also works; the coupon assembles as a stack. You cannot pull them apart along the beam — that is the joint. Explode is the drop reversed, not the tension direction.',
      '<b>Pine.</b> Saw the half-lap, then the hook; <b>GAP: chisels</b> to clean the inside corner of the step. Keep the remaining under the socket — it is the wall the hook bears on. Grain along the beam; the hook is short grain at the bite.',
      '<b>PETG.</b> 0.20 mm/face. Print each half on its lap floor (the remaining cheek), hook standing as walls. A hook lying in layers peels at the bite. Remaining under 3 mm is a peel.',
      '<b>Colour.</b> Half A <code>--p3</code> → Overture red PETG. Half B <code>--p4</code> → Overture white. Two colours so the lap seam and the hook step are obvious when they sit together.',
      '<b>Watch.</b> This is the straight (gerades) form, not the splayed schräges Hakenblatt. At <code>clr = 0</code> faces touch. Hook deeper than mid-thickness eats the socket wall.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / hooked scarf',
      title: 'Hooked scarf',
      blurb: 'Two pieces of a beam joined end to end, each cut halfway through over the overlap, and each ending in a step — the hook — that catches the other. Pull on the beam and the hooks take the tension. The German trade name is <i>gerades Hakenblatt</i> (straight hooked scarf); that is the ordinary name, not a reconstruction. Turn it, then explode to lift the upper half off.',
      meta: [['Joint', 'Halved scarf with hook · gerades Hakenblatt'], ['Takes', 'tension along the beam, compression at the shoulders, shear in the lap'], ['Does not take', 'what a long bolted or keyed scarf takes in bending'], ['Coupon', '20 mm square · 40 mm lap · 8 × 4 mm hook']],
      how: [
        '<b>What it is for.</b> Lengthening a beam, a sill repair, any place two members have to pull on each other along their length. A plain angled scarf slips in tension; the hook is the face that stops that.',
        '<b>The name.</b> German <i>Hakenblatt</i> — hooked blade / hooked scarf. This page is the straight halved form (<i>gerades</i>), not the splayed one (<i>schräges</i>). Traditional trade name.',
        '<b>Putting it together.</b> Drop one half onto the other. The hooks nest. You can also slide them together from the side; you cannot slide them apart along the beam. Explode on this page is the drop.',
        '<b>Cutting and printing.</b> In pine the inside corner of the hook wants a chisel. Keep wood under the socket — that is the wall. Printed parts: lay each half on the lap floor so the hook is a wall of plastic, not a stack of layers.',
        '<b>Colour.</b> Each half in its own colour so the step of the hook is the seam you can read.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'len', label: 'Half length', min: 60, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Each piece, including its share of the lap. Tail = length − lap.' },
      { key: 'w', label: 'Stock width', min: 12, max: 36, step: 1, unit: ' mm', affects: 'all', note: 'Through the hook. Profile is constant in this direction — that is why a side-slide also assembles.' },
      { key: 't', label: 'Stock thickness', min: 14, max: 28, step: 1, unit: ' mm', affects: 'all', note: 'Both halves. Lap is half of this minus clearance. Remaining under the socket is half minus hook bite.' },
      { key: 'lap', label: 'Overlap', min: 30, max: 50, step: 1, unit: ' mm', affects: 'all', note: 'Length of the halved region. Middle lap = overlap − 2 × hook. Shorten it and the hooks meet.' },
      { key: 'hook', label: 'Hook length', min: 5, max: 12, step: 0.5, unit: ' mm', affects: 'all', note: 'Female notch along the beam. Male is this minus 2 × clearance, centred. This is the tension face.' },
      { key: 'hook_d', label: 'Hook bite', min: 2, max: 6, step: 0.5, unit: ' mm', affects: 'all', note: 'How far the hook steps into the other half, above/below mid. Deeper is more bearing and a thinner socket wall.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Taken off both x-ends of the hook and its tip; lap floors each lose this so the seam is 2 × clr. At 0 the faces touch.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Lifts B on screen. Changes nothing about the part. Explode does the rest.' }
    ],
    derive, readouts, pieces,
    partsTitle: 'The two halves',
    parts: [
      { n: 1, name: 'half A', dims: 'left · hook at the far end', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'half B', dims: 'right · A rotated 180°', qty: 1, status: 'design', tok: '--p4' }
    ],
    view: (P) => ({ center: [P.lap / 2, 0, P.t / 2], span: P.len + 28, theta: -0.7, phi: 1.0 }),
    elevation, elevationBox: '0 0 320 160'
  });
})();
