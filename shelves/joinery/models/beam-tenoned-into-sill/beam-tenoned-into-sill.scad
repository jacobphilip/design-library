// A7-14 floor beam tenoned into the sill, its end on the stone (HABS MO-1105, the Bolduc House). mm. 2026-10-19.
// Frame (web/model.js): x along the sill, y across it (0 its outer face, SILL_W its inner face) and along the beam,
// z up from the tops (sill and beam flush at z=0). Sizes are the page's, in inches times SCALE: sill 11x10, beam
// 11x12; ASSUMED by the page, not the survey: the tenon (a third of the beam's width, 6 in deep, 3 in long, centred
// in the sill's height) and the stone's step. CHOSEN here: the stone's base, STONE_BASE under the step (the page's
// 22 in block is ~600 g of plastic), and the explode travel. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Load -z: the beam's end on the stone's step, the sill on the stone's upper bed, each CLR apart at POSE 0. The tenon
// in the mortise ties beam and sill (the beam can't draw out, the sill can't roll off); its faces only locate.
// No library: cube(), polygon() and circle() only.
// CNC "2": setup 1, the sill on its outer face, the mortise pocketed from its inner face, its four corners
// dogboned (BIT_D circles in the cut-away, on the bisectors); setup 2, the beam's end held upright, the waste cut
// round the tenon down to the shoulders (outside corners, square). The stone is a printed stand-in, not cut.
// Print (PETG): stone flat (+z); sill on its outer face (+y) so the mortise is an open pocket; beam standing on its
// far end, tenon up (-y): on its side (the page's note) the tenon would start 15 mm out in the air. Layers cross
// the tenon root: fine for a fit coupon, not a strength test. Watch elephant foot on the sill's outer face only.
SCALE = 5.08;        // mm per inch: 1:5, the page's coupon (-D SCALE=25.4 is full size)
SILL_W = 11;         // in, sill width, across the wall (y)
SILL_H = 10;         // in, sill height (z)
SILL_L = 23.6;       // in, sill length drawn (x; the page's 120 mm at 1:5)
BEAM_W = 11;         // in, beam width (x)
BEAM_D = 12;         // in, beam depth (z)
BEAM_L = 21.6;       // in, beam length drawn past the sill's inner face (y; the page's 110 mm at 1:5)
TENON_W = BEAM_W/3;  // in, tenon width (x), a third of the beam's: the page's reading
TENON_H = 6;         // in, tenon depth (z), centred on the sill's height: the page's reading
TENON_L = 3;         // in, tenon length into the sill (y): the page's reading
STONE_OUT = 5;       // in, stone outside the sill's outer face (the page's 25 mm at 1:5)
STONE_IN = 9;        // in, the stone's step inside the sill (the page's 45 mm at 1:5)
STONE_BASE = 2;      // in, stone under the step: CHOSEN (coupon)
DRAW = 2*TENON_L;    // in, beam drawn out along its length at POSE 0.5: CHOSEN
LIFT = SILL_H;       // in, sill lifted at POSE 1: CHOSEN
CLR = 0.20;          // mm per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in); does not scale
DOGBONE = true;      // true: dogbone the mortise's four corners; false: square, hand-cut
PART = "all";        // stone | sill | beam | all | none
POSE = 0;            // 0 = assembled and bearing; 0..0.5 the beam draws out, 0.5..1 the sill lifts off; the stone stays
EPS = 0.01;          // mm cut overshoot

// Circle area (radius r, centre (e,e)) in the quadrant x<0, z<0: the dogbone's sliver past the corner, mm^2.
function bt_corner(r, e, n=400) = let(x0 = e - sqrt(max(0, r*r - e*e)), dx = -x0/n)
    x0 >= 0 ? 0 : dx * [for (i = [0:n - 1]) let(x = x0 + (i + 0.5)*dx) max(0, sqrt(max(0, r*r - (x - e)^2)) - e)] * [for (i = [0:n - 1]) 1];

