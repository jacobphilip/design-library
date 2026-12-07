// A4-23 grindverk bay: one grind = 2 staur (posts) + 1 bete (beam), pegged tenons, two stubbed knees. mm. 2026-10-20.
// Frame (web/model.js): posts stand +z on z=0 at x = ±BAY/2, beam along x, pegs and knee withdrawal along y.
// Load: gravity -z down the posts to the ground; the beam hangs on its tenons (mortise floor) and pegs. Racking in
// x-z is taken by the knees in compression: leg face on the post's inner face, top face under the beam, stubs locate.
// No library: cube(), cylinder() and polygon() only. Proportions from web/model.js (stock 20, posts 80, bay 60,
// horn 8, tenon .4/.4/.6 s, peg 4 x s+6, knee 16 x s/2, stubs 4 x 6 x 6). CHOSEN here: beam shoulders stand CLR off
// the posts (model.js: touching); the top stub sits CLR in from the knee leg so it clears the tenon root; round
// drilled peg bores (model.js: square stand-ins); POSE slides the knees +y. MEASURED: nothing. CLR is UNVERIFIED.
// CNC "2", 3 setups per piece at most. Post: (1) inner face up, mortise + knee slot pocketed; (2) +y face up, peg
// bore drilled. Beam: (1) each end held upright, tenon profiled; (2) underside up, knee pockets; (3) +y face, peg
// bores. Knee, from s/2 stock: (1) leg face up, post stub left as an island; (2) top face up, beam stub island;
// (3) face up, hypotenuse profiled. Dogbones (BIT_D) on the mortise, slot and pocket corners; tenons unchanged.
// 1/8 in bit: a 1/4 in bit's dogbones would remove the whole mortise floor at coupon size (DERIVED floor_flat).
// Print (PETG): posts on their outer face (pockets open up), beam on its -y side, pegs standing, knees on a face.
// Watch: each tenon and each knee stub starts 2-6 mm up, a ledge the slicer must support (see report).
// -D STOCK=88.9 is a 4x4 grind (bay 267, posts 356); CLR and BIT_D stay absolute at every size.
STOCK = 20;            // mm square section of posts and beam; every length below follows it (-D STOCK=88.9 is a 4x4)
POST_H = 4*STOCK;      // mm post height
BAY = 3*STOCK;         // mm post centre to centre
HORN = 0.4*STOCK;      // mm post above the beam top
TEN_L = 0.4*STOCK;     // mm tenon length along x, also the mortise depth
TEN_Y = 0.4*STOCK;     // mm tenon thickness across the frame
TEN_Z = 0.6*STOCK;     // mm tenon height
PEG_D = 0.2*STOCK;     // mm peg diameter
PEG_L = STOCK + 6;     // mm peg length, 3 mm proud each face (model.js: s + 6)
KNEE = 0.8*STOCK;      // mm knee legs, down the post and along the beam
KNEE_T = 0.5*STOCK;    // mm knee thickness along y
STUB_L = 0.2*STOCK;    // mm stub reach into post and beam
STUB_W = 0.3*STOCK;    // mm stub width along y, and along x for the beam stub
STUB_H = 0.3*STOCK;    // mm post stub height
CLR = 0.20;            // mm clearance per face: mortise, peg bores, knee slots and pockets, shoulders. UNVERIFIED
KNEE_OUT = STOCK;      // mm knee travel along +y at POSE 1
BIT_D = 3.175;         // mm router bit (1/8 in; see the header)
DOGBONE = true;        // true: relieve every inside vertical corner of a pocket for the bit; false: square, hand cut
PART = "all";          // post_a | post_b | beam | peg_a | peg_b | knee_a | knee_b | all | none
POSE = 0;              // 0 = assembled and braced, 1 = both knees slid KNEE_OUT along +y off their stubs
EPS = 0.01;            // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module grindverk_bay(stock=STOCK, post_h=POST_H, bay=BAY, horn=HORN, ten_l=TEN_L, ten_y=TEN_Y, ten_z=TEN_Z,
        peg_d=PEG_D, peg_l=PEG_L, knee=KNEE, knee_t=KNEE_T, stub_l=STUB_L, stub_w=STUB_W, stub_h=STUB_H,
        clr=CLR, knee_out=KNEE_OUT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  h = s/2;  c = clr;
    xin = -bay/2 + h;                            // inner face of post_a; post_b mirrors it
    z0 = post_h - horn - s;  z1 = z0 + s;        // beam underside and top
    tz0 = z0 + (s - ten_z)/2;  tz1 = tz0 + ten_z;
    my = ten_y/2 + c;  mz0 = tz0 - c;  mz1 = tz1 + c;                 // mortise half-width and z range
    px = xin - ten_l/2;  pz = (tz0 + tz1)/2;  pb = peg_d + 2*c;      // peg axis and bore
    zb = z0 - c;  xi = xin + c;                  // knee top face and leg face
    ky0 = -stub_w/2 - c;                         // back wall of the post slot and beam pocket (open to +y)
    kz0 = zb - stub_h - c;  kz1 = zb + c;        // post slot floor and roof
    roof = z0 + stub_l + c;                      // beam pocket roof
    lx1 = xi + c + stub_w + c;                   // beam pocket inner wall
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);        // dogbone: centre o from the corner on each axis, in the cut-away
    bite = dogbone ? o + sqrt(r*r - o*o) : 0;    // wall lost from each corner
    relish = (px - pb/2) - (xi - ten_l);         // tenon beyond its bore, toward the tip
    cheek = h - my;  back = s - ten_l;
    floor_flat = max(0, 2*my - 2*bite);          // flat mortise floor left between the dogbones
    stub_floor = max(0, stub_w/2 - (ky0 + bite));   // post-slot floor (and pocket wall) under the stub
    dy = knee_out*POSE;
    fn = 32;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(cheek, back, horn) >= 3, "post cheek, mortise back or horn under 3 mm");
    assert(relish >= 1.2 && (xi - (px + pb/2)) >= 1.2, "tenon has under three lines of wood round the peg bore");
    assert(pb < ten_z - 2.4, "peg bore leaves under three lines above and below it in the tenon");
    assert(kz1 < mz0 - 1.2, "knee slot runs into the mortise");
    assert(roof - c <= tz0 && z1 - roof >= 3, "beam stub pocket meets the tenon or thins the beam");
    assert(2*xi + 2*knee < 0, "the knees meet mid-bay");
    assert(knee > stub_h + c + stub_w, "stubs overhang the knee");
    assert(knee_out > h - ky0, "knee travel does not clear its stubs");
    assert(!dogbone || bit_d <= 2*my, "the bit is wider than the mortise");

    // Dogbone cylinders: corner [a, b] in the cut plane, dir [±1, ±1] into the cut-away, run along the bit axis.
    module bone(a, b, dir, len) translate([a + dir[0]*o, b + dir[1]*o, 0]) cylinder(r=r, h=len, $fn=fn);

    module post() difference() {
        translate([xin - s, -h, 0]) cube([s, s, post_h]);
        // Setup 1, bit along x from the inner face: mortise, then the knee slot (open to +y).
        translate([xin - ten_l, -my, mz0]) cube([ten_l + EPS, 2*my, mz1 - mz0]);
        translate([xin - stub_l - c, ky0, kz0]) cube([stub_l + c + EPS, h - ky0 + EPS, kz1 - kz0]);
        if (dogbone) translate([xin - ten_l, 0, 0]) rotate([0, 90, 0]) mirror([1, 0, 0]) {
            // rotate([0,90,0]) then mirror x: local [x, y] = world [z, y] and local z runs +x.
            for (b = [-my, my], a = [mz0, mz1]) bone(a, b, [a == mz0 ? 1 : -1, b < 0 ? 1 : -1], ten_l + EPS);
        }
        if (dogbone) translate([xin - stub_l - c, 0, 0]) rotate([0, 90, 0]) mirror([1, 0, 0])
            for (a = [kz0, kz1]) bone(a, ky0, [a == kz0 ? 1 : -1, 1], stub_l + c + EPS);
        // Setup 2, +y face up: the peg bore, drilled through.
        translate([px, -h - 1, pz]) rotate([-90, 0, 0]) cylinder(d=pb, h=s + 2, $fn=24);
    }

    module beam() difference() {
        union() {
            translate([xi, -h, z0]) cube([-2*xi, s, s]);
            for (m = [0, 1]) mirror([m, 0, 0])
                translate([xi - ten_l, -ten_y/2, tz0]) cube([ten_l + EPS, ten_y, ten_z]);
        }
        for (m = [0, 1]) mirror([m, 0, 0]) {
            // Setup 2, underside up, bit along z: the knee pocket, open at the shoulder and to +y.
            translate([xi - EPS, ky0, z0 - EPS]) cube([lx1 - xi + EPS, h - ky0 + EPS, tz0 - z0 + EPS]);
            translate([xi, ky0, tz0 - 1]) cube([lx1 - xi, h - ky0 + EPS, roof - tz0 + 1]);
            if (dogbone) translate([0, 0, z0 - EPS]) bone(lx1, ky0, [-1, 1], roof - z0 + EPS);
            // Setup 3, +y face up: the peg bore through the tenon.
            translate([px, -h - 1, pz]) rotate([-90, 0, 0]) cylinder(d=pb, h=s + 2, $fn=24);
        }
    }

    module peg() translate([px, -peg_l/2, pz]) rotate([-90, 0, 0]) cylinder(d=peg_d, h=peg_l, $fn=24);

    // An xz outline extruded over y0..y1 by an exact permutation matrix.
    module xz(y0, y1) multmatrix([[1, 0, 0, 0], [0, 0, -1, y1], [0, 1, 0, 0], [0, 0, 0, 1]])
        linear_extrude(y1 - y0) children();
    module knee_part() translate([0, dy, 0]) union() {
        xz(-knee_t/2, knee_t/2) polygon([[xi, zb], [xi, zb - knee], [xi + knee, zb]]);
        // Both stubs as one outline that runs into the knee: cube stubs with a top on the knee's top plane
        // exported non-manifold (gate 1, 2026-10-20).
        xz(-stub_w/2, stub_w/2) polygon([[xi - stub_l - c, zb - stub_h], [xi + c + stub_w, zb - stub_h],
            [xi + c + stub_w, zb + stub_l + c], [xi + c, zb + stub_l + c], [xi + c, zb], [xi - stub_l - c, zb]]);
    }

    if (PART == "post_a" || PART == "all") post();
    if (PART == "post_b" || PART == "all") mirror([1, 0, 0]) post();
    if (PART == "beam" || PART == "all") beam();
    if (PART == "peg_a" || PART == "all") peg();
    if (PART == "peg_b" || PART == "all") mirror([1, 0, 0]) peg();
    if (PART == "knee_a" || PART == "all") knee_part();
    if (PART == "knee_b" || PART == "all") mirror([1, 0, 0]) knee_part();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post_a\",\"post_b\",\"beam\",\"peg_a\",\"peg_b\",\"knee_a\",\"knee_b\"],",
        "\"bear\":[[\"post_a\",\"beam\"],[\"post_b\",\"beam\"],[\"peg_a\",\"post_a\"],[\"peg_a\",\"beam\"],",
        "[\"peg_b\",\"post_b\"],[\"peg_b\",\"beam\"],[\"knee_a\",\"post_a\"],[\"knee_a\",\"beam\"],",
        "[\"knee_b\",\"post_b\"],[\"knee_b\",\"beam\"]],",
        "\"moves\":[\"knee_a\",\"knee_b\"],\"stays\":[\"post_a\",\"post_b\",\"beam\",\"peg_a\",\"peg_b\"],",
        "\"print\":{\"post_a\":\"+x\",\"post_b\":\"-x\",\"beam\":\"+y\",\"peg_a\":\"+y\",\"peg_b\":\"+y\",",
        "\"knee_a\":\"+y\",\"knee_b\":\"+y\"},\"print_accept\":{\"beam\":{\"kind\":\"ledge\",\"upto\":8.0,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports under the tenons\"},\"knee_a\":{\"kind\":\"ledge\",\"upto\":4.2,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports under the stubs\"},\"knee_b\":{\"kind\":\"ledge\",\"upto\":4.2,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports under the stubs\"}},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post_h=", post_h, " bay=", bay, " span=", -2*xin,
        " beam_z=", z0, " horn=", horn, " tenon=", ten_l, "x", ten_y, "x", ten_z, " mortise=", ten_l, "x", 2*my, "x",
        mz1 - mz0, " peg=", peg_d, " bore=", pb, " peg_z=", pz, " relish_tip=", relish, " relish_shoulder=",
        xi - (px + pb/2), " cheek_y=", cheek, " mortise_back=", back, " shoulder_gap=", c,
        " stub_post=", stub_l, "x", stub_w, "x", stub_h, " stub_beam=", stub_w, "x", stub_w, "x", stub_l,
        " knee=", knee, "x", knee_t, " dogbone=", dogbone ? 1 : 0, " bite_len=", bite, " bite_depth=",
        dogbone ? r - o : 0, " floor_flat=", floor_flat, " stub_floor=", stub_floor, " knee_travel=", dy,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
grindverk_bay(EMIT=true);
