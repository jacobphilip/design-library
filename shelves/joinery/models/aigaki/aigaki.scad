// A3-19 相欠 aigaki, corner lap (also A4-12 Verblattung, halving in a frame). mm. 2026-10-19.
// Load: compression -Z of the upper member onto the lower's lap floor (z = rem), the stopping
// face. The two inner steps take shear in X and Y and locate the corner. No tension along
// either member, no uplift of the upper: it lifts straight off. No library: cube() only.
// From web/model.js: section 20 square, length 70, lap 10, one CLR at the seat and at each
// inner step, outer faces flush at x = 0 and y = 0. Lower runs +X, upper runs +Y. Length is
// 3.5*STOCK and lap STOCK/2 so the ratios scale. CLR does not scale.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. OPEN 40 is the page's open slider max.
// CNC "1": one setup per member, from its lap face (lower: top, upper: bottom), one end rabbet
// open on three sides. Its only inside corner is the floor-to-shoulder edge, horizontal, which
// a flat bit cuts square, so DOGBONE cuts nothing.
// Print (PETG): lower on its bottom (+z), upper on its top (-z), so each lap floor faces up and
// each step is a wall; no overhang, no bridge. Elephant foot is on the outer faces, not the
// seat; the upper's lap is printed from the bed, so trim the foot at the step if it binds.
STOCK = 20;          // mm square section of both members; coupon (-D STOCK=88.9 is a 4x4)
LEN = 3.5*STOCK;     // mm each member's length (page 70 at STOCK 20)
LAP = STOCK/2;       // mm lap depth from the top of the lower / bottom of the upper (page 10)
CLR = 0.20;          // mm per face at the seat and each inner step, UNVERIFIED
OPEN = 40;           // mm the upper lifts +Z at POSE 1 (page open slider max)
BIT_D = 6.35;        // mm router bit; the rabbet has no inside vertical corner
DOGBONE = true;      // no vertical inside corner, so this changes no cut
PART = "all";        // lower | upper | all | none
POSE = 0;            // 0 = assembled, seated; 1 = upper lifted OPEN off the lower

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module aigaki(stock=STOCK, len=LEN, lap=LAP, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;
    rem = h - lap;                               // lower member left under its lap
    n_in = w + clr;                              // lap length: the inner step sits one clr past the mate
    lap_m = lap - clr;                           // upper member's lap thickness: one clr at the seat
    z_b = rem + clr;                             // upper lap's underside
    body = len - n_in;                           // full section past the lap
    lift = open * POSE;
    corners = 0;                                 // end rabbet: no inside vertical corner
    assert(POSE >= 0 && POSE <= 1);
    assert(lap > 0 && lap < h, "lap must leave wood under it");
    assert(rem >= 1.2 && lap_m >= 1.2, "a lap or its remaining is under three 0.4 mm lines");
    assert(body >= 8, "under 8 mm of full section past the lap");
    assert(clr >= 0, "clearance must not close through a face");
    assert(bit_d > 0, "router bit must have a diameter");
    assert(dogbone == true || dogbone == false);

    module lower() {                             // along +X, keeps the bottom
        cube([n_in + 0.01, w, rem]);         // 0.01 into the body so the union is one solid
        translate([n_in, 0, 0]) cube([body, w, h]);
    }
    module upper() {                             // along +Y, keeps the top
        translate([0, 0, z_b]) cube([w, n_in + 0.01, lap_m]);
        translate([0, n_in, 0]) cube([w, body, h]);
    }
    if (PART == "lower" || PART == "all") lower();
    if (PART == "upper" || PART == "all") translate([0, 0, lift]) upper();

    v_lower = n_in*w*rem + body*w*h;
    v_upper = w*n_in*lap_m + body*w*h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower\",\"upper\"],\"bear\":[[\"lower\",\"upper\"]],",
        "\"moves\":[\"upper\"],\"stays\":[\"lower\"],",
        "\"print\":{\"lower\":\"+z\",\"upper\":\"-z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"lower\":", v_lower, ",\"upper\":", v_upper, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " lap=", lap, " remaining=", rem,
        " upper_lap=", lap_m, " lap_length=", n_in, " seat_gap=", clr, " step_gap=", clr,
        " step_engagement=", lap_m, " body=", body, " seat_mm2=", w*w,
        " glue_mm2=", w*w + w*rem + w*lap_m, " lift=", lift, " open=", open,
        " dogbone_corners=", corners, " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
aigaki(EMIT=true);
