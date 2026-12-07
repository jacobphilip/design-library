// L1-19 push-to-open panel button (Southco 93 vocabulary). mm. 2026-10-20; rest stop and closed fork 2026-10-21.
// Load: the door opens +Y. The cam tongue's +Y face bears on the frame jamb's strike lip (-Y face), which reaches through
// a notch in the housing's +X wall. That turns the cam CW (unlatch), held only by the spring through the yoke pin, arm
// PIN_R*sin(PIN_PHASE) = 1.81 against 15-18 mm of tongue: the door holds 0.10-0.12 x the spring force (as on the page).
// Defaults are web/model.js's P and derive(), 2026-10-18, except these CHOSEN: PIN_R 7 (page 10) and PIN_PHASE 15 deg,
// so the pin is off dead centre at rest (the page's pin on +Y gives a press no torque) and 3.5 mm still clears the
// tongue; full-height walls; the window a notch open at the top; a round button with a 50 deg flat-topped crown; the
// fork's rails joined at both ends; PANEL_H; spring X, Z and seats. STOP: a floor post meets the tongue's +Y face CLR
// past the lip contact, so with the door open the spring cannot carry the pin to dead centre (it would, at +15 deg).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (pivot, yoke slot, bore, notch, lip, stop, glue line). Force unknown.
// POSE 0 latched; 0-PRESS_END the button goes in TRAVEL and the cam turns clear; then the door kicks +Y by KICK.
// To close: hold the button in, push the door home, let go: the spring turns the tongue back behind the lip.
// Assembly: cam on the post; spring into the back-wall seat; button through the panel bore from behind; lower panel
// and fork together so the rails straddle the pin and the spring end drops into the tab seat; glue panel to housing.
// Print (PETG): housing floor down; cam flat, pin up; button upside down on the crown flat and rail tops; jamb on its
// outer (+X) face, lip up; panel flat. Watch the 2.4 mm pin and the 1.0 mm spring-seat ledges.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn short of its seats
W = 44;              // mm housing and panel width (x)
BACK = -19;          // mm housing back face (y)
PANEL_Y = 18;        // mm panel back face (y)
PT = 3.2;            // mm panel thickness
PANEL_H = 18;        // mm panel height (z), chosen: 2.8 mm of panel above the bore (page: 16)
H = 14;              // mm housing wall height
WALL = 2.4;          // mm housing wall thickness
FLOOR = 2.4;         // mm housing floor thickness
HUB_R = 6;           // mm cam hub radius
CAM_H = 3.2;         // mm cam plate thickness
PIVOT_R = 2.4;       // mm pivot post radius
TONGUE = 12;         // mm tongue length past the hub
TW = 4;              // mm tongue width
PIN_R = 7;           // mm yoke pin radius from the pivot, chosen (page 10)
PIN_PHASE = 15;      // deg pin ahead of the +Y axis at rest, chosen
PIN_S = 2.4;         // mm yoke pin diameter
PIN_H = 5.6;         // mm yoke pin height above the cam
RAIL = 2.4;          // mm fork rail thickness (y)
FORK_X = 12;         // mm fork rail reach (x, each side)
BTN_R = 6;           // mm button radius
BTN_Z = 9;           // mm button axis height
FLANK = 50;          // deg button crown flank normal from vertical, chosen (over 45 so it prints)
STEM = 4.4;          // mm stem width (x)
TRAVEL = 3.5;        // mm button stroke
PRESS_END = 0.55;    // POSE where the press ends and the kick starts
KICK = 8;            // mm door kick at POSE 1
KEEP_X = 15;         // mm strike lip's inner end (x)
KEEP_D = 6;          // mm strike lip depth (y)
KEEP_H = 6.4;        // mm strike lip height (z)
DOOR_GAP = 1.5;      // mm panel edge to jamb
JAMB_T = 4;          // mm jamb thickness (x)
SPR_R = 2.4;         // mm spring outer radius (4.8 OD)
SPR_X = -10;         // mm spring axis (x), chosen to clear the hub
SPR_Z = 6.4;         // mm spring axis (z), chosen
SEAT = 1.0;          // mm spring seat depth, each end, chosen
STOP_X0 = 9;         // mm rest-stop post inner end (x), chosen; its outer end is the lip's KEEP_X less CLR
STOP_D = 2.4;        // mm rest-stop post depth (y), chosen
PART = "all";        // housing | button | cam | jamb | panel | spring | all | none
POSE = 0;            // 0 latched, PRESS_END button in and tongue clear, 1 door kicked KICK
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module push_to_open_panel(clr=CLR, draw_clr=DRAW_CLR, w=W, back=BACK, panel_y=PANEL_Y, pt=PT, panel_h=PANEL_H,
        h=H, wall=WALL, floor_t=FLOOR, hub_r=HUB_R, cam_h=CAM_H, pivot_r=PIVOT_R, tongue=TONGUE, tw=TW,
        pin_r=PIN_R, pin_phase=PIN_PHASE, pin_s=PIN_S, pin_h=PIN_H, rail=RAIL, fork_x=FORK_X, btn_r=BTN_R,
        btn_z=BTN_Z, flank=FLANK, stem=STEM, travel=TRAVEL, press_end=PRESS_END, kick=KICK, keep_x=KEEP_X,
        keep_d=KEEP_D, keep_h=KEEP_H, door_gap=DOOR_GAP, jamb_t=JAMB_T, spr_r=SPR_R, spr_x=SPR_X, spr_z=SPR_Z,
        seat=SEAT, stop_x0=STOP_X0, stop_d=STOP_D, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    press = travel * clamp(POSE / press_end);
    open = kick * clamp((POSE - press_end) / (1 - press_end));
    // Scotch yoke: the pin's y is pin_r*cos(phase + turn), and the button sets it.
    turn_of = function(p) acos(cos(pin_phase) - p / pin_r) - pin_phase;   // deg clockwise
    a = -turn_of(press);                              // cam angle, deg (+ is anticlockwise)
    a_full = turn_of(travel);
    tip_r = hub_r + tongue;
    reach_full = tip_r * cos(a_full) + tw / 2 * sin(a_full);   // tongue's furthest +X at full press
    a_hold = acos(keep_x / tip_r);
    overlap_at = press_end * pin_r * (cos(pin_phase) - cos(pin_phase + a_hold)) / travel;
    cam_z = floor_t + c;
    pin_z = cam_z + cam_h;                            // cam top
    y_pin = pin_r * cos(pin_phase);                   // pin centre at rest
    gap = pin_s / 2 + c;
    r0 = y_pin - gap - rail;                          // rear rail -Y face at rest
    r1 = y_pin + gap;                                 // front rail -Y face
    z_top = btn_z + btn_r;                            // crown flat: the button's print bed
    fz0 = pin_z + c;                                  // rail underside
    tab_w = spr_r + c + 1.0;                          // spring tab half-width
    tab_x0 = spr_x - tab_w;
    y_front = panel_y - c;                            // housing front: the glue line
    lip_y0 = tw / 2 + c;
    lip_y1 = lip_y0 + keep_d;
    lip_z0 = floor_t + c;
    lip_z1 = lip_z0 + keep_h;
    jamb_x = w / 2 + door_gap;
    wy0 = lip_y0 - kick - c;                          // notch in the +X wall: lip travel + fit
    wy1 = lip_y1 + c;
    seat_wall = back + wall - seat;                   // back-wall seat floor
    spr_l0 = r0 + seat - seat_wall;                   // seat to seat at rest
    // Rest stop: the tongue meets the lip after turning d_lip CCW (its tip closes CLR); the post's -Y face sits so the
    // tongue meets it CLR (at the post's outer end) after that.
    d_lip = asin(c / tip_r);
    stop_x1 = keep_x - c;
    stop_y0 = tw / 2 + c + stop_x1 * sin(d_lip);
    d_stop = d_lip + (c / stop_x1) * 180 / PI;        // deg CCW at which the post stops the tongue
    pin_rise_stop = pin_r * (cos(pin_phase - d_stop) - cos(pin_phase));
    hold = [pin_r * sin(pin_phase) / tip_r, pin_r * sin(pin_phase) / keep_x];   // lip force / spring force, tip..lip end
    assert(POSE >= 0 && POSE <= 1);
    assert(cos(pin_phase) - travel / pin_r > -1, "stroke longer than the yoke allows");
    assert(keep_x - reach_full > c, "tongue does not clear the lip at full press");
    assert(tip_r > keep_x, "tongue never reaches behind the lip");
    assert(tab_x0 + 2 * tab_w < -hub_r - c, "spring tab hits the cam hub");
    assert(r0 - travel > back + wall, "rear rail reaches the back wall");
    assert(z_top + c < panel_h, "button bore runs out of the panel");
    assert(d_stop < pin_phase, "rest stop beyond dead centre");
    assert(norm([stop_x0, stop_y0]) > pin_r + pin_s / 2 + c, "rest stop in the pin's path");
    assert(fork_x - rail > pin_r + pin_s / 2 + c, "fork end bar in the pin's path");

    // Button face: circle with a flat-topped crown, flanks tangent at FLANK; r scales it, so r+c is the bore.
    function crown(r, n=48) = let(f = flank, a2 = r * tan(f / 2))
        concat([[a2, r], [-a2, r]], [for (i = [0:n]) let(t = 90 + f + i * (360 - 2 * f) / n) [r * cos(t), r * sin(t)]]);
    module box(x0, x1, y0, y1, z0, z1) translate([x0, y0, z0]) cube([x1 - x0, y1 - y0, z1 - z0]);
    module seat_cut(y0, y1) translate([spr_x, y0, spr_z]) rotate([-90, 0, 0]) cylinder(h=y1 - y0, r=spr_r + c);

    module housing() translate([0, open, 0]) difference() {
        union() {
            box(-w / 2, w / 2, back, y_front, 0, floor_t);                            // floor
            box(-w / 2, -w / 2 + wall, back, y_front, floor_t - 0.01, h);             // -X wall
            box(-w / 2 + wall - 0.01, w / 2 - wall + 0.01, back, back + wall, floor_t - 0.01, h);   // back wall
            box(w / 2 - wall, w / 2, back, wy0, floor_t - 0.01, h);                   // +X wall behind the notch
            box(w / 2 - wall, w / 2, wy1, y_front, floor_t - 0.01, h);                // +X wall ahead of the notch
            translate([0, 0, floor_t - 0.5]) cylinder(h=pin_z - floor_t + 0.5, r=pivot_r);   // pivot post
            box(stop_x0, stop_x1, stop_y0, stop_y0 + stop_d, floor_t - 0.01, pin_z);  // rest stop for the tongue
        }
        seat_cut(seat_wall, back + wall + 0.01);
    }
    module cam() translate([0, open, 0]) rotate([0, 0, a]) difference() {
        union() {
            translate([0, 0, cam_z]) cylinder(h=cam_h, r=hub_r);
            box(hub_r - 0.2, tip_r, -tw / 2, tw / 2, cam_z, pin_z);                   // tongue, radial +X
            rotate([0, 0, -pin_phase]) {
                box(-pin_s / 2, pin_s / 2, hub_r - 0.2, pin_r, cam_z, pin_z);         // crank arm
                translate([0, pin_r, pin_z - 0.5]) cylinder(h=pin_h + 0.5, r=pin_s / 2);   // yoke pin
            }
        }
        rotate([0, 0, 180 / $fn]) translate([0, 0, cam_z - 1]) cylinder(h=cam_h + 2, r=pivot_r + c);
    }
    module button() translate([0, open - press, 0]) difference() {
        union() {
            box(tab_x0, fork_x, r0, r0 + rail, fz0, z_top);                            // rear rail
            box(tab_x0, tab_x0 + 2 * tab_w, r0, r0 + rail, cam_z, z_top);             // spring tab
            box(-fork_x, fork_x, r1, r1 + rail, fz0, z_top);                          // front rail
            for (x0 = [-fork_x, fork_x - rail]) box(x0, x0 + rail, r0, r1 + rail, fz0, z_top);   // fork end bars
            box(-stem / 2, stem / 2, r1 + rail - 0.2, panel_y + 0.2, btn_z - 1.8, z_top);   // stem
            translate([0, panel_y + pt, btn_z]) rotate([90, 0, 0]) linear_extrude(pt) polygon(crown(btn_r));
        }
        seat_cut(r0 - 0.01, r0 + seat);
    }
    module jamb() union() {
        box(jamb_x, jamb_x + jamb_t, back - 3, panel_y + pt, -3, h + 3);
        box(keep_x, jamb_x + 1, lip_y0, lip_y1, lip_z0, lip_z1);                      // strike lip
    }
    module panel() translate([0, open, 0]) difference() {
        box(-w / 2, w / 2, panel_y, panel_y + pt, 0, panel_h);
        translate([0, panel_y + pt + 0.01, btn_z]) rotate([90, 0, 0]) linear_extrude(pt + 0.02)
            polygon(crown(btn_r + c));
    }
    // ASTM A228 music-wire compression spring, 4.8 mm OD, drawn as a solid envelope DRAW_CLR short of both seats.
    module spring() translate([spr_x, open + seat_wall + draw_clr, spr_z]) rotate([-90, 0, 0])
        cylinder(h=spr_l0 - press - 2 * draw_clr, r=spr_r);

    if (PART == "housing" || PART == "all") housing();
    if (PART == "button" || PART == "all") button();
    if (PART == "cam" || PART == "all") cam();
    if (PART == "jamb" || PART == "all") jamb();
    if (PART == "panel" || PART == "all") panel();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"button\",\"cam\",\"jamb\",\"panel\",\"spring\"],",
        "\"bear\":[[\"cam\",\"jamb\"],[\"cam\",\"button\"],[\"cam\",\"housing\"],[\"button\",\"panel\"],",
        "[\"housing\",\"panel\"],[\"housing\",\"jamb\"],[\"spring\",\"housing\"],[\"spring\",\"button\"]],",
        "\"moves\":[\"button\",\"cam\",\"housing\",\"panel\",\"spring\"],\"stays\":[\"jamb\",\"housing\",\"panel\"],",
        "\"motion_windows\":{\"housing_moves\":[", press_end, ",1],\"housing_stays\":[[0,", press_end, "]],",
        "\"panel_moves\":[", press_end, ",1],\"panel_stays\":[[0,", press_end, "]]},",
        "\"print\":{\"housing\":\"+z\",\"button\":\"-z\",\"cam\":\"+z\",\"jamb\":\"-x\",\"panel\":\"+y\"},",
        "\"bought\":[\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " press=", press, " cam_deg=", a, " cam_full_cw_deg=", a_full,
        " open=", open, " tongue_behind_lip=", tip_r - keep_x, " lip_engagement_z=", cam_h,
        " tongue_clear_at_full_press=", keep_x - reach_full, " overlap_at=", overlap_at, " click_at=0",
        " yoke_arm_at_rest=", pin_r * sin(pin_phase), " pin_rest=[", pin_r * sin(pin_phase), ",", y_pin, "]",
        " spring_seat_to_seat=", spr_l0, " spring_pressed=", spr_l0 - travel, " notch=", wy1 - wy0,
        " button_bore=", 2 * (btn_r + c), " lip_contact_ccw_deg=", d_lip, " stop_ccw_deg=", d_stop,
        " pin_rise_at_stop=", pin_rise_stop, " dead_centre_ccw_deg=", pin_phase, " door_hold_per_spring_force=[",
        hold[0], ",", hold[1], "] fit_verified=0 force_modelled=0 spring_rate=unknown"));
}
push_to_open_panel(EMIT=true);
