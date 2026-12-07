// A3-09 殺継 sogi-tsugi, plain splayed scarf (also A1-07 scarf, plain: the control). mm. 2026-10-20.
// Frame (web/model.js): member along x, z up; half A below the diagonal (-x), half B above it (+x), nails -z.
// Load: axial compression along x, carried only by the 30 deg scarf faces. The two nails (合釘 awasekugi) locate
// and take a little shear; nothing takes tension, pull and it slides. That is the lesson.
// From web/model.js: 20 x 20 stock, halves 70 long, 30 deg from the long axis (JAANUS max), overlap L = h/tan,
// nails Ø2.5 x 30 at 0.32 L and 0.68 L, centred in z. Every length is that ratio of STOCK; CLR does not scale.
// Chosen, not from the page: the scarf gap is CLR perpendicular to the faces (A drawn CLR/sin(ang) short in x;
// the page shifts it CLR in z), and the nail holes have the nail's 24 facets so the fit is CLR all round.
// MEASURED: nothing. CLR 0.20 per face (scarf and nail holes) is UNVERIFIED.
// CNC "1": each half is one through-profile cut from a STOCK-thick board laid on its side (y up). Both profiles
// are convex, so there is no inside corner and DOGBONE has nothing to relieve. The nail holes are not router
// work: in wood they are drilled from the top (or the nails driven), as the page's -z nails are.
// No library: polygon, linear_extrude, cylinder only.
// Print (PETG): each half on its long side (+y) so the scarf is a wall, not a staircase of layers; the nail holes
// then lie across the layers, Ø2.9 with a vertex on top. Nails standing (+z), 12:1, use a brim. Watch the knife
// tip of each half curling, and elephant foot on the bed face. A printed coupon tests the fit, not a rafter load.
STOCK = 20;          // mm square section of the member (set -D STOCK= to the real rafter's section)
HALF_L = 3.5*STOCK;  // mm length of each half, tip to end (page 70)
ANG = 30;            // deg scarf from the long axis; 30 is the JAANUS maximum, shallower is longer
NAIL_D = 0.125*STOCK; // mm nail diameter (page 2.5)
NAIL_L = 1.5*STOCK;  // mm nail length, centred on the member's depth (page 30)
NAIL_AT = [0.32, 0.68]; // nail positions as fractions of the overlap L from B's top corner (page)
CLR = 0.20;          // mm clearance per face, scarf and nail holes, UNVERIFIED
BIT_D = 6.35;        // mm router bit, 1/4 in
DOGBONE = true;      // no effect: both profiles are convex (kept for the CNC brief)
PART = "all";        // half_a | half_b | nail_1 | nail_2 | all | none
POSE = 0;            // 0 = assembled, faces CLR apart; 0.5 = nails lifted clear (+z); 1 = half B slid off +x by L
FN = 24;             // facets of the nails and their holes (same count, same phase)

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module sogi_tsugi(stock=STOCK, half_l=HALF_L, ang=ANG, nail_d=NAIL_D, nail_l=NAIL_L, nail_at=NAIL_AT, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  t = tan(ang);
    L = h/t;                                  // overlap along x, B's top corner (0,h) to its tip (L,0)
    d = clr/sin(ang);                         // A drawn d short in x: the scarf faces sit clr apart
    xa0 = L - d - half_l;                     // A's square end
    xn = [for (f = nail_at) f*L];             // nail axes
    hr = nail_d/2 + clr;                      // hole radius
    nz0 = (h - nail_l)/2;                     // nail bottom
    lift = nail_l;                            // nail rise: its bottom ends nail_l above where it started, over h
    p1 = min(2*POSE, 1);  p2 = max(2*POSE - 1, 0);
    slide = L*p2;
    prof_a = [[xa0, 0], [L - d, 0], [-d, h], [xa0, h]];
    prof_b = [[0, h], [L, 0], [half_l, 0], [half_l, h]];
    body = half_l - L;
    rem_y = w/2 - hr;
    za = [for (x = xn) h - (x + d)*t];        // A's depth at each nail
    zb = [for (x = xn) x*t];                  // B's depth at each nail
    assert(POSE >= 0 && POSE <= 1);
    assert(ang > 0 && ang <= 45, "a scarf steeper than 45 deg is a butt joint");
    assert(body >= 0.4*stock, "less than 0.4 STOCK of solid body past the scarf");
    assert(xn[0] - hr >= 1.2 && xn[1] + hr <= L - d - 1.2, "a nail hole runs off the lap");
    assert(xn[1] - xn[0] >= 2*hr + 1.2, "the nail holes merge");
    assert(rem_y >= 3, "under 3 mm of wood beside a nail hole");
    assert(nail_l > h, "the nails must pass through the member");
    assert(dogbone == true || dogbone == false);

    module slab(p) rotate([90, 0, 0]) translate([0, 0, -w/2]) linear_extrude(w) polygon(p);
    module holes() for (x = xn) translate([x, 0, -1]) cylinder(r=hr, h=h + 2, $fn=fn);
    module half_a() difference() { slab(prof_a); holes(); }
    module half_b() translate([slide, 0, 0]) difference() { slab(prof_b); holes(); }
    module nail(i) translate([xn[i], 0, nz0 + lift*p1]) cylinder(d=nail_d, h=nail_l, $fn=fn);

    if (PART == "half_a" || PART == "all") half_a();
    if (PART == "half_b" || PART == "all") half_b();
    if (PART == "nail_1" || PART == "all") nail(0);
    if (PART == "nail_2" || PART == "all") nail(1);

    // Analytic volumes: profile area x width, less each hole as a polygon prism of its mean depth (a plane cuts it).
    ap = function(r) fn/2*r*r*sin(360/fn);
    v_half = w*h*(half_l - L/2);
    v_a = v_half - ap(hr)*(za[0] + za[1]);
    v_b = v_half - ap(hr)*(zb[0] + zb[1]);
    v_n = ap(nail_d/2)*nail_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"half_a\",\"half_b\",\"nail_1\",\"nail_2\"],",
        "\"bear\":[[\"half_a\",\"half_b\"],[\"nail_1\",\"half_a\"],[\"nail_1\",\"half_b\"],",
        "[\"nail_2\",\"half_a\"],[\"nail_2\",\"half_b\"]],",
        "\"moves\":[\"half_b\",\"nail_1\",\"nail_2\"],\"stays\":[\"half_a\"],",
        "\"print\":{\"half_a\":\"+y\",\"half_b\":\"+y\",\"nail_1\":\"+z\",\"nail_2\":\"+z\"},\"bought\":[],",
        "\"clr\":", clr, ",\"analytic\":{\"half_a\":", v_a, ",\"half_b\":", v_b, ",\"nail_1\":", v_n,
        ",\"nail_2\":", v_n, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " ang=", ang, " overlap_L=", L, " axial_gap=", d,
        " scarf_face_mm2=", L*w/cos(ang), " body=", body, " joint_length=", 2*half_l - L + d,
        " nail_x=", xn, " nail=", nail_d, "x", nail_l, " hole=", 2*hr, " proud_each_end=", (nail_l - h)/2,
        " beside_hole=", rem_y, " depth_A_at_nails=", za, " depth_B_at_nails=", zb, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
sogi_tsugi(EMIT=true);
