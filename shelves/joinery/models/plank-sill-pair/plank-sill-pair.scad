// A10-51 sill pair with a 6-in space, a post foot and a brace head standing in it, pinned. mm. 2026-10-20.
// Load -z: post foot -> its bottom on the filler's top (z=FH) -> filler -> bench (the joist bearer, not printed).
// The sill planks' inner faces hold the post foot, filler and brace head sideways; the pins (the spikes) carry the
// brace's thrust and tie each member to both planks. No library: cube/cylinder/polygon only.
// From web/model.js: 2x8 planks on edge, 6 in apart, post 6x8, brace two 2x4s at 45 deg with its top 0.75 w up,
// 1 in past the post's filler. CHOSEN: SC 1:4 (the grade), filler FH = w/2 high and only the post's 8 in long (page
// 14 in, and full height, which leaves no space for the foot; the INDEX row says the posts stand IN the space),
// post 6 in above the sill, sill 1 in past post and brace, brace cut off at the sill's bottom (BRACE_LEG = 0).
// Printed as one body each: the filler's three 2x8s, the post's two planks and its 2 in filler, the brace's two
// 2x4s and block (the gap between the 2x4s below the block is filled). MEASURED: nothing. CLR 0.20 UNVERIFIED.
// CNC "1": every piece a straight profile from one face, no inside corner, so no dogbone; pilot holes drilled
// through the planks from the same face. The blind pin holes in filler/post/brace stand in for driven spikes.
// Pins: ISO 2338 2x20 steel dowel pins (or 2 mm wire brads cut to 20), flush with each plank's outer face; plank
// holes slip (PIN_D+2CLR), member holes nominal so the pin grips. POSE 0..0.4 pins pull out, 0.4..1 post lifts,
// brace drops. Print (PETG): every part lying on its -x face (+x), all holes vertical, no overhang or bridge.
// Sill coupon is about 144 x 51 x 13 mm per plank at 1:4.
SC = 25.4/4;           // mm per inch: 1:4 (the grade); -D SC=25.4 is full size, 1904 rough-sawn 2x8 = 2 x 8 in
T_IN = 2;              // in sill plank thickness (page 2)
W_IN = 8;              // in sill plank depth, on edge (page 8)
SP_IN = 6;             // in space between the planks = a doubled post (page 6)
POST_Y_IN = 8;         // in post foot along the sill, two 2x8s (page 8)
FH_IN = 4;             // in filler height in the space, CHOSEN (w/2)
POST_UP_IN = 6;        // in post standing above the sill top, CHOSEN (page 22)
GAP_IN = 1;            // in filler end to the brace head's top corner (page 1)
BRACE_W_IN = 4;        // in brace member width, a 2x4 (page 4)
BRACE_TOP = 0.75;      // brace head top as a fraction of W_IN (page 0.75)
BRACE_LEG_IN = 0;      // in brace kept below the sill's bottom, CHOSEN 0 so the coupon stands on the bench
END_IN = 1;            // in sill past the post and past the brace, CHOSEN
PIN_D = 2;             // mm pin diameter, ISO 2338 2 m6 (bought; does not scale)
PIN_L = 20;            // mm pin length (bought; does not scale)
CLR = 0.20;            // mm per face: planks to every member, post to filler, pins in plank holes; UNVERIFIED
DRAW_CLR = 0.05;       // mm a bought envelope is drawn under nominal where it seats on a printed face
PIN_DEEP = 1;          // mm blind hole past the pin's tip
BIT_D = 6.35;          // mm router bit (1/4 in flat end mill); nothing here needs relieving
DOGBONE = true;        // true: dogbone inside corners; there are none in these profiles
PART = "all";          // sill_w | sill_e | filler | post | brace | pin_fw | pin_fe | pin_pw | pin_pe | pin_bw | pin_be | all | none
POSE = 0;              // 0 = assembled and pinned; 0.4 = pins withdrawn; 1 = post lifted, brace dropped clear
EPS = 0.01;            // mm cut overshoot
$fn = 24;

