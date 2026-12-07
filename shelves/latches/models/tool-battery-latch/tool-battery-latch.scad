// L1-12 Tool battery-pack latch (Makita 18 V / DeWalt 20 V slide pack); coupon, not a teardown. mm. 2026-10-21.
// Four printed bodies: pack (two female dovetail channels, two button pockets), base (plate, two male rails, two
// ribs), button_a and button_b (each one body with its hook); two bought compression springs push the buttons out.
// Load -Z (hanging pack): the channel lips' 45 deg undersides on the rail flanges' 45 deg tops. Load +X (slide-off):
// hook +X face on rib -X face. Load -X (pushing on): channel end wall on the rail end. Squeeze both buttons
// SQUEEZE inward, the hooks pass inboard of the ribs, the pack slides +X off its rails. Ramp on each hook clicks on.
// From web/model.js: rail 10/4/8/6/40, plate 2.4, rib 3.2x3.2x4, button 10 wide, squeeze 5, pressEnd .5, pack 50 long.
// CHOSEN (the page's hooks run into its own rails when pressed): hooks and ribs sit outboard of a 2.4 web beside
// each channel, so the pack is 57.6 wide, not 36; RIB_X, BTN_H, FLANGE_E (1 mm flat on the flange, no knife edge),
// SIDE, SHOULDER, PROUD, BORE_D and the spring are chosen. MEASURED: nothing. No library: cube/polygon only.
// Spring: helical compression, DIN EN 13906-1, OD 4, free length > 9.2, solid < 4.2 mm; rate UNVERIFIED.
// Assembly: spring into each button's bore; drop the button in from the top, its push-tab down the side slot (open
// to the top) till the shoulder sits on the wall below. Slide the pack -X onto the base rails; the ribs ramp the
// hooks in and they click behind. Off the tool only gravity holds the buttons: the pockets are open on top.
// Print PETG: pack floor down (+z), base plate down (-z), buttons on their hook (+X) face (-x), every bore roof
// pointed. Watch the 45 deg dovetail flanks (at the overhang limit) and elephant foot on the hook face.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelope under nominal where it seats
PACK_L = 50;         // mm pack length (x)
RAIL_Y = 10;         // mm rail centreline from the pack centre (y)
NECK = 4;            // mm rail neck width
FLANGE = 8;          // mm rail flange width
FLANGE_E = 1.0;      // mm vertical flat on the flange edge, chosen
RAIL_H = 6;          // mm rail height, flange bottom to plate
RAIL_L = 40;         // mm rail length (x)
Z_FL = 12;           // mm flange bottom above the pack's underside
PLATE = 2.4;         // mm base plate thickness
END_WALL = 2.4;      // mm pack wall closing the channels' +X end
WALL = 2.4;          // mm web between a channel and a button pocket
SIDE = 1.6;          // mm pack side wall the button shoulder stops on, chosen
RIB_X = 20;          // mm rib -X (bearing) face, chosen
RIB_T = 3.2;         // mm rib length (x)
RIB_W = 3.2;         // mm rib width (y), = hook overlap
RIB_H = 4;           // mm rib depth below the plate
BTN_W = 10;          // mm button length (x)
BTN_H = 7;           // mm button body height (z), chosen
SHOULDER = 2.4;      // mm button shoulder height under the push tab, chosen
PROUD = 4.5;         // mm push tab standing out of the pack side at rest, chosen: still 1.1 proud at release
SQUEEZE = 5;         // mm button stroke inward
SPRING_D = 4;        // mm spring nominal OD, chosen
BORE_D = 4;          // mm spring bore depth in the button, chosen
BORE_WALL = 1.2;     // mm button wall behind the bore, chosen
EXIT = 2;            // mm the rails clear the pack's -X end at POSE 1, chosen
PRESS_END = 0.5;     // POSE where the squeeze ends and the slide starts
PART = "all";        // pack | base | button_a | button_b | spring_a | spring_b | all | none
POSE = 0;            // 0 latched, PRESS_END squeezed and hooks clear, 1 pack slid +X off the rails

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tool_battery_latch(clr=CLR, draw_clr=DRAW_CLR, pack_l=PACK_L, rail_y=RAIL_Y, neck=NECK, flange=FLANGE,
        flange_e=FLANGE_E, rail_h=RAIL_H, rail_l=RAIL_L, z_fl=Z_FL, plate=PLATE, end_wall=END_WALL, wall=WALL,
        side=SIDE, rib_x=RIB_X, rib_t=RIB_T, rib_w=RIB_W, rib_h=RIB_H, btn_w=BTN_W, btn_h=BTN_H,
        shoulder=SHOULDER, proud=PROUD, squeeze=SQUEEZE, spring_d=SPRING_D, bore_d=BORE_D, bore_wall=BORE_WALL,
        exit=EXIT, press_end=PRESS_END, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    c = max(0.05, clr);
    zp = z_fl + rail_h;                          // plate underside
    top = zp - c;                                // pack top
    oh = (flange - neck) / 2;                    // flange overhang = 45 deg rise
    ch_end = pack_l - end_wall;                  // channels' closed end
    rail_x0 = ch_end - c - rail_l;
    yi = rail_y + flange / 2 + c + wall;         // pocket's inner web face
    ry0 = yi + squeeze + c;                      // rib and hook inner face at rest
    ys = ry0 + bore_d + bore_wall;               // button shoulder
    w2 = ys + c + side;                          // pack half width
    tab_o = w2 + proud;                          // push face at rest
    zb1 = zp - rib_h - c;                        // button body top
    zb0 = zb1 - btn_h;                           // button underside
    tz0 = zb0 + shoulder;                        // push tab underside
    bx0 = rib_x - c - btn_w;                     // button -X face
    bx1 = rib_x - c;                             // hook bearing face
    rb = spring_d / 2 + c;                       // bore radius
    bxc = (bx0 + bx1) / 2;
    bzc = (zb0 + zb1) / 2;
    travel = rail_x0 + rail_l + exit;            // rails' +X end passes the pack's -X end by EXIT
    clamp = function(x) max(0, min(1, x));
    press = squeeze * clamp(POSE / press_end);
    slide = travel * clamp((POSE - press_end) / (1 - press_end));
    need = rib_w + c;
    overlap_at = press_end * need / squeeze;
    spring_rest = ry0 + bore_d - yi;
    assert(POSE >= 0 && POSE <= 1);
    assert(squeeze >= need + 0.5, "the hook doesn't clear the rib");
    assert(proud >= need + 1, "the push tab sinks under flush before the hook clears");
    assert(tz0 > zb0 + 1.2 && rb + 1.2 <= min(bzc - zb0, btn_w / 2), "bore walls under three lines");
    assert(rib_x >= rail_x0 && rib_x + rib_t <= rail_x0 + rail_l, "rib off the plate");
    assert(bx0 - c > 1.2, "no pack wall ahead of the pocket");

    // A (y, z) section extruded along +x from x = 0.
    module xprism(len) rotate([90, 0, 90]) linear_extrude(len) children();
    // +Y male rail section; its top runs 0.5 into the plate.
    module rail2d() polygon([[rail_y - flange / 2, z_fl], [rail_y + flange / 2, z_fl],
        [rail_y + flange / 2, z_fl + flange_e], [rail_y + neck / 2, z_fl + flange_e + oh],
        [rail_y + neck / 2, zp + 0.5], [rail_y - neck / 2, zp + 0.5],
        [rail_y - neck / 2, z_fl + flange_e + oh], [rail_y - flange / 2, z_fl + flange_e]]);
    module pack() translate([slide, 0, 0]) difference() {
        translate([0, -w2, 0]) cube([pack_l, 2 * w2, top]);
        for (m = [[0, 0, 0], [0, 1, 0]]) mirror(m) {
            translate([-1, 0, 0]) xprism(ch_end + 1) offset(delta=c) rail2d();             // female channel
            translate([bx0 - c, yi, zb0 - c]) cube([btn_w + 2 * c, w2 - side - yi, top + 1 - (zb0 - c)]);
            translate([bx0 - c, w2 - side - 1, tz0 - c]) cube([btn_w + 2 * c, side + 2, top + 1 - (tz0 - c)]);
            translate([-1, ry0 - c, zb1]) cube([rib_x + rib_t + c + 1, rib_w + 2 * c, top + 1 - zb1]);  // rib way
        }
    }
    module base() union() {
        translate([rail_x0, -w2, zp]) cube([rail_l, 2 * w2, plate]);
        for (m = [[0, 0, 0], [0, 1, 0]]) mirror(m) {
            translate([rail_x0, 0, 0]) xprism(rail_l) rail2d();
            translate([rib_x, ry0, zp - rib_h]) cube([rib_t, rib_w, rib_h + 0.5]);
        }
    }
    // +Y button at rest: body, shoulder, push tab and hook column as one (y, z) section, so no two solids share a
    // face (a shared face exports open); the hook's 45 deg lead-in is cut from it after.
    module button_p() difference() {
        translate([bx0, 0, 0]) xprism(btn_w) union() {
            polygon([[ry0, zb0], [ys, zb0], [ys, tz0], [tab_o, tz0], [tab_o, zb1], [ry0, zb1]]);
            translate([ry0, zb1 - 0.5]) square([rib_w, top - zb1 + 0.5]);
        }
        // Lead-in on the hook's -X inner corner. It meets the inner face 0.1 in from the corner and runs 0.5 into
        // the body top, so it leaves no sliver face on the corner or the top.
        translate([0, 0, zb1 - 0.5]) linear_extrude(top - zb1 + 1.5) polygon([[bx0 - 1, ry0 - 1.1],
            [bx0 + rib_w + 1.1, ry0 + rib_w + 1], [bx0 - 1, ry0 + rib_w + 1]]);
        // Spring bore, roof pointed toward -x (up as printed).
        translate([0, ry0 + bore_d, 0]) rotate([90, 0, 0]) linear_extrude(bore_d + 0.01) hull() {
            translate([bxc, bzc]) circle(r=rb, $fn=FACETS);
            translate([bxc - rb * sqrt(2), bzc]) square(0.01, center=true);
        }
    }
    // DIN EN 13906-1 compression spring envelope, OD SPRING_D, seated web to bore floor.
    module spring_p() translate([bxc + slide, yi + draw_clr, bzc]) rotate([-90, 0, 0])
        cylinder(d=spring_d - 2 * draw_clr, h=spring_rest - press - 2 * draw_clr, $fn=FACETS);
    if (PART == "pack" || PART == "all") pack();
    if (PART == "base" || PART == "all") base();
    if (PART == "button_a" || PART == "all") translate([slide, -press, 0]) button_p();
    if (PART == "button_b" || PART == "all") mirror([0, 1, 0]) translate([slide, -press, 0]) button_p();
    if (PART == "spring_a" || PART == "all") spring_p();
    if (PART == "spring_b" || PART == "all") mirror([0, 1, 0]) spring_p();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"pack\",\"base\",\"button_a\",\"button_b\",\"spring_a\",\"spring_b\"],",
        "\"bear\":[[\"pack\",\"base\"],[\"button_a\",\"base\"],[\"button_b\",\"base\"],[\"button_a\",\"pack\"],",
        "[\"button_b\",\"pack\"],[\"spring_a\",\"pack\"],[\"spring_a\",\"button_a\"],[\"spring_b\",\"pack\"],",
        "[\"spring_b\",\"button_b\"]],",
        "\"moves\":[\"pack\",\"button_a\",\"button_b\",\"spring_a\",\"spring_b\"],\"stays\":[\"base\",\"pack\"],",
        "\"motion_windows\":{\"pack_stays\":[[0,", press_end, "]],\"pack_moves\":[", press_end, ",1]},",
        "\"clr\":", c, ",\"print\":{\"pack\":\"+z\",\"base\":\"-z\",\"button_a\":\"-x\",\"button_b\":\"-x\"},",
        "\"bought\":[\"spring_a\",\"spring_b\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pack=", pack_l, "x", 2 * w2, "x", top,
        " base=", rail_l, "x", 2 * w2, "x", plate + rail_h, " hook_overlap_y=", rib_w, " hook_engage_z=", top - (zp - rib_h),
        " need=", need, " squeeze=", squeeze, " press=", press, " clear_y_at_full_squeeze=", squeeze - rib_w,
        " overlap_at=", overlap_at, " click_at=0 travel=", travel, " slide=", slide,
        " spring_installed=", spring_rest, " spring_pressed=", spring_rest - squeeze,
        " tab_proud=", proud, " tab_proud_at_release=", proud - need, " tab_proud_pressed=", proud - squeeze, " shoulder_on_wall=", tz0 - c - zb0,
        " fit_verified=0 force_modelled=0"));
}
tool_battery_latch(EMIT=true);
