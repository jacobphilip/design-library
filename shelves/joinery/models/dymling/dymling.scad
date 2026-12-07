// A4-08 dymling (se.): two courses of a log wall pinned by two vertical wooden dowels, as a coupon. mm. 2026-10-19.
// Frame: logs run along x, mating plane z=STOCK, lower log below it, dowel axes vertical at x=±LOG_L/4.
// Load: the upper log's weight bears -z on the lower log's top flat; sliding (±x/±y shear) goes through the two
// dowels into the walls of the blind holes. No tension along the wall. Holes run deeper than the dowel so the
// wall can settle: the dowel rests on the lower floor, and the spare is all above it.
// No library: cube/cylinder/polygon only. Proportions from web/model.js (20 AF x 80, Ø16 x 16, holes 10+10).
// CNC "1": the router only bores the holes, one setup per log from its mating flat (helical, round: no inside
// corner, so DOGBONE changes nothing here). The octagon log is the stock itself.
// CHOSEN, not from the page: the dowel resting on its floor (the page centres it), LIFT = the page's explode 28.
// MEASURED: nothing. CLR 0.20 per face on the hole is UNVERIFIED. At defaults the wall beside a hole is 1.8 mm:
// thin, as the page warns. Bought: two Ø16 wooden dowels cut to PEG_L (plain round dowel, no standard number).
// Printing (PETG): lower log +z on its bottom flat, holes open up; upper log -z (upside down) on its top flat,
// its mating flat and holes up. No bridges; the octagon's lower facets are 45°. Watch the thin wall by each hole.
STOCK = 20;            // mm log across flats (regular octagon); full-size log section is not stated on the page
LOG_L = 4*STOCK;       // mm each log's length along x
PEG_D = 0.8*STOCK;     // mm bought dowel diameter: 16 at the default; set it to the dowel you buy
PEG_L = 0.8*STOCK;     // mm dowel length, cut from bought rod
HOLE = 0.5*STOCK;      // mm blind hole depth in each log, from the mating flat
PITCH = LOG_L/4;       // mm dowel axis from the log's centre, each side
LIFT = 1.4*STOCK;      // mm upper log lift at POSE=1 (the page's explode)
CLR = 0.20;            // mm clearance per face, dowel in hole; UNVERIFIED
DRAW_CLR = 0.05;       // mm bought dowel drawn short where its end seats on the floor
BIT_D = 6.35;          // mm router bit (must be under the hole)
DOGBONE = true;        // no effect: round holes have no inside vertical corner
PART = "all";          // lower_log | upper_log | dowel_a | dowel_b | all | none
POSE = 0;              // 0 = assembled, upper log down on the dowels; 1 = lifted LIFT clear
EPS = 0.01;            // mm cut overshoot

// Composition API: explicit arguments; `use` skips the standalone call.
module dymling_oct(af, len) {
    // Regular octagon, flats on ±y and ±z, extruded along +x from x=0.
    r = af/(2*cos(22.5));
    rotate([90, 0, 90]) linear_extrude(len)
        polygon([for (i = [0:7]) [r*cos(22.5 + 45*i), r*sin(22.5 + 45*i)]]);
}
module dymling_holes(stock=STOCK, pitch=PITCH, peg_d=PEG_D, hole=HOLE, clr=CLR, up=true) {
    // The two blind holes at the mating plane z=stock: into the lower log (up=false) or the upper (up=true).
    for (x = [-pitch, pitch]) translate([x, 0, up ? stock - EPS : stock - hole])
        cylinder(d=peg_d + 2*clr, h=hole + EPS, $fn=64);
}

module dymling(stock=STOCK, log_l=LOG_L, peg_d=PEG_D, peg_l=PEG_L, hole=HOLE, pitch=PITCH, lift=LIFT,
               clr=CLR, draw_clr=DRAW_CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    rh = peg_d/2 + clr;
    wall = stock/2 - rh;
    lo_floor = stock - hole;  hi_floor = stock + hole;
    spare = hi_floor - (lo_floor + peg_l);           // all above the dowel, which rests on its floor
    engage_lo = hole;  engage_hi = peg_l - hole;      // dowel length in each log
    end_wall = log_l/2 - pitch - rh;
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 1.2, "wall beside the hole is under three 0.4 mm lines");
    assert(end_wall >= 2, "hole too near the log end");
    assert(peg_l <= hole + hole - 1, "dowel leaves under 1 mm to settle");
    assert(engage_hi > 0, "dowel does not reach the upper log");
    assert(lift > peg_l - hole, "lift does not clear the dowels");
    assert(bit_d < 2*rh, "bit larger than the hole");

    module log(up) difference() {
        translate([-log_l/2, 0, up ? 1.5*stock : stock/2]) dymling_oct(stock, log_l);
        dymling_holes(stock, pitch, peg_d, hole, clr, up);
    }
    module dowel(x) translate([x, 0, lo_floor + draw_clr]) cylinder(d=peg_d, h=peg_l - draw_clr, $fn=64);

    if (PART == "lower_log" || PART == "all") log(false);
    if (PART == "upper_log" || PART == "all") translate([0, 0, lift*POSE]) log(true);
    if (PART == "dowel_a" || PART == "all") dowel(-pitch);
    if (PART == "dowel_b" || PART == "all") dowel(pitch);

    // Analytic volumes (regular octagon area 2(√2-1)·AF²; $fn=64 holes taken as round, within 0.2 %).
    v_log = 2*(sqrt(2) - 1)*stock*stock*log_l - 2*PI*rh*rh*hole;
    v_dowel = PI*(peg_d/2)*(peg_d/2)*(peg_l - draw_clr);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower_log\",\"upper_log\",\"dowel_a\",\"dowel_b\"],",
        "\"bear\":[[\"lower_log\",\"upper_log\"],[\"dowel_a\",\"lower_log\"],[\"dowel_b\",\"lower_log\"],",
        "[\"dowel_a\",\"upper_log\"],[\"dowel_b\",\"upper_log\"]],",
        "\"moves\":[\"upper_log\"],\"stays\":[\"lower_log\",\"dowel_a\",\"dowel_b\"],\"clr\":", clr, ",",
        "\"print\":{\"lower_log\":\"+z\",\"upper_log\":\"-z\"},\"bought\":[\"dowel_a\",\"dowel_b\"],",
        "\"analytic\":{\"lower_log\":", v_log, ",\"upper_log\":", v_log, ",\"dowel_a\":", v_dowel,
        ",\"dowel_b\":", v_dowel, "}}"));
    if (EMIT) echo("DERIVED", str("stock_af=", stock, " log_l=", log_l, " dowel=", peg_d, "x", peg_l,
        " hole_d=", 2*rh, " hole_depth=", hole, " pitch=", pitch, " wall=", wall, " end_wall=", end_wall,
        " engage_lower=", engage_lo, " engage_upper=", engage_hi, " settle_spare=", spare,
        " shear_area_two_dowels=", 2*PI*peg_d*peg_d/4, " lift=", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
dymling(EMIT=true);
