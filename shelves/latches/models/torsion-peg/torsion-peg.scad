// L6-02 helical torsion: a clothes peg. Two printed levers on a bought pin, closed by a bought torsion spring. mm.
// Load: friction. The spring's legs press each tail's inner face apart; the jaw faces bear on the gripped cloth and the
// reaction runs through each lever's knuckle onto the pin. Squeezing the tails turns both levers about the pin.
// Geometry and defaults are web/model.js (2026-09): W, t, jawL, tailL, card, pinR, wire, clr, thMax and its derive().
// Departures, CHOSEN here: each lever carries one full knuckle on the pin (lower at -y, upper at +y), KNUCKLE wide (the
// page's bossH), instead of the page's half-boss at one end; the coil sits between them. The spring is an envelope:
// a close-wound tube (TURNS+1)·wire long with two straight legs, TURNS = 2.5 so the legs leave 180° apart, as drawn.
// No library: cube, cylinder and polygon only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (pin in each knuckle, notch round the coil). Spring rate, grip
// force and the spring's free angle are unknown; buy the spring to WIRE, coil ID and leg length, then check it fits.
// Bought: torsion spring (wire Ø2.3, 2.5 turns, legs 180°), pivot pin ISO 8734 Ø2×12 dowel (slip fit; a drop of CA
// in the lower knuckle keeps it, ASSUMED), and the cloth (a 2.4 mm card stand-in). Drawn DRAW_CLR under where seated.
// Print (PETG): each lever on its cheek, knuckle face down: lower +y, upper -y. Every face is a wall; no supports.
// Watch the 1.6 mm knuckle: it is the whole pivot. Elephant foot on the knuckle face will bind the pin; chamfer it.
// POSE 0 jaws shut on the cloth (working); 1 tails squeezed by THETA_MAX each, jaws open. No click, by design.
// THETA_MAX 8° is the page's geometric limit at these defaults: the tails and the legs run out of room past it.
W = 12;              // mm lever width (y), pin length
T = 3.6;             // mm lever thickness
JAW_L = 22;          // mm jaw length past the hub
TAIL_L = 16;         // mm tail length past the hub
CARD = 2.4;          // mm gripped cloth thickness
PIN_R = 2;           // mm pivot pin radius (ISO 8734 Ø2)
WIRE_R = 1.15;       // mm spring wire radius (Ø2.3)
TURNS = 2.5;         // spring body turns
KNUCKLE = 1.6;       // mm knuckle width (y), each lever
THETA_MAX = 8;       // deg each lever turns at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on each seated face
FACETS = 48;         // facets per circle
PART = "all";        // lower | upper | spring | pin | cloth | all | none
POSE = 0;            // 0 jaws shut on the cloth; 1 tails squeezed, jaws open

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module torsion_peg(w=W, t=T, jaw_l=JAW_L, tail_l=TAIL_L, card=CARD, pin_r=PIN_R, wire_r=WIRE_R, turns=TURNS,
        knuckle=KNUCKLE, theta_max=THETA_MAX, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false,
        FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    r = wire_r;
    th = theta_max * POSE;
    R = pin_r + c + r + 0.12;                     // coil mean radius, as the page
    zJ = card / 2;                                // jaw inner face
    zT = R + r;                                   // tail inner face: the leg's outside
    ri = R + r + c;                               // notch round the coil
    rk = ri - c;                                  // knuckle outside radius
    hole = pin_r + c;
    xAJ = sqrt(ri * ri - zJ * zJ);
    xAT = -sqrt(ri * ri - zT * zT);
    aJ = atan2(zJ, xAJ);  aT = atan2(zT, xAT);
    xJ0 = ri + 1.2;  xJ1 = xJ0 + jaw_l;  xT0 = -(ri + 1.6);  xT1 = xT0 - tail_l;
    y0 = -w;
    coil_l = (turns + 1) * 2 * r;                 // close-wound
    gap = (w - 2 * knuckle - coil_l) / 2;         // coil end to each knuckle
    yc0 = y0 + knuckle + gap;  yc1 = yc0 + coil_l;
    swingU = -th;  swingL = th;
    rot = function(p, a) [p[0] * cos(a) + p[1] * sin(a), -p[0] * sin(a) + p[1] * cos(a)];
    mouth = 2 * rot([xJ1, zJ], swingU)[1];
    // Tail tips at full squeeze: the gap between the two tail inner faces, and from each leg to the other tail.
    tip_gap = 2 * rot([xT1, zT], -theta_max)[1];
    leg_gap = rot([xT1, R - draw_clr - r], -theta_max)[1] - rot([xT1, -zT], theta_max)[1];
    assert(POSE >= 0 && POSE <= 1);
    assert(gap >= draw_clr, "coil longer than the room between the knuckles");
    assert(tip_gap > 0 && leg_gap > 0, "THETA_MAX runs the tails or a leg into the other lever");

    // The page's lever section in XZ: jaw face, top, tail face, and the notch arc round the coil (upper; z<0 mirrors).
    function arc(rad, a0, a1, n=16) = [for (i = [1:n - 1]) let(a = a0 + (a1 - a0) * i / n) [rad * cos(a), rad * sin(a)]];
    function lever_pts(sign) = [for (p = concat([[xAJ, zJ], [xJ1, zJ], [xJ1, zJ + t], [xJ0, zJ + t], [xT0, zT + t],
        [xT1, zT + t], [xT1, zT], [xAT, zT]], arc(ri, aT, aJ))) [p[0], sign * p[1]]];
    module section(sign) polygon(lever_pts(sign));
    // Knuckle band: the notch filled, a disk rk round the pin, the pin hole through it.
    module knuckle_section(sign) difference() {
        union() {
            section(sign);
            circle(r=rk);
            intersection() {
                circle(r=ri + 0.5);
                translate([-50, sign > 0 ? zJ : -zJ - 50]) square([100, 50]);
            }
        }
        circle(r=hole);
    }
    module xz(ya, yb) translate([0, yb, 0]) rotate([90, 0, 0]) linear_extrude(yb - ya) children();
    module lower() rotate([0, swingL, 0]) union() {
        xz(y0, y0 + knuckle) knuckle_section(-1);
        xz(y0 + knuckle - 0.5, 0) section(-1);
    }
    module upper() rotate([0, swingU, 0]) union() {
        xz(-knuckle, 0) knuckle_section(1);
        xz(y0, -knuckle + 0.5) section(1);
    }
    // Spring envelope: the coil tube, a leg on each tail face DRAW_CLR off it; the legs turn with their levers.
    module leg(yc, sign, swing) rotate([0, swing, 0]) translate([xT1, yc, sign * (R - draw_clr)])
        rotate([0, 90, 0]) cylinder(r=r, h=-xT1);
    module spring() union() {
        translate([0, yc1, 0]) rotate([90, 0, 0]) difference() {
            cylinder(r=R + r, h=coil_l);
            translate([0, 0, -1]) cylinder(r=R - r, h=coil_l + 2);
        }
        leg(yc1 - r, 1, swingU);
        leg(yc0 + r, -1, swingL);
    }
    module pin() rotate([90, 0, 0]) cylinder(r=pin_r, h=w);
    cl_x0 = xJ0 + 1.5;  cl_l = jaw_l - 3;
    module cloth() translate([cl_x0, y0 + 0.5, -zJ + draw_clr]) cube([cl_l, w - 1, card - 2 * draw_clr]);

    if (PART == "lower" || PART == "all") lower();
    if (PART == "upper" || PART == "all") upper();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "cloth" || PART == "all") cloth();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower\",\"upper\",\"spring\",\"pin\",\"cloth\"],",
        "\"bear\":[[\"lower\",\"pin\"],[\"upper\",\"pin\"],[\"spring\",\"lower\"],[\"spring\",\"upper\"],",
        "[\"cloth\",\"lower\"],[\"cloth\",\"upper\"]],",
        "\"moves\":[\"lower\",\"upper\",\"spring\"],\"stays\":[\"pin\",\"cloth\"],",
        "\"print\":{\"lower\":\"+y\",\"upper\":\"-y\"},\"bought\":[\"spring\",\"pin\",\"cloth\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " theta_deg=", th, " theta_max_deg=", theta_max,
        " windup_deg=", 2 * th, " mouth=", mouth, " jaw_contact=", POSE == 0 ? jaw_l : 0,
        " coil_mean_d=", 2 * R, " coil_id=", 2 * (R - r), " coil_od=", 2 * (R + r), " coil_l=", coil_l,
        " coil_end_gap=", gap, " notch_r=", ri, " knuckle_r=", rk, " pin_hole_d=", 2 * hole,
        " tip_gap_at_max=", tip_gap, " leg_gap_at_max=", leg_gap, " length=", xJ1 - xT1,
        " click_at=none overlap_at=0 fit_verified=0 force_modelled=0"));
}
torsion_peg(EMIT=true, FACETS=FACETS);
