// C1-02 dry tongue-and-groove lid, Hammond 1554 class, closed box. mm. 2026-10-19.
// Load: a closing push (-Z) lands the lid plate on the outer-rim stops; those stop tops carry it.
// Pressure lifts the lid (+Z). Tongue and groove never touch, so splash stays a three-turn bypass:
// down the outer flank, under the tongue, up the inner flank. No elastomer and no contact seal.
// No library: cube() only. web/model.js is the +Y section of this box; its leak-path tube is not a part.
// MEASURED: nothing. 32 x 24 cavity, height 12, tongue 2, depth 4, lid 2, lift 14, wall 1.8, skin 1.2,
// stop 2 are the page's choices. Four stops, one centered on each outer wall, are a choice so the lid
// sits level and both 0.20 mm passages stay open. CLR 0.20 per face is UNVERIFIED.
// Print PETG, W04 (0.4 nozzle, 4 x 0.45 roads = 1.8 wall): body floor down (+z), lid top down (-z).
// Watch groove-corner strings, and that the 0.20 mm stop layer forms or the tongue will bottom out.
IX = 16;             // mm half cavity width (x); full cavity is 32
IY = 12;             // mm half cavity depth (y); full cavity is 24
HEIGHT = 12;         // mm body, floor bottom to rim top
TONGUE = 2;          // mm tongue width
DEPTH = 4;           // mm groove depth, and the tongue's drop below the lid plate
LID = 2;             // mm lid plate thickness
LIFT = 14;           // mm extra rise after the tongue has cleared the groove
WALL = 1.8;          // mm rim wall beside the groove (4 x 0.45 roads on a 0.4 nozzle)
SKIN = 1.2;          // mm floor thickness
STOP = 2;            // mm stop length along the rim; stop height is CLR
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PART = "all";        // body | lid | all | none
POSE = 0;            // 0 seated (page Close 1); 0.4 tongue just clear; 1 raised LIFT+DEPTH

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tongue_groove_lid(ix=IX, iy=IY, height=HEIGHT, tongue=TONGUE, depth=DEPTH, lid=LID, lift=LIFT,
        wall=WALL, skin=SKIN, stop=STOP, clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    eps = 0.01; // mm, cut overshoot and union overlap; outside the fitted shape
    gw = tongue + 2*clr;                       // groove = tongue plus a clearance on each flank
    gi_x = ix + wall;  gi_y = iy + wall;       // groove inner boundary
    go_x = gi_x + gw;  go_y = gi_y + gw;       // groove outer boundary
    ox = go_x + wall;  oy = go_y + wall;       // outside
    insert_end = 0.4;                          // page Close 0.6: tongue reaches the groove mouth
    rise = (POSE <= insert_end) ? depth*(POSE/insert_end)
                                : depth + lift*((POSE - insert_end)/(1 - insert_end));
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "body" || PART == "lid" || PART == "all" || PART == "none");
    assert(wall > 0 && skin > 0 && lid > 0 && tongue > 0 && depth > 0 && lift >= 0);
    assert(height > depth + skin, "groove floor meets the floor skin");
    assert(clr > 0 && clr < depth, "clearance closes the labyrinth or swallows the tongue");
    assert(stop > 0 && stop < 2*(ox - wall) && stop < 2*(oy - wall), "stops meet at a corner");

    // Rectangular wall, opening 2*hx by 2*hy, thickness t, bottom z0. Corners belong to the long walls.
    module frame_z(hx, hy, t, z0, h) {
        translate([-hx - t, -hy - t, z0]) cube([2*(hx + t), t, h]);
        translate([-hx - t, hy, z0]) cube([2*(hx + t), t, h]);
        translate([-hx - t, -hy, z0]) cube([t, 2*hy, h]);
        translate([hx, -hy, z0]) cube([t, 2*hy, h]);
    }
    module body() {
        difference() {
            translate([-ox, -oy, 0]) cube([2*ox, 2*oy, height]);
            translate([-ix, -iy, skin]) cube([2*ix, 2*iy, height - skin + eps]);
            // Groove, open at the rim. Corners are in the north and south slots.
            translate([-go_x, gi_y, height - depth]) cube([2*go_x, gw, depth + eps]);
            translate([-go_x, -go_y, height - depth]) cube([2*go_x, gw, depth + eps]);
            translate([gi_x, -gi_y, height - depth]) cube([gw, 2*gi_y, depth + eps]);
            translate([-go_x, -gi_y, height - depth]) cube([gw, 2*gi_y, depth + eps]);
        }
        // Stop tops are the lid's seat. Sunk eps into the rim so the union is one solid.
        translate([-stop/2, oy - wall, height - eps]) cube([stop, wall, clr + eps]);
        translate([-stop/2, -oy, height - eps]) cube([stop, wall, clr + eps]);
        translate([ox - wall, -stop/2, height - eps]) cube([wall, stop, clr + eps]);
        translate([-ox, -stop/2, height - eps]) cube([wall, stop, clr + eps]);
    }
    module lid_part() translate([0, 0, rise]) {
        translate([-ox, -oy, height + clr]) cube([2*ox, 2*oy, lid]);
        // Tongue top is sunk eps into the plate; its bottom stays CLR above the groove floor at rest.
        frame_z(gi_x + clr, gi_y + clr, tongue, height + clr - depth, depth + eps);
    }
    if (PART == "body" || PART == "all") body();
    if (PART == "lid" || PART == "all") lid_part();

    // Union volumes: the eps overlaps sit inside the plate and the rim, so they add nothing.
    v_body = 4*ox*oy*height - 4*ix*iy*(height - skin) - 4*(go_x*go_y - gi_x*gi_y)*depth + 4*stop*wall*clr;
    ti_x = gi_x + clr;  ti_y = gi_y + clr;
    v_lid = 4*ox*oy*lid + 4*((ti_x + tongue)*(ti_y + tongue) - ti_x*ti_y)*depth;
    engagement = max(0, depth - clr - rise);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lid\"],\"bear\":[[\"body\",\"lid\"]],",
        "\"moves\":[\"lid\"],\"stays\":[\"body\"],\"print\":{\"body\":\"+z\",\"lid\":\"-z\"},",
        "\"bought\":[],\"clr\":", clr, ",\"analytic\":{\"body\":", v_body, ",\"lid\":", v_lid, "}}"));
    if (EMIT) echo("DERIVED", str("cavity=", 2*ix, "x", 2*iy, " outer=", 2*ox, "x", 2*oy, "x", height,
        " groove=", gw, "x", depth, " tongue=", tongue, " lid_t=", lid, " seated_engagement=", depth - clr,
        " engagement=", engagement, " rise=", rise, " flank_clr=", clr, " under_tongue=", clr + rise,
        " top_gap=", clr + rise, " stop_gap=", rise, " stops=4 wall_roads_0.45=", wall/0.45,
        " insert_end=", insert_end, " travel=", lift + depth,
        " contact_seal=0 fit_verified=0 pressure_tested=0"));
}
tongue_groove_lid(EMIT=true);
