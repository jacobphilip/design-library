// A1-02 / A2-04 / A2-05 cross-lap, both horns showing. mm. 2026-10-19.
// Load: B's weight and any downward load bear -z on A's notch floor (the lap plane, z = A's remaining cheek);
// shear in plan is taken by the notch cheeks, racking by the four horns. No tension along either member.
// Rule from web/model.js: the notch is in the UNDERSIDE of the piece above. A (lower, along x) is notched
// from its top; B (upper, along y) from its bottom, and B drops onto A along +z. No library: cube/cylinder.
// From web/model.js: section 20, length 80 (4*STOCK here), half-lap, notch = width + 2*CLR, lap floors meet.
// CLR on each cheek; B is drawn CLR above the floor (the bear pair), where in use it settles flush.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. OPEN = 2*STOCK (my choice) lifts B clear at POSE 1.
// CNC "1", my choice of method: each member is a profile cut from STOCK-thick sheet, the member's height in
// the sheet plane, so the notch is a slot from one edge and its two floor corners are vertical to the bit;
// both members come out of one sheet in one setup. Dogbones sit at those corners, in the waste along the
// bisector. DOGBONE=false is the square-cornered table-saw / hand version. The mating cheek is unchanged.
// Print (PETG), each on its remaining cheek with the notch facing up: A as modelled (+z), B upside down
// (-z, its top face on the bed). The dogbone holes run along the bed. Watch elephant foot on the horns'
// bed edge; no brim inside the notch. A printed coupon proves the fit, not the strength.
STOCK = 20;          // mm square section of both members, also the sheet thickness (-D STOCK=19.05 is 3/4 in ply)
LEN = 4*STOCK;       // mm each member's length (page 80 at STOCK 20)
LAP_FRAC = 0.5;      // notch depth as a fraction of STOCK; only 0.5 is flush on both faces
CLR = 0.20;          // mm clearance per cheek face, UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone at each notch floor corner; false: square corners
OPEN = 2*STOCK;      // mm B lifts along +z at POSE 1 (my choice: clears the notch with room to see)
PART = "all";        // a | b | all | none
POSE = 0;            // 0 = assembled, B CLR above A's floor; 1 = B lifted OPEN, the drop it goes together by
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cross_lap_notch(stock=STOCK, lap_frac=LAP_FRAC, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE) {
    // The cut in member A's frame (A along x, z = 0..stock): slot from the top, open through y, with a
    // dogbone cylinder (axis y) at each floor corner, centred BIT_D/2 - 0.05 from the corner along its bisector.
    nw = stock + 2*clr;  lap = stock*lap_frac;  rem = stock - lap;  d = (bit_d/2 - 0.05)/sqrt(2);
    translate([-nw/2, -stock/2 - EPS, rem]) cube([nw, stock + 2*EPS, lap + EPS]);
    if (dogbone) for (s = [-1, 1]) translate([s*(nw/2 - d), 0, rem + d])
        rotate([90, 0, 0]) cylinder(d=bit_d, h=stock + 2*EPS, center=true, $fn=32);
}

module cross_lap(stock=STOCK, len=LEN, lap_frac=LAP_FRAC, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        open=OPEN, PART=PART, POSE=POSE, EMIT=false) {
    nw = stock + 2*clr;                  // notch width
    lap = stock*lap_frac;                // notch depth, both members
    rem = stock - lap;                   // remaining cheek, both members
    horn = (len - nw)/2;                 // full-section end past the crossing, each side
    lift = stock - 2*lap;                // B's seat height: 0 at a half-lap, as the page
    gap = clr;                           // B drawn this far above its seat, so no face is shared
    d = (bit_d/2 - 0.05)/sqrt(2);        // dogbone centre offset from the corner, in x and z (edge 0.05 past it)
    over = dogbone ? bit_d/2 - d : 0;    // dogbone overcut into the floor and the cheek
    rise = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(lap_frac > 0 && lap_frac < 1, "lap must be inside the stock");
    assert(rem - over >= 3, "remaining cheek under 3 mm at the dogbone: it peels");
    assert(horn >= 2, "horns under 2 mm: lengthen the members");
    assert(clr >= 0, "clearance must not close the cheeks");
    assert(!dogbone || bit_d < nw, "bit wider than the notch");

    module member_a() difference() {
        translate([-len/2, -stock/2, 0]) cube([len, stock, stock]);
        cross_lap_notch(stock, lap_frac, clr, bit_d, dogbone);
    }
    // B is A's part turned over and rotated to run along y: notch in its underside.
    module member_b() translate([0, 0, lift + gap + rise]) rotate([0, 0, 90]) translate([0, 0, stock]) mirror([0, 0, 1])
        member_a();
    if (PART == "a" || PART == "all") color("#c0392b") member_a();
    if (PART == "b" || PART == "all") color("#f4f4f0") member_b();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"a\",\"b\"],\"bear\":[[\"a\",\"b\"]],",
        "\"moves\":[\"b\"],\"stays\":[\"a\"],",
        "\"print\":{\"a\":\"+z\",\"b\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " notch_w=", nw, " male_w=", stock,
        " cheek_gap=", clr, " lap=", lap, " remaining_cheek=", rem, " horn=", horn, " b_lift=", lift,
        " flush=", abs(lift) < 1e-6 ? 1 : 0, " floor_gap=", gap, " floor_mm2=", stock*stock,
        " cheek_mm2=", 4*stock*lap, " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 4 : 0,
        " dogbone_overcut=", over, " open=", open, " rise=", rise, " assembles=+z fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
cross_lap(EMIT=true);
