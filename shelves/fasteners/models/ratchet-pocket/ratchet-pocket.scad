// F4-21 ratchet pocket — SOLID-SPEC. mm. 2026-10-19.
// Load is torque about Z. The ISO 4032 M6 nut bears on the pocket floor; the M6 stud through that
// floor takes the thread. The neighbouring wall is the face the handle's reset arc has to clear.
// No library: the page's floor bore is Ø6.5 (stud Ø6 + 2×0.25), between ISO 273 close Ø6.4 and
// medium Ø6.6, so it is a plain cylinder, not screw_hole(). No thread is drawn.
// Geometry and the service stroke are web/model.js. The page sections the host to +Y; the solid
// mirrors that half (plate and wall are 2×D in y). The page's lower plate is not part of the coupon.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Nut 10 AF × 5 is the page's ISO 4032 midpoint
// (the max is 5.2). Socket and ratchet are the page's envelopes, not a named SKU.
// POSE 0 parks the tool, which is the page's service start; seated and working is 0.6, the reset
// swing ends at 0.8, and the nut is off the stud at 1.
// Print PETG, pocket up (+z), floor on the bed, no supports. Rim 3 mm is 7.5 lines on 0.4
// and 5 on 0.6; floor 4 mm. Watch the wall where it meets the floor. Torque is unknown.
CLR = 0.20;         // mm per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought face that seats is drawn under nominal
HOLE_C = 0.25;      // mm radial, floor bore over the M6 stud (page hole_c, not CLR)
POCKET_R = 11;      // mm pocket radius (Ø22)
RIM = 3;            // mm pocket wall (page wall)
RESET = 10;         // deg reset arc, 360/36 teeth
WALL_X = 42;        // mm neighbouring wall's inner face from the nut axis
PHI0 = 35;          // deg handle from +X toward +Y at rest
FLOOR_T = 4;        // mm floor under the nut (page plate_t)
POCKET_H = 8;       // mm pocket depth above the floor (page depth)
X0 = -26;           // mm plate min x
X1 = 50;            // mm plate max x
D = 30;             // mm page's +Y extent; the solid mirrors it
FENCE_T = 4;        // mm neighbouring wall thickness
FENCE_H = 44;       // mm wall top, from the plate bottom
NUT_AF = 10;        // mm ISO 4032 M6 across flats
NUT_T = 5;          // mm nut thickness, the page's ISO 4032 midpoint
STUD_R = 3;         // mm M6 stud radius, plain envelope
STUD_UP = 4;        // mm stud proud of the nut's nominal top
SOCK_RO = 7.5;      // mm 10 mm socket body radius (OD 15)
SOCK_L = 22;        // mm socket length
SOCK_LIFT = 0.5;    // mm socket bottom above the floor when seated
HEAD_R = 11;        // mm 1/4 in ratchet head radius (Ø22)
HEAD_H = 8;         // mm ratchet head height
HAND_IN = 9;        // mm handle root, from the axis
HAND_L = 40;        // mm handle drawn out to, from the axis
HAND_W = 10;        // mm handle width
HAND_T = 6;         // mm handle thickness
PARK = 30;          // mm socket parked above its seat at POSE 0
TRAVEL = 20;        // mm nut and socket lift once the swing is done
PART = "all";       // host | nut | stud | ratchet | all | none
POSE = 0;           // 0 parked; .3-.6 socket seats; .6-.8 reset swing; .8-1 nut lifts off
$fn = 64;

function rp_win(t, a, b) = max(0, min(1, (t - a) / (b - a)));
function rp_hand_xmax(phi, hand_in, hand_l, hand_w) =
    max([for (u = [hand_in, hand_l], v = [-hand_w / 2, hand_w / 2]) u * cos(phi) - v * sin(phi)]);
