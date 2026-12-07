// A2-07 haunched tenon: a top rail's stub tenon in the stile's mortise, its haunch filling the stile's panel groove. mm.
// Load: the rail's weight and racking bear on the stile through the tenon's cheeks and edges (shear); its shoulders
// bear on the stile's inner edge (x=0) when pushed home. The haunch only fills the groove: it carries nothing.
// No library: cube/cylinder only. Frame: stile up +z, its inner edge at x=0, rail along -x, groove along z.
// From web/model.js (2026-09): 20 square, 70 members, tenon 6.5 x 14 flush with the rail top, groove = haunch 6,
// horn 8; every proportion follows STOCK. Full size is not on the page or the INDEX row: -D STOCK=38.1 (a 2x2) is CHOSEN.
// CHOSEN here: the rail sits CLR off the stile (page: shoulders touching), so the tenon is 2*CLR off the mortise floor.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE pulls the rail out along -x; the stile stays.
// CNC "2", 1/8 in bit: a 1/4 in bit's dogbones would remove the mortise's 6.9 mm end faces, where the tenon's edges
// bear. Stile, inner edge up: groove ploughed through, mortise pocketed with four dogbones. Rail setup 1, end held
// upright: tenon and haunch profiled; the step where the 6.5 tenon overhangs the 6 haunch gets a dogbone run the
// tenon's length. Rail setup 2, bottom edge up: its groove run from the far end and STOPPED at the shoulder (run
// through, it would take the haunch); a chisel squares the stop. DOGBONE=false is the square hand-cut joint.
// Print (PETG): rail top face down (-z), tenon and haunch as walls along their length, groove open upward. Stile
// back face down (-x): groove and mortise open upward, nothing overhangs. Layers run along the tenon.
STOCK = 20;            // mm square section of rail and stile; every default below follows it (-D STOCK=38.1 is a 2x2)
LEN = 3.5*STOCK;       // mm stile height, and rail length including the tenon (page 70)
TENON_T = 0.325*STOCK; // mm tenon thickness, y (page 6.5, about a third)
TENON_L = 0.7*STOCK;   // mm tenon length past the shoulder, x (page 14, stub)
GROOVE = 0.3*STOCK;    // mm panel groove width and depth, and the haunch that fills it (page 6)
HORN = 0.4*STOCK;      // mm stile above the rail (page 8)
CLR = 0.20;            // mm per face: cheeks, edges, shoulders, groove; the floors get 2*CLR. UNVERIFIED
OPEN = 2*STOCK;        // mm the rail pulls out at POSE 1 (page explode about 39), CHOSEN
BIT_D = 3.175;         // mm router bit (1/8 in flat end mill; see the header)
DOGBONE = true;        // true: dogboned inside corners for the router; false: square, hand-cut
PART = "all";          // rail | stile | all | none
POSE = 0;              // 0 = rail home, every fitted face CLR apart; 1 = pulled OPEN along -x
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Stile: x in [0, stock] (inner edge at x=0), y centred, z in [0, len]; the mortise from z0 to z1.
module a2_07_stile(stock=STOCK, len=LEN, tenon_t=TENON_T, tenon_l=TENON_L, groove=GROOVE, horn=HORN, clr=CLR,
                   bit_d=BIT_D, dogbone=DOGBONE) {
    tz1 = len - horn;  tz0 = tz1 - stock;  ten0 = tz0 + groove;
    mw = tenon_t + 2*clr;  md = tenon_l + clr;  mz0 = ten0 - clr;  mz1 = tz1 + clr;
    gw = groove + 2*clr;  gd = groove + clr;
    o = (bit_d/2 - 0.05)/sqrt(2);                // centre in the cut-away, edge 0.05 past the corner
    difference() {
        translate([0, -stock/2, 0]) cube([stock, stock, len]);
        translate([-EPS, -gw/2, -EPS]) cube([gd + EPS, gw, len + 2*EPS]);
        translate([-EPS, -mw/2, mz0]) cube([md + EPS, mw, mz1 - mz0]);
        if (dogbone) for (sy = [-1, 1], zc = [mz0 + o, mz1 - o])
            translate([-EPS, sy*(mw/2 - o), zc]) rotate([0, 90, 0]) cylinder(r=bit_d/2, h=md + EPS);
    }
}
// Rail: shoulder plane x=0, body to -x, z in [len - horn - stock, len - horn]; the haunch at its bottom edge.
module a2_07_rail(stock=STOCK, len=LEN, tenon_t=TENON_T, tenon_l=TENON_L, groove=GROOVE, horn=HORN, clr=CLR,
                  bit_d=BIT_D, dogbone=DOGBONE) {
    tz1 = len - horn;  tz0 = tz1 - stock;  ten0 = tz0 + groove;  body = len - tenon_l;
    gw = groove + 2*clr;
    o = (bit_d/2 - 0.05)/sqrt(2);
    difference() {
        union() {
            difference() {
                translate([-body, -stock/2, tz0]) cube([body, stock, stock]);
                translate([-body - EPS, -gw/2, tz0 - EPS]) cube([body + 2*EPS, gw, groove + EPS]);
            }
            translate([-1, -tenon_t/2, ten0]) cube([tenon_l + 1, tenon_t, tz1 - ten0]);
            translate([0, -groove/2, tz0]) cube([groove, groove, groove + 1]);
        }
        // Setup 1 cuts from the tenon's end, so the bit at the haunch step runs the tenon's whole length.
        if (dogbone) for (sy = [-1, 1])
            translate([0, sy*(groove/2 + o), ten0 - o]) rotate([0, 90, 0]) cylinder(r=bit_d/2, h=tenon_l + EPS);
    }
}

