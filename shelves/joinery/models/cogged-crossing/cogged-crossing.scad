// A6-15 cog joint / cogged crossing: a purlin cogged over a rafter at a right angle. mm. 2026-10-19.
// Rafter along x with a tongue left standing between two rebates; the purlin along y drops one dado over it.
// Load: the purlin's weight bears -z on the two rebate floors (the lands). The tongue's cheeks stop the purlin
// sliding along y; the horn shoulders stop it sliding along x. Lift is free: a peg is a separate retainer, not drawn.
// From web/model.js: section 20, length 4 sections, tongue 0.4 and rebate 0.3 of the section, one CLR on lands,
// crown, cheeks and shoulders. Every proportion follows STOCK; CLR does not scale. No library: cube/cylinder only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. LIFT = STOCK + rebate is the page's explode distance.
// CNC "1", one setup per member, from one face: rafter top face up, both rebates (4 dogboned inside corners where
// the tongue cheeks meet the horn shoulders); purlin underside up, one through dado (no vertical inside corner).
// The dogbones cut the rafter only; the purlin is not changed to suit. DOGBONE=false is the hand-cut version.
// Print (PETG): rafter soffit on the bed (+z), rebates up; the tongue stands across the layers, so a thin tongue
// snaps at its root. Purlin top face on the bed (-z) so the dado faces up. No bridge, no overhang on either.
// The coupon proves the drop-on fit and the slide stops, not a load rating.
STOCK = 20;          // mm square section of rafter and purlin (page 20; -D STOCK=38 is the narrow face of a 2x4)
LEN = 4*STOCK;       // mm length of each member (page 4 sections)
TONGUE = 0.4*STOCK;  // mm tongue width across the rafter, y (page 0.4 of the section)
REBATE = 0.3*STOCK;  // mm rebate depth in the rafter and dado depth in the purlin (page 0.3 of the section)
CLR = 0.20;          // mm per face on lands, crown, cheeks and shoulders, UNVERIFIED
LIFT = STOCK + REBATE; // mm purlin lift at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the rafter's four inside corners; false: square, hand-cut
PART = "all";        // rafter | purlin | all | none
POSE = 0;            // 0 = purlin seated on the lands, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cogged_crossing(stock=STOCK, len=LEN, tongue=TONGUE, rebate=REBATE, clr=CLR, lift=LIFT,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  half = s/2;  tw = tongue;  rb = rebate;
    land = s - rb;                     // rafter left under the lands
    half_open = half + clr;            // horn shoulders, x
    dado_y = tw/2 + clr;               // dado walls, y
    z0 = land + clr;                   // purlin underside
    crown = s + clr;                   // dado roof
    z1 = z0 + s;                       // purlin top
    cheek = (s - tw)/2;                // each rebate's width, y
    horn = (len - 2*half_open)/2;      // horn past the crossing
    r = bit_d/2;  k = r/sqrt(2);       // dogbone centre sits r from the corner along the bisector
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tw > 0 && tw < s && rb > 0 && rb < s, "tongue and rebate must leave wood");
    assert(min(cheek - clr, land, z1 - crown) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(horn >= 2, "no horn past the crossing");
    assert(lift > rb - clr, "LIFT does not clear the tongue");
    assert(!dogbone || tw/2 - (r - k) >= 1.2, "dogbones leave the tongue under three 0.4 mm lines");

    module rafter() difference() {
        translate([-len/2, -half, 0]) cube([len, s, s]);
        for (m = [0, 1]) mirror([0, m, 0]) {
            translate([-half_open, tw/2, land]) cube([2*half_open, half - tw/2 + EPS, rb + EPS]);
            if (dogbone) for (sx = [-1, 1])
                translate([sx*(half_open - k), tw/2 + k, land]) cylinder(r=r, h=rb + EPS);
        }
    }
    module purlin() translate([0, 0, up]) difference() {
        translate([-half, -len/2, z0]) cube([s, len, s]);
        translate([-half - EPS, -dado_y, z0 - EPS]) cube([s + 2*EPS, 2*dado_y, crown - z0 + EPS]);
    }
    if (PART == "rafter" || PART == "all") rafter();
    if (PART == "purlin" || PART == "all") purlin();

    // Analytic volumes: stock less its cuts. Each dogbone adds two circular segments, r^2*(pi/2 - 1)
    // (exact while the dogbone stays inside the rafter's side face: tw/2 + k + r <= half, true at STOCK 20).
    n_dog = dogbone ? 4 : 0;
    v_rafter = len*s*s - 2*(2*half_open)*cheek*rb - n_dog*r*r*(PI/2 - 1)*rb;
    v_purlin = len*s*s - 2*dado_y*s*(crown - z0);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rafter\",\"purlin\"],\"bear\":[[\"purlin\",\"rafter\"]],",
        "\"moves\":[\"purlin\"],\"stays\":[\"rafter\"],",
        "\"print\":{\"rafter\":\"+z\",\"purlin\":\"-z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"rafter\":", v_rafter, ",\"purlin\":", v_purlin, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " len=", len, " tongue=", tw, " rebate=", rb, " land=", land,
        " cheek=", cheek, " wood_in_rebate=", cheek - clr, " dado=", 2*dado_y, "x", crown - z0,
        " over_dado=", z1 - crown, " horn=", horn, " engagement=", s - z0, " lift=", up, " of ", lift,
        " dogbone_corners=", n_dog, " dogbone_bite=", dogbone ? r - k : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
cogged_crossing(EMIT=true);
