// A5-35 printed dowel jig with steel bushings (the jig that cuts A2-10). mm. 2026-10-19.
// One printed part: a 12 mm plate with a face fence, sitting on the top edge of a 19 mm board, with two press
// seats for headed steel drill bushings (6 bore x 12 OD x 12 long, 16 x 2 head: the page's sizes; DIN 172 lists
// a 10 mm OD for a 6 mm bore, so check the bought one against BUSH_OD before printing).
// Load: the drill's feed pushes -z through the bushing heads onto the jig's top face, and the jig rests on the board
// edge; the bit's side thrust goes bushing -> seat wall -> fence -> board face. Clamp it; no clamp is drawn.
// Geometry and defaults are web/model.js's (2026-09-17). No library: cube() and cylinder() only.
// PRESS 0.10 mm diametral interference is my choice (bearing-seat-685's starting value), UNVERIFIED in PETG:
// print one seat first and adjust. The jig is drawn at its free, as-printed bore at every pose (it is never
// deformed), and each bushing envelope DRAW_CLR under that bore and DRAW_CLR above its seat face.
// MEASURED: nothing. CLR 0.20 (fence to board face, plate to board edge) is UNVERIFIED.
// Bit (DIN 338 6 mm jobber drill), bushings and board are bought envelopes; the bit is smooth, tip at the hole floor.
// Depth is NOT set by the jig: use a stop collar on the bit (hole floor is BOARD_H - DEPTH above the board's base).
// Print (PETG): jig upside down (-z), top face on the bed, so the fence rises from it and the seats are plain
// vertical holes with no bridge. Watch elephant foot at the bed face: it is the seat's mouth; deburr it before
// pressing. Press the bushings in with a vise, square, head down onto the top face.
STOCK = 19;          // mm board thickness (actual 1x pine), y
BOARD_L = 76;        // mm board length drawn, x
BOARD_H = 40;        // mm board height drawn, its top edge at z=BOARD_H
JIG_L = 68;          // mm jig length, x
JIG_T = 12;          // mm plate thickness = bushing engagement
FENCE_T = 5;         // mm fence thickness, y
FENCE_H = 18;        // mm fence drop below the board's top edge
PITCH = 32;          // mm centre distance between the two holes
DRILL_D = 6;         // mm drill diameter and bushing bore
BUSH_OD = 12;        // mm bushing outside diameter (nominal)
FLANGE_D = 16;       // mm bushing head diameter
FLANGE_T = 2;        // mm bushing head thickness
DEPTH = 18;          // mm blind hole depth
STICK = 20;          // mm bit shown above the bushing head
PRESS = 0.10;        // mm diametral interference of the press seats, UNVERIFIED
CLR = 0.20;          // mm clearance per face, fence and plate to board, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
WITHDRAW = 35;       // mm bit travel at POSE 1
PART = "all";        // jig | bushing_a | bushing_b | bit | board | all | none
POSE = 0;            // 0 = bit at the floor of the first hole, 1 = withdrawn WITHDRAW, clear of its bushing
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dowel_jig_bushings(stock=STOCK, board_l=BOARD_L, board_h=BOARD_H, jig_l=JIG_L, jig_t=JIG_T,
        fence_t=FENCE_T, fence_h=FENCE_H, pitch=PITCH, drill_d=DRILL_D, bush_od=BUSH_OD, flange_d=FLANGE_D,
        flange_t=FLANGE_T, depth=DEPTH, stick=STICK, press=PRESS, clr=CLR, draw_clr=DRAW_CLR,
        withdraw=WITHDRAW, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    seat_d = bush_od - press;                  // printed seat bore
    bush_d = seat_d - 2*draw_clr;              // bushing envelope OD as drawn
    xs = [-pitch/2, pitch/2];
    z0 = board_h + clr;                        // jig underside
    z1 = z0 + jig_t;                           // jig top face, the bushing heads' seat
    y0 = -stock/2 - clr - fence_t;             // fence's outer face
    y1 = stock/2 + clr;                        // plate's far edge
    floor_z = board_h - depth;                 // hole floor
    tip = floor_z + clr + withdraw*POSE;       // bit tip
    bit_top = z1 + flange_t + stick;
    bit_l = bit_top - (floor_z + clr);
    wall = min(y1 - seat_d/2, jig_l/2 - pitch/2 - seat_d/2, (pitch - seat_d)/2);
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 2, "a seat wall is under 2 mm");
    assert(pitch > flange_d, "bushing heads overlap");
    assert(flange_d/2 <= y1, "bushing head overhangs the plate");
    assert(floor_z >= 2, "blind hole floor under 2 mm");
    assert(fence_h < board_h, "fence runs past the board");

    module jig() difference() {
        union() {
            translate([-jig_l/2, y0, z0]) cube([jig_l, y1 - y0, jig_t]);
            translate([-jig_l/2, y0, board_h - fence_h]) cube([jig_l, fence_t, fence_h + clr + 1]);
        }
        for (x = xs) translate([x, 0, z0 - 1]) cylinder(d=seat_d, h=jig_t + 2);
    }
    module bushing(x) translate([x, 0, z0 + draw_clr]) difference() {
        union() {
            cylinder(d=bush_d, h=jig_t + 0.01);
            translate([0, 0, jig_t]) cylinder(d=flange_d, h=flange_t);
        }
        translate([0, 0, -1]) cylinder(d=drill_d, h=jig_t + flange_t + 2);
    }
    module bit() translate([xs[0], 0, tip]) cylinder(d=drill_d - 2*draw_clr, h=bit_l);
    module board() difference() {
        translate([-board_l/2, -stock/2, 0]) cube([board_l, stock, board_h]);
        for (x = xs) translate([x, 0, floor_z]) cylinder(d=drill_d, h=depth + 1);
    }
    if (PART == "jig" || PART == "all") jig();
    if (PART == "bushing_a" || PART == "all") bushing(xs[0]);
    if (PART == "bushing_b" || PART == "all") bushing(xs[1]);
    if (PART == "bit" || PART == "all") bit();
    if (PART == "board" || PART == "all") board();

    v_jig = jig_l*(y1 - y0)*jig_t - 2*PI*(seat_d/2)^2*jig_t + jig_l*fence_t*(fence_h + clr);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"jig\",\"bushing_a\",\"bushing_b\",\"bit\",\"board\"],",
        "\"bear\":[[\"bushing_a\",\"jig\"],[\"bushing_b\",\"jig\"],[\"jig\",\"board\"],[\"bit\",\"bushing_a\"]],",
        "\"moves\":[\"bit\"],\"stays\":[\"jig\",\"bushing_a\",\"bushing_b\",\"board\"],\"clr\":", clr, ",",
        "\"print\":{\"jig\":\"-z\"},\"bought\":[\"bushing_a\",\"bushing_b\",\"bit\",\"board\"],",
        "\"analytic\":{\"jig\":", v_jig, "}}"));
    if (EMIT) echo("DERIVED", str("seat_bore=", seat_d, " bush_od=", bush_od, " interference_dia=", press,
        " bush_drawn_od=", bush_d, " engagement=", jig_t, " min_seat_wall=", wall,
        " wall_to_far_edge=", y1 - seat_d/2, " face_to_hole_centre=", stock/2, " pitch=", pitch,
        " hole_depth=", depth, " hole_floor=", floor_z, " fence_gap=", clr, " plate_gap=", clr,
        " bit_drawn_d=", drill_d - 2*draw_clr, " bit_l=", bit_l, " bit_travel=", withdraw*POSE,
        " jig_size=", jig_l, "x", y1 - y0, "x", z1 - (board_h - fence_h), " fit_verified=0 depth_stop=0"));
}
dowel_jig_bushings(EMIT=true, FACETS=$fn);
