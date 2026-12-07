// L3-08 lift-and-turn compression latch (Southco 62 vocabulary), a working coupon, no detent. mm. 2026-10-21.
// Five prints: door coupon with the latch housing, forked lever (two cheeks, each with the eccentric lobe), shaft with
// its tongue, cam tongue, frame lip. Bought: ISO 2338 2x14 pin, ISO 4762 M3x10 screw, ISO 7089 M3 washer, ISO 4032
// M3 nut, gasket (EPDM or foam, 10 x 3.5). Load: the gasket pushes the door +Z; the cam tongue's TOP bears on the
// lip's underside; the washer, screw and the nut in the shaft's side trap carry it into the shaft, in tension to the
// pin; each cheek's lobe bears on the channel floor either side of the bore, the housing is the door.
// From web/model.js's P and derive(), 2026-10-18; no library. CHOSEN, not on the page: the lobe sits REST_DEG past
// straight below the pin, so the gasket holds the flat lever down on the slot's floor (a stop) and the lift goes over
// a centre (overcentre_bump, DERIVED); the lever is a fork, its lobes outside the bore, straddling the shaft's tongue
// (the page's single lobe touched nothing); so WALL_X 10.6 (page 6), FLANGE_R 16 (12), WALL_H 11 (8). A 6 mm square
// key in a pocket in the cam's top (page: round hole). No printed thread (Jacob 2026-10-21): M3, not M6, as the 9 mm
// shaft has no room for an M6 nut, head or insert round its key. MEASURED: nothing. CLR 0.20 per face UNVERIFIED.
// Pin: a press in the tongue's teardrop, running in the cheeks; force and gasket rate unknown, as on the page.
// POSE 0 latched; 0-0.4 lift (gasket unloads at unload_at), 0.4-0.85 turn 90 deg, 0.85-1 door lifts OPEN. Print
// (PETG): housing, cam, lip, shaft "+z" (shaft on its key, trap roof a 45+ deg gable, pin bore a teardrop); lever "-z"
// on its flat top. Assembly: nut in the trap; shaft down the bore; lever on, press the pin; cam, washer, screw up.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelopes drawn under nominal where they seat
LIFT = 2.5;          // mm lobe eccentricity (page e)
LOBE_R = 5;          // mm lobe radius (page rc)
REST_DEG = 6;        // deg the lobe sits past straight below the pin at rest, CHOSEN (over-centre)
LEVER_H = 4;         // mm lever arm depth (page th)
LEVER_L = 24;        // mm arm reach from the pin (page Lh)
CHEEK_T = 2.2;       // mm each cheek's thickness, CHOSEN (the page's one 3 mm plate stood over the bore)
BRIDGE_U = 6.5;      // mm the cheeks join this far along the arm, past the tongue's reach, CHOSEN
PIN_D = 2;           // mm hinge pin, ISO 2338
PIN_L = 14;          // mm hinge pin length
SHAFT_R = 4.5;       // mm shaft and tongue radius (page shaftR)
TONGUE_H = 3.5;      // mm tongue top above the pin, CHOSEN
WALL_X = 10.6;       // mm channel wall inner face from the axis (CHOSEN; page 6)
WALL_H = 11;         // mm channel wall height above the floor (CHOSEN; page chD 8)
FLANGE_R = 16;       // mm housing flange radius (CHOSEN; page flR 12)
FLANGE_T = 2;        // mm flange thickness above the door (page flT)
DOOR_T = 3;          // mm door coupon thickness (page td)
DOOR_X = 26;         // mm door half-width, x (page W)
DOOR_Y = 22;         // mm door half-depth, y (page doorY1)
LIP_T = 3;           // mm frame lip thickness (page tf)
LIP_X0 = 8;          // mm lip inner edge from the axis (page lipX0)
LIP_X1 = 20;         // mm lip outer edge (page lipX1)
GASKET_FREE = 3.5;   // mm gasket free thickness (page gF)
SQUEEZE = 1.5;       // mm gasket squeeze when latched (page)
CAM_T = 3;           // mm cam thickness (page camT)
CAM_R = 6;           // mm cam hub radius (page camR)
TONGUE_L = 16;       // mm cam tongue reach from the axis (page tongueL)
TONGUE_W = 6;        // mm cam tongue width (page tongueW)
KEY = 6;             // mm square key across flats (chosen)
KEY_D = 1.5;         // mm key pocket depth in the cam's top (chosen)
SCREW_D = 3;         // mm ISO 4762 M3 screw nominal diameter (chosen)
SCREW_L = 10;        // mm ISO 4762 M3x10 length under the head
HEAD_D = 5.5;        // mm ISO 4762 M3 head diameter
HEAD_K = 3;          // mm ISO 4762 M3 head height
WSH_D = 7;           // mm ISO 7089 M3 washer outside diameter
WSH_H = 0.5;         // mm ISO 7089 M3 washer thickness
NUT_S = 5.5;         // mm ISO 4032 M3 nut across flats
NUT_M = 2.4;         // mm ISO 4032 M3 nut height
NUT_Z = 1.6;         // mm nut trap floor above the shaft's shoulder (chosen)
OPEN = 6;            // mm door lift at POSE 1 (page open)
LIFT_END = 0.4;      // POSE where the lift ends and the turn starts
TURN_END = 0.85;     // POSE where the turn ends and the door lifts
PART = "all";        // housing | lever | shaft | cam | lip | pin | nut | washer | screw | gasket | all | none
POSE = 0;            // 0 latched and compressed, 1 open
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module lift_and_turn_latch(clr=CLR, draw_clr=DRAW_CLR, lift=LIFT, lobe_r=LOBE_R, rest_deg=REST_DEG, lever_h=LEVER_H,
        lever_l=LEVER_L, cheek_t=CHEEK_T, bridge_u=BRIDGE_U, pin_d=PIN_D, pin_l=PIN_L, shaft_r=SHAFT_R,
        tongue_h=TONGUE_H, wall_x=WALL_X, wall_h=WALL_H, flange_r=FLANGE_R, flange_t=FLANGE_T, door_t=DOOR_T,
        door_x=DOOR_X, door_y=DOOR_Y, lip_t=LIP_T, lip_x0=LIP_X0, lip_x1=LIP_X1, gasket_free=GASKET_FREE,
        squeeze=SQUEEZE, cam_t=CAM_T, cam_r=CAM_R, tongue_l=TONGUE_L, tongue_w=TONGUE_W, key=KEY, key_d=KEY_D,
        screw_d=SCREW_D, screw_l=SCREW_L, head_d=HEAD_D, head_k=HEAD_K, wsh_d=WSH_D, wsh_h=WSH_H, nut_s=NUT_S,
        nut_m=NUT_M, nut_z=NUT_Z, open=OPEN, lift_end=LIFT_END, turn_end=TURN_END,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    d = rest_deg;
    clamp = function(x) max(0, min(1, x));
    lam = 90 * clamp(POSE / lift_end);                                   // deg, lever lift about the pin
    tau = -90 * clamp((POSE - lift_end) / (turn_end - lift_end));        // deg, the turn about the shaft
    // Lobe centre in the lever's (u along the arm, v up) frame: LIFT from the pin, REST_DEG behind straight down.
    lc = [-lift * sin(d), -lift * cos(d)];
    drop = lift * (cos(d) - cos(lam - d));                               // shaft drop against the housing (< 0: over centre)
    g_c = gasket_free - squeeze;
    g = g_c + min(drop, squeeze);                                        // gasket thickness
    rise = g - g_c + open * clamp((POSE - turn_end) / (1 - turn_end));   // door rise
    dz = rise - drop;                                                    // shaft, cam, nut rise (world)
    z_door = lip_t + g_c + rise;                                         // door underside
    z_dtop = z_door + door_t;
    z_floor = z_dtop + flange_t;                                         // channel floor = flange top
    z_pin = z_floor + c + lobe_r + lift * cos(lam - d);                  // the lobes' low point sits c above the floor
    fl0 = lip_t + g_c + door_t + flange_t;                               // floor at rest, housing and shaft frames
    z_pin0 = fl0 + c + lobe_r + lift * cos(d);                           // pin at rest, shaft frame
    z_ptop = z_pin0 + tongue_h;                                          // tongue top, shaft frame
    z_ct = -c;                                                           // cam top, shaft frame; shoulder at 0
    z_cb = z_ct - cam_t;
    z_kp = z_ct - key_d;                                                 // key pocket floor in the cam
    z_kb = z_kp + c;                                                     // key end
    z_hd = z_cb - wsh_h;                                                 // screw head top (nominal washer under the cam)
    z_sc = z_hd + screw_l;                                               // screw tip
    z_tt = nut_z + nut_m + c;                                            // nut trap's walls end, its gable roof starts
    rs = screw_d / 2 + c;                                                // screw clearance bore
    tr = (nut_s / 2 + c) / cos(30);                                      // trap's hex circumradius
    rf = 1.15 * (nut_s / 2 + c);                                         // gable rise, steeper than 45 deg
    bore = shaft_r + c;
    yi = max(bore, shaft_r) + c;                                         // cheek inner face: lobe contact off the bore
    yo = yi + cheek_t;                                                   // cheek outer face
    y_in = yo + c;                                                       // the +x wall's slot half-width
    v_top = lobe_r + lc[1];                                              // arm top, flush with the lobe top: prints flat
    v_bot = v_top - lever_h;
    z_stop = fl0 + c + lobe_r + lift * cos(d) + v_bot - c;               // slot floor (the rest stop), housing frame
    hk = key / 2 + c;
    lam_u = d + acos(cos(d) - squeeze / lift);
    unload_at = lift_end * lam_u / 90;
    drop_max = lift * (cos(d) - sin(d));
    rr = sqrt(tongue_l * tongue_l + tongue_w * tongue_w / 4);
    overlap_at = lift_end + (turn_end - lift_end) * (atan2(tongue_w / 2, tongue_l) + acos((lip_x0 - c) / rr)) / 90;
    sweep = sqrt(pow(lift + lobe_r, 2) + pow(yo, 2));                    // lifted lobes' radius about the shaft
    keyed = wall_h - (c + lobe_r + lift * cos(d) + v_top);               // wall top above the flat lever's top
    cam_gap = c + drop_max - squeeze;                                    // cam under the lip once lifted
    tongue_reach = norm([shaft_r, tongue_h]);                            // the tongue's farthest corner from the pin
    assert(POSE >= 0 && POSE <= 1);
    assert(drop_max > squeeze, "lift smaller than the squeeze: the turn starts under load");
    assert(keyed > 0 && z_stop > fl0 + 1, "flat lever stands above the channel walls, or no stop under it");
    assert(sweep + c <= wall_x, "lifted lobes hit the channel walls as they turn");
    assert(sqrt(flange_r * flange_r - y_in * y_in) - wall_x >= 2.4, "the slot leaves the keying wall under 2.4 mm");
    assert(bridge_u - c > tongue_reach, "the lever's bridge reaches the tongue");
    assert(tongue_l > lip_x0 + 1, "tongue short of the lip");
    assert(wsh_d / 2 < lip_x0 && cam_r < lip_x0, "washer or cam hub under the lip");
    assert(sqrt(2) * key / 2 < shaft_r, "key corners outside the shaft");
    assert(z_sc >= nut_z + nut_m + 0.5 && z_sc + c + rs < z_pin0 - pin_d, "screw short of the nut, or into the pin");
    assert(cam_t - key_d >= 1.2 && key / 2 - rs >= 1.2, "cam floor or key wall under three lines");
    assert(shaft_r - (nut_s / 2 + c) >= 1.2 && nut_z >= 1.2, "nut trap's side walls or floor under three lines");
    assert(lobe_r - lift - pin_d / 2 - c >= 1.2, "lobe wall over the pin under three lines");
    assert(tongue_h - pin_d * sqrt(2) / 2 >= 1.6, "tongue over the pin's teardrop too thin");
    assert(pin_l / 2 < yo && pin_l / 2 > yi + 1.5, "pin misses the cheeks or stands proud");

    module housing() translate([0, 0, rise]) difference() {
        union() {
            translate([-door_x, -door_y, z_door - rise]) cube([2 * door_x, 2 * door_y, door_t]);
            translate([0, 0, z_dtop - rise - 0.01]) cylinder(h=flange_t + wall_h + 0.01, r=flange_r);
        }
        translate([0, 0, z_door - rise - 1]) cylinder(h=door_t + flange_t + wall_h + 2, r=bore);
        translate([-wall_x, -flange_r - 1, fl0]) cube([2 * wall_x, 2 * flange_r + 2, wall_h + 1]);
        translate([wall_x - 1, -y_in, z_stop]) cube([flange_r - wall_x + 2, 2 * y_in, wall_h + 1]);   // slot, floor = stop
    }
    module teardrop2d(r) hull() {                         // point toward +v
        circle(r=r, $fn=32);
        polygon([[-0.01, r * sqrt(2) - 0.01], [0.01, r * sqrt(2) - 0.01], [0, r * sqrt(2)]]);
    }
    // Lever section in its own (u, v) frame, pin at the origin; extruded across y, the gap between the cheeks cut out.
    module lever() translate([0, 0, z_pin]) rotate([0, 0, tau]) rotate([0, -lam, 0]) difference() {
        rotate([90, 0, 0]) linear_extrude(2 * yo, center=true) difference() {
            union() {
                translate(lc) circle(r=lobe_r);
                translate([-2, v_bot]) square([lever_l + 2, lever_h]);
            }
            mirror([0, 1]) teardrop2d(pin_d / 2 + c);     // runs on the pin; point down, toward the lobe
        }
        translate([-lobe_r - 3, -yi, -lobe_r - lift - 3]) cube([bridge_u + lobe_r + 3, 2 * yi, 2 * (lobe_r + lift) + 6]);
    }
    module hex2d(r) polygon([for (i = [0:5]) r * [cos(60 * i), sin(60 * i)]]);      // flats face +-y
    module shaft() translate([0, 0, dz]) rotate([0, 0, tau]) difference() {
        union() {
            cylinder(h=z_ptop, r=shaft_r);                               // shoulder at z 0 locates the cam
            translate([-key / 2, -key / 2, z_kb]) cube([key, key, -z_kb + 0.5]);
        }
        translate([0, 0, z_pin0]) rotate([90, 0, 0]) linear_extrude(2 * shaft_r + 2, center=true) teardrop2d(pin_d / 2);
        translate([0, 0, z_kb - 1]) cylinder(h=z_sc + c - z_kb + 1, r=rs, $fn=32);        // screw bore, coned top
        translate([0, 0, z_sc + c - 0.01]) cylinder(h=rs + 0.01, r1=rs, r2=0, $fn=32);
        hull() for (x = [0, shaft_r + 1]) translate([x, 0, nut_z]) linear_extrude(z_tt - nut_z) hex2d(tr);
        hull() {                                                         // the trap's gable roof, prints unsupported
            for (x = [0, shaft_r + 1]) translate([x, 0, z_tt - 0.01]) linear_extrude(0.02) hex2d(tr);
            translate([-tr / 2, -0.01, z_tt + rf - 0.01]) cube([tr / 2 + shaft_r + 1, 0.02, 0.02]);
        }
    }
    module cam() translate([0, 0, dz]) rotate([0, 0, tau]) difference() {
        union() {
            translate([0, 0, z_cb]) cylinder(h=cam_t, r=cam_r);
            translate([cam_r - 0.5, -tongue_w / 2, z_cb]) cube([tongue_l - cam_r + 0.5, tongue_w, cam_t]);
        }
        translate([-hk, -hk, z_kp]) cube([2 * hk, 2 * hk, key_d + 1]);                 // key pocket
        translate([0, 0, z_cb - 1]) cylinder(h=cam_t + 2, r=rs, $fn=32);
    }
    module lip() translate([lip_x0, -door_y, 0]) cube([lip_x1 - lip_x0, 2 * door_y, lip_t]);
    module pin() translate([0, 0, z_pin]) rotate([0, 0, tau]) rotate([90, 0, 0])
        cylinder(h=pin_l, r=pin_d / 2 - draw_clr, center=true, $fn=32);
    module nut() translate([0, 0, dz]) rotate([0, 0, tau]) difference() {
        translate([0, 0, nut_z + draw_clr])
            linear_extrude(nut_m - 2 * draw_clr) hex2d((nut_s / 2 - draw_clr) / cos(30));
        translate([0, 0, nut_z - 1]) cylinder(h=nut_m + 2, r=screw_d / 2 + draw_clr, $fn=32);
    }
    module washer() translate([0, 0, dz]) rotate([0, 0, tau]) difference() {
        translate([0, 0, z_hd + draw_clr]) cylinder(h=wsh_h - 2 * draw_clr, r=wsh_d / 2 - draw_clr);
        translate([0, 0, z_hd - 1]) cylinder(h=wsh_h + 2, r=screw_d / 2 + 0.1 + draw_clr, $fn=32);
    }
    module screw() translate([0, 0, dz]) rotate([0, 0, tau]) union() {
        translate([0, 0, z_hd - head_k]) cylinder(h=head_k, r=head_d / 2 - draw_clr);
        translate([0, 0, z_hd - 0.01]) cylinder(h=screw_l + 0.01, r=screw_d / 2 - draw_clr, $fn=32);
    }
    module gasket() translate([lip_x0 + 1, -door_y + 1, lip_t + draw_clr])
        cube([lip_x1 - lip_x0 - 2, 2 * door_y - 2, g - 2 * draw_clr]);
    if (PART == "housing" || PART == "all") housing();
    if (PART == "lever" || PART == "all") lever();
    if (PART == "shaft" || PART == "all") shaft();
    if (PART == "cam" || PART == "all") cam();
    if (PART == "lip" || PART == "all") lip();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "nut" || PART == "all") nut();
    if (PART == "washer" || PART == "all") washer();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "gasket" || PART == "all") gasket();

    v_lip = (lip_x1 - lip_x0) * 2 * door_y * lip_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"lever\",\"shaft\",\"cam\",\"lip\",\"pin\",\"nut\",",
        "\"washer\",\"screw\",\"gasket\"],\"bear\":[[\"cam\",\"lip\"],",
        "[\"lever\",\"housing\"],[\"lever\",\"pin\"],[\"pin\",\"shaft\"],[\"shaft\",\"housing\"],",
        "[\"cam\",\"shaft\"],[\"washer\",\"cam\"],[\"screw\",\"washer\"],[\"screw\",\"nut\"],[\"nut\",\"shaft\"],",
        "[\"gasket\",\"lip\"],[\"gasket\",\"housing\"]],",
        "\"moves\":[\"lever\",\"shaft\",\"cam\",\"nut\",\"washer\",\"screw\",\"pin\",\"housing\"],",
        "\"stays\":[\"lip\",\"cam\",\"shaft\",\"housing\"],",
        "\"motion_windows\":{\"cam_stays\":[[0,", unload_at, "]],\"cam_moves\":[", unload_at, ",1],",
        "\"shaft_stays\":[[0,", unload_at, "]],\"shaft_moves\":[", unload_at, ",1],",
        "\"housing_stays\":[[", unload_at, ",", turn_end, "]],\"housing_moves\":[0,1]},",
        "\"print\":{\"housing\":\"+z\",\"lever\":\"-z\",\"shaft\":\"+z\",\"cam\":\"+z\",\"lip\":\"+z\"},",
        "\"bought\":[\"pin\",\"nut\",\"washer\",\"screw\",\"gasket\"],",
        "\"clr\":", c, ",\"analytic\":{\"lip\":", v_lip, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " lift_deg=", lam, " turn_deg=", tau, " drop=", drop,
        " gasket=", g, " squeeze_now=", gasket_free - g, " rise=", rise, " unload_at=", unload_at,
        " rest_past_centre_deg=", d, " overcentre_bump=", lift * (1 - cos(d)), " holding_arm=", lift * sin(d),
        " drop_full_lift=", drop_max, " overlap_at=", overlap_at, " click_at=none", " cam_under_lip_lifted=", cam_gap,
        " tongue_under_lip=", tongue_l - lip_x0, " keyed_margin=", keyed, " lifted_sweep_r=", sweep,
        " wall_x=", wall_x, " bore=", 2 * bore, " lobe_contact_y=", yi, "-", yo, " key=", key, " key_hole=", 2 * hk,
        " wall_slot=", 2 * y_in, " stop_above_floor=", z_stop - fl0, " pin_in_lever=", pin_d + 2 * c,
        " key_engaged=", key_d - c, " screw=M", screw_d, "x", screw_l, " screw_past_nut=", z_sc - nut_z - nut_m,
        " trap_floor=", nut_z, " trap_side_wall=", shaft_r - nut_s / 2 - c, " fit_verified=0 force_modelled=0"));
}
lift_and_turn_latch(EMIT=true);
