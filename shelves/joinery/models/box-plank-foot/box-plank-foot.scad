// A6-45 box-construction plank wall, each plank's foot stub-tenoned into its own mortise in a hewn sill. mm. 2026-10-19.
// Load -z: plate (not modelled) -> planks -> their four shoulders on the sill's top (z=0) -> sill. The tenon's
// cheeks and edges only hold the foot against sliding along or off the sill. No library: cube/cylinder only.
// From web/model.js: sill 40x34, planks 10x38x70, tenon 6x20x10, two planks CLR apart, sill 40 longer than the
// pair. Every proportion is a multiple of STOCK (the plank thickness); full size is not on the page or the INDEX
// row, so the -D example below is CHOSEN, not read off HABS TX-342 7-B. CLR does not scale.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE lifts the planks off their tenons; the sill stays.
// CNC "2", BIT_D flat end mill. Setup 1: sill top face up, both mortises pocketed TL+CLR deep, four dogbones each.
// Plank face A up: cheek A pocketed TT/2 short of mid-thickness across the foot, then the foot profiled through
// (edge shoulders), its two root corners dogboned through the thickness. Setup 2: plank flipped, cheek B pocketed.
// The root dogbones nick each tenon edge 0.93 mm deep over its top 4.5 mm (BIT_D 6.35); the tenon is not resized.
// DOGBONE=false is the square hand-cut joint. A 6.35 bit only fits the mortise while TT+2*CLR >= BIT_D (asserted).
// Print (PETG): sill as modelled (+z), mortises open upward, no overhang. Planks upside down (-z), head on the bed,
// so shoulders face up and the tenon grows straight up; the root dogbone arcs stay within 45 deg. The page's note
// says sill on its side, planks flat: on its side the mortise roof is an open-ended bridge, and flat the tenon
// starts 2 mm in mid-air, so both were changed. Layers cross the tenon root: a fit coupon, not a strength test.
STOCK = 10;            // mm plank thickness; every default below follows it (-D STOCK=25.4 is a 1 in plank, CHOSEN)
SILL_W = 4.0*STOCK;    // mm sill width, y (page 40)
SILL_H = 3.4*STOCK;    // mm sill height, z (page 34)
SILL_END = 2.0*STOCK;  // mm sill past the outer plank at each end (page 20)
PLANK_W = 3.8*STOCK;   // mm plank width along the wall, x (page 38)
PLANK_H = 7.0*STOCK;   // mm plank above its shoulders, z (page 70)
TENON_T = 0.6*STOCK;   // mm tenon thickness, y (page 6)
TENON_W = 2.0*STOCK;   // mm tenon width, x (page 20)
TENON_L = 1.0*STOCK;   // mm tenon length below the shoulders (page 10)
N = 2;                 // planks (page 2)
CLR = 0.20;            // mm per face: mortise walls, floor, shoulders and plank edges, UNVERIFIED
LIFT = 1.6*PLANK_H;    // mm the planks rise at POSE 1 (page explode)
BIT_D = 6.35;          // mm router bit (1/4 in flat end mill)
DOGBONE = true;        // true: dogboned inside corners for the router; false: square, hand-cut
PART = "all";          // sill | plank1 | plank2 | all | none
POSE = 0;              // 0 = planks seated, every fitted face CLR apart; 1 = lifted LIFT clear
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Frame: sill top at z=0, wall along x, the mortise centred on the origin.
module a6_45_mortise_cut(tenon_t=TENON_T, tenon_w=TENON_W, tenon_l=TENON_L, clr=CLR, bit_d=BIT_D,
                         dogbone=DOGBONE) {
    mx = tenon_w + 2*clr;  my = tenon_t + 2*clr;  d = tenon_l + clr;  r = bit_d/2;  o = r/sqrt(2);
    translate([-mx/2, -my/2, -d]) cube([mx, my, d + EPS]);
    if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
        translate([sx*(mx/2 - o), sy*(my/2 - o), -d]) cylinder(r=r, h=d + EPS);
}
// One plank, shoulders at z=clr, centred on x=0, y=0.
module a6_45_plank(plank_t=STOCK, plank_w=PLANK_W, plank_h=PLANK_H, tenon_t=TENON_T, tenon_w=TENON_W,
                   tenon_l=TENON_L, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE) {
    r = bit_d/2;  o = r/sqrt(2);
    difference() {
        union() {
            translate([-plank_w/2, -plank_t/2, clr]) cube([plank_w, plank_t, plank_h]);
            translate([-tenon_w/2, -tenon_t/2, -tenon_l]) cube([tenon_w, tenon_t, tenon_l + clr + 1]);
        }
        if (dogbone) for (sx = [-1, 1])
            translate([sx*(tenon_w/2 + o), 0, clr - o]) rotate([90, 0, 0])
                cylinder(r=r, h=plank_t + 2, center=true);
    }
}

