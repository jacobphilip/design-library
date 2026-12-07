// A5-19 knuckle hinge, separate pin / A2-22 hinge-as-joint (knuckle). mm. 2026-10-20. Two printed leaves and a
// bought Ø5 pin: leaf A owns the two end knuckles, leaf B the middle one. Hinge axis +z, leaves laid flat at rest.
// Load: a door hung on B pushes radially; the middle knuckle's bore bears on the pin, and the pin on the end
// knuckles' bores. Axial: B's knuckle sits on A's lower knuckle top face (z = KNUCKLE), across a CLR gap.
// No library: cube(), cylinder() and difference() only. Proportions are web/model.js (M15): leaves 40 x 20 x 4,
// barrel R5, bore = pin + 2 CLR, knuckles (LEN - 2 CLR)/3, plate CLR clear of the other leaf's barrel.
// Departure: the page's printed headed pin becomes the grade's bought plain pin, so nothing would stop it falling
// through. CHOSEN: leaf A's lower bore is blind, a FLOOR thick floor with a PUSH_D push-out hole; the pin stands on
// it and lifts out +z, or is punched up through the hole. Pin CHOSEN as ISO 8734 5 x 40 (a stock length; a 5 mm
// steel rod cut to 40 works the same); it stands PIN_L + FLOOR - LEN proud of the top to grip.
// MEASURED: nothing. CLR 0.20 per face (bore radial, knuckle end gaps, plate to barrel) is UNVERIFIED; switch to
// slop_measured("PETG", 0.4, "round") once the slop coupon is read. Swing limit is derived, not tested.
// Print (PETG): each leaf on its outer long edge, A "+x", B "-x": the bores lie horizontal (a Ø5.4 arch) and
// every knuckle end is a wall. The page's end-down print starts the upper knuckles in mid-air (a 12 mm ledge).
// Use a brim; the leaf stands 30 mm tall on a 4 mm edge. Watch the bore's arch sag: ream it with a 5.5 mm drill.
// POSE 0 = laid flat (180° open, working); 1 = leaf B swung ANGLE about the pin.
LEN = 40;            // mm leaf length along the hinge axis
WIDTH = 20;          // mm leaf width beyond the barrel's clearance
THICK = 4;           // mm leaf plate and knuckle web thickness
BARREL_R = 5;        // mm knuckle outer radius
PIN_D = 5;           // mm bought pin diameter (nominal)
PIN_L = 40;          // mm bought pin length, ISO 8734 5 x 40 (CHOSEN)
FLOOR = 1.2;         // mm blind floor under leaf A's lower bore (CHOSEN)
PUSH_D = 2.5;        // mm push-out hole through that floor (CHOSEN)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm the bought pin is drawn short of the floor it stands on
ANGLE = 120;         // deg leaf B swing at POSE 1 (the page's slider max)
PART = "all";        // leaf_a | leaf_b | pin | all | none
POSE = 0;            // 0 laid flat, 1 leaf B swung ANGLE about +z

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module knuckle_hinge(len=LEN, width=WIDTH, thick=THICK, barrel_r=BARREL_R, pin_d=PIN_D, pin_l=PIN_L,
        floor_t=FLOOR, push_d=PUSH_D, clr=CLR, draw_clr=DRAW_CLR, angle=ANGLE,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    bore = pin_d/2 + clr;                    // mm bore radius
    knuckle = (len - 2*clr)/3;               // mm each knuckle's length
    middle = knuckle + clr;                  // z of leaf B's knuckle
    last = 2*middle;                         // z of leaf A's upper knuckle
    edge = barrel_r + clr;                   // plate's inner face, from the axis
    wall = barrel_r - bore;
    swing_max = 180 - 2*atan2(thick/2, edge);   // B's plate corner meets A's plate corner
    pin_z = floor_t + draw_clr;
    proud = pin_z + pin_l - len;
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 2 && thick >= 2 && knuckle >= 2, "barrel wall, plate or knuckle under 2 mm");
    assert(floor_t < knuckle/2 && push_d < pin_d - 1, "floor too thick or push-out hole too big");
    assert(pin_z + pin_l > last + knuckle/2, "pin does not reach through the upper knuckle");
    assert(angle < swing_max, "leaf B swings into leaf A's plate");

    // One leaf, plate on the -x side; knuckles at the given z starts.
    module leaf(starts) difference() {
        union() {
            translate([-edge - width, -thick/2, 0]) cube([width, thick, len]);
            for (z = starts) translate([0, 0, z]) {
                cylinder(r=barrel_r, h=knuckle);
                translate([-edge - 1, -thick/2, 0]) cube([edge + 1, thick, knuckle]);   // web, into the plate
            }
        }
        for (z = starts) translate([0, 0, z - 0.01]) cylinder(r=bore, h=knuckle + 0.02);
    }
    module leaf_a() union() {
        leaf([0, last]);
        difference() {                                                   // the blind floor
            cylinder(r=bore + 0.01, h=floor_t);
            translate([0, 0, -0.01]) cylinder(d=push_d, h=floor_t + 0.02);
        }
    }
    module leaf_b() rotate([0, 0, angle*POSE]) mirror([1, 0, 0]) leaf([middle]);
    module pin() translate([0, 0, pin_z]) cylinder(d=pin_d, h=pin_l);   // ISO 8734 5 x 40 envelope

    if (PART == "leaf_a" || PART == "all") leaf_a();
    if (PART == "leaf_b" || PART == "all") leaf_b();
    if (PART == "pin" || PART == "all") pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"leaf_a\",\"leaf_b\",\"pin\"],",
        "\"bear\":[[\"leaf_a\",\"leaf_b\"],[\"pin\",\"leaf_a\"],[\"pin\",\"leaf_b\"]],",
        "\"moves\":[\"leaf_b\"],\"stays\":[\"leaf_a\",\"pin\"],",
        "\"print\":{\"leaf_a\":\"+x\",\"leaf_b\":\"-x\"},\"print_accept\":{\"leaf_a\":{\"kind\":\"ledge\",\"upto\":12.01,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"the pin bore crown sags; ream it with a 5.5 mm drill\"}},\"bought\":[\"pin\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", clr, " bore_d=", 2*bore, " pin_d=", pin_d, " knuckle=", knuckle,
        " end_gap=", clr, " barrel_wall=", wall, " plate_to_barrel=", edge - barrel_r, " floor=", floor_t,
        " push_d=", push_d, " pin_proud=", proud, " swing_deg=", angle*POSE, " swing_max_deg=", swing_max,
        " middle_bearing_mm2=", pin_d*knuckle, " fit_verified=0"));
}
knuckle_hinge(EMIT=true);
