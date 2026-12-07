// A1-12 dowel / peg (page also A2-10): edge board into a face board on two blind glue-line dowels. mm. 2026-10-20.
// Load: the edge board bears -X on the face board's +X face (the stopping face, across the glue line);
// shear in Y and Z crosses the two dowels; two dowels stop it turning. Not drawbored: a pull is glue only.
// From web/model.js: face 20x60x60, edge 20x60x50 at z 20, dowels D8x30 at 1/3 and 2/3 of the depth,
// embed (L - gap)/2, holes D+2*CLR and CLR deeper than the embed. Every length is a ratio of STOCK.
// Holes are drawn circumscribed on the dowel's polygon, so no facet comes closer than CLR (my choice).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bores, hole floors, glue line). No library: cube()
// and cylinder() only. POSE slides the edge board +X off the dowels by OPEN; the dowels stay in the face.
// CNC "2": setup 1, face board flat, broad +X face up: profile, then bore both holes (the bit helixes the
// D+2*CLR bore). Setup 2, edge board held on end, -X end up in a fixture: bore both holes in its edge.
// The bores are round, so DOGBONE cuts nothing. In wood the dowels are bought 8 mm fluted dowels.
// Print (PETG): face board +X face up (+x) and edge board -X end up (-x), so every hole is a pocket
// open to the top, not a tunnel. Dowels stand on end (+x) so their section prints round; the page
// would lay them down for in-plane shear, but that prints them oval with a sagging underside.
// Watch elephant foot on the dowels' bed end, and a back wall under 3 mm (BACK_A in DERIVED).
STOCK = 20;            // mm board thickness; every default below is a ratio of it (-D STOCK=19.05 is 3/4 in)
FACE_W = 3*STOCK;      // mm depth of both boards, y (page 60)
FACE_H = 3*STOCK;      // mm face board height, z (page 60)
SHELF_L = 2.5*STOCK;   // mm edge board length, x (page 50)
SHELF_Z = STOCK;       // mm edge board underside above the face board's bottom (page 20)
DOWEL_D = 0.4*STOCK;   // mm dowel diameter (page and grade 8)
DOWEL_L = 1.5*STOCK;   // mm dowel length (page 30)
CLR = 0.20;            // mm clearance per face: bore, hole floor and glue line, UNVERIFIED
OPEN = 2*STOCK;        // mm edge board travel off the dowels at POSE 1 (page open slider max 40)
BIT_D = 6.35;          // mm router bit; must be under the bore to helix it
DOGBONE = true;        // round bores have no inside corner, so this changes no cut
FN = 48;               // facets on every round
PART = "all";          // face | edge | dowel_a | dowel_b | all | none
POSE = 0;              // 0 = assembled, every fitted face CLR apart; 1 = edge board withdrawn OPEN
EPS = 0.01;            // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dowel_joint(stock=STOCK, face_w=FACE_W, face_h=FACE_H, shelf_l=SHELF_L, shelf_z=SHELF_Z,
        dowel_d=DOWEL_D, dowel_l=DOWEL_L, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, fn=FN,
        PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  shelf_t = stock;
    gap = clr;                                    // glue line, face to edge board
    r = dowel_d/2;
    hole_r = r + clr;                             // across the flats of the bore polygon
    hole_rc = hole_r/cos(180/fn);                 // its vertex radius: circumscribed
    embed = (dowel_l - gap)/2;                    // dowel length in each board
    hole_d = embed + clr;                         // each hole's depth
    zc = shelf_z + shelf_t/2;                     // dowel axis height
    ys = [face_w/3, 2*face_w/3];                  // dowel axes in y
    back_a = t - hole_d;                          // face board left behind its holes
    back_b = shelf_l - hole_d;                    // edge board beyond its holes
    cheek = (shelf_t - 2*hole_r)/2;               // edge board wall above and below a bore
    land = ys[0] - hole_r;                        // wall from a bore to the board's side
    x0 = t - embed;                               // dowel's -X end
    xb = t + gap;                                 // edge board's -X face, at rest
    pull = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(clr >= 0 && embed > 0, "dowel shorter than the glue line");
    assert(back_a >= 1.2, "face board back wall under three 0.4 mm lines: the bore blows out");
    assert(back_b >= 1.2 && cheek >= 1.2 && land >= 1.2, "an edge board wall is under three 0.4 mm lines");
    assert(ys[1] - ys[0] - 2*hole_r >= 1.2, "the two bores run together");
    assert(shelf_z >= 0 && shelf_z + shelf_t <= face_h, "edge board leaves the face board");
    assert(open >= embed + clr, "OPEN does not clear the dowels");
    assert(bit_d > 0 && bit_d < 2*hole_r, "router bit must be under the bore to cut it");
    assert(dogbone == true || dogbone == false);

    module bores(x, depth) for (y = ys) translate([x, y, zc]) rotate([0, 90, 0])
        cylinder(r=hole_rc, h=depth, $fn=fn);
    module face_board() difference() {
        cube([t, face_w, face_h]);
        bores(t - hole_d, hole_d + EPS);
    }
    module edge_board() translate([pull, 0, 0]) difference() {
        translate([xb, 0, shelf_z]) cube([shelf_l, face_w, shelf_t]);
        bores(xb - EPS, hole_d + EPS);
    }
    module dowel(y) translate([x0, y, zc]) rotate([0, 90, 0]) cylinder(r=r, h=dowel_l, $fn=fn);

    if (PART == "face" || PART == "all") face_board();
    if (PART == "edge" || PART == "all") edge_board();
    if (PART == "dowel_a" || PART == "all") dowel(ys[0]);
    if (PART == "dowel_b" || PART == "all") dowel(ys[1]);

    // Analytic volumes: polygon areas, inscribed dowel and circumscribed bore.
    a_dowel = fn/2*r*r*sin(360/fn);
    a_hole = fn*hole_r*hole_r*tan(180/fn);
    v_face = t*face_w*face_h - 2*a_hole*hole_d;
    v_edge = shelf_l*face_w*shelf_t - 2*a_hole*hole_d;
    v_dowel = a_dowel*dowel_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"face\",\"edge\",\"dowel_a\",\"dowel_b\"],",
        "\"bear\":[[\"face\",\"edge\"],[\"dowel_a\",\"face\"],[\"dowel_a\",\"edge\"],",
        "[\"dowel_b\",\"face\"],[\"dowel_b\",\"edge\"]],",
        "\"moves\":[\"edge\"],\"stays\":[\"face\",\"dowel_a\",\"dowel_b\"],",
        "\"print\":{\"face\":\"+x\",\"edge\":\"-x\",\"dowel_a\":\"+x\",\"dowel_b\":\"+x\"},\"bought\":[],",
        "\"clr\":", clr, ",\"analytic\":{\"face\":", v_face, ",\"edge\":", v_edge,
        ",\"dowel_a\":", v_dowel, ",\"dowel_b\":", v_dowel, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " dowel=", dowel_d, "x", dowel_l, " bore=", 2*hole_r,
        " embed=", embed, " hole_depth=", hole_d, " glue_line=", gap, " floor_gap=", hole_d - embed,
        " back_a=", back_a, " back_b=", back_b, " cheek=", cheek, " side_land=", land,
        " dowel_y=", ys, " dowel_z=", zc, " glue_mm2_per_dowel=", PI*dowel_d*dowel_l,
        " open=", open, " pull=", pull, " thin=", (back_a < 3 || cheek < 3) ? 1 : 0,
        " dogbone_corners=0 dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
dowel_joint(EMIT=true);
