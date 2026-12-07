// A5-20 print-in-place hinge / captive pin. mm. 2026-10-20.
// Three moulded bodies printed as one job: leaf_a (two end knuckles), leaf_b (middle knuckle) and a
// double-headed pin. Load: radial, the bores bear on the pin shaft; axial, a cone head bears on leaf_a's
// countersink at each end. The leaves turn about the pin; no detent, no rated load (the page says so).
// From web/model.js: len 40, width 20, thick 4, barrel r 5, pin Ø5, head r 4.5, clr 0.30, 45° included.
// CHOSEN here, not on the page: knuckle ends and pin heads are cones at CONE = 50° from the bed, so every
// knuckle underside self-supports (gate 7 reads 45° exactly as overhang); the heads sit flush in leaf_a's
// countersinks, so LEN is the whole length (the page's flat 2 mm heads stood proud); POSE 1 = flat 180°.
// No library: cube(), cylinder() and rotate_extrude() only. MEASURED: nothing. CLR 0.30 per face is the
// page's batch value, UNVERIFIED on our printer: print the gap coupon first. Bores are drawn 1/cos(180/FN)
// over so their facets, not their vertices, sit CLR off the pin.
// Print (PETG): as modelled, pin axis up (+z), all three in one job, no supports in the gaps. Watch:
// elephant foot welding the pin's lower head to leaf_a (0.39 mm at the bed, only a 0.1 mm rim of leaf_a
// there); the first loop of each upper knuckle's rim is laid over the cone below across the 0.30 gap, and
// is the gap the coupon tests. Break each joint free by working the leaves before use.
LEN = 40;            // mm hinge length, pin axis (z); heads flush at both ends
WIDTH = 20;          // mm leaf width, out from the barrel gap
THICK = 4;           // mm leaf plate and web thickness
BARREL_R = 5;        // mm knuckle outer radius
PIN_D = 5;           // mm pin shaft diameter
HEAD_R = 4.5;        // mm pin head radius, at its wide end
CONE = 50;           // deg knuckle-end and head cones, from the bed; CHOSEN, > 45 for gate 7
CLR = 0.30;          // mm clearance per face (page's batch value), UNVERIFIED
ANGLE = 45;          // deg included angle between the leaves as printed
OPEN_MAX = 180;      // deg included angle at POSE 1, leaves flat; CHOSEN
FN = 96;             // facets round the pin axis
PART = "all";        // leaf_a | leaf_b | pin | all | none
POSE = 0;            // 0 as printed, ANGLE included; 1 opened to OPEN_MAX

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module print_in_place_hinge(len=LEN, width=WIDTH, thick=THICK, barrel_r=BARREL_R, pin_d=PIN_D, head_r=HEAD_R,
        cone=CONE, clr=CLR, angle=ANGLE, open_max=OPEN_MAX, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    t = tan(cone);
    pr = pin_d / 2;
    bore = pr + c;
    g = c / cos(cone);                        // vertical gap that leaves c normal to a cone
    hh = (head_r - pr) * t;                   // head height along the axis
    k = (len - 2 * g) / 3;                    // knuckle length, rim to rim
    edge = barrel_r + c;                      // plate's inner edge from the axis
    rw = edge + 0.7;                          // revolve reach: past the web's corners, inside the plate
    comp = 1 / cos(180 / fn);                 // facet compensation for cavities
    incl = angle + (open_max - angle) * max(0, min(1, POSE));
    theta = 180 - incl;                       // leaf_b's turn from flat
    rim_bed = barrel_r - (head_r + g / t);    // leaf_a's ring left on the bed round the lower head
    // plate corner of one leaf to the other leaf's web, at the printed angle (the closing side)
    corner = edge * sin(180 - angle) + thick / 2 * cos(180 - angle) - thick / 2;
    assert(corner >= c - 0.01, "leaves closer than CLR at the printed angle");
    assert(POSE >= 0 && POSE <= 1);
    assert(head_r > bore, "head does not capture the pin");
    assert(head_r + g / t < barrel_r, "countersink breaks out of the barrel");
    assert(barrel_r - bore >= 2, "barrel wall under 2 mm");
    assert(k - 2 * (barrel_r - bore) * t > 2, "knuckle too short for its cones");

    module revolve(pts) intersection() { rotate_extrude($fn=fn) polygon(pts); cube(1e4, center=true); }
    // A knuckle body between two cone (or flat) ends; zb/zt are the heights at the barrel rim.
    function end_z(z, flat, r) = flat ? z : z + (barrel_r - r) * t;
    module knuckle(zb, zt, flat_b, flat_t, dir) difference() {
        intersection() {
            revolve([[0, end_z(zb, flat_b, 0)], [rw, end_z(zb, flat_b, rw)],
                      [rw, end_z(zt, flat_t, rw)], [0, end_z(zt, flat_t, 0)]]);
            union() {
                translate([0, 0, -1]) cylinder(r=barrel_r, h=len + 2, $fn=fn);
                translate([dir > 0 ? 0 : -(edge + 1), -thick / 2, -1]) cube([edge + 1, thick, len + 2]);   // web
            }
        }
        cavity();
    }
    // The pin grown by c: bore, and a countersink at each end that runs out through the end face.
    module cavity() {
        rb = head_r + (g + 1) / t;
        zc = (head_r - bore) * t + g;
        revolve([[0, -1], [rb * comp, -1], [bore * comp, zc], [bore * comp, len - zc],
                 [rb * comp, len + 1], [0, len + 1]]);
    }
    module plate(dir) translate([dir > 0 ? edge : -edge - width, -thick / 2, 0]) cube([width, thick, len]);
    module leaf_a() union() {
        plate(-1);
        knuckle(0, k, true, false, -1);
        knuckle(2 * k + 2 * g, len, false, true, -1);
    }
    module leaf_b() rotate([0, 0, theta]) union() {
        plate(1);
        knuckle(k + g, 2 * k + g, false, false, 1);
    }
    module pin() revolve([[0, 0], [head_r, 0], [pr, hh], [pr, len - hh], [head_r, len], [0, len]]);

    if (PART == "leaf_a" || PART == "all") leaf_a();
    if (PART == "leaf_b" || PART == "all") leaf_b();
    if (PART == "pin" || PART == "all") pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"leaf_a\",\"leaf_b\",\"pin\"],",
        "\"bear\":[[\"leaf_a\",\"pin\"],[\"leaf_b\",\"pin\"],[\"leaf_a\",\"leaf_b\"]],",
        "\"moves\":[\"leaf_b\"],\"stays\":[\"leaf_a\",\"pin\"],",
        "\"print\":{\"leaf_a\":\"+z\",\"leaf_b\":\"+z\",\"pin\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pin_d=", pin_d, " bore_d=", 2 * bore,
        " barrel_wall=", barrel_r - bore, " head_capture=", head_r - bore, " head_h=", hh,
        " cone_deg=", cone, " knuckle_k=", k, " axial_gap=", g, " axial_play_each_way=", g,
        " rim_at_bed=", rim_bed, " plate_corner_gap=", corner, " included_deg=", incl,
        " theta_deg=", theta, " open_max_deg=", open_max, " assembles_along=none fit_verified=0"));
}
print_in_place_hinge(EMIT=true);
