// A3-12 平ほぞ hira-hozo, the plain stub tenon: a rail's tenon in a blind mortise in a standing post. mm. 2026-10-19.
// Load: the rail pushed -x bears on its four shoulders against the post's +x face; the tenon takes shear on its
// edges (z) and cheeks (y). No pin, so it takes no pull. No library: cube/cylinder only.
// From web/model.js: stock 20 square, post 80, rail 70, tenon 7x12x14 centred, mortise tenon+2*CLR wide, tenon+CLR
// deep. CHOSEN here: the shoulders sit CLR off the post face at rest (the page lets them touch), so the tenon end is
// 2*CLR off the mortise floor and the shoulders bear first. Full size is not on the page: -D STOCK=105 (a 3.5 sun
// post) is CHOSEN. CLR does not scale. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "2", BIT_D flat end mill, 1/8 in: a 1/4 in bit's mortise dogbones would remove the mortise's whole top and
// bottom (edge-shear) faces at coupon size (7.4 wide). Setup 1: post lying, mortise face (+x) up, mortise pocketed TENON_L+CLR deep, four
// dogbones. Rail face A (+y) up: cheek A pocketed to the tenon, then the horns profiled through, the two tenon-root
// corners dogboned through the thickness. Setup 2: rail flipped, cheek B pocketed. The root dogbones nick each tenon
// edge 0.50 mm deep (BIT_D 3.175); the tenon is not resized. DOGBONE=false is the square, chisel-cut joint.
// Print (PETG): post on its back (+x), mortise open upward, walls vertical. Rail on its far end (-x), tenon up,
// shoulders facing up, root dogbone arcs at 45 deg. The page says rail on a cheek; that leaves the tenon a 14 mm
// cantilever 6.5 mm in mid-air, so it was changed. Layers cross the tenon root: a fit coupon, not a strength test.
STOCK = 20;            // mm square section of post and rail; every default follows it (-D STOCK=105, CHOSEN)
POST_H = 4.0*STOCK;    // mm post height, z (page 80)
RAIL_L = 3.5*STOCK;    // mm rail length including the tenon, x (page 70)
TENON_Y = 0.35*STOCK;  // mm tenon thickness, y, about 1/3 of the stock (page 7)
TENON_Z = 0.6*STOCK;   // mm tenon height, z (page 12)
TENON_L = 0.7*STOCK;   // mm tenon length past the shoulders, x (page 14)
CLR = 0.20;            // mm per face: cheeks, edges, shoulders; the mortise floor sees 2*CLR. UNVERIFIED
WITHDRAW = 1.8*STOCK;  // mm the rail backs out along +x at POSE 1 (page explode 36)
BIT_D = 3.175;         // mm router bit (1/8 in flat end mill; see header)
DOGBONE = true;        // true: dogboned inside corners for the router; false: square, hand-cut
PART = "all";          // post | rail | all | none
POSE = 0;              // 0 = rail seated, every fitted face CLR apart; 1 = withdrawn WITHDRAW clear
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Frame: post face at x=0 (the post behind it, -x), mortise centred on y=0, z=0; the rail runs along +x.
module a3_12_mortise_cut(tenon_y=TENON_Y, tenon_z=TENON_Z, tenon_l=TENON_L, clr=CLR, bit_d=BIT_D,
                         dogbone=DOGBONE) {
    my = tenon_y + 2*clr;  mz = tenon_z + 2*clr;  d = tenon_l + clr;  r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    translate([-d, -my/2, -mz/2]) cube([d + EPS, my, mz]);
    if (dogbone) for (sy = [-1, 1], sz = [-1, 1])
        translate([-d, sy*(my/2 - o), sz*(mz/2 - o)]) rotate([0, 90, 0]) cylinder(r=r, h=d + EPS);
}
// The rail, shoulders at x=clr, tenon reaching back toward the post.
module a3_12_rail(stock=STOCK, rail_l=RAIL_L, tenon_y=TENON_Y, tenon_z=TENON_Z, tenon_l=TENON_L, clr=CLR,
                  bit_d=BIT_D, dogbone=DOGBONE) {
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);  // centre in the cut-away, edge 0.05 past the corner
    difference() {
        union() {
            translate([clr, -stock/2, -stock/2]) cube([rail_l - tenon_l, stock, stock]);
            translate([clr - tenon_l, -tenon_y/2, -tenon_z/2]) cube([tenon_l + 1, tenon_y, tenon_z]);
        }
        if (dogbone) for (sz = [-1, 1])
            translate([clr - o, 0, sz*(tenon_z/2 + o)]) rotate([90, 0, 0])
                cylinder(r=r, h=stock + 2, center=true);
    }
}

module hira_hozo(stock=STOCK, post_h=POST_H, rail_l=RAIL_L, tenon_y=TENON_Y, tenon_z=TENON_Z, tenon_l=TENON_L,
        clr=CLR, withdraw=WITHDRAW, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    zc = post_h/2;                               // rail centred on the post
    my = tenon_y + 2*clr;  mz = tenon_z + 2*clr;  md = tenon_l + clr;
    cheek = (stock - my)/2;  horn = (stock - mz)/2;  back = stock - md;
    shoulder_y = (stock - tenon_y)/2;  shoulder_z = (stock - tenon_z)/2;
    r = bit_d/2;  bulge = r - (r - 0.05)/sqrt(2);  // dogbone reach past each wall
    out = withdraw*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon_y < stock && tenon_z < stock && tenon_l < rail_l, "the tenon must be inside the rail");
    assert(cheek >= 1.2 && horn >= 1.2, "a mortise wall is under three 0.4 mm lines");
    assert(back >= 3, "under 3 mm of post behind the mortise");
    assert(shoulder_y >= 1.2 && shoulder_z >= 1.2, "a shoulder is under three 0.4 mm lines");
    assert(!dogbone || bit_d <= my, "the bit does not fit the mortise width");
    assert(!dogbone || bit_d/sqrt(2) < tenon_l, "the root dogbone runs past the tenon");

    module post() difference() {
        translate([-stock, -stock/2, 0]) cube([stock, stock, post_h]);
        translate([0, 0, zc]) a3_12_mortise_cut(tenon_y, tenon_z, tenon_l, clr, bit_d, dogbone);
    }
    module rail() translate([out, 0, zc]) a3_12_rail(stock, rail_l, tenon_y, tenon_z, tenon_l, clr, bit_d, dogbone);

    if (PART == "post" || PART == "all") post();
    if (PART == "rail" || PART == "all") rail();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"rail\"],\"bear\":[[\"rail\",\"post\"]],",
        "\"moves\":[\"rail\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+x\",\"rail\":\"-x\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " post_h=", post_h, " rail_l=", rail_l,
        " tenon=", tenon_y, "x", tenon_z, "x", tenon_l, " mortise=", my, "x", mz, "x", md,
        " engagement=", tenon_l - clr, " end_gap=", 2*clr, " cheek_wall=", cheek, " horn_wall=", horn,
        " back_wall=", back, " shoulder_y=", shoulder_y, " shoulder_z=", shoulder_z,
        " withdraw=", out, " dogbone=", dogbone ? 1 : 0, " dogbone_bulge=", dogbone ? bulge : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
hira_hozo(EMIT=true);
