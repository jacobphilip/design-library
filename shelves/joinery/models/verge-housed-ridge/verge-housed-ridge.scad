// A6-65 verge boards housed into the ridge beam: a 4x10 ridge beam's projecting end and two 4x12 verge heads. mm. 2026-10-20.
// Frame (web/model.js): ridge along x, its end at x=RIDGE_L, bottom z=0; verges in the y-z plane at 3¼ in 12,
// each head let into a full-depth housing in the ridge's side, outer faces flush with the ridge's end.
// Load: -z in the frame is carried by the outlookers (A6-63, not modelled). In the housing each head bears -y/+y on
// the core's side and -x on the housing's shoulder; that is what holds the heads in line. Nothing locks them up.
// No library: cube() and polygon() only, so the file evaluates fast and can run live on a page.
// From web/model.js: 2.5 mm/in, ridge 4x10 x 24 in, verges 4x12 x 30 in run, pitch 3¼/12, housing 1 in, clr .2.
// The housing's 1 in depth is the library's reading (INDEX.md ⚠), not Greene & Greene's. CHOSEN: nothing else.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; it sits on each core side and each shoulder.
// CNC "2": setup 1, the ridge on its -y side face, the +y housing milled 1 in deep from that face; setup 2, flipped,
// the -y housing. Each housing is open at top, bottom and end, so its only inside corner is floor to shoulder,
// which the end mill's flat bottom cuts square: no dogbone is drawn, and DOGBONE changes nothing. The verges are
// profiled (sloped ends) from 4 in stock in setup 1's fixture or by saw; no inside corners.
// Print (PETG): ridge as modelled (+z), its housings' walls vertical; each verge on its inner x face (+x), the
// sloped profile on the bed. Watch the ridge's 4.6 mm core for warp at the free end.
// -D SCALE=25.4 is full size; CLR stays 0.20 at every scale.
SCALE = 2.5;         // mm per inch; every timber size below follows it (25.4 = full size)
RIDGE_W = 4*SCALE;   // mm ridge beam width, y (4 in)
RIDGE_D = 10*SCALE;  // mm ridge beam depth, z (10 in)
RIDGE_L = 24*SCALE;  // mm ridge beam end drawn, x (24 in)
VERGE_W = 4*SCALE;   // mm verge thickness, x (4 in)
VERGE_D = 12*SCALE;  // mm verge depth normal to its slope (12 in)
VERGE_RUN = 30*SCALE; // mm verge length drawn, horizontal along y (30 in)
HOUSE = 1*SCALE;     // mm housing depth into each side of the ridge (1 in, the library's reading)
PITCH = 3.25;        // in per 12 in, verge slope
CLR = 0.20;          // mm clearance per face: core sides and shoulders, UNVERIFIED
LIFT = 20*SCALE;     // mm each verge slides out sideways at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // no effect: the housings have no inside vertical corner in their setup (see header)
PART = "all";        // ridge | verge_a | verge_b | all | none
POSE = 0;            // 0 = both verges housed, 1 = each drawn LIFT out sideways
EPS = 0.01;          // mm overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module verge_housed_ridge(ridge_w=RIDGE_W, ridge_d=RIDGE_D, ridge_l=RIDGE_L, verge_w=VERGE_W, verge_d=VERGE_D,
        verge_run=VERGE_RUN, house=HOUSE, pitch=PITCH, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    t = pitch/12;  a = atan(t);
    vD = verge_d/cos(a);                         // verge's vertical depth
    x1 = ridge_l;  x0 = ridge_l - verge_w;       // verge faces; the shoulder sits at x0 - clr
    yh = ridge_w/2 - house;                      // verge head face, |y|
    core = 2*(yh - clr);                         // printed core width between the housings
    top = function(y) ridge_d - (abs(y) - ridge_w/2)*t;   // verge top line, as the page draws it
    out = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(core >= 1.2, "core between the housings is under three 0.4 mm lines");
    assert(house > clr && x0 - clr > 0, "housing must be deeper than the clearance, and fit in the ridge drawn");
    assert(top(yh) - vD < 0, "verge must run below the ridge: the housing is full depth");

    module ridge() union() {                     // full section to the shoulders, then the core to the end
        translate([0, -ridge_w/2, 0]) cube([x0 - clr + EPS, ridge_w, ridge_d]);
        translate([x0 - clr, -(yh - clr), 0]) cube([x1 - x0 + clr, core, ridge_d]);
    }
    module verge(s) {                            // s = -1 (verge_a, -y) or +1 (verge_b, +y)
        y0 = s*yh;  y1 = s*(yh + verge_run);
        q = [[y0, top(y0)], [y1, top(y1)], [y1, top(y1) - vD], [y0, top(y0) - vD]];
        translate([x0, s*out, 0]) rotate([90, 0, 90]) linear_extrude(verge_w)
            polygon(q);
    }
    if (PART == "ridge" || PART == "all") ridge();
    if (PART == "verge_a" || PART == "all") verge(-1);
    if (PART == "verge_b" || PART == "all") verge(1);

    v_ridge = ridge_w*ridge_d*(x0 - clr) + core*ridge_d*(x1 - x0 + clr);
    v_verge = verge_run*vD*verge_w;              // a parallelogram: vertical ends vD apart by the run
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"ridge\",\"verge_a\",\"verge_b\"],",
        "\"bear\":[[\"ridge\",\"verge_a\"],[\"ridge\",\"verge_b\"]],",
        "\"moves\":[\"verge_a\",\"verge_b\"],\"stays\":[\"ridge\"],",
        "\"print\":{\"ridge\":\"+z\",\"verge_a\":\"+x\",\"verge_b\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"ridge\":", v_ridge, ",\"verge_a\":", v_verge, ",\"verge_b\":", v_verge, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", SCALE, " pitch_deg=", a, " ridge=", ridge_w, "x", ridge_d,
        " verge=", verge_w, "x", verge_d, " verge_vertical_depth=", vD, " housing=", house, "x", verge_w + clr,
        " core=", core, " head_gap=", clr, " shoulder_gap=", clr, " verge_above_ridge=", top(yh) - ridge_d,
        " verge_below_ridge=", vD - top(yh), " slide_out=", out, " dogbone_corners=0 uplift_lock=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", ridge_w, "}"));
}
verge_housed_ridge(EMIT=true);
