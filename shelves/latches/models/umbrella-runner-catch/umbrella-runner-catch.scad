// L1-14 umbrella runner catch (folding umbrella), a working coupon. mm. 2026-10-21.
// Three mouldings and a bought spring: a square hollow SHAFT with a through-slot in its +X wall, a TAB sliding
// in X inside the bore (a body wider than the slot, so its +X shoulders stop on the wall, and a tooth through the
// slot), and a RUNNER sleeve with a window. Load -Z (canopy springs, force unknown): the window's top face sits on
// the tooth's flat top; the tooth bears on the slot floor, so the shaft carries it. The spring pushes the tab +X.
// Defaults are web/model.js (shaft 16, wall 2.4, runner 22, window 8 x 10, tooth 8 wide, proud 3.2, travel 24).
// CHOSEN here, not on the page: tooth 5 tall (page 2.4) with a 45 deg underside ramp, so a rising runner cams it
// in; tab body 3.5 deep and 1.5 mm proud of the tooth top and bottom; tooth at z 38 (page 30) so the runner stays
// on the shaft after its 24 mm drop; spring pocket 1.5 deep. Slot and window get 45 deg pointed ends on the face
// that bears nothing (slot roof, window bottom), so neither prints as a ledge. Tab translates; nothing flexes.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bore, slot, window, shoulder). Force and spring rate unknown.
// Bought: compression spring, OD 4, free length >= 11, solid <= 5 (UNVERIFIED): a solid OD envelope, DRAW_CLR under.
// Print (PETG): shaft on its end (+z); runner upside down (-z), so the window's bearing top is a floor; tab on its
// spring face (+x), pocket on the bed, tooth growing up. Watch elephant foot on the tab's bed face.
// Assembly: tab down the bore from the top, tooth first, then out through the slot; spring squeezed under 7.5 mm
// dropped in behind it into the pocket; runner on from the shaft's bottom end, its top edge rides the ramp, click.
SHAFT = 16;          // mm shaft outside width (square)
SHAFT_L = 64;        // mm shaft length
WALL = 2.4;          // mm shaft and runner wall
RUN_L = 22;          // mm runner length
WIN_W = 8;           // mm window width (y), CLR added each face
WIN_H = 10;          // mm window height, top to the start of its pointed bottom
LOW = 4;             // mm runner below the window's lowest point
TAB_W = 8;           // mm tooth width (y)
TOOTH_H = 5;         // mm tooth height (z), chosen
TAB_Z = 38;          // mm tooth underside above the shaft's foot, chosen
PROUD = 3.2;         // mm tooth past the shaft face at rest
RAMP = 45;           // deg tooth underside from horizontal, chosen
BODY_X = 3.5;        // mm tab body depth (x), chosen
BODY_LIP = 1.5;      // mm tab body past the tooth top and bottom, chosen
POCKET = 1.5;        // mm spring pocket depth in the tab body, chosen
SPRING_OD = 4;       // mm spring outside diameter (bought, nominal)
SPRING_ID = 3;       // mm spring inside diameter (bought, nominal; the envelope is drawn solid)
TRAVEL = 24;         // mm runner drop at POSE 1
PRESS_END = 0.40;    // POSE where the tab is flush and the drop starts
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on each seated face
FACETS = 48;         // facets per circle
PART = "all";        // shaft | tab | runner | spring | all | none
POSE = 0;            // 0 held: tooth through the window; PRESS_END tab flush; 1 runner dropped TRAVEL
EPS = 0.01;          // mm cutter overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module umbrella_runner_catch(shaft=SHAFT, shaft_l=SHAFT_L, wall=WALL, run_l=RUN_L, win_w=WIN_W, win_h=WIN_H,
        low=LOW, tab_w=TAB_W, tooth_h=TOOTH_H, tab_z=TAB_Z, proud=PROUD, ramp=RAMP, body_x=BODY_X,
        body_lip=BODY_LIP, pocket=POCKET, spring_od=SPRING_OD, spring_id=SPRING_ID, travel=TRAVEL,
        press_end=PRESS_END, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    s2 = shaft / 2;  inn = s2 - wall;               // shaft outer and bore half widths
    ri = s2 + c;  ro = ri + wall;                    // runner bore and outer half widths
    press_max = proud + c;                           // tooth tip ends c inside the shaft face
    press = press_max * clamp(POSE / press_end);
    drop = travel * clamp((POSE - press_end) / (1 - press_end));
    zb = tab_z;  zt = tab_z + tooth_h;               // tooth underside and bearing top
    tip_h = tooth_h - proud * tan(ramp);             // tooth tip face height
    xb1 = inn - c;  xb0 = xb1 - body_x;              // tab body +X shoulder and -X spring face, at rest
    x_tip = s2 + proud;
    bz0 = zb - body_lip;  bz1 = zt + body_lip;  bzc = (bz0 + bz1) / 2;
    by = inn - c;                                    // tab body half width
    sy = tab_w / 2 + c;                              // slot and window half width
    slot0 = zb - c;  slot1 = zt + c;                 // slot floor and the start of its pointed roof
    w_top = zt + c;  w_sh = w_top - win_h;  w_apex = w_sh - sy;
    run_z = w_apex - low;                            // runner foot at rest
    pocket_d = spring_od + 2 * c;
    floor_x = xb0 + pocket;                          // pocket floor, at rest
    spring_rest = floor_x + inn;
    spring_flush = spring_rest - press_max;
    spring_now = spring_rest - press;
    insert_gap = xb0 + inn;                          // room behind the tab for the squeezed spring
    overlap_at = press_end * proud / press_max;
    bearing_x = min(x_tip, ro) - ri;                 // window top on the tooth top, in x
    assert(POSE >= 0 && POSE <= 1);
    assert(tip_h >= 1, "tooth tip under 1 mm: lower PROUD or RAMP, or raise TOOTH_H");
    assert(sy < by - 0.8, "tab body shoulder under 0.8 mm each side of the slot");
    assert(pocket_d < bz1 - bz0 - 2.4, "spring pocket leaves under 1.2 mm of body above and below");
    assert(run_z - travel >= 0, "runner drops off the shaft's foot");
    assert(slot1 + sy < shaft_l - 4, "slot runs into the shaft top");
    assert(xb0 - press_max > -inn + 3, "spring squeezed under 3 mm at flush");
    assert(x_tip - xb0 < 2 * inn - 2 * c, "tab too deep to go down the bore tooth first");
    assert(w_sh < zb - c, "window too short for the tooth");

    // A YZ section extruded along X from x0 to x1.
    module yz(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
    module shaft_part() difference() {
        translate([-s2, -s2, 0]) cube([shaft, shaft, shaft_l]);
        translate([-inn, -inn, -EPS]) cube([2 * inn, 2 * inn, shaft_l + 2 * EPS]);
        // Slot: flat floor that bears, roof pointed 45 deg so it prints standing.
        yz(inn - EPS, s2 + EPS) polygon([[-sy, slot0], [sy, slot0], [sy, slot1], [0, slot1 + sy], [-sy, slot1]]);
    }
    module tab() translate([-press, 0, 0]) difference() {
        union() {
            translate([xb0, -by, bz0]) cube([body_x, 2 * by, bz1 - bz0]);
            // Tooth as one XZ section: flat top that bears, ramp underneath for the rising runner.
            translate([0, tab_w / 2, 0]) rotate([90, 0, 0]) linear_extrude(tab_w)
                polygon([[xb1 - 0.5, zb], [s2, zb], [x_tip, zb + proud * tan(ramp)], [x_tip, zt], [xb1 - 0.5, zt]]);
        }
        translate([xb0 - EPS, 0, bzc]) rotate([0, 90, 0]) cylinder(d=pocket_d, h=pocket + EPS);
    }
    module runner() translate([0, 0, -drop]) difference() {
        translate([-ro, -ro, run_z]) cube([2 * ro, 2 * ro, run_l]);
        translate([-ri, -ri, run_z - EPS]) cube([2 * ri, 2 * ri, run_l + 2 * EPS]);
        // Window: flat top that bears, bottom pointed 45 deg so it prints upside down.
        yz(ri - EPS, ro + EPS) polygon([[-sy, w_sh], [0, w_apex], [sy, w_sh], [sy, w_top], [-sy, w_top]]);
    }
    module spring() translate([-inn + draw_clr, 0, bzc]) rotate([0, 90, 0])
        cylinder(d=spring_od - 2 * draw_clr, h=spring_now - 2 * draw_clr);
    if (PART == "shaft" || PART == "all") shaft_part();
    if (PART == "tab" || PART == "all") tab();
    if (PART == "runner" || PART == "all") runner();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"shaft\",\"tab\",\"runner\",\"spring\"],",
        "\"bear\":[[\"runner\",\"tab\"],[\"tab\",\"shaft\"],[\"runner\",\"shaft\"],[\"tab\",\"spring\"],",
        "[\"shaft\",\"spring\"]],\"moves\":[\"tab\",\"spring\",\"runner\"],",
        "\"stays\":[\"shaft\",\"tab\",\"spring\",\"runner\"],",
        "\"motion_windows\":{\"tab_moves\":[0,", press_end, "],\"tab_stays\":[[", press_end, ",1]],",
        "\"spring_moves\":[0,", press_end, "],\"spring_stays\":[[", press_end, ",1]],",
        "\"runner_moves\":[", press_end, ",1],\"runner_stays\":[[0,", press_end, "]]},",
        "\"print\":{\"shaft\":\"+z\",\"tab\":\"+x\",\"runner\":\"-z\"},\"bought\":[\"spring\"],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " proud=", proud, " press_max=", press_max,
        " press=", press, " drop=", drop, " bearing_x=", bearing_x, " bearing_y=", tab_w,
        " tooth_tip_h=", tip_h, " shoulder_y=", by - sy, " slot=", 2 * sy, "x", slot1 - slot0,
        " window=", 2 * sy, "x", win_h, "+", sy, " runner_foot_rest=", run_z, " runner_foot_dropped=", run_z - travel,
        " spring_rest=", spring_rest, " spring_flush=", spring_flush, " spring_now=", spring_now,
        " spring_insert_gap=", insert_gap, " overlap_at=", overlap_at, " click_at=0",
        " fit_verified=0 force=unknown"));
}
umbrella_runner_catch(EMIT=true, FACETS=FACETS);
