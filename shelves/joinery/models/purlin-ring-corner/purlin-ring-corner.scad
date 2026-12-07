// A6-50 purlin ring's corner under a hip (HABS MA-929 sheet 6, the Hadwen House). mm. 2026-10-20.
// Frame (web/model.js): long plate along +x, top z=0, its end over the corner post at the origin; end plate along +y,
// tenoned into the long plate's inner (+y) side; hip on the plan diagonal from (-w/2,-w/2); jack along y at JACK_X.
// Load: the jack bears -z on the long plate's outer arris, the hip on its let-down corner, the end plate on its
// tenon's mortise floor, and the long plate on the post's top. No library: cube(), polygon() and circle() only.
// From web/model.js at STOCK=18: plates 18x24, post 16, tenon 6x14x10, hip 6x14, jack 6x12, roof 6 in 12.
// The page records no full size: -D STOCK=<real plate width> scales every length; CLR never scales.
// CHOSEN here: the jack's end cheek-cut parallel to the hip's side (the page cuts it square); hip and jack set
// CLR off their bearings normal to their undersides; explode as four staged lifts. Pin, post tenon not drawn (page).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. The plates' far ends need a block POST_L high to stand.
// CNC "hand": 3 router setups: long plate top (the let-down), long plate inner side (the mortise, a dogbone in each
// corner along y), end plate's end upright (the tenon). Sawn by hand: the hip's plumb cuts, the jack's plumb-and-cheek.
// Print (PETG): post upright (+z); long plate on its outer side (+y, mortise up); end plate on its far end (-y, tenon
// up, layers across the tenon root); jack on its +x face (-x); hip flat on its 45° side face x-y=-HIP_T/2*sqrt(2),
// its layers growing along [1,-1,0] (declared as that vector; its plumb cuts and slope faces then stand vertical).
// 1/8 in bit: a 1/4 in bit's dogbones would remove the mortise's whole floor, the tenon's bearing, at coupon size.
STOCK = 18;              // mm long and end plate width; every length below follows it
PLATE_H = STOCK*24/18;   // mm plate depth, z
POST = STOCK*16/18;      // mm post square section
POST_L = STOCK*40/18;    // mm post length below the plates
LONG_X = STOCK*70/18;    // mm long plate's far end, x
END_Y = STOCK*60/18;     // mm end plate's far end, y
TEN_T = STOCK*6/18;      // mm tenon thickness, x
TEN_H = STOCK*14/18;     // mm tenon height, z
TEN_L = STOCK*10/18;     // mm tenon length into the long plate, y
HIP_T = STOCK*6/18;      // mm hip thickness
HIP_D = STOCK*14/18;     // mm hip depth, normal to its slope
HIP_TAIL = STOCK*24/18;  // mm hip run past the corner, along the plan diagonal
HIP_RUN = STOCK*64/18;   // mm hip run in from the corner, along the plan diagonal
JACK_T = STOCK*6/18;     // mm jack thickness, x
JACK_D = STOCK*12/18;    // mm jack depth, normal to its slope
JACK_X = STOCK*34/18;    // mm jack centre line, x
JACK_Y0 = -STOCK*44/18;  // mm jack's lower end, y
PITCH = 26.6;            // deg roof pitch (6 in 12)
CLR = 0.20;              // mm clearance per face, UNVERIFIED
BIT_D = 3.175;           // mm router bit (1/8 in; see the header)
DOGBONE = true;          // true: relieve the mortise's four inside corners for the bit
PART = "all";            // post | long_plate | end_plate | hip | jack | all | none
POSE = 0;                // 0 = assembled; then the jack lifts, the hip lifts, the end plate draws out, the long plate lifts
EPS = 0.01;              // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module purlin_ring_corner(stock=STOCK, plate_h=PLATE_H, post=POST, post_l=POST_L, long_x=LONG_X, end_y=END_Y,
        ten_t=TEN_T, ten_h=TEN_H, ten_l=TEN_L, hip_t=HIP_T, hip_d=HIP_D, hip_tail=HIP_TAIL, hip_run=HIP_RUN,
        jack_t=JACK_T, jack_d=JACK_D, jack_x=JACK_X, jack_y0=JACK_Y0, pitch=PITCH, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w2 = stock/2;  t = tan(pitch);
    sl = t/sqrt(2);  hs = atan(sl);                // hip slope along the plan diagonal
    drop = hip_t/2*sl;  zc = -drop;                // the long plate's end let down under the hip
    z0 = -plate_h/2 - ten_h/2;  z1 = -plate_h/2 + ten_h/2;
    m0 = -ten_t/2 - clr;  m1 = ten_t/2 + clr;  my = w2 - ten_l - clr;   // mortise in the long plate's +y side
    mb = z0 - clr;  mt = z1 + clr;
    zu = function(r) zc + clr/cos(hs) + r*sl;      // hip underside, r along the diagonal from (-w2,-w2)
    hd = hip_d/cos(hs);                            // hip depth, vertical
    hk = hip_t/2*sqrt(2);                          // hip side faces: x - y = +-hk
    jk = hk + clr*sqrt(2);                         // jack's cheek: x - y >= jk, CLR off the hip's side
    ju = function(y) clr/cos(pitch) + (y + w2)*t;  // jack underside, CLR normal off the outer arris
    jd = jack_d/cos(pitch);                        // jack depth, vertical
    jy1 = jack_x + jack_t/2 - jk + 1;              // jack profile runs past its cheek, then is cut
    r = bit_d/2;  dd = (r - 0.05)/sqrt(2);         // dogbone centre: in the cut-away, edge 0.05 past the corner
    bones = [[m0 + dd, mb + dd], [m1 - dd, mb + dd], [m0 + dd, mt - dd], [m1 - dd, mt - dd]];
    s = function(a, b) min(1, max(0, (POSE - a)/(b - a)));
    up_jack = 2.4*plate_h*s(0, 0.25);  up_hip = 2.2*plate_h*s(0.25, 0.5);
    out_end = 1.2*end_y*s(0.5, 0.75);  up_long = 1.6*plate_h*s(0.75, 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(ten_l < stock && ten_h < plate_h - 2*drop, "tenon does not fit the let-down plate");
    assert(mt < zc - 1.2 && mb > -plate_h + 1.2, "under three lines of wood round the mortise");
    assert(jack_x - jack_t/2 > w2 + 1 && jack_x + jack_t/2 < long_x,"jack must land on the full-height long plate");
    assert(2*(jack_x + jack_t/2) - jk < hip_run*sqrt(2) - stock, "jack's cheek runs past the hip's end");

    module post_p() translate([-post/2, -post/2, -plate_h - clr - post_l]) cube([post, post, post_l]);
    module long_plate() translate([0, 0, up_long]) difference() {
        translate([-w2, -w2, -plate_h]) cube([long_x + w2, stock, plate_h]);
        translate([-w2 - EPS, -w2 - EPS, zc]) cube([stock + EPS, stock + 2*EPS, drop + EPS]);
        translate([0, w2 + EPS, 0]) rotate([90, 0, 0]) linear_extrude(w2 + EPS - my) {
            translate([m0, mb]) square([m1 - m0, mt - mb]);
            if (dogbone) for (b = bones) translate(b) circle(r=r, $fn=32);
        }
    }
    module end_plate() translate([0, out_end, 0]) union() {
        translate([-w2, w2 + clr, -plate_h]) cube([stock, end_y - w2 - clr, plate_h]);
        translate([-ten_t/2, w2 - ten_l, z0]) cube([ten_t, ten_l + clr + EPS, ten_h]);
    }
    hq = [[-hip_tail, zu(-hip_tail)], [hip_run, zu(hip_run)], [hip_run, zu(hip_run) + hd], [-hip_tail, zu(-hip_tail) + hd]];
    module hip() translate([-w2, -w2, up_hip]) rotate([0, 0, 45]) rotate([90, 0, 0])
        linear_extrude(hip_t, center=true) polygon(hq);
    jq = [[jack_y0, ju(jack_y0)], [jy1, ju(jy1)], [jy1, ju(jy1) + jd], [jack_y0, ju(jack_y0) + jd]];
    module jack() translate([0, 0, up_jack]) intersection() {
        translate([jack_x - jack_t/2, 0, 0]) rotate([90, 0, 90]) linear_extrude(jack_t) polygon(jq);
        xa = jack_x - jack_t/2 - 1;  xb = jack_x + jack_t/2 + 1;
        translate([0, 0, ju(jack_y0) - 1]) linear_extrude(jd + ju(jy1) - ju(jack_y0) + 2)
            polygon([[xa, jack_y0 - 1], [xb, jack_y0 - 1], [xb, xb - jk], [xa, xa - jk]]);
    }
    if (PART == "post" || PART == "all") post_p();
    if (PART == "long_plate" || PART == "all") long_plate();
    if (PART == "end_plate" || PART == "all") end_plate();
    if (PART == "hip" || PART == "all") hip();
    if (PART == "jack" || PART == "all") jack();

    // Analytic volumes for the four parts without overlapping circles; the long plate's dogbones overlap.
    v_post = post*post*post_l;
    v_end = stock*(end_y - w2 - clr)*plate_h + ten_t*ten_l*ten_h;
    v_hip = (hip_tail + hip_run)*hd*hip_t;
    v_jack = jd*jack_t*(jack_x - jk - jack_y0);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"long_plate\",\"end_plate\",\"hip\",\"jack\"],",
        "\"bear\":[[\"long_plate\",\"post\"],[\"end_plate\",\"long_plate\"],[\"hip\",\"long_plate\"],",
        "[\"jack\",\"long_plate\"],[\"jack\",\"hip\"]],",
        "\"moves\":[\"jack\",\"hip\",\"end_plate\",\"long_plate\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"long_plate\":\"+y\",\"end_plate\":\"-y\",\"hip\":[1,-1,0],\"jack\":\"-x\"},",
        "\"bought\":[],\"clr\":", clr, ",",
        "\"analytic\":{\"post\":", v_post, ",\"end_plate\":", v_end, ",\"hip\":", v_hip, ",\"jack\":", v_jack, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " plate_h=", plate_h, " pitch_deg=", pitch, " hip_slope_deg=", hs,
        " let_down=", drop, " tenon=", ten_t, "x", ten_h, "x", ten_l, " mortise=", m1 - m0, "x", mt - mb, "x", w2 - my,
        " engagement=", ten_l, " wood_over_mortise=", zc - mt, " wood_under_mortise=", mb + plate_h,
        " wood_under_dogbone=", dogbone ? mb + dd - r + plate_h : mb + plate_h,
        " hip_seat_gap=", clr, " jack_seat_gap=", clr, " jack_cheek_gap=", clr, " shoulder_gap=", clr,
        " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 4 : 0, " bite=", dogbone ? r*sqrt(2) : 0,
        " lifts=", [up_jack, up_hip, out_end, up_long], " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
purlin_ring_corner(EMIT=true);