// Composition API: explicit arguments; every derived value is local. Frame: the space centred on x=0, sill planks
// along y, sill bottom at z=0, the post's centre at y=0; the brace rises from +y.
module plank_sill_pair(sc=SC, t_in=T_IN, w_in=W_IN, sp_in=SP_IN, post_y_in=POST_Y_IN, fh_in=FH_IN,
        post_up_in=POST_UP_IN, gap_in=GAP_IN, brace_w_in=BRACE_W_IN, brace_top=BRACE_TOP,
        brace_leg_in=BRACE_LEG_IN, end_in=END_IN, pin_d=PIN_D, pin_l=PIN_L, clr=CLR, draw_clr=DRAW_CLR,
        pin_deep=PIN_DEEP, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    t = t_in*sc;  w = w_in*sc;  sp = sp_in*sc;  py = post_y_in*sc;  fh = fh_in*sc;  up = post_up_in*sc;
    h = brace_top*w;  bw = brace_w_in*sc*sqrt(2);  leg = brace_leg_in*sc;
    xi = sp/2;  xo = sp/2 + t;  xm = sp/2 - clr;                     // plank inner, outer; member face
    y0 = py/2 + gap_in*sc;                                           // brace head's top near corner
    ys = -py/2 - end_in*sc;  ye = y0 + bw + h + leg + end_in*sc;     // sill ends
    sill_l = ye - ys;
    eng = pin_l - t - clr;                                           // pin into a member
    hole_m = eng + pin_deep;
    pz_f = fh/2;  pz_p = (fh + w)/2;  pz_b = h/2;                    // pin heights
    py_b = y0 + bw/2 + h - pz_b;                                     // brace pin along the sill
    s1 = min(POSE/0.4, 1);  s2 = max((POSE - 0.4)/0.6, 0);
    out = s1*(eng + 0.5);                                            // pin withdrawal
    lift = s2*(w - fh + up);  drop = s2*(h + 2*clr + 2);
    post_h = w - fh - clr + up;
    assert(POSE >= 0 && POSE <= 1);
    assert(eng >= 3, "pin enters a member under 3 mm");
    assert(hole_m < sp/2 - clr - 2, "the two blind holes in a member would meet");
    assert(fh > pin_d + 2 && w - fh > pin_d + 4, "filler or post foot too shallow for its pin");
    assert(h < w && py_b - (y0 + h - pz_b) > pin_d, "brace head pin leaves the brace");

    // Brace profile in (y, z), the 45 deg 2x4s from the head down to z = -leg.
    bp = [[y0, h], [y0 + bw, h], [y0 + bw + h + leg, -leg], [y0 + h + leg, -leg]];
    module yz(pts, x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) polygon(pts);
    module hole_x(y, z, d, x0, x1) translate([x0, y, z]) rotate([0, 90, 0]) cylinder(d=d, h=x1 - x0);
    // Blind holes from both x faces of a member (faces at +-xm).
    module member_holes(y, z) for (s = [-1, 1])
        hole_x(y, z, pin_d, s > 0 ? xm - hole_m : -xm - EPS, s > 0 ? xm + EPS : -xm + hole_m);
    pins = [["pin_fw", -1, 0, pz_f], ["pin_fe", 1, 0, pz_f], ["pin_pw", -1, 0, pz_p], ["pin_pe", 1, 0, pz_p],
            ["pin_bw", -1, py_b, pz_b], ["pin_be", 1, py_b, pz_b]];

    module sill(s) difference() {
        translate([s > 0 ? xi : -xo, ys, 0]) cube([t, sill_l, w]);
        for (p = [[0, pz_f], [0, pz_p], [py_b, pz_b]])
            hole_x(p[0], p[1], pin_d + 2*clr, s > 0 ? xi - EPS : -xo - EPS, s > 0 ? xo + EPS : -xi + EPS);
    }
    module filler() difference() {
        translate([-xm, -py/2, 0]) cube([2*xm, py, fh]);
        member_holes(0, pz_f);
    }
    module post() translate([0, 0, lift]) difference() {
        translate([-xm, -py/2, fh + clr]) cube([2*xm, py, post_h]);
        member_holes(0, pz_p);
    }
    module brace() translate([0, 0, -drop]) difference() {
        yz(bp, -xm, xm);
        member_holes(py_b, pz_b);
    }
    module pin(s, y, z) translate([s*out, 0, 0])
        hole_x(y, z, pin_d - 2*draw_clr, s > 0 ? xo - pin_l : -xo, s > 0 ? xo : -xo + pin_l);

    if (PART == "sill_w" || PART == "all") sill(-1);
    if (PART == "sill_e" || PART == "all") sill(1);
    if (PART == "filler" || PART == "all") filler();
    if (PART == "post" || PART == "all") post();
    if (PART == "brace" || PART == "all") brace();
    for (p = pins) if (PART == p[0] || PART == "all") pin(p[1], p[2], p[3]);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"sill_w\",\"sill_e\",\"filler\",\"post\",\"brace\",",
        "\"pin_fw\",\"pin_fe\",\"pin_pw\",\"pin_pe\",\"pin_bw\",\"pin_be\"],",
        "\"bear\":[[\"post\",\"filler\"],[\"post\",\"sill_w\"],[\"post\",\"sill_e\"],[\"filler\",\"sill_w\"],",
        "[\"filler\",\"sill_e\"],[\"brace\",\"sill_w\"],[\"brace\",\"sill_e\"],",
        "[\"pin_fw\",\"filler\"],[\"pin_fe\",\"filler\"],[\"pin_pw\",\"post\"],[\"pin_pe\",\"post\"],",
        "[\"pin_bw\",\"brace\"],[\"pin_be\",\"brace\"]],",
        "\"moves\":[\"post\",\"brace\",\"pin_fw\",\"pin_fe\",\"pin_pw\",\"pin_pe\",\"pin_bw\",\"pin_be\"],",
        "\"stays\":[\"sill_w\",\"sill_e\",\"filler\"],",
        "\"print\":{\"sill_w\":\"+x\",\"sill_e\":\"+x\",\"filler\":\"+x\",\"post\":\"+x\",\"brace\":\"+x\"},",
        "\"bought\":[\"pin_fw\",\"pin_fe\",\"pin_pw\",\"pin_pe\",\"pin_bw\",\"pin_be\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("scale_mm_per_in=", sc, " sill=", t, "x", w, "x", sill_l, " space=", sp,
        " member_thick=", 2*xm, " fit_gap=", clr, " filler=", py, "x", fh, " post_engagement=", w - fh - clr,
        " post_h=", post_h, " brace_head_top=", h, " brace_top_len=", bw, " pin=", pin_d, "x", pin_l,
        " pin_engagement=", eng, " plank_hole=", pin_d + 2*clr, " member_hole=", pin_d, "x", hole_m,
        " pin_out=", out, " lift=", lift, " drop=", drop, " inside_corners=0 dogbone=", dogbone ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
plank_sill_pair(EMIT=true);
