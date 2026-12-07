// A1-06 / A2-14 / A5-02 tongue and groove, or loose spline: two 20 x 40 boards edge to edge. mm. 2026-10-19.
// Boards along x, board A on -y, board B on +y, the seam plane at y=0. KIND="tg": A grows the tongue, B the groove;
// KIND="spline": both are grooved and a third strip fills both grooves. Grooves run through both ends.
// Load: closing the seam bears on the shoulders (A's y=0 face against B's, CLR apart); out-of-plane shear bears
// on the tongue (or spline) cheeks against the groove cheeks. No tension across the seam unless glued.
// From web/model.js: stock 20 x 40 x 70, tongue 6 x 6 (0.3 of the stock each), CLR per face on the cheeks and the
// groove floor, spline 2x the tongue. CHOSEN here: the shoulders also sit CLR apart (the tip then sits 2*CLR off
// the floor), and the spline rests CLR off board A's floor. MEASURED: nothing. CLR 0.20 is the scrubber's, UNVERIFIED.
// CNC "2": setup 1, board A held with its seam edge upright, two rebates leave the tongue (or one slot, spline mode);
// setup 2, board B the same, one slot. The spline is ripped from THICK flat stock. Every cut runs out both ends,
// so no cut has an inside corner along the bit axis: DOGBONE has nothing to relieve. Slots want two passes.
// Print (PETG): each board standing on its x=0 end (+x), so every layer holds the whole section and the tongue root
// is a wall of roads, not a layer line; no overhang, no bridge. 70 mm tall on a 20 x 40 foot: use a brim.
// Spline flat on its wide face (+z). POSE: tg, A slides -x out along the groove; spline, B pulls off +y.
// The coupon proves the slide fit and the seam closing, not a strength.
STOCK = 20;          // mm board thickness, z; all below follow it (-D STOCK=25.4 is 1 in; under 19.8 the groove < BIT_D)
WIDTH = 2*STOCK;     // mm board width from the seam, y (page 40)
LEN = 3.5*STOCK;     // mm board length along the groove, x (page 70)
TONGUE_T = 0.3*STOCK; // mm tongue (and spline) thickness, z (page 6)
TONGUE_P = 0.3*STOCK; // mm tongue projection past the shoulder, y; the spline is 2x this (page 6)
THICK = TONGUE_T;    // mm flat stock the spline is ripped from
CLR = 0.20;          // mm per face: cheeks, groove floor, shoulders. UNVERIFIED
KIND = "tg";         // tg | spline
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no effect here: every cut is a through slot or rebate (see header)
PART = "all";        // board_a | board_b | spline (KIND="spline" only) | all | none
POSE = 0;            // 0 = assembled; 1 = tg: A slid LEN+2 along -x; spline: B pulled TONGUE_P+2 along +y
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tongue_groove_spline(stock=STOCK, width=WIDTH, len=LEN, tongue_t=TONGUE_T, tongue_p=TONGUE_P,
        thick=THICK, clr=CLR, kind=KIND, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    tg = kind == "tg";
    T = stock;  W = width;  L = len;
    groove_h = tongue_t + 2*clr;       // groove across z
    groove_d = tongue_p + clr;         // groove depth from its board's seam face
    cheek = (T - groove_h)/2;          // wood each side of the groove
    tz = (T - tongue_t)/2;             // tongue (spline) underside
    back = W - groove_d;               // wood behind the groove
    by = clr;                          // board B's seam face
    slide = L + 2;                     // tg travel: clear of the groove
    pull = tongue_p + 2;               // spline travel: B's cheeks clear of the spline tip
    assert(POSE >= 0 && POSE <= 1);
    assert(kind == "tg" || kind == "spline", "KIND is tg or spline");
    assert(cheek >= 2 && back >= 2, "groove leaves a wall under 2 mm");
    assert(tongue_t > 0 && tongue_p > 0);
    assert(groove_h >= bit_d, "groove narrower than the bit");
    assert(tg || abs(thick - tongue_t) < 1e-9, "spline stock must equal the tongue thickness");

    // One grooved board, seam face at y=0, body on +y.
    module grooved() difference() {
        cube([L, W, T]);
        translate([-EPS, -EPS, cheek]) cube([L + 2*EPS, groove_d + EPS, groove_h]);
    }
    module board_a() translate([tg ? -slide*POSE : 0, 0, 0])
        if (tg) {
            translate([0, -W, 0]) cube([L, W, T]);
            translate([0, -EPS, tz]) cube([L, tongue_p + EPS, tongue_t]);
        } else mirror([0, 1, 0]) grooved();
    module board_b() translate([0, by + (tg ? 0 : pull*POSE), 0]) grooved();
    module spline() translate([0, -tongue_p, tz]) cube([L, 2*tongue_p, tongue_t]);

    if (PART == "board_a" || PART == "all") board_a();
    if (PART == "board_b" || PART == "all") board_b();
    if (!tg && (PART == "spline" || PART == "all")) spline();

    // Analytic volumes: stock less its cuts.
    v_groove = L*(W*T - groove_d*groove_h);
    v_a = tg ? L*(W*T + tongue_p*tongue_t) : v_groove;
    v_spline = L*2*tongue_p*tongue_t;
    if (EMIT) echo("MANIFEST", tg
        ? str("{\"parts\":[\"board_a\",\"board_b\"],\"bear\":[[\"board_a\",\"board_b\"]],",
              "\"moves\":[\"board_a\"],\"stays\":[\"board_b\"],",
              "\"print\":{\"board_a\":\"+x\",\"board_b\":\"+x\"},\"bought\":[],\"clr\":", clr,
              ",\"analytic\":{\"board_a\":", v_a, ",\"board_b\":", v_groove, "}}")
        : str("{\"parts\":[\"board_a\",\"board_b\",\"spline\"],",
              "\"bear\":[[\"board_a\",\"board_b\"],[\"board_a\",\"spline\"],[\"board_b\",\"spline\"]],",
              "\"moves\":[\"board_b\"],\"stays\":[\"board_a\",\"spline\"],",
              "\"print\":{\"board_a\":\"+x\",\"board_b\":\"+x\",\"spline\":\"+z\"},\"bought\":[],\"clr\":", clr,
              ",\"analytic\":{\"board_a\":", v_a, ",\"board_b\":", v_groove, ",\"spline\":", v_spline, "}}"));
    if (EMIT) echo("DERIVED", str("kind=", kind, " stock=", T, "x", W, "x", L, " tongue=", tongue_t, "x", tongue_p,
        " groove=", groove_h, "x", groove_d, " cheek=", cheek, " back=", back, " shoulder_gap=", clr,
        " tip_gap=", tg ? groove_d + by - tongue_p : clr, "/", 2*clr,
        " engagement=", tg ? tongue_p : 2*tongue_p, " glue_area=", (tg ? 2 : 4)*L*tongue_p,
        " travel=", tg ? slide*POSE : pull*POSE, " of ", tg ? slide : pull, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", T, "}"));
}
tongue_groove_spline(EMIT=true);
