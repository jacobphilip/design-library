// A5-27 registry pins for stacking modules: two printed tiles located by two steel dowels. mm. 2026-10-19.
// Tile A sits on the bench (z=0), tile B on top, CLR face gap; the pins stand on the bench in matching through-holes.
// Load: sideways shift and twist of B go pin flank -> hole wall, at CLR radial; the broad tile faces carry
// compression once the face gap closes. The pins do not resist lifting; clamp the stack where that matters.
// No library: cube() and cylinder() only. Proportions are web/model.js's (60 x 60 x 8, pitch 36, Ø5 in Ø5.40).
// CHOSEN here, not on the page: the pin is the stock ISO 8734 5x14 (the page's 14.2 is not a stock length), and it
// stands on the bench under tile A, not floating 1 mm up, so it is flush with A's underside and 2.2 below B's top
// (engagement 8 in A, 5.8 in B). The lift LIFT = 2*THICK clears the pins.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's fit). Holes are drawn as inscribed 64-gons,
// so the printed bore is 0.003 mm under 5.40 across flats; the pins sit loose, not face on face, so are drawn nominal.
// Printing (PETG): both tiles flat, broad face down (+z), no supports; the holes are vertical, so nothing bridges.
// Ream or drill the holes 5.4 if the pins bind; deburr the bottom edge where the elephant's foot narrows the bore.
SIZE = 60;           // mm tile side, square
THICK = 8;           // mm tile thickness
PITCH = 36;          // mm pin centre distance along x, on the tile centreline
PIN_D = 5;           // mm steel dowel diameter (ISO 8734, nominal)
PIN_L = 14;          // mm steel dowel length (ISO 8734 5x14, stock)
CLR = 0.20;          // mm clearance per face: pin to hole radially, and tile A to tile B, UNVERIFIED
LIFT = 2*THICK;      // mm tile B lift at POSE=1 (chosen; clears the pin tops)
PART = "all";        // tile_a | tile_b | pin_a | pin_b | all | none
POSE = 0;            // 0 = stacked and located, 1 = tile B lifted LIFT off the pins
FN = 64;             // facets on the holes and pins
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module a5_27_holes(thick=THICK, pitch=PITCH, pin_d=PIN_D, clr=CLR, fn=FN)
    for (x = [-pitch/2, pitch/2]) translate([x, 0, -EPS]) cylinder(d=pin_d + 2*clr, h=thick + 2*EPS, $fn=fn);

module a5_27_tile(size=SIZE, thick=THICK, pitch=PITCH, pin_d=PIN_D, clr=CLR, fn=FN) difference() {
    translate([-size/2, -size/2, 0]) cube([size, size, thick]);
    a5_27_holes(thick, pitch, pin_d, clr, fn);
}

module registry_pin_tiles(size=SIZE, thick=THICK, pitch=PITCH, pin_d=PIN_D, pin_l=PIN_L, clr=CLR, lift=LIFT,
        fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    bore = pin_d + 2*clr;  zb = thick + clr;  stack = 2*thick + clr;
    edge = (size - pitch)/2 - bore/2;  web = pitch - bore;
    eng_a = min(pin_l, thick);  eng_b = pin_l - zb;  below_top = stack - pin_l;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(edge, web) >= 2, "edge or web ligament under 2 mm");
    assert(pin_l > zb && pin_l <= stack, "pin must reach into tile B and stay below its top");
    assert(eng_b >= pin_d, "under one pin diameter of engagement in tile B");
    assert(lift >= eng_b + clr, "LIFT does not clear the pin tops");

    if (PART == "tile_a" || PART == "all") a5_27_tile(size, thick, pitch, pin_d, clr, fn);
    if (PART == "tile_b" || PART == "all") translate([0, 0, zb + lift*POSE]) a5_27_tile(size, thick, pitch, pin_d, clr, fn);
    // Bought: ISO 8734 5x14 steel dowel pins, plain envelopes, standing on the bench under tile A.
    if (PART == "pin_a" || PART == "all") translate([-pitch/2, 0, 0]) cylinder(d=pin_d, h=pin_l, $fn=fn);
    if (PART == "pin_b" || PART == "all") translate([pitch/2, 0, 0]) cylinder(d=pin_d, h=pin_l, $fn=fn);

    // Analytic volume: the square less two inscribed fn-gons.
    v_tile = size*size*thick - 2*(fn/2)*(bore/2)^2*sin(360/fn)*thick;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tile_a\",\"tile_b\",\"pin_a\",\"pin_b\"],",
        "\"bear\":[[\"tile_a\",\"tile_b\"],[\"pin_a\",\"tile_a\"],[\"pin_b\",\"tile_a\"],[\"pin_a\",\"tile_b\"],[\"pin_b\",\"tile_b\"]],",
        "\"moves\":[\"tile_b\"],\"stays\":[\"tile_a\",\"pin_a\",\"pin_b\"],",
        "\"print\":{\"tile_a\":\"+z\",\"tile_b\":\"+z\"},\"bought\":[\"pin_a\",\"pin_b\"],\"clr\":", clr, ",",
        "\"analytic\":{\"tile_a\":", v_tile, ",\"tile_b\":", v_tile, "}}"));
    if (EMIT) echo("DERIVED", str("tile=", size, "x", size, "x", thick, " pitch=", pitch, " pin=ISO8734 ", pin_d, "x", pin_l,
        " hole=", bore, " radial_clr=", clr, " face_gap=", clr, " stack=", stack, " edge_ligament=", edge,
        " web=", web, " engagement_a=", eng_a, " engagement_b=", eng_b, " pin_below_b_top=", below_top,
        " bearing_b=", pin_d*eng_b*2, " lift=", lift, " fit_verified=0"));
}
registry_pin_tiles(EMIT=true);
