// A6-05 shouldered housing with tenon and peg: a girt into the side of a post, full housing. mm. 2026-10-20.
// Frame (web/model.js): post x in [-STOCK,0], face x=0; beam runs +x; housing and mortise cut into x=0; peg along y.
// Load: the beam's weight bears -z on the housing's bottom ledge (z=LEVEL, gap 0); the tenon cheeks locate it
// sideways, the beam end stops on the housing back (x=-LEDGE, gap 0), and the peg only resists withdrawal (+x).
// No library: cube/cylinder/difference only. Proportions are the page's (model.js 2026-09-21: ledge 0.2, tenon
// 0.5 x 0.4 x 0.4, peg 0.15, proud 0.2 of STOCK). CHOSEN here: CLR on the housing's top face (the page has 0),
// peg withdrawal STOCK, and only the full housing (the page's diminished taper is not modelled in this file).
// MEASURED: nothing. CLR 0.2 per face is UNVERIFIED.
// CNC "2": setup A, post flat with face x=0 up: housing pocket, then mortise in its floor (2.5D, dogboned).
// Setup B, beam end held upright: tenon cheeks and shoulders (outside corners, square). The square peg bores run
// along y, across the bit's axis: drilled and chiselled square, not routed. 1/8 in bit: a 1/4 in bit's bones would
// meet along each 8.4 mm mortise wall at coupon size, so the cheeks would not locate; 3.175 leaves mortise_flat 3.91.
// Print (PETG): post on its back (+x, pockets open upward, peg bore a PEG+2*CLR ledge); beam standing on its far
// end, tenon up (-x; layers cross the tenon root: a fit coupon, not a strength test); peg flat (+z).
// POSE: 0 = assembled, peg driven; 1 = peg withdrawn WITHDRAW along -y, beam free to slide out +x.
STOCK = 20;            // mm post section (square); every proportion follows it (-D STOCK=88.9 is a 4x4)
POST_H = 3*STOCK;      // mm post height
LEVEL = STOCK;         // mm housing ledge height above the post foot
BEAM_L = 2.5*STOCK;    // mm beam length out from the post face
BEAM_W = 0.75*STOCK;   // mm beam width, y
BEAM_H = STOCK;        // mm beam depth, z
LEDGE = 0.2*STOCK;     // mm housing depth into the post (the bearing ledge)
TENON_L = 0.5*STOCK;   // mm tenon length past the housing back
TENON_W = 0.4*STOCK;   // mm tenon width, y
TENON_H = 0.4*STOCK;   // mm tenon height, z (centred on the beam)
PEG = 0.15*STOCK;      // mm square peg side
PEG_PROUD = 0.2*STOCK; // mm peg proud of each post face
CLR = 0.20;            // mm clearance per face, UNVERIFIED; never scales
WITHDRAW = STOCK;      // mm peg travel at POSE=1
BIT_D = 3.175;         // mm router bit diameter (1/8 in; see header)
DOGBONE = true;        // true: relieve every inside vertical corner of the pockets for the bit
PART = "all";          // post | beam | peg | all | none
POSE = 0;              // 0 = assembled and pegged, 1 = peg withdrawn
EPS = 0.01;            // mm cut overshoot

// Dogbones for a rectangular pocket in the y-z plane cut along x from x0 to x1: one BIT_D circle per corner,
// centred in the cut-away on the corner's bisector, its edge 0.05 mm past the corner.
module a6_05_dogbones(y0, y1, z0, z1, x0, x1, bit_d=BIT_D) {
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    for (y = [[y0, 1], [y1, -1]], z = [[z0, 1], [z1, -1]])
        translate([x0, y[0] + y[1]*o, z[0] + z[1]*o]) rotate([0, 90, 0]) cylinder(r=r, h=x1 - x0, $fn=32);
}

