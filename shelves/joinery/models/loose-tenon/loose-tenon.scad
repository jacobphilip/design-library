// A2-10 / A3-25 loose tenon (雇い枘 yatoi-hozo): two rails, each mortised in its end, joined by a separate tenon. mm.
// Load: shear across the joint goes rail -> mortise cheek (z) or wall (y) -> tenon -> the other rail; the tenon's
// faces carry it, CLR apart from the mortise. Dry it only locates the rails; glued it takes some tension along x.
// From web/model.js: 20 square rails 60 long, tenon 8x12x36, mortise tenon+2*CLR, depth tenon_l/2+CLR (18.2).
// Every proportion follows STOCK; the -D example below is CHOSEN, not on the page. CLR does not scale.
// CHANGED: the page butts the shoulders; here they sit CLR apart so no two parts touch at rest, which leaves
// each tenon end 1.5*CLR off its mortise floor. No library: cube/cylinder only. MEASURED: nothing; CLR UNVERIFIED.
// POSE pulls rail B off the tenon along +x; rail A and the tenon (held by its fit in A) stay.
// CNC "2", BIT_D flat end mill. Setup 1: each rail held upright in an end fixture, its mortise pocketed into the
// end grain, four dogbones down the full depth. Setup 2: the tenon profiled from TENON_T thick strip, face up
// (outside corners only, unchanged). A 6.35 bit fits the mortise only while TENON_T+2*CLR >= BIT_D (asserted).
// DOGBONE=false is the square-cornered hand-cut (chisel) mortise.
// Print (PETG): each rail standing on its back end, mortise open upward (rail A "+x", rail B "-x"): walls stay
// walls and the floor needs no bridge. The page says "on the meeting face", which would bridge the floor.
// Tenon flat on a cheek (+z) so shear runs across the roads, as the page says. Fit coupon, not a strength test.
STOCK = 20;            // mm square rail section; every default below follows it (-D STOCK=38 is a 1.5 in rail, CHOSEN)
RAIL_L = 3.0*STOCK;    // mm each rail, meeting face to back end (page 60)
TENON_T = 0.4*STOCK;   // mm tenon thickness, z (page 8)
TENON_W = 0.6*STOCK;   // mm tenon width, y (page 12)
TENON_L = 1.8*STOCK;   // mm tenon length, x, half in each rail (page 36)
CLR = 0.20;            // mm per face: mortise walls and cheeks, floors, and the shoulder gap, UNVERIFIED
OPEN = 1.1*STOCK;      // mm rail B travels along +x at POSE 1 (clears the tenon by OPEN - TENON_L/2)
BIT_D = 6.35;          // mm router bit (1/4 in flat end mill)
DOGBONE = true;        // true: dogboned mortise corners for the router; false: square, hand-cut
PART = "all";          // rail_a | rail_b | tenon | all | none
POSE = 0;              // 0 = assembled, every fitted face CLR apart; 1 = rail B pulled OPEN off the tenon
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Mortise frame: the rail's end face on x=0, the rail running -x, the mortise centred on y=0, z=0.
module a2_10_mortise_cut(tenon_t=TENON_T, tenon_w=TENON_W, tenon_l=TENON_L, clr=CLR, bit_d=BIT_D,
                         dogbone=DOGBONE) {
    mz = tenon_t + 2*clr;  my = tenon_w + 2*clr;  d = tenon_l/2 + clr;  r = bit_d/2;
    o = (r - 0.05)/sqrt(2);                       // centre in the cut-away, edge 0.05 past each corner
    translate([-d, -my/2, -mz/2]) cube([d + EPS, my, mz]);
    if (dogbone) for (sy = [-1, 1], sz = [-1, 1])
        translate([-d, sy*(my/2 - o), sz*(mz/2 - o)]) rotate([0, 90, 0]) cylinder(r=r, h=d + EPS);
}
// One rail, end face on x=0, running -x, section centred on y=0 with its underside at z=0.
module a2_10_rail(stock=STOCK, rail_l=RAIL_L, tenon_t=TENON_T, tenon_w=TENON_W, tenon_l=TENON_L, clr=CLR,
                  bit_d=BIT_D, dogbone=DOGBONE) difference() {
    translate([-rail_l, -stock/2, 0]) cube([rail_l, stock, stock]);
    translate([0, 0, stock/2]) a2_10_mortise_cut(tenon_t, tenon_w, tenon_l, clr, bit_d, dogbone);
}
module a2_10_tenon(stock=STOCK, tenon_t=TENON_T, tenon_w=TENON_W, tenon_l=TENON_L)
    translate([-tenon_l/2, -tenon_w/2, stock/2 - tenon_t/2]) cube([tenon_l, tenon_w, tenon_t]);

