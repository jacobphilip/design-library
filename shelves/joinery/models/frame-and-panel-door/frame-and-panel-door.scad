// A2-26 frame and panel, cope-free: groove and stub tenon, floating panel. A 1:2 printed door. mm. 2026-10-20.
// Door upright in XZ, front y=0, back y=T (as web/model.js). Two grooved stiles, two rails whose stub tenons fill
// the stile grooves, and a back-rabbeted panel whose tongue floats FLOAT short of every groove floor.
// Load: hanging weight -z, carried by the glued tenon cheeks into the hinge-side stile; the through groove has no
// end face to stop rail slip. The panel is never glued; it only rides in the grooves. No library: cube() only.
// From web/model.js (full size, house choices and WM Spring 2004 / Popular Woodworking): 300 x 380, T 19.05,
// frame widths 57.15, groove 6.35 x 9.525, panel 12.7, float 3.175. All follow SCALE; CLR does not scale.
// CHOICE: the panel front is flat at the tongue's relieved face (G0 + CLR) instead of 0.20 proud of it there,
// so it prints face down with no ledge; the field is 0.20 thinner than PANEL_T. MEASURED: nothing. CLR UNVERIFIED.
// CNC "2". Setup A, member on its edge / panel back up: the through grooves (a GW bit, one pass; 6.35 at full
// size) and the panel's back rabbet (BIT_D). Setup B, rail end held upright: both tenon cheeks. Every cut runs
// out through an end or an edge, so there is no inside vertical corner and DOGBONE changes nothing here.
// Print (PETG): stiles on their outer edge, groove up (+x left, -x right); rails on their outer edge, groove up,
// tenon fins standing (+z bottom, -z top); panel front face down (+y). No bridge, no overhang on any part.
// The 190 mm stiles lie along the plate. The coupon proves assembly, the fits and the float, not a door's strength.
SCALE = 0.5;               // 1:2 by default; -D SCALE=1 is the full-size pine door
W = 300*SCALE;             // mm door width, x
H = 380*SCALE;             // mm door height, z
T = 19.05*SCALE;           // mm frame stock thickness, y
SW = 57.15*SCALE;          // mm stile width
RW = 57.15*SCALE;          // mm rail width
GW = 6.35*SCALE;           // mm groove width (1/4 in at full size)
GD = 9.525*SCALE;          // mm groove depth (3/8 in at full size)
PANEL_T = 12.7*SCALE;      // mm panel stock thickness, back flush with the frame
FLOAT = 3.175*SCALE;       // mm panel tongue short of each groove floor (1/8 in at full size); wood movement, scales
CLR = 0.20;                // mm per face: tenon cheeks, shoulders, panel tongue and field edges, UNVERIFIED
GAP = 24*SCALE;            // mm explode spacing between stages (page 24 at full size)
BIT_D = 6.35;              // mm router bit for cheeks and rabbet (1/4 in)
DOGBONE = true;            // kept for the CNC convention; no inside vertical corner exists to relieve
PART = "all";              // left_stile | right_stile | bottom_rail | top_rail | panel | all | none
POSE = 0;                  // 0 = assembled; 1 = exploded +x in three stages: right stile, panel, rails

