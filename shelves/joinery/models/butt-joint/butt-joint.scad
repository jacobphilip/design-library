// A1-01 / A2-01 butt joint, the joinery control. mm. 2026-10-19.
// Load: compression +X of the end block into the face block. Stopping face: the face
// block's -X face. No tension, shear or racking. End-grain glue is the only hold, and
// the page says it is weak. No library: cube() only.
// From web/model.js: section 20, lengths 60, glue line clr, end centred on the face in Y,
// both bottoms at z=0. Lengths are 3*STOCK so that ratio scales. CLR does not scale.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. OPEN 40 is the page's view slider.
// POSE withdraws the end along -X only; the page's open also slides the face, view-only.
// CNC "1": one setup, top face, square profile. No inside corner, so DOGBONE cuts nothing.
// Print (PETG): both on a long face (+z) so each glue face is a wall. Elephant foot sits
// on the bed face, not the glue face. The coupon shows area, not glue strength.
STOCK = 20;          // mm square section of both blocks; coupon (-D STOCK=38.1 is a nominal 2x2)
LEN_A = 3*STOCK;     // mm end-grain block along x (page 60 at STOCK 20)
LEN_B = 3*STOCK;     // mm face-grain block along y (page 60 at STOCK 20)
CLR = 0.20;          // mm glue line between the end and the face, per face, UNVERIFIED
OPEN = 40;           // mm the end block withdraws along -X at POSE 1 (page open slider)
BIT_D = 6.35;        // mm router bit; outside profile only, no inside corner
DOGBONE = true;      // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";        // end | face | all | none
POSE = 0;            // 0 = assembled, glue line = CLR; 1 = end withdrawn OPEN

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module butt_joint(stock=STOCK, len_a=LEN_A, len_b=LEN_B, clr=CLR, open=OPEN, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    gap = clr;                                   // glue line; the faces never meet closer
    y_a = (len_b - stock) / 2;                   // end centred on the face block, as the page
    x_b = len_a + gap;                           // face block's -X face
    pull = open * POSE;                          // end withdraws -X; the face is the datum
    glue = stock * stock;                       // end-grain area that meets the face
    side = y_a;                                  // face left proud of the end, each side, in Y
    corners = 0;                                 // square profile: no inside vertical corner
    assert(POSE >= 0 && POSE <= 1);
    assert(stock > 0 && len_a > 0 && len_b >= stock, "face block shorter than the end's section");
    assert(gap >= 0, "glue line must not close through the face");
    assert(bit_d > 0, "router bit must have a diameter");
    assert(dogbone == true || dogbone == false);

    module end_block() translate([-pull, y_a, 0]) cube([len_a, stock, stock]);
    module face_block() translate([x_b, 0, 0]) cube([stock, len_b, stock]);
    if (PART == "end" || PART == "all") end_block();
    if (PART == "face" || PART == "all") face_block();

    v_end = len_a * stock * stock;
    v_face = stock * len_b * stock;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"end\",\"face\"],\"bear\":[[\"end\",\"face\"]],",
        "\"moves\":[\"end\"],\"stays\":[\"face\"],",
        "\"print\":{\"end\":\"+z\",\"face\":\"+z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"end\":", v_end, ",\"face\":", v_face, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len_a=", len_a, " len_b=", len_b,
        " glue_line=", gap, " glue_mm2=", glue, " y_a=", y_a, " x_b=", x_b, " side_land=", side,
        " pull=", pull, " open=", open, " engagement=0", " dogbone_corners=", corners,
        " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
butt_joint(EMIT=true);
