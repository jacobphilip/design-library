// L6-03 leaf spring: the AAA negative contact in a TV remote's bay. mm. 2026-10-20. One printed part, the BAY
// (floor, end walls, both rails, a floor slot for the leaf's tab, a drop-in pocket in the far wall for the plate).
// Load: the cell's negative face pushes the dimple -X; the free leg bends about the top bend (the root), the fixed
// leg bears on the near wall's inner face (x=0) and the tab on the slot. The nub bears on the plate, the plate on
// the pocket's back face. Geometry, defaults and the solved stroke are web/model.js's derive() and pieces().
// No library: cube() and cylinder() only. Bought envelopes: AAA cell (IEC 60086 LR03, page's 10.5 x 43.5 + nub),
// a stamped spring-steel leaf contact and a flat positive contact plate; the plate is drawn DRAW_CLR under.
// CHOSEN, not from the page: LEAF_T 0.3 (the page draws 2 so it reads, and says a real strip is ~0.3; measure
// yours), the near rail (the page omits it so the leaf is seen), the plate pocket and PROUD 0.75 (the plate sits
// that far proud of the wall face, so the tilted cell's far corner clears the wall; asserted over the stroke).
// POSE runs the page's stroke backwards so 0 is working: POSE 0 seated, leaf at full PRELOAD, both terminals
// bearing; POSE 1 the cell tilted TILT on the relaxed dimple, negative end first (s = 1 - POSE). No click.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (slot, pocket, floor). Contact force and rate unknown.
// The plate is held by its pocket on three sides and by the cell's preload in front; a dab of glue if it drops.
// Print (PETG): bay floor down (+z), no support; the slot and pocket are vertical holes open upward. Watch the
// 0.7 mm leaf slot: on a 0.4 nozzle it may close up, so check it with the strip before trusting the fit.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PRELOAD = 2.5;       // mm dimple deflection along X with the cell seated
TILT = 30;           // deg cell tilt at POSE 1, negative end on the dimple
CELL_R = 5.25;       // mm AAA cell radius (bought, LR03)
CELL_L = 43.5;       // mm AAA cell body length, without the nub
NUB_R = 1.9;         // mm positive nub radius
NUB_H = 0.8;         // mm positive nub height
BAY_W = 13.5;        // mm bay inside width (y)
WALL_T = 4;          // mm end wall thickness
WALL_H = 16;         // mm wall and rail height above the floor
FLOOR_T = 3;         // mm floor thickness
RAIL_T = 3;          // mm side rail thickness
LEAF_T = 0.3;        // mm leaf strip thickness (bought; page note "~0.3", CHOSEN)
LEAF_W = 9;          // mm leaf strip width
Z_TOP = 14;          // mm top of the leaf's root bend
ALPHA = 40;          // deg free leg from vertical, relaxed
LEG_L = 9.8;         // mm free leg length, root to dimple
ROD_R = 1.6;         // mm dimple radius, drawn as a rod across the strip
TAB_Z = -2.4;        // mm bottom of the leaf's tab, in the floor slot
N_SEG = 10;          // segments in the drawn bent free leg
PLATE_T = 1.5;       // mm positive plate thickness (bought)
PLATE_W = 9;         // mm positive plate width
PLATE_H = 8;         // mm positive plate height, centred on the cell axis
PROUD = 0.75;        // mm plate front proud of the far wall face (CHOSEN)
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
PART = "all";        // housing | leaf | cell | plate | all | none
POSE = 0;            // 0 cell seated, full preload; 1 cell tilted TILT on the relaxed dimple
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module battery_leaf_contact(clr=CLR, preload=PRELOAD, tilt=TILT, cell_r=CELL_R, cell_l=CELL_L, nub_r=NUB_R,
        nub_h=NUB_H, bay_w=BAY_W, wall_t=WALL_T, wall_h=WALL_H, floor_t=FLOOR_T, rail_t=RAIL_T, leaf_t=LEAF_T,
        leaf_w=LEAF_W, z_top=Z_TOP, alpha=ALPHA, leg_l=LEG_L, rod_r=ROD_R, tab_z=TAB_Z, n_seg=N_SEG,
        plate_t=PLATE_T, plate_w=PLATE_W, plate_h=PLATE_H, proud=PROUD, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false) {
    // derive(), as the page has it, as a function of the page's stroke s
    c = max(0.05, clr);  yc = bay_w / 2;  sa = sin(alpha);  ca = cos(alpha);
    r0 = [c + leaf_t / 2, z_top - leaf_t / 2];
    tip0 = [r0[0] + sa * leg_l, r0[1] - ca * leg_l];
    cell_z = cell_r + c;
    x_plate = tip0[0] + rod_r - preload + c + cell_l + nub_h + c;     // plate's front face; bay length follows
    x_w = x_plate + proud;                                            // far wall's inner face
    x_back = x_plate + plate_t + c;                                   // plate pocket's back face
    plate_z0 = cell_z - plate_h / 2;
    sol = function(s) let(
        th = tilt * (1 - s), st = sin(th), ct = cos(th),
        need = tip0[0] + (rod_r + c) * ct + (tip0[1] - cell_z) * st + (cell_l + nub_h) * ct + nub_r * st
            - x_plate + c,
        dn = max(0, need) / (ca + sa * st),
        pt = function(q) let(t = q / leg_l, w = dn * (3 * t * t - t * t * t) / 2)
            [r0[0] + sa * q - ca * w, r0[1] - ca * q - sa * w],
        chain = [for (i = [0 : n_seg]) pt(leg_l * i / n_seg)],
        tip = chain[n_seg], h = tip[1] - cell_z,
        F = [tip[0] + (rod_r + c) * ct + h * st, tip[1] + (rod_r + c) * st - h * ct],
        corner = [F[0] + cell_l * ct + cell_r * st, F[1] + cell_l * st - cell_r * ct])   // cell's far lower rim
        [th, dn, dn * ca, chain, tip, F, corner,
         x_plate - (F[0] + (cell_l + nub_h) * ct + nub_r * st), tip[1] - rod_r];
    // The tilted cell's far lower rim, at 41 poses: below the wall top it must stay CLR off the wall face, and
    // past the plate's front it must ride CLR over the plate's top.
    wall_room = min([for (k = [0 : 40]) let(q = sol(k / 40)[6]) q[1] < wall_h + c ? x_w - q[0] : 99]);
    plate_room = min([for (k = [0 : 40]) let(q = sol(k / 40)[6])
        q[0] > x_plate - c ? q[1] - (plate_z0 + plate_h) : 99]);
    d = sol(1 - POSE);
    th = d[0];  chain = d[3];  tip = d[4];  F = d[5];
    assert(POSE >= 0 && POSE <= 1);
    assert(wall_room >= c, "the tilted cell's far rim hits the far wall; raise PROUD");
    assert(plate_room >= c, "the tilted cell's far rim hits the plate");
    assert(d[8] >= c + 0.1, "dimple jammed on the floor");
    assert(plate_t - proud >= 0.5, "plate under 0.5 mm deep in its pocket");
    assert(bay_w / 2 - cell_r >= c, "bay narrower than the cell");

    module housing() difference() {
        translate([-wall_t, -rail_t, -floor_t]) cube([x_w + 2 * wall_t, bay_w + 2 * rail_t, floor_t + wall_h]);
        translate([0, 0, 0]) cube([x_w, bay_w, wall_h + 1]);                                       // bay
        translate([0, yc - leaf_w / 2 - c, -floor_t - 1]) cube([leaf_t + 2 * c, leaf_w + 2 * c, floor_t + 2]);
        translate([x_w - 1, yc - plate_w / 2 - c, plate_z0 - c])                                   // plate pocket
            cube([x_back - x_w + 1, plate_w + 2 * c, wall_h + 1 - plate_z0 + c]);
    }
    module leaf() union() {
        translate([c, yc - leaf_w / 2, tab_z]) cube([leaf_t, leaf_w, z_top - tab_z]);              // tab + fixed leg
        for (i = [0 : n_seg - 1]) let(a = chain[i], b = chain[i + 1],
                phi = atan2(b[1] - a[1], b[0] - a[0]), seg = norm(b - a),
                e0 = i > 0 ? leaf_t / 2 : 0, e1 = i < n_seg - 1 ? leaf_t / 2 : 0)
            translate([a[0], yc, a[1]]) rotate([0, -phi, 0])
                translate([-e0, -leaf_w / 2, -leaf_t / 2]) cube([seg + e0 + e1, leaf_w, leaf_t]);
        translate([tip[0], yc - leaf_w / 2, tip[1]]) rotate([-90, 0, 0]) cylinder(r=rod_r, h=leaf_w);  // dimple
    }
    module cell() translate([F[0], yc, F[1]]) rotate([0, 90 - th, 0]) union() {
        cylinder(r=cell_r, h=cell_l);
        translate([0, 0, cell_l - 0.01]) cylinder(r=nub_r, h=nub_h + 0.01);
    }
    module plate() translate([x_plate, yc - plate_w / 2 + draw_clr, plate_z0])
        cube([plate_t - draw_clr, plate_w - 2 * draw_clr, plate_h]);
    if (PART == "housing" || PART == "all") housing();
    if (PART == "leaf" || PART == "all") leaf();
    if (PART == "cell" || PART == "all") cell();
    if (PART == "plate" || PART == "all") plate();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"leaf\",\"cell\",\"plate\"],",
        "\"bear\":[[\"housing\",\"cell\"],[\"leaf\",\"cell\"],[\"cell\",\"plate\"],[\"housing\",\"plate\"],",
        "[\"housing\",\"leaf\"]],\"moves\":[\"cell\",\"leaf\"],\"stays\":[\"housing\",\"plate\"],\"clr\":", c,
        ",\"print\":{\"housing\":\"+z\"},\"bought\":[\"leaf\",\"cell\",\"plate\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bay_len=", x_w, " x_plate=", x_plate,
        " preload=", preload, " leaf_dx=", d[2], " leaf_dn=", d[1], " tilt_deg=", th, " nub_gap=", d[7],
        " dimple_off_floor=", d[8], " leaf_slot=", leaf_t + 2 * c, "x", leaf_w + 2 * c,
        " plate_pocket=", x_back - x_w, "x", plate_w + 2 * c, " plate_in_pocket=", plate_t - proud,
        " far_rim_wall_room=", wall_room, " far_rim_plate_room=", plate_room,
        " click_at=none overlap_at=0 fit_verified=0 force_modelled=0"));
}
battery_leaf_contact(EMIT=true);
