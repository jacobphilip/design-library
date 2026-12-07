// F5-07 pocket screw (joint: joinery A2-20) — the 15° pocket-hole drill guide. SOLID-SPEC. mm. 2026-10-19.
// One printed jig sits on the rail's face, and a 2 mm lip registers on the rail's end. A bought steel bushing is pressed in to guide the 3/8 stepped bit.
// Load: drilling thrust along the axis → bit collar → bushing → 40° cone seat → jig → clamp onto the board face.
// The lip only locates (thrust pulls it off the end). Clamp on the 15° top face with a swivel pad; clamps are in no inventory.
// Board frame = web/model.js (rail top z=T, end x=0, axis exits the end at EXIT_Z), and so are ANGLE, T, EXIT_Z, SEAT,
// STEP, PILOT_D and W. Model frame: the bore axis is z, the bushing face at z=0, and the bit drills -z. No library: cylinder/polygon.
// BUSHING: ANSI B94.33 type P headless press-fit, 5/16–7/16 hole range, P-40 body 0.6267/0.6264 in, 3/4 in (P-40-12)
// chosen from the stock lengths (amesweb.info type P table). The envelope is drawn DRAW_CLR under the printed seat. The real
// body is PRESS over it; the gate checks the seat, not the press (as F2-01 does).
// MEASURED: nothing. CLR 0.20 (bit relief bore, per face) and PRESS 0.10 diametral are UNVERIFIED; read the slop coupon.
// Chosen here: LIP, WALL, FRONT_H, FENCE_T, FENCE_D, CONE, BODY_OUT, PARK. Bit envelope as model.js: Ø3.6 pilot with 12 mm
// from step to tip, 3/8 body. The stop collar is not drawn; COLLAR_SET in DERIVED is where it goes.
// POSE 0 = drilled to depth (pilot tip 2.75 short of the end), 1 = bit withdrawn clear of the bushing.
// The bit runs unguided from the bushing to the mouth (DERIVED unguided), because a Ø16 body can't come nearer at 15°.
// Print PETG, 0.4 nozzle, bushing face down (-z): both bores stand vertical and round, and the sole and fence are walls. The seat cone
// is 40° off vertical, and the lip is a 2 mm ledge (within Gate 7's ledge limit). About 100 mm tall on a 31×36 face, so use a brim. Watch elephant foot at the seat mouth.
ANGLE = 15;          // deg, pocket axis to the board face
T = 18.26;           // mm board thickness, 23/32 ACX
EXIT_Z = 7;          // mm axis meets the board end this far above the far face
SEAT = 14.75;        // mm pocket floor (bit step) to the board end, along the axis
STEP = 12;           // mm bit step to tip
BIT_D = 9.525;       // mm 3/8 in bit body
PILOT_D = 3.6;       // mm bit pilot
BUSH_OD = 15.918;    // mm P-40 body, 0.6267 in max
BUSH_ID = 9.525;     // mm 3/8 in bore
BUSH_L = 19.05;      // mm 3/4 in, P-40-12
PRESS = 0.10;        // mm diametral interference of the seat on BUSH_OD, UNVERIFIED
CLR = 0.20;          // mm per face, bit relief bore below the bushing, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
W = 36;              // mm jig width (y)
WALL = 3;            // mm least jig wall over the bushing seat
LIP = 1;             // mm printed floor between the seat cone's lowest point and the sole
FRONT_H = 5;         // mm jig top above the board face at the fence (clamp purchase)
FENCE_T = 4;         // mm registration lip thickness (x)
FENCE_D = 2;         // mm registration lip depth down the board end; a ledge in print, keep <= 2
CONE = 40;           // deg seat-cone half-angle; under 45 so it prints unsupported
BODY_OUT = 15;       // mm bit body showing behind the bushing at depth (the collar's room)
HEX_AF = 6.35;       // mm 1/4 in hex shank
HEX_L = 12;          // mm hex shank drawn
PARK = 8;            // mm bit tip behind the bushing face at POSE 1
PART = "all";        // jig | bushing | bit | all | none
POSE = 0;            // 0 drilled to depth, 1 bit withdrawn clear
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module pocket_screw_guide(angle=ANGLE, t=T, exit_z=EXIT_Z, seat=SEAT, step=STEP, bit_d=BIT_D, pilot_d=PILOT_D,
        bush_od=BUSH_OD, bush_id=BUSH_ID, bush_l=BUSH_L, press=PRESS, clr=CLR, draw_clr=DRAW_CLR, w=W, wall=WALL,
        lip=LIP, front_h=FRONT_H, fence_t=FENCE_T, fence_d=FENCE_D, cone=CONE, body_out=BODY_OUT, hex_af=HEX_AF,
        hex_l=HEX_L, park=PARK, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.01;
    C = cos(angle);  S = sin(angle);
    P = function(a, n=0) [a*C + n*S, exit_z - a*S + n*C];      // axis coord a (toward the end), normal offset n → [x, z]
    r_seat = (bush_od - press)/2;  r_rel = bit_d/2 + clr;  r_pil = pilot_d/2;  r_bit = bit_d/2 - draw_clr;
    a_mouth = -(t - exit_z)/S;                                   // axis meets the board face
    a_floor = -seat;  a_tip = a_floor + step;                    // bit step and tip at depth
    a_b = (exit_z - t - lip - r_seat*C)/S;                       // seat cone starts: its lowest point LIP above the sole
    a_top = a_b - bush_l;                                        // bushing face = jig back face
    cone_l = (r_seat - r_rel)/tan(cone);
    a_rel = (exit_z - t + r_rel*C)/S + 1;                        // relief bore runs 1 mm past where it leaves the sole
    n_bot = (t - exit_z + a_top*S)/C;                            // back face meets the sole
    n_top = max(r_seat + wall, (t + front_h - exit_z + fence_t*tan(angle))*C);
    z_front = exit_z - fence_t*tan(angle) + n_top/C;
    travel = a_tip - a_top + park;
    a_bit = a_tip - travel*POSE;
    collar_set = a_tip - a_top;                                  // tip to the bushing face at depth: set the stop collar here
    unguided = a_mouth - a_b;
    lip_x = P(a_tip, r_pil)[0];                                  // pilot's highest point at depth, x
    assert(POSE >= 0 && POSE <= 1);
    assert(fence_d <= 2, "the registration lip is a ledge in print; Gate 7 fails a ledge over 2 mm");
    assert(cone < 45, "seat cone would overhang in print");
    assert(lip_x < 0 && t - fence_d > P(a_tip, r_pil)[1], "the bit at depth reaches the registration lip");
    assert(n_top - r_seat >= 1.2 && -n_bot - r_seat >= 1.2, "jig wall at the seat under three 0.4 mm lines");
    assert(w/2 - r_seat >= 1.2, "jig side wall at the seat under three 0.4 mm lines");
    assert(r_bit < bush_id/2 && hex_af/sqrt(3) < bush_id/2, "the bit does not pass the bushing");

    module ax(a) translate([P(a)[0], 0, P(a)[1]]) rotate([0, angle - 90, 0]) children();   // local +z = back up the axis
    module frame() rotate([0, 90 - angle, 0]) translate([-P(a_top)[0], 0, -P(a_top)[1]]) children();

    module jig() difference() {
        rotate([90, 0, 0]) linear_extrude(w, center=true) polygon([P(a_top, n_bot), [0, t], [0, t - fence_d],
            [fence_t, t - fence_d], [fence_t, z_front], P(a_top, n_top)]);
        ax(a_b) {
            cylinder(r=r_seat, h=bush_l + 1);
            translate([0, 0, -cone_l]) cylinder(r1=r_rel, r2=r_seat, h=cone_l + eps);
            translate([0, 0, -(a_rel - a_b)]) cylinder(r=r_rel, h=a_rel - a_b + eps);
        }
    }
    module bushing() ax(a_b - draw_clr) difference() {
        cylinder(r=r_seat - draw_clr, h=bush_l);
        translate([0, 0, -eps]) cylinder(d=bush_id, h=bush_l + 2*eps);
    }
    module bit() ax(a_bit) union() {
        cylinder(r1=0, r2=r_pil, h=2 + eps);
        translate([0, 0, 2]) cylinder(r=r_pil, h=step - 2 + eps);
        translate([0, 0, step]) cylinder(r1=r_pil, r2=r_bit, h=1.5 + eps);
        translate([0, 0, step + 1.5]) cylinder(r=r_bit, h=collar_set + body_out - step - 1.5 + eps);
        translate([0, 0, collar_set + body_out]) rotate([0, 0, 30]) cylinder(r=hex_af/sqrt(3), h=hex_l, $fn=6);
    }
    frame() {
        if (PART == "jig" || PART == "all") jig();
        if (PART == "bushing" || PART == "all") bushing();
        if (PART == "bit" || PART == "all") bit();
    }

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"jig\",\"bushing\",\"bit\"],",
        "\"bear\":[[\"jig\",\"bushing\"],[\"bushing\",\"bit\"]],\"moves\":[\"bit\"],\"stays\":[\"jig\",\"bushing\"],",
        "\"print\":{\"jig\":\"-z\"},\"bought\":[\"bushing\",\"bit\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("angle=", angle, " board_t=", t, " exit_z=", exit_z, " mouth_x=", P(a_mouth)[0],
        " pocket_floor_to_end=", seat, " pilot_tip_short_of_end=", -a_tip, " bushing=P-40-12 od=", bush_od,
        " id=", bush_id, " l=", bush_l, " seat_bore=", 2*r_seat, " press_diametral=", press,
        " bushing_drawn_od=", 2*(r_seat - draw_clr), " relief_bore=", 2*r_rel, " clr_per_face=", clr,
        " seat_cone_lowest_above_sole=", lip, " wall_over_seat=", n_top - r_seat, " wall_under_seat=", -n_bot - r_seat,
        " side_wall=", w/2 - r_seat, " unguided=", unguided, " collar_set_from_tip=", collar_set,
        " bit_travel=", travel, " bit_withdrawn=", travel*POSE, " lip_depth=", fence_d,
        " jig_x=", P(a_top, n_bot)[0], "..", fence_t, " jig_z=", t - fence_d, "..", P(a_top, n_top)[1],
        " back_face=", n_top - n_bot, "x", w, " print_height=", fence_t*C - (t - fence_d - exit_z)*S - a_top,
        " fit_verified=0"));
}
pocket_screw_guide(EMIT=true, FACETS=$fn);
