// A4-07 rännknut (se.), grooved log corner; name unverified, as on the page. mm. 2026-10-20.
// One crossing: lower log along X, upper along Y saddle-notched from below (single notch), a loose spline
// dropped -Z into a groove through the lower log's top and up into the upper's seat. Load: the stack -Z on
// the saddle seat, the upper's notch floor onto the lower's top flat. The spline seals; it carries nothing.
// From web/model.js: octagon 20 AF, logs 80, groove 6 wide and 4 deep in each log, spline 2*CLR narrower,
// 2*CLR shorter (Y) and one CLR off floor and roof, saddle CLR wide each side and CLR high at the seat,
// explode 24 / 48. Chosen here: proportions as fractions of STOCK. No library: polygon() and cube() only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1": octagonal log stock; one setup each. Lower: top face up, groove ploughed through in Y (no inside
// vertical corner). Upper: bottom up, saddle cut through in X, groove pocketed from the seat to the notch
// walls; its four vertical corners get a BIT_D dogbone, cut from the bottom face, so each also nicks the
// notch wall. Spline: profiled from a bar. BIT_D 3.175 (1/8 in) is chosen: a 6.35 bit can't enter a 6 mm
// groove (asserted). DOGBONE=false is the square-cornered hand-cut (saw and plough) version.
// Print (PETG): lower on its bottom flat (+z), groove up; upper on its roof (-z), saddle up; spline on its
// narrow face (+z). Octagon chamfers are 45 deg; no bridge. Elephant foot on the upper's roof is harmless;
// on the lower's bottom, also away from any fit.
STOCK = 20;            // mm octagon across flats of both logs; every default follows it (full size: the log's AF)
LEN = 4*STOCK;         // mm each log's length (page 80)
GROOVE_W = 0.3*STOCK;  // mm groove width, X (page 6)
GROOVE_D = 0.2*STOCK;  // mm groove depth into each log (page 4)
CLR = 0.20;            // mm per face: spline in groove, saddle sides and seat, UNVERIFIED
OPEN = 1.2*STOCK;      // mm spline lift at POSE 1; the upper lifts twice this (page explode 24)
BIT_D = 3.175;         // mm router bit, flat end; must fit GROOVE_W
DOGBONE = true;        // false: square groove ends, the hand-cut version
PART = "all";          // lower_log | upper_log | spline | all | none
POSE = 0;              // 0 = assembled; 1 = exploded: spline up OPEN, upper up 2*OPEN (assembly run backwards)
EPS = 0.01;            // mm cut overshoot

// Octagon section, flats on the axes: exact points, so the top flat is exactly af/2 from the centre.
function oct_pts(af) = let(a = af/2, b = a*(sqrt(2) - 1))
    [[a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b], [-b, -a], [b, -a]];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rannknut(stock=STOCK, len=LEN, groove_w=GROOVE_W, groove_d=GROOVE_D, clr=CLR, open=OPEN,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    af = stock;  a = af/2;  b = a*(sqrt(2) - 1);
    gf = groove_w;                            // groove width in both logs
    wf = af + 2*clr;                          // saddle width in Y
    seat_z = af + clr;                        // upper's notch floor; lower's top is z = af
    low_floor = af - groove_d;                // lower groove floor
    up_roof = seat_z + groove_d;              // upper groove roof
    spl_w = gf - 2*clr;  spl_l = af - 2*clr;  spl_h = 2*groove_d - clr;  spl_z = low_floor + clr;
    cheek = a - gf/2;                         // wood each side of the groove
    roof = af + a - up_roof;                  // upper log left over its groove
    r = bit_d/2;  dd = (r - 0.05)/sqrt(2);    // dogbone centre, per axis, from the corner into the cut
    corners = dogbone ? 4 : 0;
    lift = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(clr >= 0, "clearance must not close through a face");
    assert(spl_w >= 1.2 && cheek >= 3, "spline or a groove cheek under 3 lines / 3 mm");
    assert(low_floor >= 3 && roof >= 3, "groove leaves under 3 mm of log");
    assert(groove_d > clr && gf/2 < b, "groove must sit inside the top flat");
    assert(bit_d > 0 && bit_d <= gf, "router bit does not fit the groove");
    assert(dogbone == true || dogbone == false);

    module lower_log() difference() {         // along X, centre z = a, not notched
        translate([0, 0, a]) rotate([0, 90, 0]) linear_extrude(len, center=true)
            polygon(oct_pts(af));
        translate([-gf/2, -af, low_floor]) cube([gf, 2*af, af]);
    }
    module upper_log() difference() {         // along Y, centre z = af, saddle from below
        translate([0, 0, af]) rotate([90, 0, 0]) linear_extrude(len, center=true) polygon(oct_pts(af));
        translate([-af, -wf/2, a - EPS]) cube([2*af, wf, seat_z - a + EPS]);
        translate([-gf/2, -wf/2, a - EPS]) cube([gf, wf, up_roof - a + EPS]);
        if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
            translate([sx*(gf/2 - dd), sy*(wf/2 - dd), a - EPS]) cylinder(r=r, h=up_roof - a + EPS, $fn=32);
    }
    module spline() translate([-spl_w/2, -spl_l/2, spl_z]) cube([spl_w, spl_l, spl_h]);

    if (PART == "lower_log" || PART == "all") lower_log();
    if (PART == "spline" || PART == "all") translate([0, 0, lift]) spline();
    if (PART == "upper_log" || PART == "all") translate([0, 0, 2*lift]) upper_log();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower_log\",\"upper_log\",\"spline\"],",
        "\"bear\":[[\"upper_log\",\"lower_log\"],[\"spline\",\"lower_log\"],[\"spline\",\"upper_log\"]],",
        "\"moves\":[\"upper_log\",\"spline\"],\"stays\":[\"lower_log\"],",
        "\"print\":{\"lower_log\":\"+z\",\"upper_log\":\"-z\",\"spline\":\"+z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock_af=", af, " len=", len, " saddle_w=", wf, " saddle_depth=", seat_z - a,
        " seat_gap=", clr, " seat_flat_w=", 2*b, " groove=", gf, "x", groove_d, " spline=", spl_w, "x", spl_l, "x", spl_h,
        " slot_h=", up_roof - low_floor, " spline_engagement_lower=", af - spl_z, " spline_engagement_upper=",
        spl_z + spl_h - seat_z, " cheek=", cheek, " lower_floor=", low_floor, " upper_roof=", roof,
        " horn=", (len - wf)/2, " lift=", lift, " dogbone_corners=", corners, " dogbone=", dogbone ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
rannknut(EMIT=true);
