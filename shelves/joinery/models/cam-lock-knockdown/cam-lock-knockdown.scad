// A2-21 cam-lock knock-down (Minifix-style), the working printed joint. mm. 2026-10-20, threads bought 2026-10-21.
// Three prints: panel A (cam bore from its top face, head entry from its x=0 edge), panel B (blind insert hole), the
// eccentric C-cam; bought: the connecting bolt, ISO 14580 M4x25 cheese head (dk 7.0, k 2.6), and an M4 heat-set insert
// (8.1 long, OD 6.3, in a 5.6 hole, F2-01's table) in panel B. Load: panel B pulls -X through the insert's thread into
// the bolt; the head's underside (-X) bears on the cam cavity's wall at y=+-3.5, and the cam bears on panel A's bore.
// CHANGED 2026-10-21 (Jacob: bought threads, not printed): the printed dowel (square head 6x6x2, neck 4, printed M6x1
// stub in a printed nut) failed Gate 7 thin 18.4 %. No standard M6 head (>=10) enters the page's 10 mm cavity, so the
// bolt is an M4 cheese head: its 4 mm shank is the page's neck and its 7x2.6 head turns inside the cam (DERIVED).
// Page numbers kept: cam 16/bore 16.4, ecc 1, inner r 5, panels 48x32x20 and 16x32x48, floor 3, cam 14 high.
// CHOSEN: lock angle = the lip's top dead centre (PHI_LOCK, solved); the slot's end is the stop, so over-turning
// cannot loosen it. Cuts open at the cam's bottom so it prints top-down. 1.2x1.5 driver slot, 50 deg entry roof.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Bought envelopes are DRAW_CLR under nominal; no threads drawn.
// POSE 0 locked; 0..TURN_END the cam turns CCW (from +z) PHI_LOCK to 180, opening the lip; TURN_END..1 panel B, insert
// and bolt withdraw -X by TRAVEL. Assemble: set the insert flush, screw the bolt in to HEAD_STAND (DERIVED) from the face.
// Print (PETG): panel A floor down (+z); panel B on its outer face (+x), insert hole up; cam on its top face (-z), every
// cut then opens upward. Watch the cam's 2 mm wall at the mouth. Real hardware is zinc; PETG holds teaching loads only.
LEN = 48;            // mm panel A length (x)
W = 32;              // mm panel width (y), both panels
H = 20;              // mm panel A thickness (z)
PANEL_T = 16;        // mm panel B thickness (x)
PANEL_H = 48;        // mm panel B height (z)
CX = 16;             // mm cam axis from panel A's mating edge
CAM_R = 8;           // mm cam outside radius
INNER_R = 5;         // mm cam cavity radius
ECC = 1;             // mm cavity offset from the cam axis
FLOOR = 3;           // mm panel A floor under the cam bore
CAM_H = 14;          // mm cam height
BOLT_D = 4;          // mm bolt nominal diameter, M4 (the page's 4 mm neck)
HEAD_D = 7.0;        // mm ISO 14580 M4 head diameter dk
HEAD_K = 2.6;        // mm ISO 14580 M4 head height k
INS_L = 8.1;         // mm M4 heat-set insert length (F2-01's table)
INS_HOLE = 5.6;      // mm its hole diameter (F2-01's table; the knurl, OD 6.3, melts in)
RELIEF = 1.5;        // mm hole depth past the bolt tip, for displaced plastic (F2-01's default)
DRIVE_W = 1.2;       // mm driver slot width (chosen)
DRIVE_D = 1.5;       // mm driver slot depth (chosen)
ROOF = 1.2;          // entry roof rise per unit half-width (1.2 = 50 deg from horizontal)
TRAVEL = 18;         // mm panel B withdrawal at POSE 1
TURN_END = 0.5;      // POSE where the cam's turn ends and the withdrawal starts
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on each diameter and seated face
PART = "all";        // panel_a | panel_b | cam | bolt | insert | all | none
POSE = 0;            // 0 locked, TURN_END cam open, 1 panel B withdrawn TRAVEL
$fn = 64;