module box_plank_foot(stock=STOCK, sill_w=SILL_W, sill_h=SILL_H, sill_end=SILL_END, plank_w=PLANK_W,
        plank_h=PLANK_H, tenon_t=TENON_T, tenon_w=TENON_W, tenon_l=TENON_L, n=N, clr=CLR, lift=LIFT,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    run = n*plank_w + (n - 1)*clr;               // the planks edge to edge, CLR apart
    sill_l = run + 2*sill_end;
    xs = [for (k = [0:n - 1]) -run/2 + k*(plank_w + clr) + plank_w/2];
    up = lift*POSE;
    r = bit_d/2;  bulge = r - r/sqrt(2);        // dogbone reach past each wall
    cheek = (stock - tenon_t)/2;  edge = (plank_w - tenon_w)/2;
    floor_left = sill_h - tenon_l - clr;
    assert(POSE >= 0 && POSE <= 1);
    assert(n == 2, "the parts list names plank1 and plank2");
    assert(tenon_t < stock && tenon_w < plank_w, "the tenon must be inside the plank");
    assert(cheek >= 1.2 && edge >= 1.2, "a shoulder is under three 0.4 mm lines");
    assert(floor_left >= 4, "under 4 mm of sill below the mortise");
    assert(!dogbone || bit_d <= tenon_t + 2*clr, "the bit does not fit the mortise width");
    assert(!dogbone || bit_d/sqrt(2) < tenon_l, "the root dogbone runs past the tenon");

    module sill() difference() {
        translate([-sill_l/2, -sill_w/2, -sill_h]) cube([sill_l, sill_w, sill_h]);
        for (x = xs) translate([x, 0, 0]) a6_45_mortise_cut(tenon_t, tenon_w, tenon_l, clr, bit_d, dogbone);
    }
    module plank(k) translate([xs[k], 0, up])
        a6_45_plank(stock, plank_w, plank_h, tenon_t, tenon_w, tenon_l, clr, bit_d, dogbone);

    if (PART == "sill" || PART == "all") sill();
    if (PART == "plank1" || PART == "all") plank(0);
    if (PART == "plank2" || PART == "all") plank(1);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"sill\",\"plank1\",\"plank2\"],",
        "\"bear\":[[\"plank1\",\"sill\"],[\"plank2\",\"sill\"],[\"plank1\",\"plank2\"]],",
        "\"moves\":[\"plank1\",\"plank2\"],\"stays\":[\"sill\"],",
        "\"print\":{\"sill\":\"+z\",\"plank1\":\"-z\",\"plank2\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " sill=", sill_l, "x", sill_w, "x", sill_h,
        " plank=", stock, "x", plank_w, "x", plank_h, " tenon=", tenon_t, "x", tenon_w, "x", tenon_l,
        " mortise=", tenon_t + 2*clr, "x", tenon_w + 2*clr, "x", tenon_l + clr, " engagement=", tenon_l,
        " cheek_shoulder=", cheek, " edge_shoulder=", edge, " floor_left=", floor_left,
        " plank_gap=", clr, " lift=", up, " dogbone=", dogbone ? 1 : 0, " dogbone_bulge=", dogbone ? bulge : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
box_plank_foot(EMIT=true);