// Composition API: explicit arguments; every derived value is local.
module frame_and_panel_door(w=W, h=H, t=T, sw=SW, rw=RW, gw=GW, gd=GD, panel_t=PANEL_T, float=FLOAT,
        clr=CLR, gap=GAP, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    g0 = (t - gw)/2;  g1 = g0 + gw;            // groove walls, y
    tongue = gw - 2*clr;                       // tenon and panel tongue thickness
    tenon_l = gd - clr;  tenon_w = rw - gd;    // stub tenon length (x) and width (z)
    x0 = sw + clr;  x1 = w - sw - clr;         // rail shoulders
    z0 = rw + clr;  z1 = h - rw - clr;         // panel field edges, z
    px = sw - gd + float;  pz = rw - gd + float;   // panel outline
    fy = g0 + clr;                             // panel front face = tongue front face
    engagement = tenon_l - clr;
    panel_move = w - sw - px + gap;  rail_move = gd + gap;
    stile_move = panel_move + rail_move + gap;
    st = function(k) min(1, max(0, 3*POSE - k));
    assert(POSE >= 0 && POSE <= 1);
    assert(tongue >= 1.2 && g0 >= 1.2, "tongue or groove wall under three 0.4 mm lines");
    assert(t - panel_t <= fy && t - fy > tongue, "panel field must reach the tongue face");
    assert(float > clr && tenon_w > 0 && sw - gd >= 3 && rw - gd >= 3, "frame proportions incoherent");
    assert(x1 > x0 + 2*tenon_l && z1 > z0, "door too small for its frame");

    // Stile: full section less a through groove in its inner edge.
    module stile_body(right) translate([right ? w - sw : 0, 0, 0]) difference() {
        cube([sw, t, h]);
        translate([right ? -1 : sw - gd, g0, -1]) cube([gd + 1, gw, h + 2]);
    }
    // Rail: full section between the shoulders less a through groove in its inner edge, plus two stub tenons.
    module rail_body(top) {
        z = top ? h - rw : 0;  gz = top ? z - 1 : z + tenon_w;  core = top ? z + gd : z;
        difference() {
            translate([x0, 0, z]) cube([x1 - x0, t, rw]);
            translate([x0 - 1, g0, gz]) cube([x1 - x0 + 2, gw, gd + 1]);
        }
        for (xa = [x0 - tenon_l, x1]) translate([xa, fy, core]) cube([tenon_l, tongue, tenon_w]);
    }
    // Panel: tongue plate over the whole outline, field over the inside, both from the flat front face.
    module panel_body() {
        translate([px, fy, pz]) cube([w - 2*px, tongue, h - 2*pz]);
        translate([x0, fy, z0]) cube([x1 - x0, t - fy, z1 - z0]);
    }

    if (PART == "left_stile" || PART == "all") stile_body(false);
    if (PART == "right_stile" || PART == "all") translate([stile_move*st(0), 0, 0]) stile_body(true);
    if (PART == "panel" || PART == "all") translate([panel_move*st(1), 0, 0]) panel_body();
    if (PART == "bottom_rail" || PART == "all") translate([rail_move*st(2), 0, 0]) rail_body(false);
    if (PART == "top_rail" || PART == "all") translate([rail_move*st(2), 0, 0]) rail_body(true);

    // Analytic volumes: stock less its cuts.
    v_stile = h*(sw*t - gd*gw);
    v_rail = (x1 - x0)*(rw*t - gd*gw) + 2*tenon_l*tongue*tenon_w;
    v_panel = (w - 2*px)*(h - 2*pz)*tongue + (x1 - x0)*(z1 - z0)*(t - fy - tongue);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"left_stile\",\"right_stile\",\"bottom_rail\",\"top_rail\",\"panel\"],",
        "\"bear\":[[\"bottom_rail\",\"left_stile\"],[\"top_rail\",\"left_stile\"],[\"bottom_rail\",\"right_stile\"],",
        "[\"top_rail\",\"right_stile\"],[\"panel\",\"bottom_rail\"],[\"panel\",\"top_rail\"],",
        "[\"panel\",\"left_stile\"],[\"panel\",\"right_stile\"]],",
        "\"moves\":[\"right_stile\",\"panel\",\"bottom_rail\",\"top_rail\"],\"stays\":[\"left_stile\"],",
        "\"print\":{\"left_stile\":\"+x\",\"right_stile\":\"-x\",\"bottom_rail\":\"+z\",\"top_rail\":\"-z\",\"panel\":\"+y\"},",
        "\"bought\":[],\"clr\":", clr, ",\"analytic\":{\"left_stile\":", v_stile, ",\"right_stile\":", v_stile,
        ",\"bottom_rail\":", v_rail, ",\"top_rail\":", v_rail, ",\"panel\":", v_panel, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", SCALE, " door=", w, "x", h, "x", t, " groove=", gw, "x", gd,
        " walls=", g0, " tongue=", tongue, " tenon=", tenon_l, "x", tenon_w, " engagement=", engagement,
        " tip_gap=", gd - engagement, " float=", px - (sw - gd), "/", pz - (rw - gd), " field=", t - fy,
        " panel=", w - 2*px, "x", h - 2*pz, " glue_area=", 2*engagement*tenon_w,
        " travel=", stile_move, "/", panel_move, "/", rail_move, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
frame_and_panel_door(EMIT=true);
