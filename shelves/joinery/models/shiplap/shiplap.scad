// A2-02 shiplap: two boards, each rabbeted on opposite faces and opposite edges, the upper lapping the lower. mm.
// Frame (web/model.js): +X the weather face, Z up the wall, Y along the boards. Upper drops -Z onto the lower.
// Load: weather runs -Z down the +X face and drips off the upper board's outer lip, below the seat; the upper's
// weight bears -Z on its inner shoulder over the lower's inner top (the seat). Nothing takes tension across the
// seam: a nail or glue is a separate fastener, not drawn. The step (X), seat and drip (Z) each sit one CLR open.
// From web/model.js: t 20, w 40, len 70, lap 8, rabbet 10, explode 36. Every proportion follows STOCK (the board's
// thickness); CLR does not scale. No library: polygon() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "2", one setup per board, both through rabbets along Y: (1) upper, inner face (x=0) up, rabbet RAB+CLR deep
// on its bottom edge; (2) lower, weather face (+X) up, rabbet t-RAB deep on its top edge. A through rabbet has no
// vertical inside corner, so DOGBONE cuts nothing here (each rabbet's one inside corner runs along Y, square
// from a flat-end bit). Both boards are one XZ profile extruded along Y.
// Print (PETG): upper on its weather face (-x: the lip on the bed), lower on its inner face (+x). Both lie as their
// XZ profile extruded along Y: no overhang, no bridge. A lip under 3 mm peels; keep RAB under t - 3.
// Pine: grain along Y; run the board long or the lip is short grain.
STOCK = 20;          // mm board thickness, X (page 20); every default below is a proportion of it
W = 2*STOCK;         // mm board width up the wall, Z (page 40)
LEN = 3.5*STOCK;     // mm board length, Y (page 70)
LAP = 0.4*STOCK;     // mm overlap: how far the outer lip hangs below the seat (page 8)
RAB = 0.5*STOCK;     // mm rabbet depth into the thickness, from the inner face (page 10)
CLR = 0.20;          // mm per face at the step, seat and drip, UNVERIFIED
LIFT = 1.8*STOCK;    // mm upper board lift at POSE 1 (page explode 36)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // through rabbets: no vertical inside corner, nothing to relieve (kept for the CNC contract)
PART = "all";        // upper | lower | all | none
POSE = 0;            // 0 = upper seated on the lower, 1 = lifted LIFT straight up (+Z)

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module shiplap(stock=STOCK, w=W, len=LEN, lap=LAP, rab=RAB, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    t = stock;
    lip = t - rab - clr;               // upper's outer lip, X
    body = w - lap;                    // each board's full-thickness width, Z
    zA = body + clr;                   // upper's lip bottom (drip); lower's rabbet floor is at body
    seat = zA + lap;                   // upper's inner shoulder; lower's inner top is at w
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(lap > 0 && rab > 0 && rab + clr < t && lap < w, "lap and rabbet must leave wood");
    assert(min(lip, rab, body) >= 1.2, "a lip or body is under three 0.4 mm lines");
    assert(lift > lap + clr, "LIFT does not clear the lip");

    // Each board is one XZ profile extruded along Y, so no two solids meet in a union.
    module board(pts) rotate([90, 0, 0]) linear_extrude(len, center=true) polygon(pts);
    module upper() translate([0, 0, up])
        board([[0, seat], [rab + clr, seat], [rab + clr, zA], [t, zA], [t, seat + body], [0, seat + body]]);
    module lower() board([[0, 0], [t, 0], [t, body], [rab, body], [rab, w], [0, w]]);
    if (PART == "upper" || PART == "all") upper();
    if (PART == "lower" || PART == "all") lower();

    // Analytic volumes: section area times length.
    v_upper = (t*body + lip*lap)*len;
    v_lower = (t*body + rab*lap)*len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"upper\",\"lower\"],\"bear\":[[\"upper\",\"lower\"]],",
        "\"moves\":[\"upper\"],\"stays\":[\"lower\"],",
        "\"print\":{\"upper\":\"-x\",\"lower\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"upper\":", v_upper, ",\"lower\":", v_lower, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " w=", w, " len=", len, " lap=", lap, " rabbet=", rab,
        " lip=", lip, " in ", t - rab, " body=", body, " step_gap=", clr, " seat_gap=", clr, " drip_gap=", clr,
        " total_height=", seat + body, " bearing_area=", (lap + rab)*len, " lift=", up, " of ", lift,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
shiplap(EMIT=true);
