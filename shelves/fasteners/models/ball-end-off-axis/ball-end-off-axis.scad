// F4-05 ball-end hex off-axis. mm. Printed well and tapped receiver; ISO 4762 M5 screw and a 4 mm ball-end key are bought.
// Load is tension +Z. The head bears on the well floor; the thread bears in the receiver bore. The lip blocks a straight key.
// Wraps BOSL2 screw_hole: ISO 273 normal Ø5.5 through the well, tap-drill Ø4.2 (tolerance "tap", nominal minus pitch) in the receiver.
// Proportions are web/model.js: floor 5, well Ø15×6, wall 6.5, lip 4 mm to the axis, 30 mm head room, 15° working angle.
// Whole parts, not the page's Y=0 cutaway. A 50° gusset under the lip is CHOSEN: the page's flat underside is a 7.5 mm ledge,
// and 45° sits on the print gate's limit. The gusset is behind the lip edge; the key path is the page's.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Socket depth 3 is the page's; BOSL2's ISO minimum is 2.5, too
// shallow for the Ø3.9 ball sunk 0.9 mm. The engaged shank is drawn Ø3.8 so it sits CLR inside the tap drill.
// Print PETG or PLA, 0.4 mm nozzle: well on its base, lip up (+z); receiver on its base, bore up (+z).
// Watch the gusset where it leaves the back wall. Torque past 15°, and the maker's 25°, were not measured.
// M5×12 is the ISO 4762 stock length that covers the floor, the two gaps and 6 mm of engagement.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>

CLR = 0.20;         // mm clearance per fitted face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
OX = 14;            // mm well half-width in x (page ox); wall = OX − well radius = 6.5
WY = 14;            // mm well half-width in y (page W; the page kept only the +Y half)
FLOOR = 5;          // mm seat thickness under the screw head
WELL_R = 7.5;       // mm well bore radius
WELL_H = 6;         // mm well bore height above the floor
LIP_T = 4;          // mm lip thickness
LIP_REACH = 0;      // mm lip free edge past the screw axis; 0 ends on the axis
HEAD_ROOM = 30;     // mm lip underside above the seated head's top
OFF = 15;           // deg key off the screw axis; 15 working, 25 the maker's geometry cap
GUSSET = 50;        // deg gusset from horizontal, chosen so the lip prints above the 45° gate
RECV_R = 12;        // mm tapped receiver radius
ENGAGE = 6;         // mm engagement, and the receiver height
HEAD_D = 8.5;       // mm ISO 4762 M5 head diameter (page head_r 4.25; BOSL2 head_size)
HEAD_H = 5;         // mm ISO 4762 M5 head height
SHAFT_D = 5;        // mm M5 major diameter
HEX_AF = 4;         // mm socket across flats, corner toward the lean (page, and BOSL2 drive_size)
SOCKET_D = 3;       // mm socket depth, the page's; BOSL2 drive_depth is the ISO minimum 2.5
BALL_R = 1.95;      // mm ball radius, page Ø3.9
BALL_SINK = 0.9;    // mm ball centre below the socket mouth when the key is in
NECK_L = 5;         // mm neck from the ball centre to the hex arm
ARM_AF = 4;         // mm key arm across flats
ARM_L = 60;         // mm long arm from the ball centre; a real key continues
SHORT_L = 22;       // mm short arm
BEND = 2;           // mm the short arm is set back into the long arm, as the page draws the elbow
PARK = 30;          // mm the key is parked out along its own arm at POSE 0
BOLT_L = 12;        // mm ISO 4762 M5×12 length under the head
HOVER_EXTRA = 0.3;  // mm the page hovers the ball above a tangent seat before it drops
CLEAR_D = 5.5;      // mm ISO 273 normal clearance, BOSL2 tolerance "normal" for M5 (page hole_r 2.75)
TAP_D = 4.2;        // mm M5×0.8 tap drill, BOSL2 tolerance "tap" (nominal minus the 0.8 pitch)
KEY_IN = 0.30;      // POSE where the key starts down its arm (page service)
KEY_DROP = 0.62;    // POSE where the ball starts dropping into the socket
SCREW_OUT = 0.70;   // POSE where the screw starts backing out with the key
PART = "all";       // well | receiver | screw | key | all | none
POSE = 0;           // 0 screw seated, key parked; 1 key in, screw backed out as far as the lip allows
$fn = 48;

