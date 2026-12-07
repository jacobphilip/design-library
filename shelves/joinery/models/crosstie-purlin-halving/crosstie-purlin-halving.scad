// A6-52 crosstie halved across the purlin on its post (HABS NY,1-COL,3- sheet 7, detail X). mm. 2026-10-20.
// Purlin along x, crosstie along y from the purlin's outer face, both on the post (+z); post shoulders at z=0.
// Load: the purlin's upper half bears -z on the lap's top face, the lap on the post's shoulders. The head tenon
// passes up through the lap's mortise into the purlin's blind mortise, locating all three; two pegs down through
// the purlin into the lap hold the crosstie against the purlins spreading (shear on the pegs, not drawn as load).
// From web/model.js at 1:8 (7x7 in): section 22, tenon 7x11x17, pegs 3 dia 7 into the lap and 4 proud. CHOSEN:
// each member full STOCK deep (the page trims CLR off the depth); the pegs moved out to 7.35 from the tenon axis
// (page 6.5) so 1.2 mm stays between a peg hole and the mortise's dogbones. MEASURED: nothing; CLR UNVERIFIED.
// No library. CNC "2": setup 1, a face up: crosstie top face (halving rebate, through mortise with 4 dogbones,
// peg holes drilled) and purlin underside (through notch, blind mortise with 4 dogbones, peg holes through).
// Setup 2, the post's end held upright: the head tenon (outside corners only, no dogbone).
// Print (PETG): post standing (+z), tenon up; crosstie as modelled (+z), lap face up; purlin upside down (-z), so
// notch, mortise and holes all open upward; pegs standing (+z). No bridge or ledge on any part. The layers lie
// parallel to the lap faces and cross the tenon root: a fit coupon, not a strength test.
// POSE 0 = assembled; to 1 the page's explode: pegs out, then the purlin lifts, then the crosstie off the tenon.
STOCK = 22;          // mm square section of post, crosstie and purlin (page 22 = 1:8 of 7x7; -D STOCK=177.8 is full size)
POST_L = 60/22*STOCK;  // mm post below the shoulders (page 60)
TIE_L = 80/22*STOCK;   // mm crosstie, from the crossing's centre to its cut end (page 80)
PUR_L = 120/22*STOCK;  // mm purlin length, centred on the post (page 120)
TEN_W = 7/22*STOCK;    // mm tenon across the crosstie, x (page 7, a third of the post)
TEN_L = 11/22*STOCK;   // mm tenon along the crosstie, y (page 11, half the post)
TEN_H = 17/22*STOCK;   // mm tenon above the shoulders: through the lap and into the purlin (page 17)
PEG = 3/22*STOCK;      // mm peg diameter (page 3, 3/4 in at 1:8)
PEG_IN = 7/22*STOCK;   // mm peg hole depth into the lap below its top face (page 7)
PEG_PROUD = 4/22*STOCK; // mm peg standing above the purlin (page 4)
CLR = 0.20;          // mm per face at every fit (lap, halving, mortises, peg holes), UNVERIFIED
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone both mortises' inside corners; false: square, hand-cut
PART = "all";        // post | crosstie | purlin | peg_a | peg_b | all | none
POSE = 0;            // 0 = assembled and pegged, 1 = exploded in the page's order
EPS = 0.01;          // mm cut overshoot
$fn = 32;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module crosstie_purlin_halving(stock=STOCK, post_l=POST_L, tie_l=TIE_L, pur_l=PUR_L, ten_w=TEN_W,
        ten_l=TEN_L, ten_h=TEN_H, peg=PEG, peg_in=PEG_IN, peg_proud=PEG_PROUD, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  h = s/2;  c = clr;
    lap_top = c + h;                      // crosstie lap's top face; its underside sits at z=c
    top = c + s;                          // top of both members
    ceil = lap_top + c;                   // purlin notch ceiling
    mx = ten_w/2 + c;  my = ten_l/2 + c;  // mortise half sizes
    hr = peg/2 + c;                       // peg hole radius
    px = (mx + h)/2;  py = h/2;           // pegs at (-px,-py) and (px,py), centred between mortise and lap side
    peg_floor = lap_top - peg_in;         // blind hole floor in the lap
    peg_z0 = peg_floor + c;  peg_z1 = top + peg_proud;
    r = bit_d/2;  k = (r - 0.05)/sqrt(2); // dogbone centre in the mortise, on the bisector, edge 0.05 past the corner
    // the explode, in three equal stages
    st = [for (i = [0:2]) min(1, max(0, 3*POSE - i))];
    t1 = top - peg_z0 + 2;  t2 = ten_h + 2;  t3 = ten_h + 2;
    z_tie = st[2]*t3;  z_pur = z_tie + st[1]*t2;  z_peg = z_pur + st[0]*t1;
    // wood between a peg hole and the nearest dogbone (or the mortise wall), and to the lap's side
    dog_wall = dogbone ? norm([px - (mx - k), py - (my - k)]) - r - hr : px - mx - hr;
    assert(POSE >= 0 && POSE <= 1);
    assert(ten_h > ceil + 1 && ten_h + c < top - 1.2, "the tenon must reach into the purlin and stop short of its top");
    assert(min(h - mx, h - my) >= 2, "post shoulders under 2 mm");
    assert(min(dog_wall, px - mx - hr, h - px - hr) >= 1.2, "a peg hole leaves under three 0.4 mm lines of wood");
    assert(peg_floor > c + 1.2 && peg_in > hr, "the peg hole is too deep or too shallow for the lap");
    assert(!dogbone || bit_d < 2*mx, "the bit does not fit the mortise");

    module mortise(z0, z1) {
        translate([-mx, -my, z0]) cube([2*mx, 2*my, z1 - z0]);
        if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
            translate([sx*(mx - k), sy*(my - k), z0]) cylinder(r=r, h=z1 - z0);
    }
    module peg_holes(z0, z1) for (m = [-1, 1]) translate([m*px, m*py, z0]) cylinder(r=hr, h=z1 - z0);

    module post() {
        translate([-h, -h, -post_l]) cube([s, s, post_l]);
        translate([-ten_w/2, -ten_l/2, -EPS]) cube([ten_w, ten_l, ten_h + EPS]);
    }
    // The crosstie: its lower half as a lap from the purlin's outer face (y=-h) to the shoulder (y=h+c).
    module crosstie() translate([0, 0, z_tie]) difference() {
        translate([-h, -h, c]) cube([s, h + tie_l, s]);
        translate([-h - EPS, -h - EPS, lap_top]) cube([s + 2*EPS, s + c + EPS, h + EPS]);
        mortise(c - EPS, lap_top + EPS);
        peg_holes(peg_floor, lap_top + EPS);
    }
    // The purlin: notched from below across its width; its upper half over the lap.
    module purlin() translate([0, 0, z_pur]) difference() {
        translate([-pur_l/2, -h, c]) cube([pur_l, s, s]);
        translate([-h - c, -h - EPS, c - EPS]) cube([s + 2*c, s + 2*EPS, ceil - c + EPS]);
        mortise(ceil - EPS, ten_h + c);
        peg_holes(ceil - EPS, top + EPS);
    }
    module peg_at(m) translate([m*px, m*py, peg_z0 + z_peg]) cylinder(d=peg, h=peg_z1 - peg_z0);

    if (PART == "post" || PART == "all") post();
    if (PART == "crosstie" || PART == "all") crosstie();
    if (PART == "purlin" || PART == "all") purlin();
    if (PART == "peg_a" || PART == "all") peg_at(-1);
    if (PART == "peg_b" || PART == "all") peg_at(1);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"crosstie\",\"purlin\",\"peg_a\",\"peg_b\"],",
        "\"bear\":[[\"crosstie\",\"post\"],[\"purlin\",\"crosstie\"],[\"purlin\",\"post\"],",
        "[\"peg_a\",\"crosstie\"],[\"peg_a\",\"purlin\"],[\"peg_b\",\"crosstie\"],[\"peg_b\",\"purlin\"]],",
        "\"moves\":[\"crosstie\",\"purlin\",\"peg_a\",\"peg_b\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"crosstie\":\"+z\",\"purlin\":\"-z\",\"peg_a\":\"+z\",\"peg_b\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " lap=", h, " tenon=", ten_w, "x", ten_l, "x", ten_h,
        " mortise=", 2*mx, "x", 2*my, " tenon_in_purlin=", ten_h - ceil, " over_purlin_mortise=", top - ten_h - c,
        " shoulders=", h - ten_w/2, "/", h - ten_l/2, " peg=", peg, " hole=", 2*hr, " pegs_at=+-", px, ",+-", py,
        " peg_len=", peg_z1 - peg_z0, " peg_in_lap=", lap_top - peg_z0, " peg_wall=", min(dog_wall, h - px - hr),
        " explode=", t1, "/", t2, "/", t3, " dogbone_corners=", dogbone ? 8 : 0, " dogbone_d=", bit_d,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
crosstie_purlin_halving(EMIT=true);
