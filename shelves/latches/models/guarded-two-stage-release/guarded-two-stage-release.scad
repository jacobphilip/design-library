// L1-23 guarded two-stage release (child-resistant buckle): guard fork, button, sprung catch, keeper tongue. mm.
// Load: the tongue pulls +X; its window's -X wall bears on the catch tooth's -X face, and the shoe's +X face carries
// that into the housing's right guide cheek. The bought spring only returns the catch up against its stop laps.
// Geometry and defaults are web/model.js (2026-10). Departures, CHOSEN: everything standing starts at z=0 and every
// fit is CLR off its mate (catch under the laps, button over the fork, fork over its towers); 50-degree lips over the
// tongue and over the guard arms hold them down (the page's float in mid-air); the guard tracks stand on the towers;
// a back wall stops the catch +Y; the fork's crotch stops CLR off the stem at rest; a 1 mm spring pocket in the floor.
// MEASURED: nothing. CLR 0.20 UNVERIFIED. FIX: the page's 5 mm press took a 3 mm spring from 7.0 to 2.0 mm, past
// solid; PRESS is 3.6 (the tooth clears the tongue by 0.6). Spring, bought: OD 3 x L0 8.5 x solid 2.25, 0.25 music
// wire (EN 10270-1), 9 coils, 7 active, ends closed and ground (EN 13906-1); 7.0 at rest, 3.4 pressed, rate in DERIVED.
// The page has no end stop for the guard past +Y; the button rests on the catch by gravity. No library.
// Assembly: spring into its pocket; catch dropped in 5 mm -Y of home, pressed and slid +Y under the laps; tongue in
// from +X with the catch held down; button stem down between the laps; guard in from the +Y end under its lips.
// Print (PETG), all +z: housing on its floor (the stop laps are 1.0 mm ledges, the lips 50 degrees); tongue and guard
// flat; catch on its shoe (the page's on-its-side print hangs the tooth); button cap down (-z). Watch elephant foot
// on the cheeks and the tongue rails. POSE 0-SLIDE_END slides the guard +Y; SLIDE_END-1 presses button and catch -Z.
L = 50;              // mm housing length (x)
Y_MIN = -10;         // mm housing floor -y edge
Y_MAX = 32;          // mm housing floor +y edge, guard track end
FLOOR = 2;           // mm floor thickness
WALL = 2.6;          // mm rails, cheeks, towers, laps
CX = 24;             // mm catch centre line (x)
SHOE_L = 8;          // mm catch shoe length (x)
SHOE_Y = -4;         // mm catch shoe -y end
SHOE_END = 11;       // mm catch shoe +y end
SHOE_Z = 8;          // mm catch shoe underside at rest
SHOE_T = 2;          // mm catch shoe thickness
TOOTH_L = 4;         // mm tooth length (x)
TOOTH_W = 6;         // mm tooth width (y)
TONGUE_X = 8;        // mm tongue -x end
TONGUE_L = 42;       // mm tongue length
TONGUE_W = 10;       // mm tongue width
TONGUE_Z = 14;       // mm tongue underside
TONGUE_T = 3;        // mm tongue thickness = tooth engagement
STEM_L = 4;          // mm button stem (x)
STEM_Y = 8;          // mm button stem -y face
STEM_W = 3;          // mm button stem (y)
HEAD_L = 10;         // mm button head (x)
HEAD_Y = 6;          // mm button head -y face
HEAD_W = 8;          // mm button head (y)
HEAD_Z = 24;         // mm guard top; the head's rim sits CLR above it
HEAD_T = 2;          // mm button head height
SHELL = 1;           // mm button head shell
PRESS = 3.6;         // mm button and catch travel (page 5: past the spring's solid length); > TONGUE_T + CLR
GUARD_L = 16;        // mm guard fork width (x)
GUARD_Y = 5;         // mm guard -y end at rest
GUARD_T = 2;         // mm guard thickness
GUARD_TRAVEL = 12;   // mm guard slide +y
STOP_Y = 6;          // mm towers, tracks and stop laps start (y)
STOP_LAP = 0.8;      // mm stop lap over the shoe
SPRING_R = 1.5;      // mm spring envelope radius, OD 3 (bought)
SPRING_L0 = 8.5;     // mm spring free length, CHOSEN
SPRING_WIRE = 0.25;  // mm spring wire, music wire EN 10270-1, CHOSEN
SPRING_N = 9;        // coils total, ends closed and ground; SPRING_N - 2 active
SPRING_G = 79000;    // N/mm^2 shear modulus of music wire (handbook)
LIP = 1.0;           // mm lip reach over the tongue and the guard, CHOSEN; its underside rises 1.2 x LIP
LIP_T = 0.4;         // mm lip flat above its sloped underside, CHOSEN
POCKET = 1;          // mm spring pocket depth in the floor, CHOSEN
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn short at each seated end
SLIDE_END = 0.4;     // POSE where the guard is clear and the press begins
FACETS = 32;         // facets per circle (spring and its pocket)
PART = "all";        // housing | tongue | catch | button | guard | spring | all | none
POSE = 0;            // 0 locked, guarded; SLIDE_END guard clear; 1 button and catch pressed PRESS
EPS = 0.01;          // mm cutter overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module guarded_two_stage_release(l=L, y_min=Y_MIN, y_max=Y_MAX, floor_t=FLOOR, wall=WALL, cx=CX, shoe_l=SHOE_L,
        shoe_y=SHOE_Y, shoe_end=SHOE_END, shoe_z=SHOE_Z, shoe_t=SHOE_T, tooth_l=TOOTH_L, tooth_w=TOOTH_W,
        tongue_x=TONGUE_X, tongue_l=TONGUE_L, tongue_w=TONGUE_W, tongue_z=TONGUE_Z, tongue_t=TONGUE_T,
        stem_l=STEM_L, stem_y=STEM_Y, stem_w=STEM_W, head_l=HEAD_L, head_y=HEAD_Y, head_w=HEAD_W, head_z=HEAD_Z,
        head_t=HEAD_T, shell=SHELL, press_max=PRESS, guard_l=GUARD_L, guard_y=GUARD_Y, guard_t=GUARD_T,
        guard_travel=GUARD_TRAVEL, stop_y=STOP_Y, stop_lap=STOP_LAP, spring_r=SPRING_R, spring_l0=SPRING_L0,
        spring_wire=SPRING_WIRE, spring_n=SPRING_N, spring_g=SPRING_G, lip=LIP, lip_t=LIP_T,
        pocket=POCKET, clr=CLR, draw_clr=DRAW_CLR, slide_end=SLIDE_END, PART=PART, POSE=POSE, EMIT=false,
        FACETS=FACETS) {
    c = clr;
    clamp = function(x) max(0, min(1, x));
    slide = guard_travel*clamp(POSE/slide_end);
    guard_clear = guard_y + slide >= head_y + head_w + c;
    press = guard_clear ? press_max*clamp((POSE - slide_end)/(1 - slide_end)) : 0;
    xl = cx - shoe_l/2;  xr = cx + shoe_l/2;               // shoe
    hl = cx - head_l/2;  hr = cx + head_l/2;               // head
    gl = cx - guard_l/2; gr = cx + guard_l/2;              // guard
    tooth_top = tongue_z + tongue_t;
    shoe_top = shoe_z + shoe_t;
    gz = head_z - guard_t;                                 // guard underside
    hz = head_z + c;                                       // head rim underside
    lap_z0 = shoe_top + c;  lap_z1 = lap_z0 + wall;        // catch's upper stop laps
    back_y0 = shoe_end + c;                                // catch's +y back wall
    crotch = stem_y + stem_w + c;                          // fork crotch, CLR off the stem
    bar_y1 = crotch + guard_t;
    arm_x1 = cx - stem_l/2 - c;  arm_x2 = cx + stem_l/2 + c;
    wl = cx - tooth_l/2 - c;  wr = cx + tooth_l/2 + c;  wy = tooth_w/2 + c;   // tongue window
    rail_y = tongue_w/2 + c;                               // tongue rail inner faces
    run_l1 = xl - c - wall/2;  run_r0 = xr + c + wall/2;   // tongue rails end inside the cheeks
    stem_bot = shoe_top + c;
    gap = press - tongue_t;                                // tooth top below the tongue at this pose
    overlap_at = slide_end + (1 - slide_end)*tongue_t/press_max;
    spring_now = shoe_z - press - (floor_t - pocket) - 2*draw_clr;
    // The spring: rest and pressed lengths, solid length, rate (EN 13906-1), forces, Wahl-corrected shear stress.
    sp_rest = shoe_z - (floor_t - pocket);  sp_press = sp_rest - press_max;
    sp_solid = spring_n*spring_wire;  sp_dm = 2*spring_r - spring_wire;  sp_c = sp_dm/spring_wire;
    sp_k = spring_g*pow(spring_wire, 4)/(8*pow(sp_dm, 3)*(spring_n - 2));
    sp_f0 = sp_k*(spring_l0 - sp_rest);  sp_f1 = sp_k*(spring_l0 - sp_press);
    sp_tau = 8*sp_f1*sp_dm/(PI*pow(spring_wire, 3))*((4*sp_c - 1)/(4*sp_c - 4) + 0.615/sp_c);
    sp_use = (spring_l0 - sp_press)/(spring_l0 - sp_solid);
    assert(POSE >= 0 && POSE <= 1);
    assert(guard_y + guard_travel >= head_y + head_w + c, "guard travel does not clear the head");
    assert(press_max > tongue_t + c, "full press leaves the tooth in the window");
    assert(spring_l0 > sp_rest && sp_use <= 0.85, "spring has no preload, or is pressed past 85 % of its travel");
    assert(spring_l0/sp_dm <= 5, "slender spring needs a guide");
    assert(shoe_z - press_max - floor_t >= 0.5, "pressed shoe hits the floor");
    assert(hz - press_max >= tooth_top + c + 1.2*lip + lip_t + c, "pressed head hits the tongue lips");
    assert(hl - c - (gl - c) >= 1.2, "tower top under the guard arm is under three 0.4 mm lines");

    module box(x0, x1, y0, y1, z0, z1) translate([x0, y0, z0]) cube([x1 - x0, y1 - y0, z1 - z0]);
    // A box whose +y face lands exactly on y1 (and the floor's own edge).
    module box_to_y(x0, x1, y0, y1, z0, z1) translate([x0, y1, z0]) mirror([0, 1, 0]) cube([x1 - x0, y1 - y0, z1 - z0]);
    // A rail lip's section in (p, z): `face` is the rail's inner face, s = +1 when the lip reaches toward +p.
    // Its root sits inside the rail and its underside rises 1.2:1 (50 degrees) from CLR above the rail top.
    function lip_pts(face, s, top) = [[face - s*(wall - 0.3), top - 0.5], [face - s*0.3, top - 0.5],
        [face, top + c], [face + s*lip, top + c + 1.2*lip], [face + s*lip, top + c + 1.2*lip + lip_t],
        [face - s*(wall - 0.3), top + c + 1.2*lip + lip_t]];
    module lip_x(x0, x1, face, s, top)                                     // runs along x, section in (y, z)
        translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) polygon(lip_pts(face, s, top));
    module lip_y(y0, y1, face, s, top)                                     // runs along y, section in (x, z)
        translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(lip_pts(face, s, top));
    module tongue_run(x0, x1) {
        box(x0, x1, -rail_y - wall, -rail_y, 0, tooth_top);
        box(x0, x1, rail_y, rail_y + wall, 0, tooth_top);
        box(x0, x1, -tongue_w/2, tongue_w/2, 0, tongue_z - c);
        lip_x(x0, x1, -rail_y, 1, tooth_top);
        lip_x(x0, x1, rail_y, -1, tooth_top);
    }
    module housing() difference() {
        union() {
            translate([0, y_min, 0]) cube([l, y_max - y_min, floor_t]);
            tongue_run(wall, run_l1);
            translate([l, 0, 0]) mirror([1, 0, 0]) tongue_run(0, l - run_r0);   // ends exactly on the floor's end
            // Guide cheeks: the right one carries the +X load from the shoe.
            box(xl - c - wall, xl - c, shoe_y, back_y0 + wall - 0.5, 0, tongue_z - c);
            box(xr + c, xr + c + wall, shoe_y, back_y0 + wall - 0.5, 0, tongue_z - c);
            box(xl - c - 1.6, xr + c + 1.6, back_y0, back_y0 + wall, 0, lap_z1 + 1);         // back wall
            box(xl - c - 0.5, xl + stop_lap, stop_y, back_y0 + 0.5, lap_z0, lap_z1);       // stop laps
            box(xr - stop_lap, xr + c + 0.5, stop_y, back_y0 + 0.5, lap_z0, lap_z1);
            // Towers carry the guard; their outer walls rise into the guard tracks, lipped over the arms.
            box_to_y(gl - c - wall, hl - c, stop_y, y_max, 0, gz - c);
            box_to_y(hr + c, gr + c + wall, stop_y, y_max, 0, gz - c);
            box_to_y(gl - c - wall, gl - c, stop_y, y_max, 0, head_z);
            box_to_y(gr + c, gr + c + wall, stop_y, y_max, 0, head_z);
            lip_y(stop_y, y_max, gl - c, 1, head_z);
            lip_y(stop_y, y_max, gr + c, -1, head_z);
        }
        translate([cx, 0, floor_t - pocket]) cylinder(r=spring_r + c, h=pocket + EPS, $fn=FACETS);
    }
    module tongue() difference() {
        box(tongue_x, tongue_x + tongue_l, -tongue_w/2, tongue_w/2, tongue_z, tooth_top);
        box(wl, wr, -wy, wy, tongue_z - EPS, tooth_top + EPS);
    }
    module catch_part() translate([0, 0, -press]) union() {
        box(xl, xr, shoe_y, shoe_end, shoe_z, shoe_top);
        box(cx - tooth_l/2, cx + tooth_l/2, -tooth_w/2, tooth_w/2, shoe_top - 0.5, tooth_top);
    }
    module button() translate([0, 0, -press]) union() {
        difference() {
            box(hl, hr, head_y, head_y + head_w, hz, hz + head_t);
            box(hl + shell, hr - shell, head_y + shell, head_y + head_w - shell, hz - EPS, hz + head_t - shell);
        }
        box(cx - stem_l/2, cx + stem_l/2, stem_y, stem_y + stem_w, stem_bot, hz + head_t - shell + 0.5);
    }
    module guard() translate([0, slide, gz]) linear_extrude(guard_t)
        polygon([[gl, guard_y], [arm_x1, guard_y], [arm_x1, crotch], [arm_x2, crotch], [arm_x2, guard_y],
            [gr, guard_y], [gr, bar_y1], [gl, bar_y1]]);
    module spring() translate([cx, 0, floor_t - pocket + draw_clr]) cylinder(r=spring_r, h=spring_now, $fn=FACETS);

    if (PART == "housing" || PART == "all") housing();
    if (PART == "tongue" || PART == "all") tongue();
    if (PART == "catch" || PART == "all") catch_part();
    if (PART == "button" || PART == "all") button();
    if (PART == "guard" || PART == "all") guard();
    if (PART == "spring" || PART == "all") spring();

    // Analytic volumes, by hand; the housing's overlapping boxes and lips are left to the mesh.
    v_tongue = tongue_l*tongue_w*tongue_t - (wr - wl)*2*wy*tongue_t;
    v_catch = shoe_l*(shoe_end - shoe_y)*shoe_t + tooth_l*tooth_w*(tooth_top - shoe_top);
    v_button = head_l*head_w*head_t - (head_l - 2*shell)*(head_w - 2*shell)*(head_t - shell)
        + stem_l*stem_w*(hz + head_t - shell - stem_bot);
    v_guard = (gr - gl)*(bar_y1 - guard_y)*guard_t - (arm_x2 - arm_x1)*(crotch - guard_y)*guard_t;
    w = function(p) str("\"", p, "_moves\":[", slide_end, ",1],\"", p, "_stays\":[[0,", slide_end, "]]");
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"tongue\",\"catch\",\"button\",\"guard\",\"spring\"],",
        "\"bear\":[[\"catch\",\"tongue\"],[\"catch\",\"housing\"],[\"tongue\",\"housing\"],[\"button\",\"catch\"],",
        "[\"guard\",\"button\"],[\"guard\",\"housing\"],[\"spring\",\"housing\"],[\"spring\",\"catch\"]],",
        "\"moves\":[\"guard\",\"button\",\"catch\",\"spring\"],",
        "\"stays\":[\"housing\",\"tongue\",\"guard\",\"button\",\"catch\",\"spring\"],",
        "\"motion_windows\":{\"guard_moves\":[0,", slide_end, "],\"guard_stays\":[[", slide_end, ",1]],",
        w("button"), ",", w("catch"), ",", w("spring"), "},",
        "\"print\":{\"housing\":\"+z\",\"tongue\":\"+z\",\"catch\":\"+z\",\"button\":\"-z\",\"guard\":\"+z\"},",
        "\"bought\":[\"spring\"],\"clr\":", c, ",\"analytic\":{\"tongue\":", v_tongue, ",\"catch\":", v_catch,
        ",\"button\":", v_button, ",\"guard\":", v_guard, "}}"));
    if (EMIT) echo("DERIVED", str("clr=", c, " engagement=", tongue_t, " window=", wr - wl, "x", 2*wy,
        " slide=", slide, " guard_clear=", guard_clear ? 1 : 0,
        " guard_clear_margin=", guard_y + guard_travel - (head_y + head_w + c), " press=", press,
        " tooth_gap_at_full_press=", press_max - tongue_t, " gap_now=", gap, " overlap_at=", overlap_at,
        " click_at=", slide_end, "_on_return lap_over_shoe=", stop_lap,
        " spring_len_rest=", shoe_z - (floor_t - pocket),
        " spring_len_pressed=", sp_press, " spring_now=", spring_now, " spring_solid=", sp_solid,
        " spring_above_solid=", sp_press - sp_solid, " spring_travel_used=", sp_use,
        " spring_rate_N_per_mm=", sp_k, " spring_force_rest_N=", sp_f0, " spring_force_pressed_N=", sp_f1,
        " spring_tau_pressed_MPa=", sp_tau, " spring_index=", sp_c, " fit_verified=0"));
}
guarded_two_stage_release(EMIT=true);
