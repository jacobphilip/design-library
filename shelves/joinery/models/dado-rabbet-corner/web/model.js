// M12 dado-rabbet-corner — INDEX A1-10 / A2-03. Atlas display geometry, mm, Z up.
// Seed: boys-loft-beds — ¾″ ACX (23/32 actual); cutlist.py sizes dados at 0.75 nominal
// so the sheet has slack. Coupon is a 20 mm stand-in for that sheet, not a 19.05 mm copy.
// Choices: side 20 × 40 × 70, shelf 20 thick × 50 into the carcase, through dado 6 mm
// deep (⅓ of the side), rabbet 6 mm for an 8 mm back (a thinner back than the loft's
// all-ACX panels — a carcase back is usually the thin piece). Shelf slides +y through
// the dado; back leaves −y out of the rabbet. Both openings are through-voids, emitted
// as walls that miss them.
// Self-check at defaults: shelf 20.00 in dado 20.40 (0.20/face), sits 5.80 of 6.00 depth;
// back 8.00 in rabbet 8.40, sits 5.80 of 6.00 depth. Remaining behind dado 14.00 mm,
// dado cheeks 24.80 mm, lip in front of the rabbet 31.60 mm. At clr=0 faces touch.
(function () {
  const A = Atlas, PUB = A.public;
  const P = {
    side_t: 20, side_w: 40, side_h: 70,
    shelf_t: 20, shelf_l: 50, shelf_z: 25,
    dado_d: 6, back_t: 8, back_w: 48, rabb_d: 6,
    clr: 0.20, open: 0
  };
  const add = (g, sx, sy, sz, x, y, z) => {
    if (sx >= 0.05 && sy >= 0.05 && sz >= 0.05) g.push(A.cube(sx, sy, sz, x, y, z));
  };

  function derive(P) {
    const dadoH = P.shelf_t + 2 * P.clr, yR = P.back_t + 2 * P.clr;
    const z0 = P.shelf_z - P.clr, z1 = P.shelf_z + P.shelf_t + P.clr;
    const xD = P.side_t - P.dado_d, xR = P.side_t - P.rabb_d;
    const cheekLo = z0, cheekHi = P.side_h - z1, behind = Math.min(xD, xR);
    const lip = P.side_w - yR;
    const sitD = P.dado_d - P.clr, sitR = P.rabb_d - P.clr;
    const wallOk = behind >= 2 && cheekLo >= 2 && cheekHi >= 2 && lip >= 2;
    const coherent = P.dado_d + 0.4 < P.side_t && P.rabb_d + 0.4 < P.side_t &&
      dadoH < P.side_h && yR < P.side_w && z0 > 0 && z1 < P.side_h;
    const glue = 2 * sitD * (P.side_w - yR) + sitD * P.shelf_t;
    return {
      dadoH, yR, z0, z1, xD, xR, cheekLo, cheekHi, behind, lip, sitD, sitR,
      wallOk, coherent, glue
    };
  }

  function sideGeos(P, D) {
    const T = P.side_t, W = P.side_w, H = P.side_h;
    const xD = D.xD, xR = D.xR, yR = D.yR, z0 = D.z0, z1 = D.z1;
    const g = [], xKeep = Math.min(xD, xR), xOther = Math.max(xD, xR);
    add(g, xKeep, W, H, 0, 0, 0);
    if (xOther - xKeep >= 0.05) {
      if (xD < xR) {
        add(g, xOther - xKeep, W, z0, xKeep, 0, 0);
        add(g, xOther - xKeep, W, H - z1, xKeep, 0, z1);
      } else {
        add(g, xOther - xKeep, W - yR, H, xKeep, yR, 0);
      }
    }
    add(g, T - xOther, W - yR, z0, xOther, yR, 0);
    add(g, T - xOther, W - yR, H - z1, xOther, yR, z1);
    return g;
  }

  function shelfGeo(P, D) {
    const g = [];
    add(g, P.shelf_l, P.side_w - D.yR, P.shelf_t, D.xD + P.clr, D.yR, P.shelf_z);
    return g;
  }

  function backGeo(P, D) {
    const g = [];
    add(g, P.back_w, P.back_t, P.side_h, D.xR + P.clr, P.clr, 0);
    return g;
  }

  function pieces(P, D) {
    const ey = Math.max(P.side_w * 0.8, 24);
    return [
      { part: 1, tag: 'side', geos: sideGeos(P, D), at: [-P.open, 0, 0], explode: [-24, 0, 0] },
      { part: 2, tag: 'shelf', geos: shelfGeo(P, D), at: [0, P.open, 0], explode: [0, ey, 0] },
      { part: 3, tag: 'back', geos: backGeo(P, D), at: [0, -P.open, 0], explode: [0, -ey, 0] }
    ];
  }

  function readouts(P, D) {
    const mm = n => n.toFixed(2) + ' mm';
    return [
      ['Fit per face', mm(P.clr), P.clr >= 0 && D.coherent ? 'ok' : 'warn'],
      ['Shelf / dado', `${P.shelf_t.toFixed(2)} / ${D.dadoH.toFixed(2)} mm`, D.coherent ? 'ok' : 'warn'],
      ['Back / rabbet', `${P.back_t.toFixed(2)} / ${D.yR.toFixed(2)} mm`, D.coherent ? 'ok' : 'warn'],
      ['Sit in dado / rabbet', mm(D.sitD) + ' / ' + mm(D.sitR), D.sitD < 2 || D.sitR < 2 ? 'warn' : 'ok'],
      ['Remaining wall (behind dado)', mm(D.behind), D.behind < 3 ? 'warn' : 'ok'],
      ['Dado cheeks', mm(D.cheekLo) + ' below, ' + mm(D.cheekHi) + ' above',
        D.cheekLo < 3 || D.cheekHi < 3 ? 'warn' : 'ok'],
      ['Glue area (dado faces)', `${D.glue.toFixed(0)} mm²`],
      ['Assembles along', 'shelf +y through the dado; back −y into the rabbet', D.coherent ? 'ok' : 'warn']
    ];
  }

  function elevation(svg, P, D) {
    const vbW = 300, vbH = 200;
    svg.setAttribute('viewBox', '0 0 ' + vbW + ' ' + vbH);
    const bits = [];
    const kPlan = Math.min(130 / (P.side_t + P.shelf_l + 8), 150 / (P.side_w + 8));
    const xP = 16, yP = 28;
    const Xp = x => xP + x * kPlan, Yp = y => yP + (P.side_w - y) * kPlan;
    const rectP = (x, y, w, d, tok) => {
      if (w < 0.05 || d < 0.05) return;
      bits.push('<rect x="' + Xp(x) + '" y="' + Yp(y + d) + '" width="' + (w * kPlan) + '" height="' + (d * kPlan) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>');
    };
    rectP(0, 0, D.xD, P.side_w, '--p3');
    rectP(D.xD, D.yR, P.dado_d, P.side_w - D.yR, '--p3');
    rectP(D.xD + P.clr, D.yR, P.shelf_l, P.side_w - D.yR, '--p4');
    rectP(D.xR + P.clr, P.clr, P.back_w, P.back_t, '--p5');
    const kSec = Math.min(120 / (P.side_t + 24), 150 / (P.side_h + 8));
    const xS = 168, zS = 28 + P.side_h * kSec;
    const Xs = x => xS + x * kSec, Zt = z => zS - z * kSec;
    const rectS = (x, z, w, h, tok) => {
      if (w < 0.05 || h < 0.05) return;
      bits.push('<rect x="' + Xs(x) + '" y="' + Zt(z + h) + '" width="' + (w * kSec) + '" height="' + (h * kSec) +
        '" fill="var(' + tok + ')" opacity=".92" stroke="var(--ink)" stroke-width=".35"/>');
    };
    rectS(0, 0, D.xD, P.side_h, '--p3');
    rectS(D.xD, 0, P.dado_d, D.z0, '--p3');
    rectS(D.xD, D.z1, P.dado_d, P.side_h - D.z1, '--p3');
    rectS(D.xD + P.clr, P.shelf_z, P.shelf_l, P.shelf_t, '--p4');
    bits.push('<text x="16" y="18" font-size="10" font-family="var(--f-mono)" fill="var(--muted)">PLAN AT THE SHELF · XZ SECTION THROUGH THE DADO</text>');
    bits.push('<text x="16" y="' + (vbH - 10) + '" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">dado ' +
      D.dadoH.toFixed(2) + ' for shelf ' + P.shelf_t.toFixed(2) + ' · 23/32 ACX sits in a ¾″ cut on the loft</text>');
    svg.innerHTML = '<g>' + bits.join('') + '</g>';
  }

  Atlas.run({
    eyebrow: 'projects / shop / joinery-catalogue / dado-rabbet-corner',
    title: 'Dado & rabbet carcase corner',
    blurb: 'One side of a box: a <b>shelf in a through dado</b> and a <b>back in a rabbet</b>. The dado bears; the rabbet locates the back. Neither joint takes withdrawal on its own. Explode sends the shelf out the front of the dado and the back out of the rabbet.',
    meta: [
      ['Index', 'A1-10 / A2-03'],
      ['Seed', 'loft beds · ¾″ ACX dados at nominal'],
      ['Side', '20 × 40 × 70 mm'],
      ['Dado / rabbet', '6 mm deep · 0.20 mm/face'],
      ['Back', '8 mm']
    ],
    how: [
      '<b>What it takes.</b> Compression on the dado floor (the shelf bears). In-plane shear if the dado is deep enough. The rabbet locates the back and gives it a lip to screw or glue to. <b>Neither takes tension</b> — a shelf slides out the front of a through dado; a back lifts out of a rabbet.',
      '<b>How it goes together.</b> Shelf slides +y through the open dado (front to back of the side). Back slides −y into the rabbet at the rear edge. The two voids cross at the inner back corner; both are drawn as walls that miss them, so you can see through the dado from the front and into the rabbet from above.',
      '<b>Pine, ply, PETG.</b> The loft lesson is the one that bites: <b>23/32 is not ¾</b>. Dados in that job are sized at 0.75″ nominal so 23/32 ACX has slack — a dado cut to the stamped ¾ will not take the sheet. In pine a dado deeper than half the side splits the remaining wall; a thin lip in front of a rabbet blows out. Print the side on its outer 40 × 70 face, inner face up, so the dado and rabbet are pockets from above. A dado ceiling printed as a bridge sags in PETG.',
      '<b>Colour.</b> Side Overture red (<code>--p3</code>), shelf Overture white (<code>--p4</code>), back Overture green (<code>--p5</code>). Three spools because it is three parts of a carcase, not a key in a pair. Dry-fit: the shelf should slide, the back should drop in with the same 0.20 mm you see on the readout.',
      '<b>The seed.</b> Boys\' loft beds, ¾″ ACX throughout, dados and rabbets and cleats as the carcase language. This coupon is that corner at 20 mm, with a thinner back (8 mm) because a cabinet back is usually the thin panel — the loft used the same sheet for everything.',
      '<b>Watch.</b> Slider the dado deeper than the side minus 2 mm and the remaining wall vanishes. At <code>clr = 0</code> the shelf touches the dado floor and both cheeks.'
    ],
    public: {
      eyebrow: 'Moraine Works / joinery / dado and rabbet',
      title: 'Dado and rabbet corner',
      blurb: 'A carcase corner in three pieces: a side, a shelf sitting in a groove cut across that side (a <b>through dado</b>), and a back sitting in a step along the rear edge (a <b>rabbet</b>). The shelf bears on the dado floor. The back is located by the rabbet. Neither joint holds against being pulled out — glue or screws do that. Turn it, then explode: shelf out the front, back out the rear.',
      meta: [
        ['Family', 'A1-10 rabbet / dado / housing · A2-03 through dado'],
        ['Takes', 'bearing on the shelf, location of the back, some shear'],
        ['Does not take', 'withdrawal of the shelf or the back'],
        ['Coupon', '20 mm side · 6 mm dado and rabbet · 8 mm back']
      ],
      how: [
        '<b>What it is for.</b> Bookcases, cabinets, any box whose shelves land in the sides and whose back sits in a lip. The dado is the shelf standard; the rabbet is the back standard. Together they are a carcase corner.',
        '<b>Putting it together.</b> The shelf slides through the dado from the front. The back drops into the rabbet from behind. Explode on this page is those two moves. Both cuts run through, so you can see the openings from the end — they are not painted-on pockets.',
        '<b>The thickness trap.</b> A ¾″ dado is for ¾″ material. Plywood sold as ¾ is often 23/32, and a dado cut to the name will not take the sheet. Size the groove to the board you actually have, plus a little clearance.',
        '<b>Cutting and printing.</b> In wood, keep the dado shallower than half the side or the remaining wall splits, and do not leave a sliver of lip in front of the rabbet. Printed: lay the side on its outer face so the dado is a pocket from above, not a bridge.',
        '<b>Colour.</b> Side, shelf and back each in their own colour — one colour per part, so the three pieces of the corner stay readable on the bench.'
      ]
    },
    params: P, controlsTitle: PUB ? 'Change anything' : 'Coupon',
    controls: [
      { key: 'side_t', label: 'Side thickness', min: 12, max: 30, step: 0.5, unit: ' mm', affects: 'all', note: 'Remaining wall behind the dado is thickness − dado depth. Loft seed is ¾″ ACX.' },
      { key: 'side_w', label: 'Side depth, front to back', min: 24, max: 60, step: 1, unit: ' mm', affects: 'all', note: 'Through-dado length, and the lip in front of the rabbet.' },
      { key: 'side_h', label: 'Side height', min: 50, max: 100, step: 1, unit: ' mm', affects: 'all', note: 'Cheeks above and below the dado shrink as the shelf gets thicker or this gets shorter.' },
      { key: 'shelf_t', label: 'Shelf thickness', min: 8, max: 24, step: 0.5, unit: ' mm', affects: 'all', note: 'Male of the dado. 20 mm here stands in for 23/32 ACX; a real ¾″ dado on 23/32 is the slack the loft already uses.' },
      { key: 'shelf_z', label: 'Shelf underside', min: 8, max: 50, step: 0.5, unit: ' mm', affects: 'all', note: 'Height of the dado above the bottom edge. Too close to either end and a cheek goes thin.' },
      { key: 'dado_d', label: 'Dado depth', min: 3, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the side. About ⅓ of the side is usual; past half, the remaining wall is the failure.' },
      { key: 'back_t', label: 'Back thickness', min: 4, max: 20, step: 0.5, unit: ' mm', affects: 'all', note: 'Male of the rabbet. A cabinet back is usually thinner than the sides — 8 mm on this coupon.' },
      { key: 'rabb_d', label: 'Rabbet depth', min: 3, max: 14, step: 0.5, unit: ' mm', affects: 'all', note: 'Into the side, same idea as the dado. Houses the back.' },
      { key: 'clr', label: 'Clearance per face', min: 0, max: 0.6, step: 0.05, unit: ' mm', affects: 'all', note: 'Female = male + 2·clr. At 0 the shelf touches both dado cheeks and the floor.' },
      { key: 'open', label: 'Open — view only', min: 0, max: 40, step: 1, unit: ' mm', affects: 'all', note: 'Pulls the shelf and back on screen. Changes nothing about the part.' }
    ],
    derive, readouts, pieces,
    parts: [
      { n: 1, name: 'side', dims: 'through dado + back rabbet', qty: 1, status: 'design', tok: '--p3' },
      { n: 2, name: 'shelf', dims: 'sits in the dado', qty: 1, status: 'design', tok: '--p4' },
      { n: 3, name: 'back', dims: 'sits in the rabbet', qty: 1, status: 'design', tok: '--p5' }
    ],
    view: (P, D) => ({
      center: [(P.side_t + P.shelf_l) / 2, P.side_w / 2, P.side_h / 2],
      span: Math.max(P.side_t + P.shelf_l, P.side_w, P.side_h) + 36,
      theta: -0.95, phi: 1.0
    }),
    elevation, elevationBox: '0 0 300 200'
  });
})();
