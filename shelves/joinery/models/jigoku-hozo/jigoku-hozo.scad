// A3-21 地獄ほぞ jigoku-hozo — hell tenon. mm. 2026-10-20.
// Load is tension +z. The spread toes bear on the flared cheeks; the shoulder seats at CLR and
// carries the push. The wedges only spread the arms. No library: polygon() and cube().
// Page web/model.js: tenon 8×16×18, kerf 1.5, core 2, root 4, floor 4, toe gap 2, stock 20×24,
// body 40, spread 2 into a toe 12 wide. MEASURED: nothing. CLR 0.20 per face, UNVERIFIED.
// CHOSEN: the wedge foot stays on the sawn cheek (x = 4) so it can enter the mouth, and the flare
// is cut to that toe (a little under the page's spread of 2). Feet stop CLR above the floor; the page
// draws them touching. Arms hinge at the kerf root, so the neck stays 8 wide.
// CNC "hand": a chisel cuts the flare (undercut, wider at the floor) and a saw cuts the kerfs.
// The bit cannot reach under the mouth and is wider than a kerf, so DOGBONE changes no cut.
// POSE 0 is locked. POSE 1 is the sawn blank, lifted clear. The toe spreads only while its root
// is still below the mouth, which is what lets the unspread blank enter and then not come out.
// The tenon's arms BEND with POSE (drawn spread at 0): gate it with --keyframes 13 --deform tenon.
// Print (PETG): the tenon with -D BLANK=true (arms as sawn, unspread), -z, beam on the bed, kerfs up;
// mortise +z, floor down; each wedge +y. Arms 1.5 mm, wedge shank just over 1 mm. One use: arms stay bent.
STOCK = 20;          // mm mortise and beam width, x (page; the drawing is already the coupon)
STOCK_Y = 24;        // mm mortise thickness, y (page)
BODY = 40;           // mm beam above the shoulder (page)
TENON = 8;           // mm sawn tenon width at the neck and the mouth, x (page)
DEPTH = 16;          // mm tenon thickness, y (page)
TENON_L = 18;        // mm shoulder to toe (page)
KERF = 1.5;          // mm saw kerf, parallel until a wedge opens it (page)
CORE = 2;            // mm tongue left between the kerfs (page)
ROOT = 4;            // mm from the shoulder down to the kerf root (page); the wedge ramp is this long
FLOOR_T = 4;         // mm of stock under the mortise floor (page)
TOE_GAP = 2;         // mm the tenon toe stops above the floor (page)
CLR = 0.20;          // mm per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit; it cannot cut this joint
DOGBONE = true;      // no reachable vertical inside corner, so this changes no cut
PART = "all";        // tenon | mortise | wedge_a | wedge_b | all | none
POSE = 0;            // 0 = locked and seated; 1 = sawn blank lifted clear of the mouth
BLANK = false;       // true: the tenon as printed and sawn, arms unspread at every POSE (print export only)
EPS = 0.05;          // mm union overlap and cut overshoot

// Horizontal gap whose normal distance to a ramp of run `span` is exactly c. The ramp grows by b
// before that gap is added, which is the quadratic the toe and the cheek both solve.
function normal_gap(b, span, c) =
    let (A = span*span - c*c, B = -2*b*c*c, Cc = -c*c*(b*b + span*span))
        (-B + sqrt(B*B - 4*A*Cc)) / (2*A);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Frame: mortise floor at z=0, tenon driven -z, wedges on +x and -x. y is the tenon's thickness.
