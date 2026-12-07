// A2-23 cleat ledger shelf: a square cleat screwed to a wall, a shelf end resting on it. mm. 2026-10-19.
// Load: the shelf bears -Z on the cleat top (the stopping face). Two screws carry that as shear into the
// wall and resist the couple that would peel the cleat off. The shelf is loose: it lifts +Z freely and
// tips if its COM passes the cleat's front edge. Not a French cleat: no bevel, no lock. No library.
// From web/model.js: wall 20 x 70 x 70, cleat 20 x 20 x 70 at z 20, shelf 20 thick x 32 deep, screws
// at wall_w/3 and 2*wall_w/3, Ø4 in Ø4.40, embed 12 in a 12.20 hole, head Ø8. Wood scales with STOCK;
// the bought screw and CLR do not. CHOSEN here: a 90° countersink (the grade says countersunk; the page
// drew a pan head), the shank length embed + cleat (32, page; buy the nearest 4 mm countersunk wood
// screw, DIN 7997 form), and every rest gap = CLR. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Bought: the wall (any 20 mm board, drilled Ø4.4 x 12.2 as drawn; a real screw wants a pilot) and two
// screws, drawn smooth, their heads DRAW_CLR under nominal on the sink. POSE lifts the shelf OPEN along +Z.
// CNC "1": the cleat lies front face up; one setup cuts its profile, two Ø4.4 holes and the two sinks
// (V-bit or countersink). The shelf is a plain profile. No inside corner, so DOGBONE cuts nothing.
// Print (PETG): cleat on its wall face (+x), holes vertical, sinks opening up at 45°, the FDM limit;
// shelf on its bearing face (+z). Cheeks 6 mm at the sink mouth. Proves the seat, not wood strength.
STOCK = 20;          // mm wood section; coupon is near full size (-D STOCK=19.05 is 3/4 in stock)
WALL_T = STOCK;      // mm wall stub thickness, x (bought board)
WALL_W = 3.5*STOCK;  // mm wall, cleat and shelf width along the wall, y (page 70)
WALL_H = 3.5*STOCK;  // mm wall stub height, z (page 70)
CLEAT_T = STOCK;     // mm cleat depth off the wall, x
CLEAT_H = STOCK;     // mm cleat height, z
CLEAT_Z = STOCK;     // mm cleat underside above the wall's bottom
SHELF_T = STOCK;     // mm shelf thickness, z
SHELF_L = 1.6*STOCK; // mm shelf depth from the wall, x (page 32; tips past 2*CLEAT_T)
SCREW_D = 4;         // mm screw shank, smooth stand-in (page)
HEAD_D = 8;          // mm countersunk head diameter (page head_d)
HEAD_A = 90;         // deg included angle of head and sink, CHOSEN
EMBED = 12;          // mm screw into the wall (page)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
DRAW_CLR = 0.05;     // mm a bought head is drawn under nominal on the sink
OPEN = 40;           // mm the shelf lifts at POSE 1 (page open slider max)
BIT_D = 6.35;        // mm router bit; outside profiles only
DOGBONE = true;      // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";        // cleat | shelf | wall | screw1 | screw2 | all | none
POSE = 0;            // 0 = shelf seated on the cleat, 1 = lifted OPEN
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cleat_ledger_shelf(stock=STOCK, wall_t=WALL_T, wall_w=WALL_W, wall_h=WALL_H, cleat_t=CLEAT_T,
        cleat_h=CLEAT_H, cleat_z=CLEAT_Z, shelf_t=SHELF_T, shelf_l=SHELF_L, screw_d=SCREW_D, head_d=HEAD_D,
        head_a=HEAD_A, embed=EMBED, clr=CLR, draw_clr=DRAW_CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    tan_h = tan(head_a/2);
    rs = screw_d/2;  rh = head_d/2;  hole_r = rs + clr;  hole_d = embed + clr;
    sink = (rh - hole_r) / tan_h;              // countersink depth in the cleat
    x_c = clr;                                 // cleat back face, CLR off the wall face x=0
    x_f = x_c + cleat_t;                       // cleat front face = head tops, flush
    z_c = cleat_z + cleat_h/2;                 // screw axis height
    z_top = cleat_z + cleat_h;                 // the stopping face
    ys = [wall_w/3, 2*wall_w/3];
    screw_l = embed + cleat_t;                 // page shank
    tip = x_f - screw_l;                       // = clr - embed
    join = -(rh - draw_clr - rs) / tan_h;      // inset head cone meets the shank
    lift = open * POSE;
    back = wall_t - hole_d;                    // wall left behind the blind hole
    cheek = (cleat_h - 2*hole_r) / 2;          // cleat above and below the bore
    cheek_mouth = (cleat_h - head_d) / 2;      // at the sink mouth
    x_com = x_c + shelf_l/2;  ledger = x_f;
    seat = min(shelf_l, cleat_t) * wall_w;
    assert(POSE >= 0 && POSE <= 1);
    assert(FACETS >= 32, "facet sagitta would cross DRAW_CLR");
    assert(back >= 3, "under 3 mm of wall behind the screw hole");
    assert(cheek_mouth >= 3, "cleat cheek under 3 mm at the sink: it splits when driven");
    assert(ys[0] - rh >= 3, "sink too near the cleat end");
    assert(sink > 0 && sink < cleat_t - 1.2, "sink leaves under 1.2 mm of straight bore");
    assert(draw_clr > 0 && draw_clr < clr, "DRAW_CLR must stay under CLR");
    assert(tip > -hole_d, "screw tip reaches the hole floor");
    assert(z_top + shelf_t <= wall_h + 8, "shelf stands well above the wall stub");
    assert(x_com <= ledger, "shelf COM past the cleat edge: it tips (shelf_l > 2*cleat_t)");
    assert(dogbone == true || dogbone == false);

    module wall() difference() {
        translate([-wall_t, 0, 0]) cube([wall_t, wall_w, wall_h]);
        for (y = ys) translate([0.02, y, z_c]) rotate([0, -90, 0]) cylinder(r=hole_r, h=hole_d + 0.02);
    }
    module cleat() difference() {
        translate([x_c, 0, cleat_z]) cube([cleat_t, wall_w, cleat_h]);
        for (y = ys) translate([x_f, y, z_c]) rotate([0, 90, 0]) {
            translate([0, 0, -cleat_t - 0.02]) cylinder(r=hole_r, h=cleat_t + 0.04);
            translate([0, 0, -sink]) cylinder(r1=hole_r, r2=rh + 0.02*tan_h, h=sink + 0.02);
        }
    }
    module shelf() translate([x_c, 0, z_top + clr + lift]) cube([shelf_l, wall_w, shelf_t]);
    // Head top at local z=0, shank down -z; rotate([0,90,0]) turns local +z to +x.
    module screw(y) translate([x_f, y, z_c]) rotate([0, 90, 0]) intersection() {
        rotate_extrude() polygon([[0, -screw_l], [rs, -screw_l], [rs, join], [rh - draw_clr, 0], [0, 0]]);
        cube(1e4, center=true);
    }
    if (PART == "wall" || PART == "all") wall();
    if (PART == "cleat" || PART == "all") cleat();
    if (PART == "shelf" || PART == "all") shelf();
    if (PART == "screw1" || PART == "all") screw(ys[0]);
    if (PART == "screw2" || PART == "all") screw(ys[1]);

    v_hole = PI*hole_r*hole_r*(cleat_t - sink) + PI*sink*(hole_r*hole_r + hole_r*rh + rh*rh)/3;
    v_cleat = cleat_t*wall_w*cleat_h - 2*v_hole;
    v_shelf = shelf_l*wall_w*shelf_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cleat\",\"shelf\",\"wall\",\"screw1\",\"screw2\"],",
        "\"bear\":[[\"shelf\",\"cleat\"],[\"cleat\",\"wall\"],[\"screw1\",\"cleat\"],[\"screw2\",\"cleat\"]],",
        "\"moves\":[\"shelf\"],\"stays\":[\"cleat\",\"wall\",\"screw1\",\"screw2\"],",
        "\"print\":{\"cleat\":\"+x\",\"shelf\":\"+z\"},\"bought\":[\"wall\",\"screw1\",\"screw2\"],\"clr\":", clr, ",",
        "\"analytic\":{\"cleat\":", v_cleat, ",\"shelf\":", v_shelf, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " hole_d=", 2*hole_r, " sink_depth=", sink,
        " sink_mouth_d=", head_d, " head_normal_gap=", draw_clr*cos(head_a/2), " shank_gap=", clr,
        " embed=", embed, " wall_hole=", hole_d, " tip_gap=", tip + hole_d, " wall_back=", back,
        " cheek=", cheek, " cheek_at_mouth=", cheek_mouth, " screw_y=", ys, " screw_l=", screw_l,
        " seat_gap=", clr, " seat_mm2=", seat, " shelf_com_x=", x_com, " ledger_edge_x=", ledger,
        " tip_margin=", ledger - x_com, " lift=", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
cleat_ledger_shelf(EMIT=true, FACETS=$fn);
