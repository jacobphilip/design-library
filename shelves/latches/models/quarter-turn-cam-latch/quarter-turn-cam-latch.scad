// L3-07 quarter-turn cam latch (cabinet / server rack), L3-18 its plain cam tongue, no detent. mm. 2026-10-20.
// Four mouldings: door panel with boss, slotted head + shaft + square key (one moulding, as L3-07 allows), cam
// tongue with a square through-socket, frame keeper (strip + return). One bought retaining screw holds the cam on.
// Load: the door pulls +Z. Boss top -> head underside -> shaft -> screw -> screw head -> cam bottom; the cam's TOP
// face bears on the frame strip's BACK face. Every link sits CLR apart at rest (screw seats DRAW_CLR off the key).
// Geometry and defaults are web/model.js's derive() and pieces(), 2026-10-20. BOSL2 only for the screw's ISO head
// (screw_info); everything else is cylinder/cube/polygon. Threads are not drawn.
// CHOSEN here, not on the page: the screw is ISO 7045 M3x8 cross-recess pan head (page: a 2.4 rod, hex head), cut
// into a 2.5 pilot (UNVERIFIED for PETG), the pilot runs into the shaft for bite; head and panel stand CLR off the
// boss and frame (page: touching); frame front face CLR behind the panel. Head land on the cam is only 0.4 mm per
// flat (5.6 head over a 4.8 socket): a washer would fix it, but the grade buys only the screw.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bore, socket, every axial gap). Force is not modelled.
// Print (PETG): panel back face down (+z); cam flat (+z); frame on its back face (+z), the return standing;
// spindle crown down (-z) so the head needs no support, the slot is a 0.9 mm ledge. Watch elephant foot in the
// square socket and the 0.95 mm key wall around the pilot; drive the screw in slowly.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
SHAFT_R = 3.5;       // mm shaft radius
HEAD_R = 9;          // mm head radius
HEAD_H = 5.5;        // mm head height
SLOT_W = 1.8;        // mm screwdriver slot width
SLOT_D = 2.6;        // mm screwdriver slot depth
T_PANEL = 4;         // mm door panel thickness
BOSS_H = 2.2;        // mm boss height on the panel front
BOSS_R = 7;          // mm boss radius
CAM = 18;            // mm tongue reach, axis to tip
TONGUE_W = 8;        // mm tongue width
TONGUE_T = 2.6;      // mm cam thickness
HUB_R = 5.2;         // mm cam hub radius
FRAME_T = 4.5;       // mm frame strip thickness (the thickness trapped)
FRAME_Y = 11;        // mm frame strip's inner edge from the axis
FRAME_W = 8;         // mm frame strip width
FRAME_L = 60;        // mm frame keeper length (x)
RET = 3.2;           // mm return leg thickness
RETURN_H = 10;       // mm return leg height above the strip's front face
PW = 48;             // mm panel width (x)
PD = 36;             // mm panel depth (y)
KEY_W = 4.4;         // mm square key across flats
SCREW = "M3";        // ISO metric retaining screw, CHOSEN
SCREW_L = 8;         // mm screw length under the head, CHOSEN
PILOT_D = 2.5;       // mm pilot the screw cuts its thread in, CHOSEN, UNVERIFIED
PILOT_EXTRA = 1;     // mm pilot depth past the screw tip
PART = "all";        // panel | spindle | cam | frame | screw | all | none
POSE = 0;            // 0 latched (tongue behind the frame), 1 turned 90 deg, clear
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module quarter_turn_cam_latch(clr=CLR, draw_clr=DRAW_CLR, shaft_r=SHAFT_R, head_r=HEAD_R, head_h=HEAD_H,
        slot_w=SLOT_W, slot_d=SLOT_D, t_panel=T_PANEL, boss_h=BOSS_H, boss_r=BOSS_R, cam=CAM, tongue_w=TONGUE_W,
        tongue_t=TONGUE_T, hub_r=HUB_R, frame_t=FRAME_T, frame_y=FRAME_Y, frame_w=FRAME_W, frame_l=FRAME_L,
        ret=RET, return_h=RETURN_H, pw=PW, pd=PD, key_w=KEY_W, screw=SCREW, screw_l=SCREW_L, pilot_d=PILOT_D,
        pilot_extra=PILOT_EXTRA, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    scr = screw_info(str(screw, ",", screw_l), head="pan");
    screw_hd = struct_val(scr, "head_size");  screw_hh = struct_val(scr, "head_height");
    th = 90 * POSE;                                  // deg, turned clockwise seen from the front (+z)
    half = tongue_w / 2;
    z_head = t_panel + boss_h + c;                   // head underside, CLR above the boss
    z_ff = -c;                                       // frame strip front face, CLR behind the panel
    z_fb = z_ff - frame_t;                           // frame strip back face
    z_ct = z_fb - c;                                 // cam top, CLR behind the frame
    z_cb = z_ct - tongue_t;                          // cam bottom
    z_sh = z_ct + c;                                 // shaft shoulder, CLR above the cam
    z_kb = z_cb - c;                                 // key end, CLR proud of the cam bottom
    z_st = z_kb - draw_clr;                          // screw head top
    sock = key_w + 2 * c;                            // cam socket across flats
    return_y = max(frame_y + frame_w, pd / 2 + c);
    pilot_top = z_kb + screw_l + pilot_extra;
    reach = max(hub_r, cam * cos(th) + half * sin(th));
    remain = reach - frame_y;
    radius = sqrt(cam * cam + half * half);
    overlap_at = (atan2(half, cam) + acos(frame_y / radius)) / 90;
    land = (screw_hd - sock) / 2;
    key_wall = (key_w - pilot_d) / 2;
    assert(POSE >= 0 && POSE <= 1);
    assert(cam > frame_y, "tongue cannot reach behind the frame");
    assert(screw_hd > sock, "screw head passes through the cam socket");
    assert(sock * sqrt(2) / 2 < hub_r - 1.2, "hub wall at the socket corner under three 0.4 mm lines");
    assert(key_w * sqrt(2) / 2 < shaft_r, "key corners stand outside the shaft");
    assert(pilot_top < z_head, "pilot runs into the head");
    assert(cam < return_y, "tongue tip hits the return leg");

    module panel() difference() {
        union() {
            translate([-pw / 2, -pd / 2, 0]) cube([pw, pd, t_panel]);
            cylinder(r=boss_r, h=t_panel + boss_h);
        }
        translate([0, 0, -1]) cylinder(r=shaft_r + c, h=t_panel + boss_h + 2);
    }
    module spindle() rotate([0, 0, -th]) difference() {
        union() {
            translate([0, 0, z_head]) cylinder(r=head_r, h=head_h);
            translate([0, 0, z_sh]) cylinder(r=shaft_r, h=z_head - z_sh + 0.01);
            translate([-key_w / 2, -key_w / 2, z_kb]) cube([key_w, key_w, z_sh - z_kb + 0.01]);
        }
        translate([-head_r - 1, -slot_w / 2, z_head + head_h - slot_d]) cube([2 * head_r + 2, slot_w, slot_d + 1]);
        translate([0, 0, z_kb - 1]) cylinder(d=pilot_d, h=pilot_top - z_kb + 1);
    }
    a = acos(half / hub_r);
    cam_pts = concat([[-half, cam], [half, cam]],
        [for (i = [0:48]) let(t = a + (-180 - 2 * a) * i / 48) [hub_r * cos(t), hub_r * sin(t)]]);
    module cam_part() rotate([0, 0, -th]) translate([0, 0, z_cb]) linear_extrude(tongue_t) difference() {
        polygon(cam_pts);
        square(sock, center=true);
    }
    // Strip and return as one L section in yz, extruded along x: no shared face between two solids.
    module frame() translate([frame_l / 2, 0, 0]) rotate([0, -90, 0]) linear_extrude(frame_l)
        polygon([[z_fb, frame_y], [z_ff, frame_y], [z_ff, return_y], [z_ff + return_h, return_y],
                 [z_ff + return_h, return_y + ret], [z_fb, return_y + ret]]);   // 2D x is model z
    // The cross recess (a plain cross, sizes CHOSEN, not ISO 4757's form) is what shows the screw turning.
    module screw_env() rotate([0, 0, -th]) {
        difference() {
            translate([0, 0, z_st - screw_hh]) cylinder(d=screw_hd, h=screw_hh);
            for (q = [0, 90]) rotate([0, 0, q])
                translate([-screw_hd / 4, -0.4, z_st - screw_hh - 1]) cube([screw_hd / 2, 0.8, 1 + 0.6 * screw_hh]);
        }
        translate([0, 0, z_st - 0.01]) cylinder(d=pilot_d - 2 * draw_clr, h=screw_l + 0.01);   // at the pilot, threads not drawn
    }
    if (PART == "panel" || PART == "all") panel();
    if (PART == "spindle" || PART == "all") spindle();
    if (PART == "cam" || PART == "all") cam_part();
    if (PART == "frame" || PART == "all") frame();
    if (PART == "screw" || PART == "all") screw_env();

    v_panel = pw * pd * t_panel + PI * boss_r * boss_r * boss_h - PI * (shaft_r + c) ^ 2 * (t_panel + boss_h);
    v_frame = frame_l * ((return_y - frame_y) * frame_t + ret * (frame_t + return_h));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"panel\",\"spindle\",\"cam\",\"frame\",\"screw\"],",
        "\"bear\":[[\"panel\",\"spindle\"],[\"spindle\",\"cam\"],[\"cam\",\"frame\"],[\"cam\",\"screw\"],",
        "[\"screw\",\"spindle\"],[\"panel\",\"frame\"]],",
        "\"moves\":[\"spindle\",\"cam\",\"screw\"],\"stays\":[\"panel\",\"frame\"],",
        "\"print\":{\"panel\":\"+z\",\"spindle\":\"-z\",\"cam\":\"+z\",\"frame\":\"+z\"},",
        "\"bought\":[\"screw\"],\"clr\":", c, ",\"analytic\":{\"panel\":", v_panel, ",\"frame\":", v_frame, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " turn_deg=", th, " grip=", remain > 0 ? frame_t : 0,
        " axial_gap=", z_fb - z_ct, " tongue_overlap=", remain, " seated_overlap=", cam - frame_y,
        " overlap_at=", overlap_at, " click_at=none bore=", 2 * (shaft_r + c), " socket=", sock,
        " key_len=", z_sh - z_kb, " screw=ISO7045 ", screw, "x", screw_l, " screw_head=", screw_hd, "x", screw_hh,
        " head_land=", land, " pilot=", pilot_d, " key_wall=", key_wall, " thread_bite=", screw_l,
        " return_y=", return_y, " door_play=", 2 * c, " fit_verified=0 force_modelled=0"));
}
quarter_turn_cam_latch(EMIT=true, FACETS=$fn);
