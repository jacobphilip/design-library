// F4-04 side-port ratchet — SOLID-SPEC. mm. 2026-10-19. A #8 seat under a roof, reached from +X.
// Load: coupon tension +Z; the #8 head bears on the floor's top face, the thread in wood below (not modelled,
// as F4-15). The roof blocks the +Z axis; a 1/4 in bit ratchet enters the side port, seats and backs it out.
// No library: cube, cylinder, polygon. The #8 is a smooth envelope (page shank r 2.05, head Ø8 x 3; ASME
// B18.6.1 names it, 82° head not drawn). Ratchet: page envelope (Wera 8001 A nominal, unmeasured), not a SKU.
// Geometry and stroke are web/model.js; the page sections to +Y, this is the whole block (side walls at ±Y).
// CHOSEN here, not on the page: the cover's 30° dovetail lips on the floor and roof ends (LIP, DOVE), the
// stop at -Y (STOP), the teardrop seat bore. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// POSE 0 is assembled: cover on, screw seated, ratchet parked outside. .0-.3 cover slides off +Y; .3-.55
// ratchet slides in; .55-.62 seats; .62-.7 resets 30° toward +Y; .7-1 drives back, screw lifts 12.
// Print PETG. Host on its back wall (-X face down, "+x"): floor, roof and side walls stand as walls and nothing
// bridges; the seat bore is a teardrop, point +X. Lip undersides sit 60° from horizontal. Cover lies on its
// inner face ("+x"). Floor 4 = 10 lines on 0.4. Watch the lips' first layers. Torque and pull-out unknown.
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm the bought head is drawn above the floor it seats on
FLOOR = 4;          // mm floor under the head (page floor)
PORT_H = 48;        // mm port height, floor top to roof underside (page port_h)
ROOF_T = 6;         // mm roof (page roof_t)
WALL_T = 6;         // mm back and side walls (page wall_t)
HOST_X = 30;        // mm port mouth from the screw axis (page host_x)
BACK_X = 16;        // mm back wall's inner face from the axis (page back_x)
WALL_Y = 30;        // mm side walls' inner faces from the axis (page wall_y)
COVER_T = 3;        // mm side cover thickness (page cover_t)
DOVE = 30;          // deg cover edge bevel from the X axis; lip underside 60° from horizontal in print (chosen)
LIP = 2.5;          // mm lip at its thin (inner) edge (chosen)
STOP = 3;           // mm stop at the -Y end of the lips (chosen)
SHAFT_R = 2.05;     // mm #8 shank radius (page)
HEAD_R = 4;         // mm #8 head radius (page)
HEAD_H = 3;         // mm #8 head height (page)
ENGAGE = 10;        // mm shank below the floor, in the wood (page)
BIT_OUT = 16;       // mm bit below the ratchet head (page)
BIT_R = 3.5;        // mm bit radius (page)
TIP_R = 1;          // mm bit tip radius (page)
TIP_L = 6;          // mm tip taper length (page)
HEAD_T = 12;        // mm ratchet head thickness (page; INDEX guesses 25-30, speculative)
HEAD_D = 24;        // mm ratchet head diameter (page)
HAND_L = 50;        // mm handle drawn, from the axis (page; it continues)
HAND_W = 10;        // mm handle width (page)
HAND_T = 8;         // mm handle thickness (page)
RESET = 30;         // deg reset arc toward +Y (page reset_deg)
GAP = 2;            // mm bit above the head as it slides in (page gap)
TRAVEL = 12;        // mm screw lift at POSE 1 (page travel)
PARK = 60;          // mm ratchet parked out along +X at POSE 0 (page park)
PART = "all";       // host | cover | screw | ratchet | all | none
POSE = 0;           // 0 assembled; 1 screw backed out 12 through the port
$fn = 64;

