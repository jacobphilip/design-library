// A5-31 two-by saddle: a printed T connector on actual 2x4 stubs (M50). mm. 2026-10-19. One print: the saddle.
// Frame: upright stub on z=0 standing +z, its 38.1 face along x; cross stub lying flat on top, running along x.
// Load -z: cross stub underside -> cap top -> cap underside -> upright end grain. The lower socket walls locate
// the upright on all four faces; the upper cheeks (y faces) locate the cross stub, which can slide along x.
// A locator, not a rated framing connector: no screws, no flex, nothing resists uplift (page, 2026-09-17).
// No library: cube() and difference() only, so it evaluates fast and can run live on a page.
// Dimensions are web/model.js's (2026-09-17): actual 2x4 38.1 x 88.9, window 38.5, wall 6, cap 6, grip 22,
// 0.2 cap gaps. Chosen here: the lower socket is closed on its y faces too (89.3 window, the INDEX row's
// "socket"), where the page leaves it open, so the cap prints as a bridge closed on four sides, not a ledge.
// Full size by default: the part has to fit real timber, and at 50.5 x 101.3 x 50.2 it fits the plate.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; real 2x stock varies with moisture (36.8-39.6 on the
// page), so measure the stubs and set WINDOW / WIDTH before printing. Timber is drawn at nominal: every
// fitted face has a CLR gap, none seats face on face, so no DRAW_CLR.
// Print (PETG): as modelled (+z), socket rim on the bed, the cap a 38.5 mm four-sided bridge, the upper
// channel open upward; no supports. Trim elephant foot off the socket mouth. Layers run across the cheek
// roots: watch splitting there under side load, and creep of the cap under sustained compression.
STOCK = 38.1;       // mm actual 2x thickness (both stubs)
WIDTH = 88.9;       // mm actual 2x4 width (both stubs)
POST_H = 70;        // mm upright stub length shown
CROSS_L = 110;      // mm cross stub length shown, x
WINDOW = 38.5;      // mm lower socket opening along x (0.20 per face on 38.1)
WALL = 6;           // mm cheek and socket wall thickness
CAP = 6;            // mm bearing cap between the two timber ends
GRIP = 22;          // mm cheek engagement, lower and upper
CLR = 0.20;         // mm clearance per face: socket y faces, upper channel, both cap gaps, UNVERIFIED
LIFT = 40;          // mm cross stub lift at POSE 1 (the page's Lift slider maximum)
PART = "all";       // saddle | upright | cross | all | none (upright and cross are bought 2x4 offcuts)
POSE = 0;           // 0 = assembled, cross stub in its channel; 1 = cross stub lifted LIFT straight up (+z)
EPS = 0.01;         // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module two_by_saddle(stock=STOCK, width=WIDTH, post_h=POST_H, cross_l=CROSS_L, window=WINDOW, wall=WALL,
        cap=CAP, grip=GRIP, clr=CLR, lift=LIFT, PART=PART, POSE=POSE, EMIT=false) {
    upper = width + 2*clr;                       // mm y window, lower socket and upper channel alike
    outer_x = window + 2*wall;  outer_y = upper + 2*wall;
    z0 = post_h - grip;                          // socket mouth
    cap_z = post_h + clr;  top_z = cap_z + cap;  // cap underside, cap top
    cross_z = top_z + clr;  rim_z = top_z + grip;
    lower_gap = (window - stock)/2;
    assert(POSE >= 0 && POSE <= 1);
    assert(lower_gap >= 0, "WINDOW under STOCK: a rigid clash with the upright");
    assert(min(wall, cap) >= 2, "wall or cap under 2 mm");
    assert(grip < stock && grip < post_h, "cheeks deeper than the stock they grip");
    assert(lift > grip, "LIFT does not clear the upper cheeks");

    module saddle() difference() {
        translate([-outer_x/2, -outer_y/2, z0]) cube([outer_x, outer_y, rim_z - z0]);
        translate([-window/2, -upper/2, z0 - EPS]) cube([window, upper, cap_z - z0 + EPS]);
        translate([-outer_x/2 - EPS, -upper/2, top_z]) cube([outer_x + 2*EPS, upper, grip + EPS]);
    }
    module upright() translate([-stock/2, -width/2, 0]) cube([stock, width, post_h]);
    module cross(l=0) translate([-cross_l/2, -width/2, cross_z + l]) cube([cross_l, width, stock]);

    if (PART == "saddle" || PART == "all") saddle();
    if (PART == "upright" || PART == "all") upright();
    if (PART == "cross" || PART == "all") cross(lift*POSE);

    // Analytic volumes: the block less the socket and the channel.
    v_saddle = outer_x*outer_y*(rim_z - z0) - window*upper*(cap_z - z0) - outer_x*upper*grip;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"saddle\",\"upright\",\"cross\"],",
        "\"bear\":[[\"saddle\",\"upright\"],[\"saddle\",\"cross\"]],",
        "\"moves\":[\"cross\"],\"stays\":[\"saddle\",\"upright\"],\"clr\":", clr, ",",
        "\"print\":{\"saddle\":\"+z\"},\"print_accept\":{\"saddle\":{\"kind\":\"bridge\",\"upto\":25.7,\"by\":\"Jacob\",\"date\":\"2026-10-21\",\"why\":\"a P1S bridges 26 mm of PETG; the bridge top is the bearing face\"}},\"bought\":[\"upright\",\"cross\"],",
        "\"analytic\":{\"saddle\":", v_saddle, ",\"upright\":", stock*width*post_h,
        ",\"cross\":", cross_l*width*stock, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, "x", width, " lower_window=", window, "x", upper,
        " lower_gap_x=", lower_gap, " gap_y=", clr, " upper_channel=", upper, " cap_gaps=", clr,
        " saddle=", outer_x, "x", outer_y, "x", rim_z - z0, " lower_grip=", grip + clr, " upper_grip=", grip,
        " end_bearing_area=", stock*width, " lift=", lift*POSE, " uplift_retention=0 fit_verified=0"));
}
two_by_saddle(EMIT=true);