// Composition API: explicit arguments; every derived value is local.
module beam_tenoned_into_sill(scale=SCALE, sill_w=SILL_W, sill_h=SILL_H, sill_l=SILL_L, beam_w=BEAM_W, beam_d=BEAM_D,
        beam_l=BEAM_L, tenon_w=TENON_W, tenon_h=TENON_H, tenon_l=TENON_L, stone_out=STONE_OUT, stone_in=STONE_IN,
        stone_base=STONE_BASE, draw=DRAW, lift=LIFT, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;
    sw = sill_w*k;  sh = sill_h*k;  sl = sill_l*k;  bw = beam_w*k;  bd = beam_d*k;  bl = beam_l*k;
    tw = tenon_w*k;  th = tenon_h*k;  tl = tenon_l*k;
    tz0 = -sh/2 - th/2;  tz1 = -sh/2 + th/2;          // the tenon, centred on the sill's height
    mx = tw/2 + c;  mz0 = tz0 - c;  mz1 = tz1 + c;  m0 = sw - tl - c;   // the mortise, CLR round the tenon
    mw = 2*mx;  mh = mz1 - mz0;  md = sw - m0;
    zs = -sh - c;  zt = -bd - c;  zb = zt - stone_base*k;               // stone: upper bed, step, base
    ys0 = -stone_out*k;  ys1 = sw + stone_in*k;
    r = bit_d/2;  e = (r - 0.05)/sqrt(2);             // dogbone centre: in the cut-away, on the bisector, edge 0.05 past the corner
    a = min(1, 2*POSE);  b = max(0, 2*POSE - 1);      // the two stages of the explode
    assert(POSE >= 0 && POSE <= 1);
    assert(bd > sh, "the beam must be deeper than the sill to reach the step");
    assert(tl < sw/2, "the tenon runs past the sill's middle");
    assert(tz1 <= -EPS && tz0 >= -bd + EPS, "the tenon leaves the beam");
    assert(m0 >= 2 && mz0 + sh >= 2 && -mz1 >= 2, "under 2 mm of sill round the mortise");
    assert(!dogbone || (mw >= bit_d && mh >= bit_d), "the mortise is narrower than the bit");
    assert(draw*k > tl + c, "the beam does not clear the sill before it lifts");
    assert(max(sl, ys1 - ys0, bl + tl, bd - zb) <= 256, "a part is bigger than the plate");

    module stone() rotate([90, 0, 90]) translate([0, 0, -sl/2]) linear_extrude(sl)
        polygon([[ys0, zb], [ys1, zb], [ys1, zt], [sw, zt], [sw, zs], [ys0, zs]]);
    module sill() difference() {
        translate([-sl/2, 0, -sh]) cube([sl, sw, sh]);
        translate([-mx, m0, mz0]) cube([mw, md + EPS, mh]);
        if (dogbone) for (sx = [-1, 1], sz = [0, 1])
            translate([sx*(mx - e), m0, sz ? mz1 - e : mz0 + e]) rotate([-90, 0, 0]) cylinder(r=r, h=md + EPS, $fn=48);
    }
    module beam() union() {
        translate([-bw/2, sw + c, -bd]) cube([bw, bl - c, bd]);
        translate([-tw/2, sw - tl, tz0]) cube([tw, tl + c + EPS, th]);
    }

    if (PART == "stone" || PART == "all") stone();
    if (PART == "sill" || PART == "all") translate([0, 0, b*lift*k]) sill();
    if (PART == "beam" || PART == "all") translate([0, a*draw*k, 0]) beam();

    seg = r*r*acos(e/r)*PI/180 - e*sqrt(r*r - e*e);   // one wall's circular segment past the mortise
    bone = dogbone ? 4*(2*seg - bt_corner(r, e)) : 0;  // four corners, the sliver past each corner counted once
    v_stone = sl*((ys1 - ys0)*(zt - zb) + (sw - ys0)*(zs - zt));
    v_sill = sl*sw*sh - (mw*mh + bone)*md;
    v_beam = bw*bd*(bl - c) + tw*th*(tl + c);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"stone\",\"sill\",\"beam\"],",
        "\"bear\":[[\"sill\",\"stone\"],[\"beam\",\"stone\"],[\"beam\",\"sill\"]],",
        "\"moves\":[\"sill\",\"beam\"],\"stays\":[\"stone\"],",
        "\"print\":{\"stone\":\"+z\",\"sill\":\"+y\",\"beam\":\"-y\"},\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"stone\":", v_stone, ",\"sill\":", v_sill, ",\"beam\":", v_beam, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " sill=", sw, "x", sh, " beam=", bw, "x", bd, " tenon=", tw, "x", th, "x", tl,
        " mortise=", mw, "x", mh, "x", md, " engagement=", tl, " step=", bd - sh, " sill_behind_mortise=", m0,
        " sill_above=", -mz1, " sill_below=", mz0 + sh, " tenon_below=", tz0 + bd, " shoulder_gap=", c,
        " bone_bite=", dogbone ? r*sqrt(2) : 0, " draw=", draw*k, " lift=", lift*k, " dogbone=", dogbone ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", sw, "}"));
}
beam_tenoned_into_sill(EMIT=true);
