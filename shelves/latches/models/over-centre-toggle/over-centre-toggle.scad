// L5-12 over-centre toggle (wall light switch action), a mechanism only, never a mains switch. mm. 2026-10-20.
// Load: the bought spring pushes the strut apart, C (pin_c, housing) to B (pin_b, rocker); past centre it
// drives the upper strut's barrel onto a housing stop face (ON at POSE 0, OFF at POSE 1), back to the floor.
// Layout (A, C, arm, throw, pad, stops, seats) is web/model.js x SCALE; fits and bought sizes don't scale.
// CHOSEN, not on the drawing: both stops printed on the housing (the drawing's ON contact is a metal part;
// this is no switch); pins A d6, B/C d3, headed (ISO 2341) with DIN 6799 E-clips, sizes nominal: check what you
// buy; rocker one 20 mm wide body; struts flat (rod 3x4 in a 1.2 mm walled guide), on their side; pin_b single shear.
// Spring seats are 6.8 (lower) and 4 (upper) wide in y, under its OD: the boss at C and the rocker tines leave no
// room, so the guide, not the seats, keeps the spring from cocking about the strut's x axis. Stops run through the cheek.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. Spring rate and force unknown; the spring to buy is
// ID >= spring_id_min, free > spring_on_length, solid < spring_centre_length (DERIVED). No library: cube/cylinder/polygon.
// Assembly: pin_b + clip_b join rocker and strut_upper; spring over the guide, rod into it; pins A, C through
// housing_a from outside; slide the linkage on along y (rocker mid-throw); housing_b; clips A, C.
// Print PETG, every part a y-prism, bores vertical: housing_a and strut parts on their -y face (+y),
// housing_b and rocker on their +y face (-y). Watch the guide bore's 3.4 mm ceiling and the rod's fit.
// Nothing here models the snap speed or the click; POSE walks the unstable path quasi-statically.
SCALE = 2.5;         // drawing-to-coupon factor; 1 is the drawing's 40 mm switch (too thin to print)
HL = 40;             // mm housing length at SCALE 1
HW = 20;             // mm housing outside width at SCALE 1
WALL = 2.4;          // mm floor and cheek thickness at SCALE 1
AZ = 18;             // mm rocker pivot A height at SCALE 1
CZ = 4.4;            // mm strut pivot C height at SCALE 1
ARM = 7.5;           // mm A to B at SCALE 1
THROW = 24;          // deg rocker half-throw, each stop
PAD_L = 22;          // mm paddle length at SCALE 1
PAD_Z = 5;           // mm paddle underside above A at SCALE 1
PAD_T = 1.6;         // mm paddle thickness at SCALE 1
SKIRT = 3;           // mm paddle end lip depth at SCALE 1
RIM = 1.2;           // mm paddle end lip thickness at SCALE 1
FORK_HALF = 2;       // mm half width of the rocker stem at SCALE 1
CONTACT_X = 30;      // mm stop foot's inner x at SCALE 1 (OFF stop mirrored)
CONTACT_T = 2;       // mm stop foot thickness at SCALE 1
CONTACT_H = 1.5;     // mm stop face half length at SCALE 1
BARREL = 1.3;        // mm strut barrel radius at SCALE 1
SEAT_Z = 1.4;        // mm lower spring seat start, from C, at SCALE 1
SEAT_T = 0.5;        // mm spring seat thickness at SCALE 1
UPPER_SEAT = 1.9;    // mm upper seat face, from B, at SCALE 1
LIP = 0.2;           // mm seat flange beyond the spring OD at SCALE 1
ROCKER_W = 20;       // mm rocker width (y), chosen
HUB_R = 7;           // mm rocker hub radius about A, chosen
TINE_R = 3;          // mm rocker tine radius about B, under BARREL*SCALE + CLR so it clears the stops
CHEEK_R = 8;         // mm cheek tower radius about A, chosen
TOWER = 6;           // mm cheek tower half width at the floor at SCALE 1, chosen
BOSS_C_R = 4.4;      // mm cheek boss radius about C, chosen; under the spring seat face
ROD_W = 3;           // mm upper strut rod width in the plane, chosen
ROD_T = 4;           // mm upper strut thickness (y), chosen
GUIDE_WALL = 1.2;    // mm guide wall, chosen (three 0.4 mm lines)
PIN_A_D = 6;         // mm pivot pin A, headed, DIN 6799 E-clip
PIN_D = 3;           // mm pins B and C, headed, DIN 6799 E-clip
HEAD_A = [10, 2];    // mm pin A head diameter, height (ISO 2341 nominal)
HEAD_D = [5, 1];     // mm pin B/C head diameter, height (ISO 2341 nominal)
CLIP_A = [11, 0.7];  // mm E-clip OD, thickness for pin A (DIN 6799 size 5 nominal)
CLIP_D = [6, 0.6];   // mm E-clip OD, thickness for pins B/C (DIN 6799 size 2.3 nominal)
WIRE = 0.8;          // mm spring wire, chosen; envelope wall
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelopes under nominal on seated faces
PART = "all";        // housing_a | housing_b | rocker | strut_upper | strut_lower | spring | pin_a | pin_b | pin_c | clip_a | clip_b | clip_c | all | none
POSE = 0;            // 0 ON (barrel on the ON stop), 0.5 centre, 1 OFF (barrel on the OFF stop)
$fn = 48;

