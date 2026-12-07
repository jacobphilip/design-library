// L5-01 snap-through dome button, with L6-06 (bought tactile dome) — SOLID-SPEC. mm. 2026-10-20. No library.
// Three mouldings (housing: floor, open well, rim seat; bridge: roof with guide bore on two feet; plunger: head,
// stem, nip) and one bought part, the metal snap dome. Load: thumb -Z on the head; the nip pushes the dome crown
// and the dome rim bears on the housing's rim seat. Once snapped, the head's underside lands on the bridge top
// (the hard stop) and further load runs down the feet into the housing, bypassing the dome.
// Geometry and defaults are web/model.js's derive() and pieces(), 2026-10-18. Departures, chosen here: the
// plunger rests ON the crown at POSE 0 (the page hovers it 0.75 above), the well hole is ACTIVE_R + CLR so the
// pressed shell clears the seat edge, and the bridge locates on two pins in sockets, its feet glued flat on the
// housing top: that seat's zero gap is deliberate (the page omits it). The dome is drawn DRAW_CLR clear of both seats.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (stem/bore, dome/well, pin/socket). The dome is the page's
// teaching dome (Ø14, 1.4 rise, 2.8 inversion), not a part number: L6-06's F07280 travels 0.38 mm at ≈2.75 N.
// Set DOME_D, DOME_H, DOME_T and TRAVEL from the datasheet of the dome you buy; TRAVEL sets the stop.
// The snap is buckling, drawn as two rigid endpoints at SNAP; force, hysteresis and fatigue are not modelled.
// No catch: nothing holds the plunger up but the dome; a host panel over the head retains it (not drawn).
// Print (PETG): housing floor down (+z); bridge roof down (-z), feet and pins grow up; plunger head down (-z).
// Keep elephant foot off the rim seat, bore and stop faces. The dome is bought; print it only as a dummy.
BW = 32;             // mm housing and bridge width (x)
BD = 24;             // mm housing depth (y)
FLOOR = 1.6;         // mm housing floor under the well
WELL = 2.6;          // mm well depth, floor top to rim seat
DOME_D = 14;         // mm bought dome outside diameter (teaching value)
ACTIVE_R = 6;        // mm radius where the dome's shell meets its flat rim
CROWN_R = 1.6;       // mm radius of the dome's flat crown
DOME_H = 1.4;        // mm dome rise at rest, rim top to crown top less DOME_T (teaching value)
DOME_T = 0.18;       // mm dome metal thickness
TRAVEL = 2.8;        // mm plunger travel to the stop, from the dome's datasheet (teaching: 2 x DOME_H)
BH = 12;             // mm bridge top above the housing underside
ROOF = 2.4;          // mm bridge roof thickness
BRIDGE_D = 8;        // mm bridge depth (y)
FOOT_W = 4;          // mm bridge foot width (x)
STEM_R = 2.8;        // mm plunger stem radius
HEAD_R = 6;          // mm plunger head radius
HEAD_T = 2.4;        // mm plunger head thickness
NIP_R = 1.2;         // mm nip radius, inside the crown flat
NIP_H = 1.2;         // mm nip height
PIN_D = 2.4;         // mm bridge locating pin diameter (chosen)
PIN_L = 2;           // mm pin length below the foot (chosen)
SNAP = 0.55;         // POSE at which the dome snaps through
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm the bought dome is drawn under nominal on its diameter, top face and rim underside
PART = "all";        // housing | bridge | plunger | dome | all | none
POSE = 0;            // 0 rest, plunger on the crown; SNAP dome snaps; 1 pressed, head on the stop
$fn = 64;

