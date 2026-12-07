// A6-66 threshing-floor plank pinned to its sleeper: two planks across one sleeper, four square pins. mm. 2026-10-20.
// Frame: sleeper along x, top face z=0; planks along y on it, edge to edge; pins along z through each plank into
// a blind square hole in the sleeper. From HABS NY-6133 via web/model.js: plank 12 1/2 in wide, pins 1 in square,
// sleeper 9 1/2 x 5 1/2; plank 2 in thick, pins 2 in deep, 1/4 in proud and their layout are the page's reading.
// Load: hooves and the flail bear -z through the plank's underside onto the sleeper's top. The pins' faces in the
// holes stop the plank sliding (x, y); their grip in the sleeper holds it against lifting as it cups.
// No library: cube/cylinder only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; it is a slip fit, so the
// coupon proves layout and engagement. For a driven pin, re-cut the sleeper with -D PIN_GRIP=0.1 (the gate needs 0).
// Choices here: STOCK 30 (page 20) so a pin is 3.2 mm; two full planks and two pins each (INDEX "print" column);
// sleeper runs 0.1 plank width past the outer planks (page). 1/8 in bit: the pin holes are narrower than 1/4 in.
// CNC "1": every cut from the top face of flat stock. Plank: four-cornered through holes; sleeper: blind holes;
// pins: square sticks profiled from a board PIN thick. A hole's corners are dogboned where the bones leave 1.5 mm of
// each face flat; at STOCK 30 they would leave none, so the 3.6 mm holes are routed and their corners chiselled square.
// Print (PETG): sleeper underside down (+z), holes open upward; planks flat (+z); pins standing (+z), in a batch,
// and try one in its holes before printing the rest. No bridge, no overhang on any part.
// POSE: 0..0.5 draws the pins up out of the holes, 0.5..1 lifts the planks; the sleeper stays (page's explode).
STOCK = 30;          // mm sleeper width; everything follows it (-D STOCK=241.3 is the barn's 9 1/2 in sleeper)
IN = STOCK/9.5;      // mm per inch of the real floor at this scale
PLANK_W = 12.5*IN;   // mm plank width, x (record: 12 1/2 in)
PLANK_T = 2*IN;      // mm plank thickness (ESTIMATED 2 in, the section draws ~1 3/4)
PLANK_L = 3*STOCK;   // mm plank length, y (page: 1.5 sleeper widths either side of its centre)
SLEEPER_D = 5.5*IN;  // mm sleeper depth (record ~5 1/2 in)
PIN = 1*IN;          // mm pin side, square (record: 1 in)
EMBED = 2*IN;        // mm pin depth into the sleeper (page 2 in)
PROUD = 0.25*IN;     // mm pin left standing above the plank (page 1/4 in)
CLR = 0.20;          // mm per face: pin holes, plank on sleeper, plank to plank, pin over the hole floor, UNVERIFIED
PIN_GRIP = 0;        // mm per face taken off the sleeper holes' clearance for a driven pin (0 for the gate)
BIT_D = 3.175;       // mm router bit (1/8 in), absolute at every scale
DOGBONE = true;      // true: dogbone every hole's inside corners; false: square, hand-cut (bored and chiselled)
PART = "all";        // sleeper | plank_a | plank_b | pin_a | pin_b | pin_c | pin_d | all | none
POSE = 0;            // 0 = pinned down; 0.5 = pins drawn; 1 = planks lifted too
EPS = 0.01;          // mm cut overshoot
$fn = 24;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module threshing_floor_pins(stock=STOCK, plank_w=PLANK_W, plank_t=PLANK_T, plank_l=PLANK_L, sleeper_d=SLEEPER_D,
        pin=PIN, embed=EMBED, proud=PROUD, clr=CLR, pin_grip=PIN_GRIP, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    r = bit_d/2;                           // bit radius
    dg = (r - 0.05)/sqrt(2);               // dogbone centre, each axis, in from the corner (edge 0.05 past it)
    bite = dg + sqrt(r*r - dg*dg);         // a dogbone's reach along each wall from the corner
    bones = function(hh) dogbone && 2*hh - 2*bite >= 1.5;   // only where 1.5 mm of each face stays flat
    h = pin/2 + clr;                       // plank hole half-side
    hs = pin/2 + clr - pin_grip;           // sleeper hole half-side
    xa = -(plank_w + clr)/2;               // plank_a centre; plank_b at -xa, a CLR gap between them
    pins = [[xa - plank_w/4, xa], [xa + plank_w/4, xa], [-xa - plank_w/4, -xa], [-xa + plank_w/4, -xa]];
    sl_x = plank_w + clr/2 + 0.1*plank_w;  // sleeper half-length
    zp = clr;                              // plank underside
    zt = zp + plank_t;                     // plank top
    pin_z0 = -embed + clr;                 // pin foot, CLR over the blind hole's floor
    pin_z1 = zt + proud;                   // pin head
    expl = plank_t + embed + sleeper_d;    // page's explode distance
    pin_up = 2*expl*min(1, 2*POSE);
    plank_up = expl*max(0, 2*POSE - 1);
    wall_x = plank_w/4 - h;                // wood between a hole and the plank's edge
    wall_mid = plank_w/2 - 2*h;            // wood between a plank's two holes
    assert(POSE >= 0 && POSE <= 1);
    assert(pin_grip >= 0 && pin_grip < clr + pin/4, "PIN_GRIP out of range");
    assert(embed < sleeper_d - 1.2, "blind hole leaves under three 0.4 mm lines below it");
    assert(min(wall_x, wall_mid) >= 1.2, "a wall beside a pin is under three 0.4 mm lines");
    assert(pin >= 1.2, "pin under three 0.4 mm lines");
    assert(r > 0.05, "bit too small");
    assert(2*expl - embed - plank_t > 0, "pins do not clear the planks before they lift");

    // A square hole of half-side hh at (x, y), z0..z1, with a dogbone in each inside corner.
    module sq_hole(x, y, hh, z0, z1) translate([x, y, z0]) {
        translate([-hh, -hh, 0]) cube([2*hh, 2*hh, z1 - z0]);
        if (bones(hh)) for (sx = [-1, 1], sy = [-1, 1])
            translate([sx*(hh - dg), sy*(hh - dg), 0]) cylinder(r=r, h=z1 - z0);
    }
    module sleeper() difference() {
        translate([-sl_x, -stock/2, -sleeper_d]) cube([2*sl_x, stock, sleeper_d]);
        for (p = pins) sq_hole(p[0], 0, hs, -embed, EPS);
    }
    module plank(i) translate([0, 0, plank_up]) difference() {
        c = i == 0 ? xa : -xa;
        translate([c - plank_w/2, -plank_l/2, zp]) cube([plank_w, plank_l, plank_t]);
        for (p = pins) if (p[1] == c) sq_hole(p[0], 0, h, zp - EPS, zt + EPS);
    }
    module pinp(j) translate([pins[j][0], 0, pin_up + plank_up])
        translate([-pin/2, -pin/2, pin_z0]) cube([pin, pin, pin_z1 - pin_z0]);

    names = ["pin_a", "pin_b", "pin_c", "pin_d"];
    if (PART == "sleeper" || PART == "all") sleeper();
    if (PART == "plank_a" || PART == "all") plank(0);
    if (PART == "plank_b" || PART == "all") plank(1);
    for (j = [0:3]) if (PART == names[j] || PART == "all") pinp(j);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"sleeper\",\"plank_a\",\"plank_b\",\"pin_a\",\"pin_b\",\"pin_c\",\"pin_d\"],",
        "\"bear\":[[\"plank_a\",\"sleeper\"],[\"plank_b\",\"sleeper\"],[\"plank_a\",\"plank_b\"],",
        "[\"pin_a\",\"plank_a\"],[\"pin_b\",\"plank_a\"],[\"pin_c\",\"plank_b\"],[\"pin_d\",\"plank_b\"],",
        "[\"pin_a\",\"sleeper\"],[\"pin_b\",\"sleeper\"],[\"pin_c\",\"sleeper\"],[\"pin_d\",\"sleeper\"]],",
        "\"moves\":[\"plank_a\",\"plank_b\",\"pin_a\",\"pin_b\",\"pin_c\",\"pin_d\"],\"stays\":[\"sleeper\"],",
        "\"print\":{\"sleeper\":\"+z\",\"plank_a\":\"+z\",\"plank_b\":\"+z\",\"pin_a\":\"+z\",\"pin_b\":\"+z\",",
        "\"pin_c\":\"+z\",\"pin_d\":\"+z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " in=", stock/9.5, " plank=", plank_w, "x", plank_t, "x", plank_l,
        " sleeper=", 2*sl_x, "x", stock, "x", sleeper_d, " pin=", pin, " pin_len=", pin_z1 - pin_z0,
        " plank_hole=", 2*h, " sleeper_hole=", 2*hs, " embed=", embed, " engagement_in_sleeper=", embed - clr,
        " proud=", proud, " wall_to_edge=", wall_x, " wall_between=", wall_mid, " bearing=", plank_w, "x", stock,
        " per_plank bit=", bit_d, " plank_holes_dogboned=", bones(h) ? 1 : 0, " sleeper_holes_dogboned=", bones(hs) ? 1 : 0,
        " dogbone_bite=", bite,
        " pin_up=", pin_up, " plank_up=", plank_up, " of ", 2*expl, "/", expl, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
threshing_floor_pins(EMIT=true);