// Composition API: the post's cuts in the joint frame (post face x=0, ledge at z=level).
module a6_05_post_cut(level=LEVEL, beam_w=BEAM_W, beam_h=BEAM_H, ledge=LEDGE, tenon_l=TENON_L, tenon_w=TENON_W,
                      tenon_h=TENON_H, peg=PEG, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, big=1000) {
    hy = beam_w/2 + clr;  mid = level + beam_h/2;  my = tenon_w/2 + clr;  mz = tenon_h/2 + clr;
    xm = -ledge - tenon_l - clr;  px = -ledge - tenon_l/2;  b = peg + 2*clr;
    // housing: open at x=0, bottom ledge at level (beam seats on it), clr on the sides and top
    translate([-ledge, -hy, level]) cube([ledge + EPS, 2*hy, beam_h + clr]);
    if (dogbone) a6_05_dogbones(-hy, hy, level, level + beam_h + clr, -ledge, EPS, bit_d);
    // blind mortise in the housing floor, clr on every face including the tip
    translate([xm, -my, mid - mz]) cube([tenon_l + clr + EPS, 2*my, 2*mz]);
    if (dogbone) a6_05_dogbones(-my, my, mid - mz, mid + mz, xm, -ledge + EPS, bit_d);
    // peg bore, square, straight through the cheeks along y
    translate([px - b/2, -big/2, mid - b/2]) cube([b, big, b]);
}
module a6_05_beam(level=LEVEL, beam_l=BEAM_L, beam_w=BEAM_W, beam_h=BEAM_H, ledge=LEDGE, tenon_l=TENON_L,
                  tenon_w=TENON_W, tenon_h=TENON_H, peg=PEG, clr=CLR) {
    mid = level + beam_h/2;  px = -ledge - tenon_l/2;  b = peg + 2*clr;
    difference() {
        union() {
            translate([-ledge, -beam_w/2, level]) cube([ledge + beam_l, beam_w, beam_h]);
            translate([-ledge - tenon_l, -tenon_w/2, mid - tenon_h/2]) cube([tenon_l + EPS, tenon_w, tenon_h]);
        }
        translate([px - b/2, -tenon_w/2 - 1, mid - b/2]) cube([b, tenon_w + 2, b]);
    }
}
module a6_05_peg(stock=STOCK, level=LEVEL, beam_h=BEAM_H, ledge=LEDGE, tenon_l=TENON_L, peg=PEG,
                 peg_proud=PEG_PROUD, withdraw=0) {
    len = stock + 2*peg_proud;  px = -ledge - tenon_l/2;  mid = level + beam_h/2;
    translate([px - peg/2, -len/2 - withdraw, mid - peg/2]) cube([peg, len, peg]);
}

module shouldered_housing(stock=STOCK, post_h=POST_H, level=LEVEL, beam_l=BEAM_L, beam_w=BEAM_W, beam_h=BEAM_H,
        ledge=LEDGE, tenon_l=TENON_L, tenon_w=TENON_W, tenon_h=TENON_H, peg=PEG, peg_proud=PEG_PROUD, clr=CLR,
        withdraw=WITHDRAW, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    hy = beam_w/2 + clr;  my = tenon_w/2 + clr;  b = peg + 2*clr;  r = bit_d/2;
    side_cheek = stock/2 - hy;                       // post wall beside the housing
    mortise_cheek = stock/2 - my;                    // post wall beside the mortise
    back = stock - ledge - tenon_l - clr;            // post behind the mortise
    bite = r - (r - 0.05)/sqrt(2);                   // bone depth into each wall
    along = (r - 0.05)/sqrt(2) + sqrt(r*r - pow((r - 0.05)/sqrt(2), 2));   // bone reach along each wall from its corner
    mortise_flat = min(2*my, tenon_h + 2*clr) - 2*along;   // straight wall left between two bones
    ledge_flat = 2*hy - 2*along;                     // flat bearing ledge left between the bottom bones
    peg_len = stock + 2*peg_proud;
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon_w < beam_w && tenon_h < beam_h, "tenon wider than the beam");
    assert(side_cheek - (dogbone ? bite : 0) >= 1.2, "post wall beside the housing is under three 0.4 mm lines");
    assert(back >= 2, "post behind the mortise under 2 mm");
    assert(level > 0 && level + beam_h + clr < post_h, "housing leaves the post");
    assert(peg_len/2 - withdraw < -my, "withdrawn peg still in the tenon");

    module post() difference() {
        translate([-stock, -stock/2, 0]) cube([stock, stock, post_h]);
        a6_05_post_cut(level, beam_w, beam_h, ledge, tenon_l, tenon_w, tenon_h, peg, clr, bit_d, dogbone);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") a6_05_beam(level, beam_l, beam_w, beam_h, ledge, tenon_l, tenon_w, tenon_h, peg, clr);
    if (PART == "peg" || PART == "all") a6_05_peg(stock, level, beam_h, ledge, tenon_l, peg, peg_proud, withdraw*POSE);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\",\"peg\"],",
        "\"bear\":[[\"post\",\"beam\"],[\"peg\",\"beam\"],[\"peg\",\"post\"]],",
        "\"moves\":[\"peg\"],\"stays\":[\"post\",\"beam\"],\"clr\":", clr, ",",
        "\"print\":{\"post\":\"+x\",\"beam\":\"-x\",\"peg\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " housing_depth=", ledge, " housing=", 2*hy, "x", beam_h + clr,
        " tenon=", tenon_l, "x", tenon_w, "x", tenon_h, " mortise=", tenon_l + clr, "x", 2*my, "x", tenon_h + 2*clr,
        " tip_gap=", clr, " seat_gap=0 shoulder_gap=0 peg=", peg, " bore=", b, " peg_len=", peg_len,
        " side_cheek=", side_cheek, " mortise_cheek=", mortise_cheek, " back=", back,
        " dogbone=", dogbone, " bone_bite=", bite, " bone_along=", along, " mortise_flat=", mortise_flat,
        " ledge_flat=", ledge_flat, " withdraw=", withdraw, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
shouldered_housing(EMIT=true);