function _win(s, a, b) = max(0, min(1, (s - a) / (b - a)));
function _rgap(q, r) =
    let(dx = max(r[0] - q[0], 0, q[0] - r[1]), dz = max(r[2] - q[1], 0, q[1] - r[3]))
    (dx > 0 || dz > 0) ? sqrt(dx * dx + dz * dz)
        : -min(q[0] - r[0], r[1] - q[0], q[1] - r[2], r[3] - q[1]);
// Air clearance of point q to the gusset segment g = [x0, z0, x1, z1]. 1e9 when the foot misses the segment.
function _gseg(q, g) =
    let(dx = g[2] - g[0], dz = g[3] - g[1], den = dx * dx + dz * dz,
        t = den <= 0 ? 0 : ((q[0] - g[0]) * dx + (q[1] - g[1]) * dz) / den,
        nx = -dz, ny = dx, nl = sqrt(nx * nx + ny * ny),
        sd = nl <= 0 ? 0 : ((q[0] - g[2]) * nx + (q[1] - g[3]) * ny) / nl)
    (t < 0 || t > 1) ? 1e9 : -sd;
function _kpts(cx, cz, th, br, arm_l, short_l, step) =
    let(u0 = sin(th), u1 = cos(th), v0 = cos(th), v1 = -sin(th),
        n = floor((arm_l + br) / step), m = floor(short_l / step),
        ex = cx + arm_l * u0, ez = cz + arm_l * u1)
    concat([for (i = [0:n]) let(t = -br + i * step) [cx + t * u0, cz + t * u1]],
           [for (i = [0:m]) let(s = i * step) [ex + s * v0, ez + s * v1]]);
// Least centreline clearance to the host section, minus the arm's circumradius. Points below the head top
// are in the open well, as the page's keyClear skips them.
function _host(cx, cz, th, br, arm_l, short_l, step, rects, gus, top, r_arm) =
    min([for (q = _kpts(cx, cz, th, br, arm_l, short_l, step))
        q[1] < top ? 1e9 : min(concat([for (r = rects) _rgap(q, r)], [_gseg(q, gus)]))]) - r_arm;

module hex_prism(af, h) {
    r = af / sqrt(3);
    linear_extrude(h) polygon([for (i = [0:5]) r * [cos(i * 60), sin(i * 60)]]);
}

