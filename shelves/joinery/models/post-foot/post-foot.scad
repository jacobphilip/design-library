// A6-22 post foot, the sill case: a post's stub tenon dropped into a blind mortise in a sill. mm. 2026-10-19.
// Load: gravity -z through the post's four shoulders onto the sill's top face; the stub's cheeks only locate the
// foot in x-y, and the tip clears the mortise floor. No uplift restraint. The pier and bought standoff are left out.
// From web/model.js: section 20, post 2.4, sill 2.2 long x 0.8 deep, stub 0.4 square x 0.5 long (of the section),
// CLR 0.2 per cheek and beneath the tip. Sill width = the section, as on the page. No library: cube/cylinder only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Chosen here: the shoulders drawn CLR above the sill at rest
// (so the solids never touch; seated, they bear), LIFT = post + section is the page's explode distance.
// CNC "2", two setups: sill top face up, the blind mortise pocketed (4 dogboned corners); post end held upright,
// the shoulders pocketed round the stub (outside corners only). 1/8 in bit: a 1/4 in bit's dogbones would remove
// the 8.4 mm mortise's locating cheeks at coupon size. DOGBONE=false is the hand-cut (chisel) version.
// Print (PETG): sill on its underside (+z), mortise open up, no overhang. Post upside down (-z), its top on the bed,
// stub up: layers cross the stub root, so it proves the fit, not a strength. Watch the stub's top for elephant foot.
STOCK = 20;          // mm square post section and sill width (page 20; -D STOCK=88.9 is a 4x4)
POST_H = 2.4*STOCK;  // mm post above the shoulders (page 2.4 of the section)
SILL_L = 2.2*STOCK;  // mm sill length, x (page 2.2 of the section)
SILL_H = 0.8*STOCK;  // mm sill depth, z (page 0.8 of the section)
TENON = 0.4*STOCK;   // mm stub tenon side, square (page 0.4 of the section)
TENON_L = 0.5*STOCK; // mm stub tenon length below the shoulders (page 0.5 of the section)
CLR = 0.20;          // mm per face on the cheeks and beneath the tip, UNVERIFIED
LIFT = POST_H + STOCK; // mm post lift at POSE 1 (page explode)
BIT_D = 3.175;       // mm router bit (1/8 in; see the header)
DOGBONE = true;      // true: dogbone the mortise's four corners; false: square, chisel-cut
PART = "all";        // sill | post | all | none
POSE = 0;            // 0 = post seated on its shoulders, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module post_foot(stock=STOCK, post_h=POST_H, sill_l=SILL_L, sill_h=SILL_H, tenon=TENON, tenon_l=TENON_L,
        clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  half = s/2;  t = tenon/2;
    a = t + clr;                       // mortise half-side
    floor_z = sill_h - tenon_l - clr;  // mortise floor (page: sill depth less stub less CLR)
    z0 = sill_h + clr;                 // post shoulders at rest
    tip = z0 - tenon_l;                // stub tip at rest
    cheek = half - a;                  // sill wood beside the mortise
    shoulder = half - t;               // post shoulder width
    r = bit_d/2;  e = (r - 0.05)/sqrt(2);   // dogbone centre: in the mortise, on the bisector, edge 0.05 past the corner
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon > 0 && tenon < s && tenon_l > 0, "stub must leave shoulders");
    assert(min(cheek, floor_z, shoulder) >= 1.2, "a wall or the mortise floor is under three 0.4 mm lines");
    assert(sill_l/2 - a >= 1.2, "sill ends under three 0.4 mm lines");
    assert(!dogbone || bit_d <= 2*a, "the bit is wider than the mortise");
    assert(!dogbone || a - e + r <= half - 1.2, "dogbones break through the sill's sides");
    assert(lift > tenon_l, "LIFT does not clear the stub");

    module sill() difference() {
        translate([-sill_l/2, -half, 0]) cube([sill_l, s, sill_h]);
        translate([-a, -a, floor_z]) cube([2*a, 2*a, sill_h - floor_z + EPS]);
        if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
            translate([sx*(a - e), sy*(a - e), floor_z]) cylinder(r=r, h=sill_h - floor_z + EPS);
    }
    module post() translate([0, 0, up]) union() {
        translate([-half, -half, z0]) cube([s, s, post_h]);
        translate([-t, -t, tip]) cube([2*t, 2*t, tenon_l + EPS]);
    }
    if (PART == "sill" || PART == "all") sill();
    if (PART == "post" || PART == "all") post();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"sill\",\"post\"],\"bear\":[[\"post\",\"sill\"]],",
        "\"moves\":[\"post\"],\"stays\":[\"sill\"],",
        "\"print\":{\"sill\":\"+z\",\"post\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post_h=", post_h, " sill=", sill_l, "x", s, "x", sill_h,
        " stub=", tenon, "x", tenon, "x", tenon_l, " mortise=", 2*a, "x", 2*a, "x", sill_h - floor_z,
        " sill_below_mortise=", floor_z, " cheek=", cheek, " shoulder=", shoulder,
        " engagement=", sill_h - tip, " tip_clear_seated=", tip - clr - floor_z,
        " dogbone_corners=", dogbone ? 4 : 0, " lift=", up, " of ", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
post_foot(EMIT=true);
