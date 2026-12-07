// A3-20 兜蟻 kabuto-ari, helmet (half-blind) dovetail: a joist's plan dovetail housed in a girder under its intact top lip. mm.
// Girder along x, its show face z=STOCK; joist along +y off the girder's +y face. The tail enters from the side: it slides
// +x along the girder through the open -x gate, under the lip, until its +x flank meets the housing's +x flank (the stop).
// Load: the joist's weight bears -z on the housing floor; uplift on the lip (the helmet). A +y pull meets the +x flank,
// but its 14 deg slope pushes the joist -x toward the open gate (as drawn): only friction holds it until the gate is blocked.
// From web/model.js (2026-10-19): stock 20, girder 80 x 20, joist 70, tail 12 long, neck 12, 14 deg, housing band 10, lip 5,
// CLR on floor, lip, back wall and flank. Chosen here: the joist shoulder sits CLR off the girder face (the page has it
// touching), flank gap is CLR measured square to the flank. Every proportion follows STOCK; CLR does not scale.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Geometry is the page's, itself not checked against a plate.
// CNC "hand": the girder's housing runs under the intact lip, a true undercut: the floor, lip, back wall and the 14 deg
// flank are chopped and pared with a chisel, the back-wall/flank corner left square (no router reaches it, so it gets
// no dogbone). The joist's tail can be routed in 2 setups, top face then bottom face; DOGBONE=true relieves its two
// neck corners for that, at the cost of neck wood and a small overhang in print. Default false: the hand-cut joint.
// Print (PETG): girder on its back face (+y), the housing opening up, lip and floor as walls. Joist standing on its far
// end (-y), the tail on top, flaring 14 deg; layers cross the neck: a fit coupon for slide, stop and lip, not strength.
STOCK = 20;              // mm square section of joist and girder height (page 20; -D STOCK=105 is a 3.5-sun timber)
GIRDER_L = 4*STOCK;      // mm girder length, x (page 80)
GIRDER_W = STOCK;        // mm girder width, y (page 20)
JOIST_L = 3.5*STOCK;     // mm joist length including the tail (page 70)
TAIL_L = 0.6*STOCK;      // mm tail length into the girder from its +y face (page 12)
NECK = 0.6*STOCK;        // mm tail width at the girder face (page 12)
ANG = 14;                // deg dovetail flank angle (page 14, the pine angle; does not scale)
HOUSE = 0.5*STOCK;       // mm housing band height, z (page 10)
LIP = 0.25*STOCK;        // mm top lip left intact, the helmet (page 5)
CLR = 0.20;              // mm per face on floor, lip, back wall, flank and shoulder, UNVERIFIED
TRAVEL = GIRDER_L/2 + 0.5*STOCK + 2; // mm joist slide out the -x gate at POSE 1 (clears the girder end)
BIT_D = 6.35;            // mm router bit (1/4 in), for the joist's neck reliefs only
DOGBONE = false;         // true: relieve the joist's two neck corners for a routed tail; false: hand-cut, square
PART = "all";            // joist | girder | all | none
POSE = 0;                // 0 = joist seated against the +x stop, 1 = slid TRAVEL out through the -x gate
EPS = 0.01;              // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module kabuto_ari(stock=STOCK, girder_l=GIRDER_L, girder_w=GIRDER_W, joist_l=JOIST_L, tail_l=TAIL_L, neck=NECK,
        ang=ANG, house=HOUSE, lip=LIP, clr=CLR, travel=TRAVEL, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  L = girder_l;  W = girder_w;  c = clr;  ta = tan(ang);
    rem = t - lip - house;               // housing floor height (the seat)
    yF = W/2;                            // girder +y face, the housing mouth
    ys = yF + c;                         // joist shoulder
    yT = yF - tail_l;                    // tail end
    yB = yT - c;                         // housing back wall
    yE = yF + joist_l - tail_l;          // joist far end
    zb = rem + c;  zt = t - lip - c;     // tail underside and top
    hw = function(y) neck/2 + (yF - y)*ta;   // tail half-width at y (+x flank)
    s = c/cos(ang);                      // flank gap along x, CLR square to the flank
    head = 2*hw(yT);
    neck_s = 2*hw(ys);                   // tail width at the shoulder
    horn = L/2 - (hw(yB) + s);           // girder +x horn left beside the housing, at the back wall
    back = yB + W/2;                     // girder back wall
    r = bit_d/2;  dog_d = r - 0.05;      // dogbone centre r-0.05 along the bisector: its edge 0.05 past the corner
    bis = [1 + sin(ang), -cos(ang)] / norm([1 + sin(ang), -cos(ang)]);  // +x neck corner, into the cut-away
    dx = -travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(rem, lip, back) >= 1.2, "floor, lip or back wall under three 0.4 mm lines");
    assert(zt - zb >= 1.2 && neck_s > 0, "tail too thin");
    assert(horn >= 2, "no +x horn left beside the housing");
    assert(head/2 <= t/2 + EPS, "tail head is wider than the joist");
    assert(travel >= L/2 + head/2, "TRAVEL does not take the tail out of the girder");

    module tail2d(y0) polygon([[-hw(y0), y0], [hw(y0), y0], [hw(yT), yT], [-hw(yT), yT]]);
    module joist() translate([dx, 0, 0]) difference() {
        union() {
            translate([-t/2, ys, 0]) cube([t, yE - ys, t]);
            translate([0, 0, zb]) linear_extrude(zt - zb) tail2d(ys + EPS);
        }
        if (dogbone) for (m = [0, 1]) mirror([m, 0, 0])
            translate([hw(ys) + dog_d*bis[0], ys + dog_d*bis[1], -EPS]) cylinder(r=r, h=t + 2*EPS);
    }
    module girder() difference() {
        translate([-L/2, -W/2, 0]) cube([L, W, t]);
        // The housing: open at the -x gate and the +y face, closed by floor, lip, back wall and the +x flank.
        translate([0, 0, rem]) linear_extrude(house) polygon([
            [-L/2 - EPS, yB], [hw(yB) + s, yB], [hw(yF + EPS) + s, yF + EPS], [-L/2 - EPS, yF + EPS]]);
    }
    if (PART == "joist" || PART == "all") joist();
    if (PART == "girder" || PART == "all") girder();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"joist\",\"girder\"],\"bear\":[[\"joist\",\"girder\"]],",
        "\"moves\":[\"joist\"],\"stays\":[\"girder\"],",
        "\"print\":{\"joist\":\"-y\",\"girder\":\"+y\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " girder=", L, "x", W, "x", t, " joist_l=", joist_l, " tail_l=", tail_l,
        " neck=", neck, " neck_at_shoulder=", neck_s, " head=", head, " housing_neck=", 2*(hw(yF) + s),
        " housing_head=", 2*(hw(yB) + s), " flank_gap_x=", s, " floor=", rem, " lip=", lip, " tail_h=", zt - zb,
        " back_wall=", back, " horn=", horn, " engagement=", tail_l, " travel=", -dx, " of ", travel,
        " dogbone_corners=", dogbone ? 2 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
kabuto_ari(EMIT=true);
