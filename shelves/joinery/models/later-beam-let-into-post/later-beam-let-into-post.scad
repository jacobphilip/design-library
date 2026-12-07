// A6-82 later beam let into the face of an existing post: the beam's end in a corner housing. mm. 2026-10-19.
// Frame (web/model.js): post x 0..POST_W (west to east), y -POST_D..0 (inner face at y=0), z up; the housing at
// its east corner, open on the inner face and the east face; the beam runs +y out of the inner face.
// Load: the floor's weight bears -z through the beam's soffit onto the housing floor (the post's wood under it).
// The west cheek stops the end sliding -x; the back wall stops -y. East is open: the beam slides in along +x.
// From web/model.js: post 15.5 x 10 in, beam 9.5 x 15 in, housing 1 in deep (the page's ESTIMATE: the HABS sheets
// draw the beam meeting the post, no depth), ext 6 in, run 16 in, slide = page explode. The brace is left out
// (the grade: it does no work here). No library: cube/cylinder only. MEASURED: nothing. CLR 0.20 UNVERIFIED.
// CNC "1", one setup on the post: inner face up, one pocket (HOUSE + CLR deep) open to the east, its two inside
// corners (west cheek at floor and ceiling) dogboned into the cut-away. The beam end is uncut stock, not changed.
// DOGBONE=false is the saw-and-chisel housing. At STOCK 30 the housing is only 3 mm deep: a fit coupon, not a
// load rating. Full size (-D STOCK=254) is 394 mm wide and does not fit the bed.
// Print (PETG): post on its outer face (+y), so the housing is an open pocket facing up and the dogbones are
// vertical holes; beam end on its west face (+x). No bridge, no overhang on either.
STOCK = 30;          // mm post depth across the bent (the drawing's 10 in; -D STOCK=254 is full size)
K = STOCK/10;        // mm per drawing inch; every length below follows it
POST_W = 15.5*K;     // mm post width along the barn, x (15.5 in)
POST_D = 10*K;       // mm post depth across, y (10 in)
BEAM_W = 9.5*K;      // mm beam width, x (9.5 in)
BEAM_D = 15*K;       // mm beam depth, z (15 in)
HOUSE = 1*K;         // mm housing depth into the inner face, y (1 in, ESTIMATED on the page)
EXT = 6*K;           // mm post above and below the housing (6 in, the page's coupon length)
RUN = 16*K;          // mm beam stub out of the inner face (16 in, the page's)
CLR = 0.20;          // mm per face on floor, ceiling, back wall and west cheek, UNVERIFIED
SLIDE = POST_W + 0.6*RUN; // mm beam travel east at POSE 1 (the page's explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the housing's two inside corners; false: square, hand-cut
PART = "all";        // post | beam | all | none
POSE = 0;            // 0 = beam end seated in the housing, 1 = slid out east SLIDE
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module later_beam_let_into_post(stock=STOCK, post_w=POST_W, post_d=POST_D, beam_w=BEAM_W, beam_d=BEAM_D,
        house=HOUSE, ext=EXT, run=RUN, clr=CLR, slide=SLIDE, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;
    post_h = beam_d + 2*ext;           // post coupon height
    hx = post_w - beam_w - c;          // housing's west cheek
    hy = -house - c;                   // housing's back wall
    hz0 = ext - c;  hz1 = ext + beam_d + c;   // housing floor and ceiling
    r = bit_d/2;
    d = r - 0.05;  k = d/sqrt(2);      // dogbone centre in the cut-away, on the bisector, edge 0.05 past the corner
    bite = r*sqrt(2);                  // wall lost from each corner
    cheek = hx;                        // post left west of the housing
    back = post_d - house - c;         // post left behind the housing
    bearing = beam_w*house;            // beam soffit on the housing floor, mm^2
    dx = slide*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(beam_w < post_w && house < post_d, "beam or housing larger than the post");
    assert(min(cheek, back, hz0) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(slide > beam_w + c, "SLIDE does not clear the beam from the housing");
    assert(!dogbone || bite < beam_d/2, "dogbones take the whole housing floor");

    module post() difference() {
        translate([0, -post_d, 0]) cube([post_w, post_d, post_h]);
        translate([hx, hy, hz0]) cube([beam_w + c + EPS, house + c + EPS, hz1 - hz0]);
        if (dogbone) for (z = [[hz0, 1], [hz1, -1]])
            translate([hx + k, hy, z[0] + z[1]*k]) rotate([-90, 0, 0]) cylinder(r=r, h=house + c + EPS);
    }
    module beam() translate([post_w - beam_w + dx, -house, ext]) cube([beam_w, house + run, beam_d]);

    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") beam();

    // Analytic volumes: stock less its cuts; each dogbone adds about r^2*(pi/2 - 1) of area past the pocket.
    n_dog = dogbone ? 2 : 0;
    v_post = post_w*post_d*post_h - (beam_w + c)*(house + c)*(hz1 - hz0) - n_dog*r*r*(PI/2 - 1)*(house + c);
    v_beam = beam_w*beam_d*(house + run);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\"],\"bear\":[[\"beam\",\"post\"]],",
        "\"moves\":[\"beam\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+y\",\"beam\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"post\":", v_post, ",\"beam\":", v_beam, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " mm_per_in=", stock/10, " post=", post_w, "x", post_d, "x", post_h,
        " beam=", beam_w, "x", beam_d, " housing=", beam_w + c, "x", house + c, "x", hz1 - hz0,
        " engagement=", house, " bearing_mm2=", bearing, " cheek=", cheek, " back=", back, " below=", hz0,
        " fit_per_face=", c, " slide=", dx, " of ", slide, " dogbone_corners=", n_dog,
        " dogbone_bite=", dogbone ? bite : 0, " brace=omitted fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
later_beam_let_into_post(EMIT=true);
