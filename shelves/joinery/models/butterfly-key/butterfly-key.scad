// Butterfly key — INDEX A2-17, A3-11, A5-28. Units mm.
// Load: split opening in +/-Y bears on the flared wing sidewalls; neck carries tension.
// One key only, for a real split board; board and pocket are not emitted or purchased parts.
// Source: web/model.js: board t=20, key length=24, neck=8, angle=14, depth=2*t/3.
// MEASURED: nothing. Fit, strength and router toolpaths UNVERIFIED. No library required.
// Chosen CNC adaptation: convex heads rounded R=BIT_D/2 to fit a routed inlay pocket.
// Waist notches get BIT_D relief circles centred in the cut-away, 0.05 past the corner.
// DOGBONE=false retains square waist notches for hand finishing; heads remain rounded.
// One CNC setup: top face, constant-depth XY outside profile from flat stock.
// Matching pocket: offset the rounded outline BEFORE the waist reliefs outward CLR; depth=2*STOCK/3.
// Pocket head radii then exceed the bit radius; waist vertices are convex in the pocket.
// Key height=depth-CLR gives floor clearance when the top is flush; CLR never scales.
// POSE 0 = seated reference, underside z=0; POSE 1 lifts +Z, the reverse of drop-in.
// No glue assumed: shape arrests split opening, but cannot prevent vertical lift-out.
// PETG: broad -Z face on bed (+Z build), no supports; watch fit and layer bonding.
// This is a fit prototype, not a rated structural repair; full-size scale is user chosen.
STOCK = 20;          // mm board thickness; source default, all key proportions follow this
BIT_D = 6.35;        // mm router diameter; absolute, does not scale
DOGBONE = true;      // boolean CNC waist relief; false requires hand-finished notches
CLR = 0.20;          // mm per face, UNVERIFIED; absolute at every stock size
ANGLE = 14;          // degrees wing flare from source
RELIEF_OVER = 0.05;  // mm chosen relief penetration past each waist corner
FACETS = 96;        // segments per circle, chosen tessellation
PART = "all";       // key | all | none
POSE = 0;           // fraction 0..1, vertical withdrawal only

module butterfly_key(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        angle=ANGLE, relief_over=RELIEF_OVER, facets=FACETS,
        PART=PART, POSE=POSE, EMIT=false) {
    length = stock*24/20;
    neck = stock*8/20;
    head = neck + length*tan(angle);
    depth = stock*2/3;
    height = depth-clr;
    r = bit_d/2;
    travel = stock*2;
    rounded_head = head-2*r*(tan(45+angle/2)-1);
    assert(stock > 0 && clr >= 0 && height > 0);
    assert(angle > 0 && angle < 45);
    assert(bit_d > 0 && bit_d < neck && bit_d < length/2,
        "Bit too large for key; increase STOCK or use a smaller BIT_D");
    assert(relief_over > 0 && relief_over < r && neck-2*relief_over > 0);
    assert(rounded_head > neck, "Rounded heads must remain wider than the waist");
    assert(facets >= 24 && POSE >= 0 && POSE <= 1);
    assert(PART == "key" || PART == "all" || PART == "none");

    module outline() difference() {
        // Opening rounds the four convex head corners, retaining the concave waist.
        offset(r=r, $fn=facets) offset(delta=-r)
            polygon([[-head/2,-length/2], [head/2,-length/2], [neck/2,0],
                     [head/2,length/2], [-head/2,length/2], [-neck/2,0]]);
        // The removed space is OUTSIDE each waist, along its outward bisector.
        // Circle's innermost edge is 0.05 mm past the original waist corner.
        if (dogbone) for (side=[-1,1])
            translate([side*(neck/2+r-relief_over),0]) circle(r=r, $fn=facets);
    }

    if (PART == "all" || PART == "key")
        translate([0,0,POSE*travel]) linear_extrude(height=height) outline();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"key\"],\"bear\":[],\"moves\":[\"key\"],\"stays\":[],\"clr\":", clr, ",\"print\":{\"key\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("length=", length, " nominal_neck=", neck,
        " relieved_neck=", neck-(dogbone ? 2*relief_over : 0), " nominal_head=", head,
        " rounded_head_envelope=", rounded_head, " head_radius=", r,
        " retained_flare_per_side=", (rounded_head-neck)/2, " pocket_depth=", depth, " key_height=", height,
        " floor_gap=", clr, " pocket_offset=", clr, " remaining_board_floor=", stock-depth,
        " nominal_flare_per_side=", (head-neck)/2, " lift=", POSE*travel,
        " fit_verified=0 strength_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":1,\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
butterfly_key(EMIT=true);
