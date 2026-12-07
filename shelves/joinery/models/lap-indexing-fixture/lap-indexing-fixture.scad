// A5-36 lap indexing fixture. mm. 2026-10-19.
// Load: feed -y presses the board onto the fixture's front face, and that face bears on the sled
// fence. Dado flanks bear on the tooth sides and stop drift along x. Tooth tops clear the roofs.
// No library: cube() only. Proportions are web/model.js (M54), actual 19 mm pine, not a scale.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (tooth sides, tooth roof, board, fence hook).
// POSE 0 is seated and working. POSE 1 withdraws the board +y by one tooth length, clear by CLR.
// The fence and the fixture stay; the comb is clamped to the fence. Blade and sled are omitted.
// Print PETG. Fixture +z: plate foot, rear leg and tooth bases on the bed, no supports; the cap is a 19.4 mm bridge.
// HOOK_DROP is the full fence height so the rear leg stands on the bed (session review, 2026-10-19); the page's
// 12 mm hook (-D HOOK_DROP=12) starts 28 mm up in air and needs support under it. Elephant foot on a tooth base widens the locating fit.
// Board -z (uncut face down) and fence +y (broad face down) are the pine coupons, not the jig.
STOCK = 19;          // mm actual 1x board thickness
BOARD_W = 40;        // mm board width along y
END = 16;            // mm board length past each outer tooth centre
PITCH = 20;          // mm spacing of teeth, dadoes and the next cut
DADO = 8;            // mm dado width, the blade kerf
DEPTH = 9.5;         // mm dado depth, half of STOCK
TOOTH_L = 12;        // mm tooth reach along y
MARGIN = 8;          // mm fixture length past each outer tooth centre
WALL = 5;            // mm front plate, cap and rear hook thickness
FENCE_T = 19;        // mm sled fence thickness, actual 1x
FENCE_H = 40;        // mm sled fence height, ripped
FENCE_L = 100;       // mm fence stub length
HOOK_DROP = FENCE_H; // mm rear leg below the fence top; full height prints unsupported (the page's is 12)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
EPS = 0.01;          // mm dado cutter overshoot on open faces only
PART = "all";        // fixture | board | fence | all | none
POSE = 0;            // 0 seated on the teeth, 1 board withdrawn clear of them

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module lap_indexing_fixture(stock=STOCK, board_w=BOARD_W, end=END, pitch=PITCH, dado=DADO, depth=DEPTH,
        tooth_l=TOOTH_L, margin=MARGIN, wall=WALL, fence_t=FENCE_T, fence_h=FENCE_H, fence_l=FENCE_L,
        hook_drop=HOOK_DROP, clr=CLR, eps=EPS, PART=PART, POSE=POSE, EMIT=false) {
    xs = [-pitch, 0, pitch];
    len = 2 * (pitch + end);
    fl = 2 * (pitch + margin);
    tooth = dado - 2 * clr;
    tooth_h = depth - clr;
    front = clr + wall;                              // plate outer face, where the teeth start
    board_y = front + clr;
    roof = stock - depth;
    web = pitch - dado;
    withdraw = tooth_l * POSE;                       // +y; at 1 the board's back is CLR past the tips
    blade_x = 2 * pitch;
    blade_gap = blade_x - dado / 2 - fl / 2;
    y_rear = -(fence_t + clr + wall);
    assert(POSE >= 0 && POSE <= 1);
    assert(tooth > 0 && tooth_h > 0, "a tooth has no section");
    assert(min(wall, tooth, roof, web) >= 2, "a wall, tooth, roof or web is under 2 mm");
    assert(blade_gap >= 2 && fl <= fence_l, "the blade station meets the fixture, or the fence is short");

    module fixture() union() {
        translate([-fl / 2, clr, 0]) cube([fl, wall, fence_h + clr]);
        translate([-fl / 2, y_rear, fence_h + clr]) cube([fl, fence_t + 2 * clr + 2 * wall, wall]);
        translate([-fl / 2, y_rear, fence_h - hook_drop]) cube([fl, wall, hook_drop + clr]);
        for (x = xs) translate([x - tooth / 2, front, 0]) cube([tooth, tooth_l, tooth_h]);
    }
    module board() translate([0, withdraw, 0]) difference() {
        translate([-len / 2, board_y, 0]) cube([len, board_w, stock]);
        for (x = xs) translate([x - dado / 2, board_y - eps, -eps])
            cube([dado, board_w + 2 * eps, depth + eps]);
    }
    module fence() translate([-fence_l / 2, -fence_t, 0]) cube([fence_l, fence_t, fence_h]);

    if (PART == "fixture" || PART == "all") fixture();
    if (PART == "board" || PART == "all") board();
    if (PART == "fence" || PART == "all") fence();

    v_fixture = fl * wall * (fence_h + clr) + fl * (fence_t + 2 * clr + 2 * wall) * wall
        + fl * wall * (hook_drop + clr) + 3 * tooth * tooth_l * tooth_h;
    v_board = len * board_w * stock - 3 * dado * board_w * depth;
    v_fence = fence_l * fence_t * fence_h;
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"fixture\",\"board\",\"fence\"],",
        "\"bear\":[[\"fixture\",\"board\"],[\"fixture\",\"fence\"]],",
        "\"moves\":[\"board\"],\"stays\":[\"fixture\",\"fence\"],",
        "\"print\":{\"fixture\":\"+z\",\"board\":\"-z\",\"fence\":\"+y\"},",
        "\"print_accept\":{\"fixture\":{\"kind\":\"ledge\",\"upto\":6.5,\"by\":\"Jacob\",\"date\":\"2026-10-19\",\"why\":\"the cap over the fence is a short bridge open at both ends; a P1S bridges it\"}},",
        "\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"fixture\":", v_fixture, ",\"board\":", v_board, ",\"fence\":", v_fence, "}}"));
    if (EMIT) echo("DERIVED", str(
        "pitch=", pitch, " dado=", dado, " depth=", depth, " tooth=", tooth, "x", tooth_l, "x", tooth_h,
        " side_gap=", (dado - tooth) / 2, " roof_gap=", depth - tooth_h, " roof=", roof,
        " board_len=", len, " board_y=", board_y, " fixture_l=", fl, " withdraw=", withdraw,
        " withdraw_full=", tooth_l, " blade_x=", blade_x, " blade_gap=", blade_gap,
        " hook_opening_y=", fence_t + 2 * clr, " hook_gap_top=", clr, " web=", web,
        " depth_over_stock=", depth / stock, " fit_verified=0"));
}
lap_indexing_fixture(EMIT=true);
