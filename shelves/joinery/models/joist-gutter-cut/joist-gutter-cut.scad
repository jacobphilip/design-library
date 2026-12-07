// A6-47 ceiling joist run out over the plate, its end cut down for a concealed gutter. mm. 2026-10-19.
// Load -z: gutter bottom -> the step's floor in each joist (z = JD-GD) -> joist underside -> plate top (z=0).
// The gutter side stands against the joists' end grain and the bottom board's outer edge; in wood it is fixed
// to the joist ends (the fixing is not read), so in the coupon it is held by hand. No library: cube() only.
// From web/model.js (2026-09): plate 20x20, joists 8x22 running 44 past the plate's outer face, inner tail
// to x=-70, joist spacing 60, cut-out 20 long x 8 deep, gutter bottom 3 thick, side 3x26, plate 100 long.
// Each is a ratio of STOCK (the plate section). The page's post is left out: the grade prints five parts.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. The board widths running along y equal the plate's.
// CNC "1": each piece cut from flat stock in one setup: joists from 0.4*STOCK board laid on its side, the
// step cut in its profile with one dogbone at the riser's foot (axis y); plate and boards are plain profiles.
// POSE stages the page's explode: side off +x, bottom lifted out of the steps +z, joists lifted +z.
// Print (PETG): plate and gutter bottom flat (+z); joists on a broad side (+y), so the step and dogbone are
// a profile with no overhang; gutter side on its broad face (+x). Watch elephant foot on the step's floor.
STOCK = 20;          // mm plate section, square; every size below follows it (full size not read; -D STOCK=88.9 is a 4x4)
PLATE_L = 5*STOCK;   // mm plate and gutter boards along y (page 100)
JT = 0.4*STOCK;      // mm joist thickness, y (page 8)
JD = 1.1*STOCK;      // mm joist depth, z (page 22)
OUT = 2.2*STOCK;     // mm joist run past the plate's outer face, +x (page 44)
TAIL = 3.5*STOCK;    // mm joist inner end from the plate's centre, -x (page 70)
SP = 3*STOCK;        // mm joist spacing, centre to centre (page 60)
GL = STOCK;          // mm cut-out length along the joist (page 20)
GD = 0.4*STOCK;      // mm cut-out depth (page 8)
GB = 0.15*STOCK;     // mm gutter bottom board thickness (page 3)
GS_T = 0.15*STOCK;   // mm gutter side board thickness (page 3)
GS_H = 1.3*STOCK;    // mm gutter side board height (page 26)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone at the step's inside corner; false: square hand-cut corner
PART = "all";        // plate | joist1 | joist2 | gutter_bottom | gutter_side | all | none
POSE = 0;            // 0 = assembled; 0-1/3 side off +x, 1/3-2/3 bottom up +z, 2/3-1 joists up +z

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module a6_47_step_cut(xs, zs, gl, gd, bit_d, dogbone, jt, eps=0.01) {
    // The cut-out in a joist (joist frame: y across its thickness from 0): x from xs, z from zs up.
    translate([xs, -eps, zs]) cube([gl + 1, jt + 2*eps, gd + 1]);
    // Dogbone: a BIT_D circle on the bisector, its edge through the corner (xs, zs), axis along y.
    if (dogbone) translate([xs + bit_d/2/sqrt(2), -eps, zs + bit_d/2/sqrt(2)]) rotate([-90, 0, 0])
        cylinder(d=bit_d, h=jt + 2*eps, $fn=48);
}

module joist_gutter_cut(stock=STOCK, plate_l=PLATE_L, jt=JT, jd=JD, out=OUT, tail=TAIL, sp=SP, gl=GL,
        gd=GD, gb=GB, gs_t=GS_T, gs_h=GS_H, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;
    xo = stock/2 + out;                          // joist outer end
    xs = xo - gl;                                // step riser
    zs = c + jd - gd;                            // step floor
    zb = zs + c;                                 // gutter bottom underside
    ys = [-sp/2, sp/2];                          // joist centres
    st = function(i) min(1, max(0, 3*POSE - i)); // staged explode
    side_dx = 2.2*jd*st(0);  bot_dz = 3.6*jd*st(1);  joist_dz = 2.4*jd*st(2);
    left = jd - gd;                              // joist left under the gutter
    seat = gl - c;                               // gutter bottom's bearing length on each step
    assert(POSE >= 0 && POSE <= 1);
    assert(gd < jd - 8*stock/20 && gl < out, "the page's check: cut-out too deep or longer than the run-out");
    assert(sp + jt < plate_l, "joists fall off the plate's ends");
    assert(zb + gb < c + jd, "gutter bottom stands above the joist top");
    assert(bit_d/2 + bit_d/2/sqrt(2) < min(gl, gd), "dogbone larger than the cut-out");
    assert(min(jt, gb, gs_t) >= 1.2, "a board is under three 0.4 mm lines");

    module plate() translate([-stock/2, -plate_l/2, -stock]) cube([stock, plate_l, stock]);
    module joist(k) translate([0, ys[k] - jt/2, joist_dz]) difference() {
        translate([-tail, 0, c]) cube([tail + xo, jt, jd]);
        a6_47_step_cut(xs, zs, gl, gd, bit_d, dogbone, jt);
    }
    module gutter_bottom() translate([xs + c, -plate_l/2, zb + bot_dz]) cube([gl - c, plate_l, gb]);
    module gutter_side() translate([xo + c + side_dx, -plate_l/2, zb]) cube([gs_t, plate_l, gs_h]);

    if (PART == "plate" || PART == "all") plate();
    if (PART == "joist1" || PART == "all") joist(0);
    if (PART == "joist2" || PART == "all") joist(1);
    if (PART == "gutter_bottom" || PART == "all") gutter_bottom();
    if (PART == "gutter_side" || PART == "all") gutter_side();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"joist1\",\"joist2\",\"gutter_bottom\",\"gutter_side\"],",
        "\"bear\":[[\"joist1\",\"plate\"],[\"joist2\",\"plate\"],[\"gutter_bottom\",\"joist1\"],",
        "[\"gutter_bottom\",\"joist2\"],[\"gutter_side\",\"gutter_bottom\"]],",
        "\"moves\":[\"gutter_side\",\"gutter_bottom\",\"joist1\",\"joist2\"],\"stays\":[\"plate\"],",
        "\"print\":{\"plate\":\"+z\",\"joist1\":\"+y\",\"joist2\":\"+y\",\"gutter_bottom\":\"+z\",\"gutter_side\":\"+x\"},",
        "\"bought\":[],\"clr\":", clr, ",",
        "\"analytic\":{\"plate\":", stock*stock*plate_l, ",\"gutter_bottom\":", (gl - c)*plate_l*gb,
        ",\"gutter_side\":", gs_t*plate_l*gs_h, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " joist=", jt, "x", jd, " run_out=", out, " cutout=", gl, "x", gd,
        " joist_left_under_gutter=", left, " gutter_seat_per_step=", seat, "x", jt, " gutter_top_below_joist=",
        c + jd - zb - gb, " joist_bearing_on_plate=", stock, "x", jt, " spacing=", sp, " clr=", c,
        " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 2 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
joist_gutter_cut(EMIT=true);