function rp_ngon(r, n) = n / 2 * r * r * sin(360 / n);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module ratchet_pocket(clr=CLR, draw_clr=DRAW_CLR, hole_c=HOLE_C, pocket_r=POCKET_R, rim=RIM, reset=RESET,
        wall_x=WALL_X, phi0=PHI0, floor_t=FLOOR_T, pocket_h=POCKET_H, x0=X0, x1=X1, depth=D,
        fence_t=FENCE_T, fence_h=FENCE_H, nut_af=NUT_AF, nut_t=NUT_T, stud_r=STUD_R, stud_up=STUD_UP,
        sock_ro=SOCK_RO, sock_l=SOCK_L, sock_lift=SOCK_LIFT, head_r=HEAD_R, head_h=HEAD_H,
        hand_in=HAND_IN, hand_l=HAND_L, hand_w=HAND_W, hand_t=HAND_T, park=PARK, travel=TRAVEL,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.01;
    c = max(0.05, clr);
    nut_r = nut_af / sqrt(3);                 // centre to a corner; across flats is nut_af
    bore = nut_r + c;                         // socket bore, round at the nut's corners + CLR
    hole_r = stud_r + hole_c;
    lift = travel * rp_win(POSE, 0.8, 1);
    tool = park * (1 - rp_win(POSE, 0.3, 0.6)) + lift;
    phi = phi0 - reset * rp_win(POSE, 0.6, 0.8);
    rest_x = rp_hand_xmax(phi0, hand_in, hand_l, hand_w);
    arc_x = rp_hand_xmax(phi0 - reset, hand_in, hand_l, hand_w);
    pocket_clr = pocket_r - sock_ro;
    rest_clr = wall_x - rest_x;
    arc_clr = wall_x - arc_x;
    nut_h = nut_t - draw_clr;                 // bottom face drawn under nominal; top stays put
    stud_l = floor_t + nut_t + stud_up;
    sock_z = floor_t + sock_lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "host" || PART == "nut" || PART == "stud"
        || PART == "ratchet", "PART");
    assert(rim >= 1.2 && floor_t >= 1.2, "rim or floor under two 0.6 mm lines");
    assert(pocket_clr > 0, "socket cannot enter the pocket");
    assert(arc_clr > 0 && rest_clr > 0, "reset arc meets the neighbouring wall");
    assert(sqrt(hand_in * hand_in + hand_w * hand_w / 4) < head_r - 0.2, "handle misses the ratchet head");
    assert(sock_lift + sock_l > pocket_h, "ratchet head enters the pocket");
    assert(nut_h > 1 && draw_clr > 0 && draw_clr < c, "DRAW_CLR");

    module host() difference() {
        union() {
            translate([x0, -depth, 0]) cube([x1 - x0, 2 * depth, floor_t]);
            translate([0, 0, floor_t - eps]) difference() {
                cylinder(r=pocket_r + rim, h=pocket_h + eps);
                translate([0, 0, eps]) cylinder(r=pocket_r, h=pocket_h + eps);
            }
            translate([wall_x, -depth, floor_t - eps])
                cube([fence_t, 2 * depth, fence_h - floor_t + eps]);
        }
        translate([0, 0, -eps]) cylinder(r=hole_r, h=floor_t + 2 * eps);
    }
    module nutp() translate([0, 0, floor_t + draw_clr + lift]) difference() {
        linear_extrude(nut_h) polygon([for (i = [0:5]) [nut_r * cos(60 * i), nut_r * sin(60 * i)]]);
        translate([0, 0, -eps]) cylinder(r=stud_r + c, h=nut_h + 2 * eps);
    }
    module stud() cylinder(r=stud_r, h=stud_l);
    module ratchet() translate([0, 0, sock_z + tool]) {
        difference() {
            cylinder(r=sock_ro, h=sock_l);
            translate([0, 0, -eps]) cylinder(r=bore, h=sock_l + 2 * eps);
        }
        translate([0, 0, sock_l - eps]) cylinder(r=head_r, h=head_h + eps);
        translate([0, 0, sock_l + (head_h - hand_t) / 2]) rotate([0, 0, phi])
            translate([hand_in, -hand_w / 2, 0]) cube([hand_l - hand_in, hand_w, hand_t]);
    }

    if (PART == "host" || PART == "all") host();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "stud" || PART == "all") stud();
    if (PART == "ratchet" || PART == "all") ratchet();

    A = function(r) rp_ngon(r, FACETS);
    hex_a = sqrt(3) / 2 * nut_af * nut_af;
    v_host = (x1 - x0) * 2 * depth * floor_t - A(hole_r) * floor_t
        + (A(pocket_r + rim) - A(pocket_r)) * pocket_h
        + fence_t * 2 * depth * (fence_h - floor_t);
    v_nut = (hex_a - A(stud_r + c)) * nut_h;
    v_stud = A(stud_r) * stud_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"host\",\"nut\",\"stud\",\"ratchet\"],",
        "\"bear\":[[\"nut\",\"host\"],[\"nut\",\"stud\"]],",
        "\"moves\":[\"ratchet\",\"nut\"],\"stays\":[\"host\",\"stud\",\"nut\"],",
        "\"motion_windows\":{\"nut_moves\":[0.8,1],\"nut_stays\":[0,0.8]},",
        "\"print\":{\"host\":\"+z\"},\"bought\":[\"nut\",\"stud\",\"ratchet\"],\"clr\":", c, ",",
        "\"analytic\":{\"host\":", v_host, ",\"nut\":", v_nut, ",\"stud\":", v_stud, "}}"));
    if (EMIT) echo("DERIVED", str("pocket_d=", 2 * pocket_r, " pocket_h=", pocket_h,
        " socket_od=", 2 * sock_ro, " socket_to_pocket=", pocket_clr,
        " handle_to_wall_rest=", rest_clr, " handle_to_wall_reset=", arc_clr,
        " access=", min(pocket_clr, rest_clr), " reset_deg=", reset, " phi_rest=", phi0,
        " nut_af=", nut_af, " nut_t=", nut_t, " nut_drawn_h=", nut_h, " nut_corner_r=", nut_r,
        " socket_bore_d=", 2 * bore, " hole_d=", 2 * hole_r, " stud_l=", stud_l, " stud_proud=", stud_up,
        " nut_floor_gap=", draw_clr, " thread_radial=", c,
        " rim_lines_0.4=", rim / 0.4, " rim_lines_0.6=", rim / 0.6,
        " floor_lines_0.4=", floor_t / 0.4, " floor_lines_0.6=", floor_t / 0.6,
        " plate=", x1 - x0, "x", 2 * depth, "x", fence_h,
        " pose=", POSE, " tool_z=", tool, " nut_lift=", lift, " phi=", phi, " fit_verified=0"));
}
ratchet_pocket(EMIT=true, FACETS=$fn);