// The eccentric lip's x (from the cam axis) at the head's rim, cam turned phi: the cavity circle at y = +-hh.
function lip_x(phi, e, ri, hh) = e*cos(phi) - sqrt(ri*ri - pow(hh + e*abs(sin(phi)), 2));

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cam_lock_knockdown(len=LEN, w=W, h=H, panel_t=PANEL_T, panel_h=PANEL_H, cx=CX, cam_r=CAM_R, inner_r=INNER_R,
        ecc=ECC, floor_t=FLOOR, cam_h=CAM_H, bolt_d=BOLT_D, head_d=HEAD_D, head_k=HEAD_K, ins_l=INS_L,
        ins_hole=INS_HOLE, relief=RELIEF, drive_w=DRIVE_W, drive_d=DRIVE_D, roof=ROOF, travel=TRAVEL,
        turn_end=TURN_END, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  dc = draw_clr;
    zc = h/2;                                                       // bolt axis height
    hr = head_d/2;
    gs = [for (a = [0:0.25:90]) lip_x(a, ecc, inner_r, hr)];
    phi_lock = search(max(gs), gs)[0]*0.25;                         // top dead centre: the lip nearest the edge
    u_head = max(gs) + c;                                           // head underside, from the cam axis
    x_head = cx + u_head;                                           // head underside, world
    draw = max(gs) - lip_x(180, ecc, inner_r, hr);                  // lip travel, lock to open
    bore = cam_r + c;
    cam_z0 = floor_t + c;  cam_top = cam_z0 + cam_h;
    cav_top = zc + hr + c;  slot_top = zc + bolt_d/2 + c;
    hw = hr + c;  nw = bolt_d/2 + c;
    // The head's front rim through the turn: its worst distance from the cavity's axis, which must stay under ri - c.
    front = max([for (i = [0:90]) let(p = phi_lock + (180 - phi_lock)*i/90)
        sqrt(pow(u_head + head_k - ecc*cos(p), 2) + pow(hr + ecc*sin(p), 2))]);
    x_face = -c;                                                    // panel B's mating face
    x_ins = x_face - dc;                                            // insert top, DRAW_CLR under the face
    need = x_head - (x_ins - ins_l);                                // shortest bolt through the insert
    bolt_l = [for (l = [16, 20, 25, 30, 35, 40]) if (l >= need) l][0];   // ISO 14580 stock lengths
    x_tip = x_head - bolt_l;
    hole_d = max(ins_l + relief, x_face - x_tip + relief);          // insert hole depth from the face
    ins_id = 0.84*bolt_d;                                           // insert bore envelope (F2-01's)
    wall = cam_r - inner_r - ecc;
    clamp = function(x) max(0, min(1, x));
    phi = phi_lock + (180 - phi_lock)*clamp(POSE/turn_end);
    pull = travel*clamp((POSE - turn_end)/(1 - turn_end));
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 2, "cam wall under 2 mm");
    assert(cam_top <= h, "cam stands above panel A");
    assert(cam_top - drive_d - cav_top >= 1.2, "driver slot breaks into the cavity");
    assert(cx - bore >= 2 && w/2 - bore >= 2, "panel A wall beside the bore under 2 mm");
    assert(front < inner_r - c, "head's front rim hits the cavity during the turn");
    assert(panel_t - hole_d >= 2, "panel B back under 2 mm");
    assert(travel > x_head + head_k, "withdrawal leaves the head in panel A");

    module on_axis(x0) translate([x0, 0, zc]) rotate([0, 90, 0]) children();   // local +z is world +x

    module panel_a() difference() {
        translate([0, -w/2, 0]) cube([len, w, h]);
        translate([cx, 0, floor_t]) cylinder(r=bore, h=h);
        translate([-1, 0, 0]) rotate([90, 0, 90]) linear_extrude(cx + 1)       // head entry, roofed for the print
            polygon([[-hw, zc - hw], [hw, zc - hw], [hw, zc + hw], [0, zc + hw + roof*hw], [-hw, zc + hw]]);
    }
    module panel_b() difference() {
        translate([x_face - panel_t, -w/2, 0]) cube([panel_t, w, panel_h]);
        on_axis(x_face - hole_d) cylinder(d=ins_hole, h=hole_d + 0.01, $fn=32);
    }
    module insert() on_axis(x_ins - ins_l) difference() {
        cylinder(d=ins_hole - 2*dc, h=ins_l, $fn=32);
        translate([0, 0, -0.01]) cylinder(d=ins_id, h=ins_l + 0.02, $fn=32);
    }
    // Bolt envelope: shank at the insert's bore - 2 DRAW_CLR inside the insert, at M4 - 2 DRAW_CLR from its top out.
    module bolt() union() {
        on_axis(x_tip) cylinder(d=ins_id - 2*dc, h=x_ins + 0.5 - x_tip, $fn=32);
        on_axis(x_ins + dc) cylinder(d=bolt_d - 2*dc, h=x_head + 0.5 - x_ins - dc, $fn=32);
        on_axis(x_head) cylinder(d=head_d - 2*dc, h=head_k - dc, $fn=32);
    }
    // Cam frame: axis at the origin, cavity offset +x, mouth along +x; drawn turned phi about the axis.
    module neck_rect(a) rotate([0, 0, -a]) translate([-cam_r - 1.5, -nw]) square([cam_r + 1.5 + u_head + 1, 2*nw]);
    module cam() difference() {
        translate([0, 0, cam_z0]) cylinder(r=cam_r, h=cam_h);
        translate([ecc, 0, cam_z0 - 1]) cylinder(r=inner_r, h=cav_top - cam_z0 + 1);
        translate([0, -hw, cam_z0 - 1]) cube([cam_r + 1, 2*hw, cav_top - cam_z0 + 1]);
        n = ceil((180 - phi_lock)/2);
        translate([0, 0, cam_z0 - 1]) linear_extrude(slot_top - cam_z0 + 1)    // the shank's path through the turn
            for (i = [0:n - 1]) hull() {
                neck_rect(phi_lock + (180 - phi_lock)*i/n); neck_rect(phi_lock + (180 - phi_lock)*(i + 1)/n);
            }
        translate([-cam_r - 1, -drive_w/2, cam_top - drive_d]) cube([2*cam_r + 2, drive_w, drive_d + 1]);
    }
    if (PART == "panel_a" || PART == "all") panel_a();
    if (PART == "panel_b" || PART == "all") translate([-pull, 0, 0]) panel_b();
    if (PART == "insert" || PART == "all") translate([-pull, 0, 0]) insert();
    if (PART == "bolt" || PART == "all") translate([-pull, 0, 0]) bolt();
    if (PART == "cam" || PART == "all") translate([cx, 0, 0]) rotate([0, 0, phi]) cam();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"panel_a\",\"panel_b\",\"cam\",\"bolt\",\"insert\"],",
        "\"bear\":[[\"panel_a\",\"panel_b\"],[\"cam\",\"bolt\"],[\"cam\",\"panel_a\"],[\"bolt\",\"insert\"],",
        "[\"insert\",\"panel_b\"]],",
        "\"moves\":[\"cam\",\"panel_b\",\"bolt\",\"insert\"],",
        "\"stays\":[\"panel_a\",\"cam\",\"panel_b\",\"bolt\",\"insert\"],",
        "\"motion_windows\":{\"cam_moves\":[0,", turn_end, "],\"cam_stays\":[[", turn_end, ",1]],",
        "\"panel_b_stays\":[[0,", turn_end, "]],\"panel_b_moves\":[", turn_end, ",1],",
        "\"bolt_stays\":[[0,", turn_end, "]],\"bolt_moves\":[", turn_end, ",1],",
        "\"insert_stays\":[[0,", turn_end, "]],\"insert_moves\":[", turn_end, ",1]},",
        "\"print\":{\"panel_a\":\"+z\",\"panel_b\":\"+x\",\"cam\":\"-z\"},",
        "\"bought\":[\"bolt\",\"insert\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bore_d=", 2*bore, " phi_lock_deg=", phi_lock, " phi_deg=", phi,
        " lip_lock_x=", max(gs), " lip_open_x=", lip_x(180, ecc, inner_r, hr), " draw=", draw,
        " overturn_loosen=", max(gs) - lip_x(0, ecc, inner_r, hr), " head_back_x=", x_head, " head_lip_gap=", c,
        " contact=2 points at y=+-", hr, " head_front_rim_max_r=", front, " cavity_limit=", inner_r - c,
        " cam_wall_min=", wall, " shank_slot=", 2*nw, " head_entry=", 2*hw,
        " bolt=ISO14580 M", bolt_d, "x", bolt_l, " head_stand=", x_head - x_face, " insert=M", bolt_d, " heat-set ",
        ins_l, " long hole ", ins_hole, " thread_engaged=", ins_l, " tip_past_insert=", (x_ins - ins_l) - x_tip,
        " hole_depth=", hole_d, " panel_b_back=", panel_t - hole_d,
        " pull=", pull, " fit_verified=0 force_modelled=0"));
}
cam_lock_knockdown(EMIT=true);