module snap_through_dome_button(bw=BW, bd=BD, floor_t=FLOOR, well=WELL, dome_d=DOME_D, active_r=ACTIVE_R,
        crown_r=CROWN_R, dome_h=DOME_H, dome_t=DOME_T, travel=TRAVEL, bh=BH, roof=ROOF, bridge_d=BRIDGE_D,
        foot_w=FOOT_W, stem_r=STEM_R, head_r=HEAD_R, head_t=HEAD_T, nip_r=NIP_R, nip_h=NIP_H, pin_d=PIN_D,
        pin_l=PIN_L, snap=SNAP, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    dome_r = dome_d / 2;
    rim_z = floor_t + well;                    // rim seat, where the dome's flange lies
    seat_h = dome_t + c;                       // rim pocket depth
    top_z = rim_z + seat_h;                    // housing top, where the feet stand
    well_r = dome_r + c;                       // rim pocket radius
    hole_r = active_r + c;                     // well hole under the shell
    bore = stem_r + c;
    roof_z = bh - roof;
    foot_h = roof_z - top_z;
    pin_r = pin_d / 2;  sock_r = pin_r + c;  sock_d = pin_l + c;
    pin_x = bw / 2 - foot_w / 2;
    n = 12;
    ht = function(r, h) h * (1 - pow((r - crown_r) / (active_r - crown_r), 2));
    h_rest = dome_h;  h_press = dome_h - travel;   // crown height (lower surface) above the rim seat
    pressed = POSE >= snap;
    crown = pressed ? h_press : h_rest;
    rest_top = rim_z + h_rest + dome_t;
    press_top = rim_z + h_press + dome_t;
    stem = bh - press_top - nip_h;             // head lands on the bridge exactly when the dome is pressed
    nip_z = pressed ? press_top : rest_top;
    head_z = nip_z + nip_h + stem;
    floor_gap = well + h_press;                // pressed shell's lowest point above the well floor
    stem_gap = rest_top + nip_h - roof_z;      // at rest, stem bottom above the roof underside: must be < 0
    assert(POSE >= 0 && POSE <= 1);
    assert(floor_gap > 0, "the pressed dome hits the well floor");
    assert(nip_r < crown_r, "the nip is wider than the crown flat");
    assert(head_r > bore, "the head has no stop land");
    assert(stem_gap < 0, "the stem leaves the bore at rest");
    assert(nip_h - (ht(min(stem_r, active_r), h_press) - h_press) > 0, "the stem reaches the pressed dome");
    assert(foot_h > 0 && pin_l + c < top_z - 0.8, "pin sockets break the floor");

    module housing() difference() {
        cube([bw, bd, top_z]);
        translate([bw / 2, bd / 2, floor_t]) cylinder(r=hole_r, h=well + 1);
        translate([bw / 2, bd / 2, rim_z]) cylinder(r=well_r, h=seat_h + 1);
        for (s = [-1, 1]) translate([bw / 2 + s * pin_x, bd / 2, top_z - sock_d]) cylinder(r=sock_r, h=sock_d + 1);
    }
    module bridge() translate([bw / 2, bd / 2, 0]) union() {
        difference() {
            translate([-bw / 2, -bridge_d / 2, roof_z]) cube([bw, bridge_d, roof]);
            translate([0, 0, roof_z - 1]) cylinder(r=bore, h=roof + 2);
        }
        for (s = [-1, 1]) {
            translate([s > 0 ? bw / 2 - foot_w : -bw / 2, -bridge_d / 2, top_z]) cube([foot_w, bridge_d, foot_h + 0.01]);
            translate([s * pin_x, 0, top_z - pin_l]) cylinder(r=pin_r, h=pin_l + 0.01);
        }
    }
    module plunger() translate([bw / 2, bd / 2, 0]) union() {
        translate([0, 0, head_z]) cylinder(r=head_r, h=head_t);
        translate([0, 0, nip_z + nip_h]) cylinder(r=stem_r, h=stem + 0.01);
        translate([0, 0, nip_z]) cylinder(r=nip_r, h=nip_h + 0.01);
    }
    // Bought envelope: a thin shell of the page's parabolic profile, crown height h above the rim seat.
    module dome() translate([bw / 2, bd / 2, rim_z]) intersection() {
        top = dome_t - draw_clr;   // drawn DRAW_CLR thin on top, where the nip seats,
        bot = draw_clr;            // and DRAW_CLR up off the rim seat
        rs = [for (i = [1 : n - 1]) crown_r + (active_r - crown_r) * i / n];
        rotate_extrude() polygon(concat(
            [[0, crown + top], [crown_r, crown + top]],
            [for (r = rs) [r, ht(r, crown) + top]],
            [[active_r, top], [dome_r - draw_clr, top], [dome_r - draw_clr, bot], [active_r, bot]],
            [for (i = [len(rs) - 1 : -1 : 0]) [rs[i], ht(rs[i], crown) + bot]],
            [[crown_r, crown + bot], [0, crown + bot]]));
        cube(1e4, center=true);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "bridge" || PART == "all") bridge();
    if (PART == "plunger" || PART == "all") plunger();
    if (PART == "dome" || PART == "all") dome();

    v_housing = bw * bd * top_z - PI * hole_r * hole_r * well - PI * well_r * well_r * seat_h
        - 2 * PI * sock_r * sock_r * sock_d;
    v_bridge = bw * bridge_d * roof - PI * bore * bore * roof + 2 * foot_w * bridge_d * foot_h
        + 2 * PI * pin_r * pin_r * pin_l;
    v_plunger = PI * (head_r * head_r * head_t + stem_r * stem_r * stem + nip_r * nip_r * nip_h);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"bridge\",\"plunger\",\"dome\"],",
        "\"bear\":[[\"housing\",\"dome\"],[\"plunger\",\"dome\"],[\"housing\",\"bridge\"],[\"plunger\",\"bridge\"]],",
        "\"moves\":[\"plunger\",\"dome\"],\"stays\":[\"housing\",\"bridge\"],",
        "\"print\":{\"housing\":\"+z\",\"bridge\":\"-z\",\"plunger\":\"-z\"},\"bought\":[\"dome\"],\"clr\":", c, ",",
        "\"analytic\":{\"housing\":", v_housing, ",\"bridge\":", v_bridge, ",\"plunger\":", v_plunger, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bore_d=", 2 * bore, " travel=", travel,
        " click_at=", snap, " overlap_at=none stop_gap=", head_z - bh, " stop_land=", head_r - bore,
        " pressed_floor_gap=", floor_gap, " stem_in_bore_at_rest=", -stem_gap, " seat_land=", well_r - hole_r,
        " dome_drawn_d=", dome_d - 2 * draw_clr, " rim_pocket=", seat_h, " foot_h=", foot_h, " stem=", stem,
        " fit_verified=0 force_modelled=0 retention=none"));
}
snap_through_dome_button(EMIT=true, FACETS=$fn);