module ball_end_off_axis(clr=CLR, draw_clr=DRAW_CLR, ox=OX, wy=WY, floor_t=FLOOR, well_r=WELL_R, well_h=WELL_H,
        lip_t=LIP_T, lip_reach=LIP_REACH, head_room=HEAD_ROOM, off=OFF, gusset=GUSSET, recv_r=RECV_R,
        engage=ENGAGE, head_d=HEAD_D, head_h=HEAD_H, shaft_d=SHAFT_D, hex_af=HEX_AF, socket_d=SOCKET_D,
        ball_r=BALL_R, ball_sink=BALL_SINK, neck_l=NECK_L, arm_af=ARM_AF, arm_l=ARM_L, short_l=SHORT_L,
        bend=BEND, park=PARK, bolt_l=BOLT_L, hover_extra=HOVER_EXTRA, clear_d=CLEAR_D, tap_d=TAP_D,
        key_in=KEY_IN, key_drop=KEY_DROP, screw_out=SCREW_OUT, PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    c = max(0.05, clr);
    info = screw_info("M5", head="socket", drive="hex");
    reach = well_r + lip_reach;
    drop = reach * tan(gusset);
    head_bot = floor_t + c;
    head_top = head_bot + head_h;
    lip_z = head_top + head_room;
    lip_top = lip_z + lip_t;
    bore_top = floor_t + well_h;
    z_gus = lip_z - drop;
    hover = ball_r + ball_sink + hover_extra;
    travel = engage + 2;
    r_arm = arm_af / sqrt(3);
    step = 1;
    rects = [[-ox, -well_r, floor_t, bore_top], [well_r, ox, floor_t, bore_top],
             [-ox, -well_r, bore_top, lip_top], [-well_r, lip_reach, lip_z, lip_top]];
    gus = [-well_r, z_gus, lip_reach, lip_z];
    zb = head_top - ball_sink;
    approach = min([for (a = [0:step:park])
        _host(a * sin(off), zb + hover + a * cos(off), off, ball_r, arm_l, short_l, step, rects, gus, head_top, r_arm)]);
    // How far the seated key can rise before its envelope meets the lip. Full travel when the lip allows it.
    lift_max = max([for (L = [0:step:travel])
        _host(0, zb + L, off, ball_r, arm_l, short_l, step, rects, gus, head_top, r_arm) >= c ? L : 0]);
    lifted = _host(0, zb + lift_max, off, ball_r, arm_l, short_l, step, rects, gus, head_top, r_arm);
    // Page service: parked along the arm, down to a hover, drop into the socket, then the screw backs out.
    a_now = park * (1 - _win(POSE, key_in, key_drop));
    plunge = hover * (1 - _win(POSE, key_drop, screw_out));
    lift = lift_max * _win(POSE, screw_out, 1);
    ball_x = a_now * sin(off);
    ball_z = zb + a_now * cos(off) + plunge + lift;
    br = ball_r - draw_clr;
    neck_r = br * cos(40);
    engage_d = tap_d - 2 * c;
    tip = head_bot - bolt_l;
    assert(POSE >= 0 && POSE <= 1);
    assert(abs(struct_val(info, "head_size") - head_d) < 0.01, "HEAD_D is not BOSL2's ISO 4762 M5 head");
    assert(abs(struct_val(info, "head_height") - head_h) < 0.01, "HEAD_H is not BOSL2's ISO 4762 M5 head");
    assert(abs(struct_val(info, "drive_size") - hex_af) < 0.01, "HEX_AF is not BOSL2's M5 hex socket");
    assert(reach > 1 && drop > reach, "the gusset must be steeper than 45° and the lip must reach");
    assert(z_gus > bore_top + 2, "the gusset drops into the well");
    assert(socket_d - ball_sink - br >= c - 1e-6, "the ball bottom is closer than CLR to the socket floor");
    assert(bolt_l >= head_bot - (-c) + engage, "M5 stock length does not reach through the receiver");
    assert(approach >= 3 && lifted >= 3, "driver access under 3 mm; the coupon is the 15° well");
    assert(lift_max >= travel - 1e-9, "the lip stops the screw short of the page's extraction");

    module well() difference() {
        union() {
            translate([-ox, -wy, 0]) cube([2 * ox, 2 * wy, bore_top]);
            translate([-ox, -wy, bore_top - 0.02]) cube([ox - well_r, 2 * wy, lip_top - (bore_top - 0.02)]);
            translate([-well_r - 0.02, -wy, lip_z]) cube([reach + 0.02, 2 * wy, lip_t]);
            translate([0, wy, 0]) rotate([90, 0, 0]) linear_extrude(2 * wy) polygon([
                // the apex stops 0.05 short of the lip edge: on it, the union left a non-manifold edge (session review)
                [-well_r - 0.02, z_gus], [-well_r, z_gus], [lip_reach - 0.05, lip_z],
                [lip_reach - 0.05, lip_z + 0.02], [-well_r - 0.02, lip_z + 0.02]]);
        }
        translate([0, 0, floor_t]) cylinder(r=well_r, h=well_h + 0.02);
        translate([0, 0, -0.01])
            screw_hole("M5", head="none", tolerance="normal", counterbore=0, bevel=false,
                l=floor_t + 0.02, anchor=BOTTOM, $slop=0);
    }
    module receiver() difference() {
        translate([0, 0, -c - engage]) cylinder(r=recv_r, h=engage);
        translate([0, 0, -c - engage - 0.01])
            screw_hole("M5", head="none", tolerance="tap", counterbore=0, bevel=false,
                l=engage + 0.02, anchor=BOTTOM, $slop=0);
    }
    module screw() translate([0, 0, lift]) difference() {
        union() {
            translate([0, 0, head_bot]) cylinder(d=head_d, h=head_h);
            translate([0, 0, 0.05]) cylinder(d=shaft_d, h=head_bot + 0.02 - 0.05);
            translate([0, 0, tip]) cylinder(d=engage_d, h=0.15 - tip);
        }
        translate([0, 0, head_top - socket_d]) hex_prism(hex_af, socket_d + 0.02);
    }
    module key() translate([ball_x, 0, ball_z]) rotate([0, off, 0]) union() {
        sphere(r=br);
        translate([0, 0, br * sin(40) - 0.01]) cylinder(r=neck_r, h=neck_l - (br * sin(40) - 0.01));
        translate([0, 0, neck_l - 0.02]) hex_prism(arm_af - 2 * draw_clr, arm_l - (neck_l - 0.02));
        translate([0, 0, arm_l - bend]) rotate([0, 90, 0]) hex_prism(arm_af - 2 * draw_clr, short_l);
    }
    if (PART == "well" || PART == "all") well();
    if (PART == "receiver" || PART == "all") receiver();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "key" || PART == "all") key();

    seated = _host(0, zb, off, ball_r, arm_l, short_l, step, rects, gus, head_top, r_arm);
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"well\",\"receiver\",\"screw\",\"key\"],",
        "\"bear\":[[\"screw\",\"well\"],[\"screw\",\"receiver\"]],",
        "\"moves\":[\"key\",\"screw\"],\"stays\":[\"well\",\"receiver\",\"screw\"],",
        "\"motion_windows\":{\"screw_moves\":[", screw_out, ",1],\"screw_stays\":[0,", screw_out, "]},",
        "\"print\":{\"well\":\"+z\",\"receiver\":\"+z\"},",
        "\"bought\":[\"screw\",\"key\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "off_deg=", off, " approach_mm=", approach, " seated_mm=", seated,
        " lift_max_mm=", lift_max, " lift_clear_mm=", lifted, " travel_mm=", travel,
        " head_gap_mm=", c, " stack_gap_mm=", c, " thread_radial_mm=", c,
        " clear_d=", clear_d, " tap_d=", tap_d, " engage_drawn_d=", engage_d,
        " bolt=ISO4762_M5x", bolt_l, " tip_z=", tip, " receiver_bottom=", -c - engage,
        " protrusion_mm=", (-c - engage) - tip,
        " wall_mm=", ox - well_r, " wall_lines_0.4=", (ox - well_r) / 0.4,
        " lip_mm=", lip_t, " lip_lines_0.4=", lip_t / 0.4, " floor_mm=", floor_t,
        " gusset_deg=", gusset, " gusset_z=", z_gus, " lip_z=", lip_z, " head_room_mm=", head_room,
        " ball_drawn_d=", 2 * br, " neck_drawn_d=", 2 * neck_r,
        " socket_d=", socket_d, " bosl_drive_depth=", struct_val(info, "drive_depth"),
        " pose=", POSE, " key_x=", ball_x, " key_z=", ball_z, " screw_lift_mm=", lift,
        " fit_verified=0"));
}
ball_end_off_axis(EMIT=true, FACETS=$fn);