module loose_tenon(stock=STOCK, rail_l=RAIL_L, tenon_t=TENON_T, tenon_w=TENON_W, tenon_l=TENON_L, clr=CLR,
        open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    mz = tenon_t + 2*clr;  my = tenon_w + 2*clr;  depth = tenon_l/2 + clr;
    r = bit_d/2;
    reach = r - (r - 0.05)/sqrt(2);                     // dogbone reach past each wall, square to it
    cheek = (stock - mz)/2;  wall = (stock - my)/2;  back = rail_l - depth;
    floor_gap = depth + clr/2 - tenon_l/2;              // tenon end to each mortise floor
    slide = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon_t < tenon_w && tenon_w < stock, "the tenon must sit inside the rail; full width is a bridle");
    assert(cheek - (dogbone ? reach : 0) >= 1.2 && wall - (dogbone ? reach : 0) >= 1.2,
           "a cheek or wall is under three 0.4 mm lines");
    assert(back >= 8, "under 8 mm of rail behind the mortise");
    assert(!dogbone || bit_d <= mz, "the bit does not fit the mortise thickness");
    assert(open > tenon_l/2 + clr, "rail B does not clear the tenon at POSE 1");

    if (PART == "rail_a" || PART == "all") translate([-clr/2, 0, 0])
        a2_10_rail(stock, rail_l, tenon_t, tenon_w, tenon_l, clr, bit_d, dogbone);
    if (PART == "rail_b" || PART == "all") translate([clr/2 + slide, 0, 0]) mirror([1, 0, 0])
        a2_10_rail(stock, rail_l, tenon_t, tenon_w, tenon_l, clr, bit_d, dogbone);
    if (PART == "tenon" || PART == "all") a2_10_tenon(stock, tenon_t, tenon_w, tenon_l);

    // Analytic volumes: stock less the mortise, less four dogbone bites r^2(pi/2 - 1) down its depth.
    v_rail = stock*stock*rail_l - mz*my*depth - (dogbone ? 4*r*r*(PI/2 - 1)*depth : 0);
    v_tenon = tenon_t*tenon_w*tenon_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail_a\",\"rail_b\",\"tenon\"],",
        "\"bear\":[[\"rail_a\",\"tenon\"],[\"rail_b\",\"tenon\"],[\"rail_a\",\"rail_b\"]],",
        "\"moves\":[\"rail_b\"],\"stays\":[\"rail_a\",\"tenon\"],",
        "\"print\":{\"rail_a\":\"+x\",\"rail_b\":\"-x\",\"tenon\":\"+z\"},\"bought\":[],\"clr\":", clr, ",",
        "\"analytic\":{\"rail_a\":", v_rail, ",\"rail_b\":", v_rail, ",\"tenon\":", v_tenon, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " rail_l=", rail_l, " tenon=", tenon_t, "x", tenon_w, "x", tenon_l,
        " mortise=", mz, "x", my, "x", depth, " engagement_each=", tenon_l/2, " cheek=", cheek, " wall=", wall,
        " back=", back, " shoulder_gap=", clr, " floor_gap=", floor_gap, " slide=", slide,
        " clears_by=", open - tenon_l/2 - clr/2, " dogbone=", dogbone ? 1 : 0, " dogbone_reach=", dogbone ? reach : 0,
        " glue_mm2=", 2*tenon_l*(tenon_w + tenon_t) + 2*tenon_w*tenon_t, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
loose_tenon(EMIT=true);
