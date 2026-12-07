// A10-49 spaced plank pair, a single plank (the main tie) run into the space and bolted through all three. mm. 2026-10-20.
// Shawver 1904 p. 7-9: a post of two 2x8 planks held 2 in apart, a filler block in the space below the tie, the 2x8
// tie in the space above it, two bolts through plank, tie and plank. Frame (web/model.js): planks in yz, space along x,
// tie running +y. Load: the tie's pull (+y) and the post's load (-z) pass through the two bolts in double shear; the
// bolt heads and nuts clamp the planks onto the tie's cheeks, so friction there carries it before the bolts bear.
// From web/model.js: plank 2 in thick, 8 in wide, space 2 in, tie top 4 in below the post head, bolts at y = w/2 and
// 0.28 w / 0.72 w up the tie. Scale 1:4 (grade); STOCK = the plank's 2 in. CHOSEN: post cut to 16 in (page 24) and tie to
// 16 in (page 22) to keep the coupon near 100 mm. Bolts are the grade's M2 and do not scale (the page's 1/2 in at 1:4
// would be ~M3: -D BOLT_D=3 etc.). Bought envelopes: ISO 4762 M2 head, ISO 7089 washers, ISO 4032 nut; length echoed.
// At 1:4 the grip needs an M2x45, past ISO 4762's M2 range: buy M2 threaded rod (DIN 976-1) and a second nut if so.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: tie cheeks to planks, tie to filler, filler to planks, bores.
// POSE 0 bolted; 0-0.5 bolts out -x and nuts off +x; 0.5-1 the tie slides out of the space +y. Planks and filler stay.
// CNC "1": every piece is a plain board profiled from one face, the bores drilled from that face (co-drilled through
// all three in wood). No pocket, slot or notch, so there is no inside corner and DOGBONE changes no cut.
// Print (PETG): all four parts flat on a broad face, layers along +x, bores vertical; no bridge or overhang. Bolting
// squeezes the planks in by CLR each side onto the tie: snug the nuts, don't crack the layers.
STOCK = 12.7;          // mm plank thickness, 2 in at 1:4 (-D STOCK=50.8 is the full-size 2x8, with -D BOLT_D=12.7)
PLANK_W = 4*STOCK;     // mm plank and tie width, 8 in (page)
SPACE = STOCK;         // mm space between the post planks, 2 in = one plank (page)
POST_H = 8*STOCK;      // mm post planks, cut at 16 in (CHOSEN; page 24 in)
TIE_UNDER = 2*STOCK;   // mm post head above the tie's top, 4 in (page)
TIE_L = 8*STOCK;       // mm tie length along y, 16 in (CHOSEN; page 22 in)
BOLT_Z = [0.28, 0.72]; // fractions of PLANK_W up the tie for the two bolts (page)
BOLT_D = 2;            // mm bolt shank, M2 (grade); does not scale
HEAD_D = 3.8;          // mm ISO 4762 M2 head diameter
HEAD_H = 2;            // mm ISO 4762 M2 head height
WASH_D = 5;            // mm ISO 7089 M2 washer outside diameter
WASH_T = 0.3;          // mm ISO 7089 M2 washer thickness
NUT_S = 4;             // mm ISO 4032 M2 nut across flats
NUT_M = 1.6;           // mm ISO 4032 M2 nut height
PROTRUDE = 0.8;        // mm thread past the nut, two 0.4 mm pitches (CHOSEN)
CLR = 0.20;            // mm per face: tie and filler to planks, tie to filler, bore to bolt; UNVERIFIED
DRAW_CLR = 0.05;       // mm a bought envelope is drawn under nominal where it seats on a printed face
BIT_D = 6.35;          // mm router bit; outside profiles only
DOGBONE = true;        // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";          // plank_a | plank_b | filler | tie | bolt_a | bolt_b | nut_a | nut_b | all | none
POSE = 0;              // 0 = bolted; 0.5 = bolts and nuts off; 1 = tie slid out of the space
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module spaced_plank_pair(stock=STOCK, plank_w=PLANK_W, space=SPACE, post_h=POST_H, tie_under=TIE_UNDER,
        tie_l=TIE_L, bolt_z=BOLT_Z, bolt_d=BOLT_D, head_d=HEAD_D, head_h=HEAD_H, wash_d=WASH_D, wash_t=WASH_T,
        nut_s=NUT_S, nut_m=NUT_M, protrude=PROTRUDE, clr=CLR, draw_clr=DRAW_CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  w = plank_w;  sp = space;
    xa = -sp/2 - t;  xb = sp/2 + t;                     // outer faces of the near (a) and far (b) planks
    zt1 = post_h - tie_under;  zt0 = zt1 - w;           // tie's top and underside
    bore = bolt_d + 2*clr;
    holes = [for (f = bolt_z) [w/2, zt0 + w*f]];        // [y, z] of each bolt
    grip = xb - xa;
    bolt_l = ceil((grip + 2*wash_t + nut_m + protrude)/5)*5;
    tie_t = sp - 2*clr;
    out_b = bolt_l + head_h;                            // bolt and nut travel, enough to clear everything
    tie_out = w + t;                                    // tie travel: out of the space plus one plank
    p1 = min(1, 2*POSE);  p2 = max(0, 2*POSE - 1);
    edge_y = w/2 - bore/2;  edge_z = w*min(bolt_z) - bore/2;
    assert(POSE >= 0 && POSE <= 1);
    assert(zt0 - clr > 2, "no filler under the tie");
    assert(tie_t > 1.2, "tie under three 0.4 mm lines");
    assert(min(edge_y, edge_z) >= 2*bolt_d, "bore under two diameters from an edge");
    assert(wash_d > bore && nut_s > bore, "washer or nut falls into the bore");
    assert(bit_d > 0 && (dogbone == true || dogbone == false));

    module bores() for (h = holes) translate([xa - 1, h[0], h[1]]) rotate([0, 90, 0]) cylinder(d=bore, h=grip + 2);
    module board(x0, x1, y0, y1, z0, z1, drilled) difference() {
        translate([x0, y0, z0]) cube([x1 - x0, y1 - y0, z1 - z0]);
        if (drilled) bores();
    }
    module plank_a() board(xa, -sp/2, 0, w, 0, post_h, true);
    module plank_b() board(sp/2, xb, 0, w, 0, post_h, true);
    module filler() board(-sp/2 + clr, sp/2 - clr, 0, w, 0, zt0 - clr, false);
    module tie() translate([0, tie_out*p2, 0]) board(-sp/2 + clr, sp/2 - clr, clr, tie_l, zt0, zt1, true);
    // Bolt: washer DRAW_CLR off the near plank's face, head on the washer, shank through all three (one body).
    module bolt(h) translate([-out_b*p1, h[0], h[1]]) rotate([0, 90, 0]) {
        xw = xa - draw_clr;                             // washer's seating face
        translate([0, 0, xw - wash_t]) cylinder(d=wash_d - 2*draw_clr, h=wash_t);
        translate([0, 0, xw - wash_t - head_h]) cylinder(d=head_d, h=head_h + EPS);
        translate([0, 0, xw - wash_t - head_h]) cylinder(d=bolt_d - 2*draw_clr, h=head_h + bolt_l);
    }
    // Nut: washer DRAW_CLR off the far plank's face, nut on the washer (one body), bored to the nominal thread.
    module nut(h) translate([out_b*p1, h[0], h[1]]) rotate([0, 90, 0]) difference() {
        xw = xb + draw_clr;                             // washer's seating face
        union() {
            translate([0, 0, xw]) cylinder(d=wash_d - 2*draw_clr, h=wash_t);
            translate([0, 0, xw + wash_t - EPS]) cylinder(d=nut_s/cos(30), h=nut_m + EPS, $fn=6);
        }
        translate([0, 0, xw - 1]) cylinder(d=bolt_d, h=wash_t + nut_m + 2);
    }

    if (PART == "plank_a" || PART == "all") plank_a();
    if (PART == "plank_b" || PART == "all") plank_b();
    if (PART == "filler" || PART == "all") filler();
    if (PART == "tie" || PART == "all") tie();
    if (PART == "bolt_a" || PART == "all") bolt(holes[0]);
    if (PART == "bolt_b" || PART == "all") bolt(holes[1]);
    if (PART == "nut_a" || PART == "all") nut(holes[0]);
    if (PART == "nut_b" || PART == "all") nut(holes[1]);

    a_bore = PI*(bore/2)^2;
    v_plank = t*w*post_h - 2*a_bore*t;
    v_filler = tie_t*w*(zt0 - clr);
    v_tie = tie_t*(tie_l - clr)*w - 2*a_bore*tie_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plank_a\",\"plank_b\",\"filler\",\"tie\",\"bolt_a\",\"bolt_b\",",
        "\"nut_a\",\"nut_b\"],\"bear\":[[\"tie\",\"plank_a\"],[\"tie\",\"plank_b\"],[\"tie\",\"filler\"],",
        "[\"filler\",\"plank_a\"],[\"bolt_a\",\"plank_a\"],[\"bolt_b\",\"plank_a\"],[\"nut_a\",\"plank_b\"],",
        "[\"nut_b\",\"plank_b\"]],\"moves\":[\"tie\",\"bolt_a\",\"bolt_b\",\"nut_a\",\"nut_b\"],",
        "\"stays\":[\"plank_a\",\"plank_b\",\"filler\"],\"clr\":", clr, ",",
        "\"print\":{\"plank_a\":\"+x\",\"plank_b\":\"+x\",\"filler\":\"+x\",\"tie\":\"+x\"},",
        "\"bought\":[\"bolt_a\",\"bolt_b\",\"nut_a\",\"nut_b\"],",
        "\"analytic\":{\"plank_a\":", v_plank, ",\"plank_b\":", v_plank, ",\"filler\":", v_filler,
        ",\"tie\":", v_tie, "}}"));
    if (EMIT) echo("DERIVED", str("scale=1:", 50.8/stock, " stock=", t, " plank_w=", w, " space=", sp,
        " tie_t=", tie_t, " cheek_gap=", clr, " tie_z=", zt0, "..", zt1, " filler_h=", zt0 - clr,
        " tie_in_space=", w - clr, " bolts_yz=", holes, " bore=", bore, " edge_y=", edge_y, " edge_z=", edge_z,
        " grip=", grip, " bolt=M", bolt_d, "x", bolt_l, " washers=2x", wash_t, " seat_gap=", draw_clr, " bolt_out=", out_b,
        " tie_out=", tie_out, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
spaced_plank_pair(EMIT=true);