module haunched_tenon(stock=STOCK, len=LEN, tenon_t=TENON_T, tenon_l=TENON_L, groove=GROOVE, horn=HORN, clr=CLR,
        open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    tz1 = len - horn;  tz0 = tz1 - stock;  ten_h = tz1 - tz0 - groove;  body = len - tenon_l;
    mw = tenon_t + 2*clr;  md = tenon_l + clr;  gw = groove + 2*clr;  gd = groove + clr;
    cheek = (stock - gw)/2;  back = stock - md;
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    nick = r - o;                                // how far each dogbone reaches past its corner, along each wall
    out = clr + open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(groove <= tenon_t, "a haunch wider than the tenon cuts the groove into the mortise cheeks");
    assert(tz0 > 0 && ten_h > 0 && horn >= 0, "the rail does not fit on the stile");
    assert(cheek >= 1.2 && back >= 1.2, "a groove cheek or the mortise back is under three 0.4 mm lines");
    assert(md < stock, "the tenon runs through the stile");
    assert(!dogbone || (bit_d <= mw && bit_d <= gw), "the bit does not fit the mortise or the groove");
    assert(!dogbone || groove/2 - nick > 0.4, "the rail dogbone takes the haunch");

    if (PART == "stile" || PART == "all") a2_07_stile(stock, len, tenon_t, tenon_l, groove, horn, clr, bit_d, dogbone);
    if (PART == "rail" || PART == "all") translate([-out, 0, 0])
        a2_07_rail(stock, len, tenon_t, tenon_l, groove, horn, clr, bit_d, dogbone);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail\",\"stile\"],\"bear\":[[\"rail\",\"stile\"]],",
        "\"moves\":[\"rail\"],\"stays\":[\"stile\"],\"print\":{\"rail\":\"-z\",\"stile\":\"-x\"},\"bought\":[],",
        "\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " tenon=", tenon_t, "x", ten_h, "x", tenon_l,
        " mortise=", mw, "x", ten_h + 2*clr, "x", md, " haunch=", groove, "x", groove, "x", groove,
        " groove=", gw, "x", gd, " engagement=", tenon_l, " floor_gap=", md - (tenon_l - clr),
        " shoulder_gap=", clr, " groove_cheek=", cheek, " mortise_back=", back, " horn=", horn,
        " glue_mm2=", 2*tenon_l*ten_h + 2*groove*groove, " pull=", out - clr,
        " dogbone=", dogbone ? 1 : 0, " dogbone_nick=", dogbone ? nick : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
haunched_tenon(EMIT=true);
