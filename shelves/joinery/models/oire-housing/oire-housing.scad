// A3-15 大入 ōire housing: a beam end slides into a shallow closed recess in a post face. mm. 2026-10-20.
// Post standing on z=0, its front face at x=+STOCK/2; the recess is cut into that face, the beam enters along -x.
// Load: the beam's weight bears -z on the recess floor. The side cheeks stop it in ±y, the recess back stops -x,
// the roof stops lift while seated. Nothing holds +x: unpinned, it withdraws along its length (no capacity claimed).
// From web/model.js: post 20 deep x 32 wide x 80 high, beam 20x20x70, housing 6 deep, seat at 40, one CLR on
// floor, roof, back and each cheek. Every proportion follows STOCK; CLR and BIT_D do not. No library: cube/cylinder.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. TRAVEL = 1.8 STOCK is the page's explode (36 at 20).
// CNC "1", one setup: post lying on its back, front face up, one closed pocket HOUSE deep with its four inside
// corners dogboned (the corners run along x, the bit's axis). The beam is only cut to length; it is not changed
// to suit the dogbones. DOGBONE=false is the square, chopped version.
// Print (PETG): post on its back (-x face on the bed, "+x"), pocket facing up, no bridge or overhang. Beam on a long
// side (-y face on the bed, "+y") so elephant foot stays off its seat and cheek faces. Watch the cheeks: 5.8 mm
// less the dogbone bite. The coupon proves the slide-in fit and the seat, not a load rating.
STOCK = 20;          // mm post depth in x and beam section (page 20; -D STOCK=88.9 is a 4x4)
POST_W = 1.6*STOCK;  // mm post width, y (page 32)
POST_H = 4*STOCK;    // mm post height, z (page 80)
BEAM_W = STOCK;      // mm beam width, y (page 20, the housing spans all of it)
BEAM_H = STOCK;      // mm beam height, z (page 20)
BEAM_L = 3.5*STOCK;  // mm beam standing proud of the post face (page 70)
HOUSE = 0.3*STOCK;   // mm recess depth into the post face, x (page 6)
SEAT = 2*STOCK;      // mm recess floor above the post foot (page 40)
CLR = 0.20;          // mm per face on floor, roof, back and cheeks, UNVERIFIED
TRAVEL = 1.8*STOCK;  // mm beam withdrawal along +x at POSE 1 (page explode 36)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the pocket's four inside corners; false: square, hand-cut
PART = "all";        // post | beam | all | none
POSE = 0;            // 0 = beam seated in the housing, 1 = withdrawn TRAVEL along +x
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local.
module oire_housing(stock=STOCK, post_w=POST_W, post_h=POST_H, beam_w=BEAM_W, beam_h=BEAM_H, beam_l=BEAM_L,
        house=HOUSE, seat=SEAT, clr=CLR, travel=TRAVEL, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  xb = s/2;  xF = xb - house;   // post back, front face, recess back
    rem = s - house;                          // back wall left behind the recess
    sy = beam_w/2 + clr;                      // recess half-width, y
    z_lo = seat;  z_hi = seat + beam_h + 2*clr;   // recess floor and roof
    cheek = post_w/2 - sy;  above = post_h - z_hi;
    dM = house - clr;                         // beam length inside the housing
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);     // dogbone centre r-0.05 from the corner along the bisector, in the cut
    bite = r - k;                             // how far a dogbone reaches past each wall into the wood
    out = travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(house > clr && house < s, "the housing must be shallower than the post and deeper than CLR");
    assert(min(rem, cheek - (dogbone ? bite : 0), z_lo, above) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(!dogbone || 2*k <= min(2*sy, z_hi - z_lo), "dogbones overlap across the recess");
    assert(travel > dM, "TRAVEL does not clear the housing");

    module post() difference() {
        translate([-xb, -post_w/2, 0]) cube([s, post_w, post_h]);
        translate([xF, -sy, z_lo]) cube([house + EPS, 2*sy, z_hi - z_lo]);
        if (dogbone) for (m = [-1, 1], zc = [z_lo + k, z_hi - k])
            translate([xF, m*(sy - k), zc]) rotate([0, 90, 0]) cylinder(r=r, h=house + EPS);
    }
    module beam() translate([out, 0, 0])
        translate([xF + clr, -beam_w/2, z_lo + clr]) cube([dM + beam_l, beam_w, beam_h]);

    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") beam();

    // Analytic volumes. Each dogbone removes two circular segments past the walls (centre k from each wall);
    // the speck past the corner itself (0.05 mm on the bisector) is neglected.
    seg = r*r*acos(k/r)*PI/180 - k*sqrt(r*r - k*k);
    n_dog = dogbone ? 4 : 0;
    v_post = s*post_w*post_h - (2*sy)*(z_hi - z_lo)*house - n_dog*2*seg*house;
    v_beam = (dM + beam_l)*beam_w*beam_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\"],\"bear\":[[\"beam\",\"post\"]],",
        "\"moves\":[\"beam\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+x\",\"beam\":\"+y\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"post\":", v_post, ",\"beam\":", v_beam, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post=", s, "x", post_w, "x", post_h, " beam=", beam_w, "x", beam_h,
        " housing=", 2*sy, "x", z_hi - z_lo, "x", house, " engagement=", dM, " back_wall=", rem, " cheek=", cheek,
        " cheek_after_dogbone=", cheek - (dogbone ? bite : 0), " horn_below=", z_lo, " above=", above,
        " seat_area=", dM*beam_w, " travel=", out, " of ", travel, " dogbone_corners=", n_dog,
        " dogbone_bite=", dogbone ? bite : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
oire_housing(EMIT=true);
