// L2-19 rigid hook on a flexure island (Makita / DeWalt / Milwaukee slide pack). mm. 2026-10-20.
// Two printed parts: housing (C-channel wall: web with two through-slots joined across the free end, +z returns,
// and the island with its integral rigid hook, one body) and keeper (rib on a deck). Load: the keeper pulls +X;
// its rib's +X face bears on the hook's vertical -X shoulder. The island carries that as tension to its root.
// Press the island -z: it turns about its root edge as a CHORD (the page's own approximation of a bending
// beam), and the rigid hook drops clear under the rib. Keeper withdrawal and the page's view-only Open are not
// modelled. Geometry and defaults are web/model.js's P, derive() and pieces(), 2026-10-18; its root z=12 offset
// is dropped (web underside here is z=0). CHOSEN here, not on the page: the rib runs up into a deck that rests
// on the return tops, CLR above them, so the keeper is carried and guided, not floating; DECK_T is a choice.
// No library: cube(), hull() and polygon() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (shoulder
// running gap, each slot face, deck on returns). Force, return click and fatigue are not modelled (page agrees).
// root_strain_est in DERIVED is the beam formula 3*t*d/(2*L^2) on the chord tip drop, an estimate only: full
// stroke (~3 %) is past PETG yield; release needs POSE ~ overlap_at, so do not press past it in use.
// Print (PETG): housing web down (+z), island in the bed plane, hook and returns grow up, no overhang. Keeper
// upside down (-z), deck on the bed. Watch the island root for layer cracks; the tip swings below the web, so
// hold the coupon off the bench.
LEN = 34;            // mm island length, root to free end
W = 14;              // mm island width (y)
T = 2;               // mm web and island thickness
FRAME = 6;           // mm frame web width around the slots, and return height and width
SLOT = 3;            // mm nominal slot width; each slot is SLOT + 2*CLR
HOOK_X = 24;         // mm hook shoulder from the island root
HOOK_L = 8;          // mm hook length along x
HOOK_W = 8;          // mm hook width (y)
HOOK_H = 6;          // mm hook height above the island
CREST = 2;           // mm flat land on the hook top, from the shoulder
RAMP_TOE = 1;        // mm height of the entry ramp's toe above the island
KEEPER_L = 8;        // mm keeper rib length along x
KEEPER_Z = 3;        // mm rib underside above the web underside
DECK_T = 2;          // mm keeper deck thickness, CHOSEN (not on the page)
ANGLE = 20;          // deg island chord angle at full stroke (page range 18..24)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PART = "all";        // housing | keeper | all | none
POSE = 0;            // 0 island relaxed, hook engaged; 1 island pressed ANGLE, hook clear

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module flexure_island_hook(len=LEN, w=W, t=T, frame=FRAME, slot=SLOT, hook_x=HOOK_X, hook_l=HOOK_L,
        hook_w=HOOK_W, hook_h=HOOK_H, crest=CREST, ramp_toe=RAMP_TOE, keeper_l=KEEPER_L, keeper_z=KEEPER_Z,
        deck_t=DECK_T, angle=ANGLE, clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    theta = angle * POSE;                                          // deg, tip down
    top = t + hook_h;                                              // hook land above the web underside
    g = slot + 2 * c;                                              // slot width as cut
    e = len + g;                                                   // end strip's inner face
    hw = w / 2;
    o = hw + g + frame;                                            // housing half width
    yi = o - frame;                                                // slot's outer face: webs, returns, end strip
    rt = t + frame;                                                // return top
    r = sqrt(hook_x * hook_x + top * top);
    overlap_at = (atan2(top, hook_x) - asin(keeper_z / r)) / angle;
    hook_top = top * cos(theta) - hook_x * sin(theta);
    hook_top_1 = top * cos(angle) - hook_x * sin(angle);
    keeper_x = hook_x - c - keeper_l;
    keeper_w = hook_w + 2 * c;
    deck_z = rt + c;                                               // deck underside
    engagement = max(0, min(hook_top, deck_z) - keeper_z);
    tip_drop = len * sin(theta);
    strain = 3 * t * len * sin(angle) / (2 * len * len);
    assert(POSE >= 0 && POSE <= 1);
    assert(keeper_z > t, "rib would sit on the island");
    assert(overlap_at > 0 && overlap_at < 1, "the hook never clears the rib at full stroke");
    assert(keeper_x > 0, "rib runs past the island root");

    // Island and hook as XZ sections extruded in y; the hook section runs down into the island.
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    module housing() union() {
        translate([-frame, -o, 0]) cube([frame, 2 * o, t]);                         // root strip
        for (y = [yi, -o]) translate([0, y, 0]) cube([e + frame, frame, t]);        // side webs
        translate([e, -yi, 0]) cube([frame, 2 * yi, t]);                            // end strip
        for (y = [yi, -o]) translate([-frame, y, t]) cube([e + 2 * frame, frame, frame]);   // side returns
        translate([-frame, -yi, t]) cube([frame, 2 * yi, frame]);                   // root return
        // Root: a wedge from the strip's end face to the turned island's, so they share volume, not an edge.
        hull() {
            translate([-0.01, -hw, 0]) cube([0.01, w, t]);
            rotate([0, theta, 0]) translate([0, -hw, 0]) cube([0.01, w, t]);
        }
        rotate([0, theta, 0]) {
            xz(w) polygon([[0, 0], [len, 0], [len, t], [0, t]]);                   // island
            xz(hook_w) polygon([[hook_x, 0], [hook_x + hook_l, 0], [hook_x + hook_l, t + ramp_toe],
                [hook_x + crest, top], [hook_x, top]]);                             // rigid hook
        }
    }
    // Keeper: one YZ section (deck on the returns, rib hanging to KEEPER_Z) extruded along x.
    module keeper() translate([keeper_x, 0, 0]) rotate([90, 0, 90]) linear_extrude(keeper_l)
        polygon([[-keeper_w / 2, keeper_z], [keeper_w / 2, keeper_z], [keeper_w / 2, deck_z], [o, deck_z],
            [o, deck_z + deck_t], [-o, deck_z + deck_t], [-o, deck_z], [-keeper_w / 2, deck_z]]);
    if (PART == "housing" || PART == "all") housing();
    if (PART == "keeper" || PART == "all") keeper();

    // Analytic volumes at rest, by hand.
    v_housing = t * ((e + 2 * frame) * 2 * o - e * (w + 2 * g) + len * w)
        + 2 * (e + 2 * frame) * frame * frame + frame * (2 * o - 2 * frame) * frame
        + hook_w * (crest * hook_h + (hook_l - crest) * (hook_h + ramp_toe) / 2);
    v_keeper = keeper_l * (2 * o * deck_t + keeper_w * (deck_z - keeper_z));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"keeper\"],\"bear\":[[\"housing\",\"keeper\"]],",
        "\"moves\":[\"housing\"],\"stays\":[\"keeper\"],\"print\":{\"housing\":\"+z\",\"keeper\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"housing\":", v_housing, ",\"keeper\":", v_keeper, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " slot_cut=", g, " end=", e, " outer=", 2 * o,
        " theta_deg=", theta, " overlap_at=", overlap_at, " click_at=none hook_top=", hook_top,
        " release_margin=", keeper_z - hook_top, " release_margin_full=", keeper_z - hook_top_1,
        " engagement=", engagement, " shoulder_gap=", c, " deck_gap=", c, " keeper_x=", keeper_x,
        " keeper_w=", keeper_w, " tip_drop=", tip_drop, " root_strain_est_full=", strain,
        " fit_verified=0 force_modelled=0"));
}
flexure_island_hook(EMIT=true);