// Composition API: explicit arguments; every derived value is local.
module over_centre_toggle(scale=SCALE, hl=HL, hw=HW, wall=WALL, az=AZ, cz=CZ, arm=ARM, throw=THROW,
        pad_l=PAD_L, pad_z=PAD_Z, pad_t=PAD_T, skirt=SKIRT, rim=RIM, fork_half=FORK_HALF,
        contact_x=CONTACT_X, contact_t=CONTACT_T, contact_h=CONTACT_H, barrel=BARREL, seat_z=SEAT_Z,
        seat_t=SEAT_T, upper_seat=UPPER_SEAT, lip=LIP, rocker_w=ROCKER_W, hub_r=HUB_R, tine_r=TINE_R,
        cheek_r=CHEEK_R, tower=TOWER, boss_c_r=BOSS_C_R, rod_w=ROD_W, rod_t=ROD_T, guide_wall=GUIDE_WALL,
        pin_a_d=PIN_A_D, pin_d=PIN_D, head_a=HEAD_A, head_d=HEAD_D, clip_a=CLIP_A, clip_d=CLIP_D,
        wire=WIRE, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    s = scale; c = max(0.05, clr); dc = draw_clr;
    L = hl * s; W = hw * s; t = wall * s; yi = W / 2 - t;          // cheek inner face
    ax = L / 2; A = [ax, az * s]; C = [ax, cz * s]; r_arm = arm * s;
    rb = barrel * s; th0 = throw;
    function Bof(th) = [ax + r_arm * sin(th), A[1] - r_arm * cos(th)];
    function lenof(th) = norm(Bof(th) - C);
    theta = th0 * (1 - 2 * POSE);
    B = Bof(theta); sl = norm(B - C); phi = atan2(B[0] - C[0], B[1] - C[1]);
    len_on = lenof(th0); len_c = lenof(0);
    past = function(th) (A[1] - C[1]) * (Bof(th)[0] - C[0]) / lenof(th);
    // strut, in its own frame: C at the origin, axis +z toward B, the plane's width along x
    hu = rod_t / 2;                                  // upper strut half thickness (y)
    gx = rod_w / 2 + c + guide_wall;                 // guide half width in the plane
    hl_ = hu + c + guide_wall;                       // lower strut half thickness (y)
    spring_ri = norm([gx, hl_]) + c;                 // spring envelope inner radius
    spring_ro = spring_ri + wire;
    seat_r = spring_ro + lip * s;
    lo_top = (seat_z + seat_t) * s;                  // lower seat face, from C
    up_face = upper_seat * s;                        // upper seat face, from B
    pin_r = pin_d / 2; z_gb = pin_r + c + guide_wall; // guide bore bottom, from C
    g_top = len_c - up_face - c;                     // guide mouth, from C
    rod_l = len_c - z_gb - c;                        // rod tip, from B
    engage_on = g_top - (len_on - rod_l);
    spring_on = len_on - up_face - lo_top; spring_c = len_c - up_face - lo_top;
    // ON stop face: tangent to the barrel + c at B_on, perpendicular to B's path
    Bon = Bof(th0); n = [cos(th0), sin(th0)]; tv = [sin(th0), -cos(th0)];
    T = Bon + (rb + c) * n; h = contact_h * s;
    lo = T + h * tv; hi = T - h * tv;
    cx0 = contact_x * s; cx1 = cx0 + contact_t * s;
    stop_on = [lo, [cx0, lo[1]], [cx0, t / 2], [cx1, t / 2], [cx1, hi[1]], hi];
    stop_off = [for (i = [len(stop_on) - 1 : -1 : 0]) [L - stop_on[i][0], stop_on[i][1]]];
    rw = rocker_w / 2;
    assert(POSE >= 0 && POSE <= 1);
    assert(lo[0] < cx0, "stop face runs past its foot");
    assert(tine_r < rb + c - 0.3, "rocker tine would reach the stop face");
    assert(rb - pin_r - c >= 0.8, "barrel wall under two lines");
    assert(engage_on > 1, "rod leaves the guide at ON");
    assert(rw + c < yi, "rocker wider than the housing");
    assert(C[1] - rb > t, "lower barrel meets the floor");
    assert(boss_c_r < lo_top + draw_clr - c, "boss at C reaches the spring");

    // XZ profile extruded over y0..y1
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module ycyl(r, y0, y1, p) translate([p[0], y1, p[1]]) rotate([90, 0, 0]) cylinder(r=r, h=y1 - y0);

    module housing(side) {          // side -1: housing_a (y<0), +1: housing_b (y>0)
        m = side < 0 ? [0, 1, 0] : [0, 0, 0];
        mirror(m) difference() {
            union() {
                xz(yi, W / 2) union() {                                    // cheek
                    square([L, t]);
                    hull() { translate(A) circle(r=cheek_r); translate([ax - tower * s, 0]) square([2 * tower * s, t]); }
                }
                translate([0, 0, 0]) cube([L, yi + t / 2, t]);             // floor half
                xz(0, W / 2) { polygon(stop_on); polygon(stop_off); }       // stops, inner width and cheek: on the bed
                ycyl(hub_r, rw + c, yi + t / 2, A);                       // boss at A, to the rocker
                xz(hl_ + c, yi + t / 2) hull() {                           // boss at C on a pedestal, to the strut
                    translate(C) circle(r=boss_c_r); translate([ax - boss_c_r, t / 2]) square([2 * boss_c_r, 1]); }
            }
            ycyl(pin_a_d / 2 + c, -1, W / 2 + 1, A);
            ycyl(pin_r + c, -1, W / 2 + 1, C);
        }
    }
    module rocker() translate([A[0], 0, A[1]]) rotate([0, -theta, 0]) difference() {
        union() {
            xz(-rw, rw) union() {
                circle(r=hub_r);
                translate([-fork_half * s, 0]) square([2 * fork_half * s, pad_z * s + 0.5]);
                translate([-pad_l * s / 2, pad_z * s]) square([pad_l * s, pad_t * s]);
                for (m = [0, 1]) mirror([m, 0])
                    translate([pad_l * s / 2 - rim * s, (pad_z - skirt) * s]) square([rim * s, skirt * s + 0.5]);
            }
            xz(hu + c, rw) hull() { circle(r=tine_r); translate([0, -r_arm]) circle(r=tine_r); }
        }
        ycyl(pin_a_d / 2 + c, -rw - 1, rw + 1, [0, 0]);
        ycyl(pin_r + c, -rw - 1, rw + 1, [0, -r_arm]);
    }
    module strut_frame() translate([C[0], 0, C[1]]) rotate([0, phi, 0]) children();
    module strut_lower() strut_frame() difference() {
        xz(-hl_, hl_) union() {
            circle(r=rb);
            translate([-gx, 0]) square([2 * gx, g_top]);
            translate([-seat_r, seat_z * s]) square([2 * seat_r, seat_t * s]);
        }
        ycyl(pin_r + c, -hl_ - 1, hl_ + 1, [0, 0]);
        translate([-rod_w / 2 - c, -hu - c, z_gb]) cube([rod_w + 2 * c, rod_t + 2 * c, g_top - z_gb + 0.01]);
    }
    module strut_upper() strut_frame() difference() {
        xz(-hu, hu) union() {
            translate([0, sl]) circle(r=rb);
            translate([-rod_w / 2, sl - rod_l]) square([rod_w, rod_l]);
            translate([-seat_r, sl - up_face]) square([2 * seat_r, up_face - rb + 0.5]);
        }
        ycyl(pin_r + c, -hu - 1, hu + 1, [0, sl]);
    }
    module spring() strut_frame() translate([0, 0, lo_top + dc]) difference() {
        cylinder(r=spring_ro, h=sl - up_face - lo_top - 2 * dc);
        translate([0, 0, -1]) cylinder(r=spring_ri, h=sl - up_face - lo_top + 2);
    }
    // headed pin: head on the y0 side, seated dc off its face; shank on to y1
    module pin(d, hd, p, y0, y1) {
        ycyl(hd[0] / 2, y0 - dc - hd[1], y0 - dc, p);
        ycyl(d / 2 - dc, y0 - dc - hd[1] + 0.01, y1, p);
    }
    module clip(d, cl, p, y0, dir) {    // E-clip envelope on the face at y0, outward along dir
        ya = y0 + dir * dc; yb = ya + dir * cl[1];
        difference() { ycyl(cl[0] / 2, min(ya, yb), max(ya, yb), p); ycyl(d / 2, min(ya, yb) - 1, max(ya, yb) + 1, p); }
    }
    pa_end = W / 2 + dc + clip_a[1] + 0.5; pc_end = W / 2 + dc + clip_d[1] + 0.5;
    pb_end = -hu - dc - clip_d[1] - 0.5;
    if (PART == "housing_a" || PART == "all") housing(-1);
    if (PART == "housing_b" || PART == "all") housing(1);
    if (PART == "rocker" || PART == "all") rocker();
    if (PART == "strut_lower" || PART == "all") strut_lower();
    if (PART == "strut_upper" || PART == "all") strut_upper();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "pin_a" || PART == "all") pin(pin_a_d, head_a, A, -W / 2, pa_end);
    if (PART == "pin_c" || PART == "all") pin(pin_d, head_d, C, -W / 2, pc_end);
    if (PART == "pin_b" || PART == "all")      // head on the rocker tine's +y face, shank toward -y
        mirror([0, 1, 0]) pin(pin_d, head_d, B, -rw, -pb_end);
    if (PART == "clip_a" || PART == "all") clip(pin_a_d, clip_a, A, W / 2, 1);
    if (PART == "clip_c" || PART == "all") clip(pin_d, clip_d, C, W / 2, 1);
    if (PART == "clip_b" || PART == "all") clip(pin_d, clip_d, B, -hu, -1);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing_a\",\"housing_b\",\"rocker\",\"strut_upper\",",
        "\"strut_lower\",\"spring\",\"pin_a\",\"pin_b\",\"pin_c\",\"clip_a\",\"clip_b\",\"clip_c\"],",
        "\"bear\":[[\"housing_a\",\"housing_b\"],[\"pin_a\",\"housing_a\"],[\"pin_a\",\"housing_b\"],",
        "[\"pin_a\",\"rocker\"],[\"pin_c\",\"housing_a\"],[\"pin_c\",\"housing_b\"],[\"pin_c\",\"strut_lower\"],",
        "[\"pin_b\",\"rocker\"],[\"pin_b\",\"strut_upper\"],[\"strut_upper\",\"strut_lower\"],",
        "[\"spring\",\"strut_lower\"],[\"spring\",\"strut_upper\"],[\"strut_upper\",\"housing_a\"],",
        "[\"strut_upper\",\"housing_b\"],[\"clip_a\",\"housing_b\"],[\"clip_c\",\"housing_b\"],",
        "[\"clip_b\",\"strut_upper\"]],",
        "\"moves\":[\"rocker\",\"strut_upper\",\"strut_lower\",\"spring\",\"pin_b\",\"clip_b\"],",
        "\"stays\":[\"housing_a\",\"housing_b\",\"pin_a\",\"pin_c\",\"clip_a\",\"clip_c\"],\"clr\":", c,
        ",\"print\":{\"housing_a\":\"+y\",\"housing_b\":\"-y\",\"rocker\":\"-y\",\"strut_upper\":\"+y\",",
        "\"strut_lower\":\"+y\"},",
        "\"bought\":[\"spring\",\"pin_a\",\"pin_b\",\"pin_c\",\"clip_a\",\"clip_b\",\"clip_c\"]}"));
    if (EMIT) echo("DERIVED", str("theta_deg=", theta, " strut_deg=", phi, " strut_len=", sl,
        " strut_on=", len_on, " strut_centre=", len_c, " past_on=", past(th0), " past_off=", -past(-th0),
        " past_now=", past(theta), " spring_on_length=", spring_on, " spring_centre_length=", spring_c,
        " spring_stroke=", spring_on - spring_c, " spring_id_min=", 2 * spring_ri, " spring_od_max=", 2 * spring_ro,
        " rod_engagement_on=", engage_on, " rod_engagement_centre=", g_top - (len_c - rod_l),
        " stop_gap=", c, " stop_face_len=", 2 * h, " housing=", L, "x", W, " centre_at=0.5",
        " contact_breaks_at=0 click_at=1 force_modelled=0 fit_verified=0"));
}
over_centre_toggle(EMIT=true);
