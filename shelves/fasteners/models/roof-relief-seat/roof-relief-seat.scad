// F4-20 horizontal roof relief — SOLID-SPEC. mm. 2026-10-19.
// Load is tension +Z: the ISO 4762 head bears on the counterbore floor (z=THRU); the DIN 934
// nut bears on the far face of the plate. The hex key only turns the screw; it carries no load.
// Wraps BOSL2 teardrop() at OVH (apex r/sin OVH) and nut_info()/screw_info() for the ISO sizes.
// The page is a +Y half-section on the bore axis; the coupon is the whole bracket, depth 2*D.
// Both bores are pointed teardrops. The plate's hole stays round, as the page draws it.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Nut thickness 4 is DIN 934 via nut_info
// (ISO 4032 max is 4.7). Socket depth is the page's 3 mm; BOSL2 drive_depth is diam/2 = 2.5.
// No threads. The page's sagged round roof (relief 0) is the failure picture and is not this solid.
// Print PETG, 0.4 preferred: bracket on the -Y face, layers stack +Y, teardrop point up.
// Plate, if printed, lies flat (+Z). Flanks sit at OVH so the roof has no flatter cap.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>

W = 36;             // mm bracket width along X (page)
D = 16;             // mm bore axis to the roof face; the page sections here, the coupon is 2*D deep
THRU = 8;           // mm clearance length under the counterbore floor (page)
CB = 6;             // mm counterbore depth, DIN 974 coarse (page)
HOLE_D = 5.5;       // mm ISO 273 normal clearance, page hole_r 2.75
CB_D = 11;          // mm counterbore diameter, DIN 974 coarse, page cb_r 5.5
OVH = 45;           // deg teardrop flank from vertical, the page's overhang limit
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
SIZE = "M5";        // ISO thread of the socket screw and the nut
SCREW_L = 20;       // mm ISO 4762 length under the head (page engage, grade M5 x 20)
SOCKET_D = 3;       // mm hex socket depth, the page's socket_d (BOSL2 table is 2.5)
PLATE_T = 4;        // mm clamped plate (page)
KEY_L = 38;         // mm hex-key long arm (page)
ARM_L = 22;         // mm hex-key short arm (page)
ARM_W = 4;          // mm short-arm section (page)
PARK = 24;          // mm the key sits above its seat at POSE 0 (page)
TRAVEL = 30;        // mm the screw backs out with the key (page)
NOZZLE = 0.4;       // mm nozzle the roof-wall readout is quoted on (page); not a scale
PART = "all";       // bracket | plate | screw | nut | key | all | none
POSE = 0;           // 0 seated, key parked; .3-.7 key seats; .7-1 screw and key back out
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module roof_relief_seat(w=W, depth=D, thru=THRU, cb=CB, hole_d=HOLE_D, cb_d=CB_D, ovh=OVH, clr=CLR,
        draw_clr=DRAW_CLR, size=SIZE, screw_l=SCREW_L, socket_d=SOCKET_D, plate_t=PLATE_T, key_l=KEY_L,
        arm_l=ARM_L, arm_w=ARM_W, park=PARK, travel=TRAVEL, nozzle=NOZZLE, PART=PART, POSE=POSE,
        EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    scr = screw_info(str(size, ",", screw_l), head="socket", drive="hex");
    nut = nut_info(size, thickness="DIN");   // DIN 934: M5 is 8 AF x 4, the page's nut_t
    shank_d = struct_val(scr, "diameter");
    head_d = struct_val(scr, "head_size");
    head_h = struct_val(scr, "head_height");
    key_af = struct_val(scr, "drive_size");
    nut_af = struct_val(nut, "width");
    nut_h = struct_val(nut, "thickness");
    apex_cb = (cb_d/2) / sin(ovh);
    apex_hole = (hole_d/2) / sin(ovh);
    roof_wall = depth - apex_cb;
    head_roof = cb_d/2 - head_d/2;
    key_ac = (key_af/2) / cos(30);            // across-corners radius of the nominal hex key
    access = cb_d/2 - key_ac;
    past = screw_l - thru - plate_t - nut_h - 2*draw_clr;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    lift = travel * win(0.7, 1);              // screw backs out
    tool = park * (1 - win(0.3, 0.7)) + lift; // key: parked, then into the socket, then out with the screw
    seat = thru + draw_clr;                    // head underside, DRAW_CLR off the counterbore floor
    tip = seat + head_h - socket_d + c;       // key tip, CLR short of the socket floor
    assert(POSE >= 0 && POSE <= 1);
    assert(apex_cb + 2*nozzle <= depth, "teardrop apex leaves under two lines of roof");
    assert(head_roof > 0.5, "screw head does not pass the counterbore");
    assert(access > 0.5, "hex key blocked by the counterbore");
    assert(past > 0, "screw does not reach through the nut");
    assert(socket_d < head_h, "socket breaks through the head");

    // Point +Y (the build-up), length along Z, circle centred on the bore axis.
    module z_teardrop(d, z0, h) translate([0, 0, z0 + h/2]) rotate([-90, 0, 0])
        teardrop(d=d, l=h, ang=ovh, anchor=CENTER);

    module bracket() difference() {
        translate([-w/2, -depth, 0]) cube([w, 2*depth, thru + cb]);
        z_teardrop(hole_d, -0.01, thru + 0.01);          // ends on the floor
        z_teardrop(cb_d, thru, cb + 0.01);               // starts on the floor, breaks the top face
    }
    module plate() difference() {
        translate([-w/2, -depth, -plate_t]) cube([w, 2*depth, plate_t]);
        translate([0, 0, -plate_t - 0.01]) cylinder(h=plate_t + 0.02, d=hole_d);
    }
    module screw() translate([0, 0, lift]) difference() {
        union() {
            translate([0, 0, seat]) cylinder(h=head_h, d=head_d);
            translate([0, 0, seat - screw_l]) cylinder(h=screw_l + 0.01, d=shank_d);
        }
        translate([0, 0, seat + head_h - socket_d]) linear_sweep(hexagon(id=key_af), height=socket_d + 0.02);
    }
    module nutp() translate([0, 0, -plate_t - draw_clr - nut_h]) difference() {
        linear_sweep(hexagon(id=nut_af), height=nut_h);
        translate([0, 0, -0.01]) cylinder(h=nut_h + 0.02, d=shank_d + 2*c);
    }
    module key() translate([0, 0, tool]) {
        translate([0, 0, tip]) linear_sweep(hexagon(id=key_af - 2*draw_clr), height=key_l - arm_w + 0.01);
        translate([-key_af/2, -arm_w/2, tip + key_l - arm_w]) cube([arm_l, arm_w, arm_w]);
    }

    if (PART == "bracket" || PART == "all") bracket();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "key" || PART == "all") key();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"bracket\",\"plate\",\"screw\",\"nut\",\"key\"],",
        "\"bear\":[[\"screw\",\"bracket\"],[\"nut\",\"plate\"],[\"bracket\",\"plate\"],[\"screw\",\"nut\"]],",
        "\"moves\":[\"key\",\"screw\"],\"stays\":[\"bracket\",\"plate\",\"nut\"],",
        "\"print\":{\"bracket\":\"+y\",\"plate\":\"+z\"},",
        "\"bought\":[\"screw\",\"nut\",\"key\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("cb_d=", cb_d, " cb_h=", cb, " hole_d=", hole_d, " thru=", thru,
        " apex_cb=", apex_cb, " apex_hole=", apex_hole, " roof_wall=", roof_wall,
        " roof_walls_", nozzle, "=", roof_wall/nozzle, " seat_rim=", (cb_d - hole_d)/2,
        " seat_walls_", nozzle, "=", ((cb_d - hole_d)/2)/nozzle,
        " head_d=", head_d, " head_h=", head_h, " head_roof=", head_roof,
        " key_af=", key_af, " key_ac=", key_ac, " driver_access=", access,
        " nut_af=", nut_af, " nut_h=", nut_h, " nut_radial_clr=", c,
        " screw_l=", screw_l, " past_nut=", past, " backout=", travel,
        " head_seat_gap=", draw_clr, " depth=", 2*depth, " fit_verified=0"));
}
roof_relief_seat(EMIT=true, FACETS=$fn);