module jigoku_hozo(stock=STOCK, stock_y=STOCK_Y, body=BODY, tenon=TENON, depth=DEPTH, tenon_l=TENON_L,
        kerf=KERF, core=CORE, root=ROOT, floor_t=FLOOR_T, toe_gap=TOE_GAP, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, blank=BLANK, PART=PART, POSE=POSE, EMIT=false) {
    toe = floor_t + toe_gap;                              // seated toe
    mouth = toe + tenon_l;                                // shoulder plane and mortise top
    split = mouth - root;                                 // kerf root; the hinge
    run = split - toe;                                    // arm length
    arm = tenon/2 - core/2 - kerf;                        // constant arm thickness
    foot_x = tenon/2;                                     // wedge foot, flush with the sawn cheek
    // G is the horizontal toe gap. The ramp is steeper than the arm, so G > clr and the
    // closest Euclidean approach along the ramp normal is clr.
    G = normal_gap(foot_x - (core/2 + kerf), root, clr);
    shank_x = core/2 + kerf - G;                          // sawn kerf, G inside the arm
    sigma = foot_x - shank_x;                             // toe spread; equals the ramp's run in x
    toe_x = tenon/2 + sigma;                              // spread toe, seated
    mouth_x = tenon/2 + clr;                              // mouth half-width, vertical, Euclidean clr
    wall_toe = toe_x + normal_gap(sigma - clr, tenon_l, clr);  // cheek, normal clr off the toe
    inner = core/2 + clr;                                 // wedge face next to the tongue
    z_bot = floor_t + clr;                                // wedge foot, CLR above the floor
    z_ramp = toe + root;                                  // top of the ramp, seated
    z_tip = split - clr;                                  // wedge tip, CLR under the kerf root
    h_open = toe_gap + tenon_l + root;                    // lift that parks the foot CLR above the mouth
    h = h_open * POSE;
    sig = blank ? 0 : sigma * max(0, 1 - h/root);         // 0 once the root has reached the mouth
    wedge_up = max(0, h - root);                          // foot stays on the floor until then
    bite = toe_x - mouth_x;                               // how far the toe stands proud of the mouth
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "tenon" || PART == "mortise"
        || PART == "wedge_a" || PART == "wedge_b");
    assert(arm >= 1.2, "an arm is under three 0.4 mm lines");
    assert(shank_x - inner >= 0.8, "the wedge shank is under two 0.4 mm lines");
    assert(sigma > clr && bite > clr, "the toe does not catch past the mouth");
    assert(stock/2 - wall_toe >= 1.2, "a flared cheek is under 1.2 mm");
    assert((stock_y - depth)/2 - clr >= 1.2, "a side wall is under 1.2 mm");
    assert(floor_t >= 1.2 && core/2 > clr && run > root, "floor, tongue or arm length collapsed");

    module extrude_y(y0, y1) {
        translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0, convexity=4) children();
    }
    // Neck and flare overlap by EPS; both are convex. The flare hinges at the kerf root.
    module tenon() translate([0, 0, h]) difference() {
        union() {
            translate([-stock/2, -stock/2, mouth + clr]) cube([stock, stock, body]);
            extrude_y(-depth/2, depth/2) polygon([
                [-tenon/2, split - EPS], [-tenon/2, mouth + clr + EPS],
                [tenon/2, mouth + clr + EPS], [tenon/2, split - EPS]]);
            extrude_y(-depth/2, depth/2) polygon([
                [-(tenon/2 + sig), toe], [-tenon/2, split],
                [tenon/2, split], [tenon/2 + sig, toe]]);
        }
        // The slot stays full-width across the toe face; the EPS below it is square, or the
        // slant would nibble the toe corner and close the CLR to the wedge.
        for (s = [-1, 1]) extrude_y(-depth/2 - EPS, depth/2 + EPS) polygon([
            [s*core/2, toe - EPS], [s*(core/2 + kerf + sig), toe - EPS],
            [s*(core/2 + kerf + sig), toe], [s*(core/2 + kerf), split], [s*core/2, split]]);
    }
    module mortise() difference() {
        translate([-stock/2, -stock_y/2, 0]) cube([stock, stock_y, mouth]);
        extrude_y(-(depth/2 + clr), depth/2 + clr) polygon([
            [-wall_toe, floor_t], [-wall_toe, toe], [-mouth_x, mouth], [-mouth_x, mouth + EPS],
            [mouth_x, mouth + EPS], [mouth_x, mouth], [wall_toe, toe], [wall_toe, floor_t]]);
    }
    // The ramp is the ideal line. The EPS overlap is into the shank, so the ramp itself is not inset.
    module wedge(s) translate([0, 0, wedge_up]) {
        extrude_y(-depth/2, depth/2) polygon([
            [s*inner, z_bot], [s*shank_x, z_bot], [s*shank_x, z_tip], [s*inner, z_tip]]);
        extrude_y(-depth/2, depth/2) polygon([
            [s*(shank_x - EPS), z_bot], [s*foot_x, z_bot], [s*foot_x, toe],
            [s*shank_x, z_ramp], [s*(shank_x - EPS), z_ramp]]);
    }

    if (PART == "tenon" || PART == "all") tenon();
    if (PART == "mortise" || PART == "all") mortise();
    if (PART == "wedge_a" || PART == "all") wedge(1);
    if (PART == "wedge_b" || PART == "all") wedge(-1);

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"tenon\",\"mortise\",\"wedge_a\",\"wedge_b\"],",
        "\"bear\":[[\"tenon\",\"mortise\"],[\"wedge_a\",\"tenon\"],[\"wedge_b\",\"tenon\"],",
        "[\"wedge_a\",\"mortise\"],[\"wedge_b\",\"mortise\"]],",
        "\"moves\":[\"tenon\",\"wedge_a\",\"wedge_b\"],\"stays\":[\"mortise\"],",
        "\"print\":{\"tenon\":\"-z\",\"mortise\":\"+z\",\"wedge_a\":\"+y\",\"wedge_b\":\"+y\"},",
        "\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, "x", stock_y, " tenon=", tenon, "x", depth, "x", tenon_l,
        " kerf=", kerf, " core=", core, " root=", root, " sigma=", sigma, " sig_now=", sig,
        " toe_x=", toe_x, " mouth_x=", mouth_x, " wall_toe=", wall_toe, " bite=", bite,
        " arm=", arm, " shank=", shank_x - inner, " G=", G, " foot_x=", foot_x, " floor_gap=", clr,
        " shoulder_z=", mouth + clr, " lift=", h, " of ", h_open, " page_spread=2 page_toe=6",
        " blank=", blank ? 1 : 0, " dogbone_cuts=", dogbone ? 0 : 0, " bit=", bit_d, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 0, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
jigoku_hozo(EMIT=true);