function spr_win(t, a, b) = max(0, min(1, (t - a) / (b - a)));
// +Y edge of the handle at the port mouth, or at its end if that comes first (page armY).
function spr_arm_y(th, hand_l, hand_w, host_x) = let(w = hand_w / 2, x_end = hand_l * cos(th) - w * sin(th))
    x_end < host_x ? hand_l * sin(th) + w * cos(th) : host_x * tan(th) + w / cos(th);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module side_port_ratchet(clr=CLR, draw_clr=DRAW_CLR, floor_t=FLOOR, port_h=PORT_H, roof_t=ROOF_T,
        wall_t=WALL_T, host_x=HOST_X, back_x=BACK_X, wall_y=WALL_Y, cover_t=COVER_T, dove=DOVE, lip=LIP,
        stop=STOP, shaft_r=SHAFT_R, head_r=HEAD_R, head_h=HEAD_H, engage=ENGAGE, bit_out=BIT_OUT,
        bit_r=BIT_R, tip_r=TIP_R, tip_l=TIP_L, head_t=HEAD_T, head_d=HEAD_D, hand_l=HAND_L, hand_w=HAND_W,
        hand_t=HAND_T, reset=RESET, gap=GAP, travel=TRAVEL, park=PARK, PART=PART, POSE=POSE, EMIT=false,
        FACETS=64) {
    $fn = FACETS;
    eps = 0.01;
    c = max(0.05, clr);
    x0 = -back_x - wall_t;                    // host's back (-X) face, on the bed
    yw = wall_y + wall_t;                     // host half-width
    h = floor_t + port_h + roof_t;            // host height
    roof = floor_t + port_h;                  // roof underside
    xi = host_x + c;                          // cover inner face
    xo = xi + cover_t;                        // cover outer face, and the lips' outer face
    tb = tan(dove);
    zb = lip + c * tb + c / cos(dove);        // cover's inner bottom edge; lip is LIP thick at x=host_x
    zt = h - zb;
    lip_z = function(x) zb + (x - xi) * tb - c / cos(dove);   // lower lip's top face, CLR normal to the bevel
    hold = cover_t * tb;                      // dovetail overlap, each edge
    cy0 = -yw + stop + c;                     // cover's -Y end, CLR off the stop
    cover_l = yw - cy0;
    hole_r = shaft_r + c;                     // page hole_r 2.25
    seat_z = floor_t + draw_clr;              // head underside
    top = seat_z + head_h;
    stack = bit_out + head_t;
    seat = roof - (top + gap + stack);        // page seat: roof margin as the ratchet slides in
    extract = roof - (top + c + stack + travel);   // roof margin with the screw lifted
    access = min(seat, extract);
    arc = wall_y - spr_arm_y(reset, hand_l, hand_w, host_x);
    // Stroke.
    slide = (cover_l + 6) * spr_win(POSE, 0, 0.3);
    tx = park * (1 - spr_win(POSE, 0.3, 0.55));
    dz = (gap - c) * spr_win(POSE, 0.55, 0.62);
    th = reset * (spr_win(POSE, 0.62, 0.7) - spr_win(POSE, 0.7, 1));
    lift = travel * spr_win(POSE, 0.7, 1);
    tz = top + gap - dz + lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "host" || PART == "cover" || PART == "screw"
        || PART == "ratchet", "PART");
    assert(floor_t >= 1.2 && lip >= 1.2 && cover_t >= 1.2, "wall under three 0.4 mm lines");
    assert(dove <= 40, "lip underside steeper than 50° overhang in print");
    assert(zb < floor_t && zt > roof, "cover leaves the port open");
    assert(lip_z(xo) < top + gap - tip_r, "lower lip in the ratchet's path");
    assert(seat > 0, "port too low for the ratchet stack");
    assert(extract > 0, "screw stops under the roof before it is free");
    assert(arc > c, "reset arc hits the side wall");
    assert(head_d / 2 < back_x - c && head_d / 2 < wall_y - c, "ratchet head hits a wall");
    assert(hole_r * sqrt(2) < head_r, "teardrop point shows past the head");

    // An XZ section extruded over y0..y1.
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    // Seat bore: teardrop in XY with its point +X (the build-up), through the floor.
    module seat_bore() translate([0, 0, -eps]) linear_extrude(floor_t + 2 * eps) polygon(concat(
        [[hole_r * sqrt(2), 0]], [for (i = [0:FACETS]) let(a = 45 + 270 * i / FACETS) hole_r * [cos(a), sin(a)]]));

    module host() difference() {
        union() {
            translate([x0, -yw, 0]) cube([host_x - x0, 2 * yw, floor_t]);                 // floor
            translate([x0, -yw, 0]) cube([wall_t, 2 * yw, h]);                            // back wall
            for (s = [-1, 1]) translate([-back_x - eps, s > 0 ? wall_y : -yw, floor_t - eps])
                cube([host_x + back_x + eps, wall_t, port_h + 2 * eps]);                  // side walls
            translate([-back_x - eps, -yw, roof]) cube([host_x + back_x + eps, 2 * yw, roof_t]);   // roof
            xz(-yw, yw) polygon([[host_x - eps, 0], [xo, 0], [xo, lip_z(xo)], [host_x - eps, lip_z(host_x)]]);
            xz(-yw, yw) polygon([[host_x - eps, h], [host_x - eps, h - lip_z(host_x)], [xo, h - lip_z(xo)], [xo, h]]);
            // The stop is drawn as an XZ profile with the lips' own xo: a cube sized xo - host_x + eps put its face one
            // float step off theirs, and the near-coincident faces exported as non-manifold edges (session review, 2026-10-19).
            xz(-yw, -yw + stop) polygon([[host_x - eps, 0], [xo, 0], [xo, h], [host_x - eps, h]]);   // stop: the same xo as the lips, exactly
        }
        seat_bore();
    }
    module cover() translate([0, slide, 0]) xz(cy0, yw)
        polygon([[xi, zb], [xo, zb + hold], [xo, zt - hold], [xi, zt]]);
    module screw() translate([0, 0, lift]) {
        translate([0, 0, -engage]) cylinder(r=shaft_r, h=engage + seat_z + eps);
        translate([0, 0, seat_z]) cylinder(r=head_r, h=head_h);
    }
    module ratchet() translate([tx, 0, tz]) rotate([0, 0, th]) {
        cylinder(r1=tip_r, r2=bit_r, h=tip_l + eps);
        translate([0, 0, tip_l]) cylinder(r=bit_r, h=bit_out - tip_l + eps, $fn=6);
        translate([0, 0, bit_out]) cylinder(d=head_d, h=head_t);
        translate([head_d / 2 - 2, -hand_w / 2, bit_out + (head_t - hand_t) / 2]) cube([hand_l, hand_w, hand_t]);
    }

    if (PART == "host" || PART == "all") host();
    if (PART == "cover" || PART == "all") cover();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "ratchet" || PART == "all") ratchet();

    lip_a = (xo - host_x) * (lip_z(host_x) + lip_z(xo)) / 2;
    hole_a = (FACETS * 3 / 4) / 2 * hole_r * hole_r * sin(360 / FACETS) + hole_r * hole_r;   // ~ r²(3π/4 + 1)
    v_host = (host_x - x0) * 2 * yw * floor_t - hole_a * floor_t + wall_t * 2 * yw * (h - floor_t)
        + 2 * (host_x + back_x) * wall_t * port_h + (host_x + back_x) * 2 * yw * roof_t
        + 2 * lip_a * 2 * yw + ((xo - host_x) * h - 2 * lip_a) * stop;
    v_cover = cover_t * ((zt - zb) - hold) * cover_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"host\",\"cover\",\"screw\",\"ratchet\"],",
        "\"bear\":[[\"screw\",\"host\"],[\"cover\",\"host\"]],",
        "\"moves\":[\"cover\",\"ratchet\",\"screw\"],\"stays\":[\"host\",\"cover\",\"screw\"],",
        "\"motion_windows\":{\"cover_moves\":[0,0.3],\"cover_stays\":[[0.3,1]],",
        "\"screw_moves\":[0.7,1],\"screw_stays\":[[0,0.7]]},",
        "\"print\":{\"host\":\"+x\",\"cover\":\"+x\"},\"bought\":[\"screw\",\"ratchet\"],\"clr\":", c,
        ",\"analytic\":{\"host\":", v_host, ",\"cover\":", v_cover, "}}"));
    if (EMIT) echo("DERIVED", str("host=", host_x - x0 + cover_t + c, "x", 2 * yw, "x", h,
        " port_h=", port_h, " stack=", stack, " seat_margin=", seat, " extract_margin=", extract,
        " driver_access=", access, " reset_deg=", reset, " arc_to_side_wall=", arc,
        " dovetail_hold=", hold, " cover=", cover_t, "x", cover_l, "x", zt - zb, " cover_slide=", cover_l + 6,
        " cover_gap=", c, " hole_d=", 2 * hole_r, " bore_gap=", c, " head_seat_gap=", draw_clr,
        " bit_head_gap_seated=", c, " screw_lift=", lift, " theta=", th, " tool_x=", tx, " tool_z=", tz,
        " floor_lines_0.4=", floor_t / 0.4, " roof_lines_0.4=", roof_t / 0.4, " lip_lines_0.4=", lip / 0.4,
        " fit_verified=0 torque_known=0"));
}
side_port_ratchet(EMIT=true, FACETS=$fn);
