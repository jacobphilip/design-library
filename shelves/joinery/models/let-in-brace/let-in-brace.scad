// A6-04 let-in brace: a 45° diagonal let into stopped notches in the common +y face of a post and a beam. mm. 2026-10-20.
// Frame: post up +z, beam along +x off the post's top, face notches open +y; the brace drops in along -y and two
// headed pins go through it into blind bores in the notch floors. Proportions are web/model.js's (2026-10), scaled.
// Load: in-plane racking compresses the brace; each square end bears on its notch's stopped end wall. The pins only
// stop peel (+y); they are not the racking path. The beam end rests -z on the post's rebate floor.
// CHOSEN, not the page: the page's blind stub tenon can't be routed from one face, so the beam end sits TD deep in
// a through rebate at the post's top corner (same TD, beam withdraws +x as before). Pins and bores are round
// (drilled), the head round; STOCK defaults to 20 (page 15) so the pins are 2 mm. No library: cube/cylinder only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (floor, cheeks, end walls, bores, head, rebate).
// CNC "1", one setup per member, from its +y face: post, the rebate profile, the brace notch, one drilled bore;
// beam, its outline, the notch, one bore; brace, outline and two drilled holes. Dogbones: the notches' two stopped
// corners and the rebate's; brace and beam end unchanged (end_bearing in DERIVED). DOGBONE=false is hand-cut.
// Print (PETG): post, beam and brace on their backs (+y), notches open upward, no bridge; pins standing on their
// heads (-y). Layers cross the pin shank: a pin snaps easily under peel; it is a retainer coupon, not a rating.
// POSE runs the page's explode: pins out first, then the brace peels straight out of the face.
STOCK = 20;          // mm post section in x and y (page 15 = 6 in at 2.5 mm/in; -D STOCK=152.4 is a nominal 6x6)
F = STOCK/15;        // scale from the page's 15 mm post; every size below follows it, CLR does not
PH = 70*F;           // mm post height
BL = 50*F;           // mm beam length past the post's side face
BH = 20*F;           // mm beam depth, z (a 6x8 standing)
BZ = 50*F;           // mm beam underside above the post foot
CX = 7.5*F;          // mm brace lower end centre, x
CZ = 15*F;           // mm brace lower end centre, z
RUN = 45*F;          // mm brace run and rise at 45°
BW = 10*F;           // mm brace width (a 2x4's 4 in)
BT = 5*F;            // mm brace thickness into the face
CLR = 0.20;          // mm per face, UNVERIFIED
GAIN = BT + CLR;     // mm notch depth: the brace's top lands flush with the faces (page 5.2 = 5 + 0.2)
BURY = 3*F;          // mm pin bore depth below the notch floor
PIN = 1.5*F;         // mm pin diameter
HEAD = 3*F;          // mm pin head diameter
HEAD_H = 1.5*F;      // mm pin head height
PIN_END = 2*F;       // mm pin centre in from each brace end
TD = 5*F;            // mm beam end let into the post's rebate (page tenon length)
PULL = 16*F;         // mm extra lift at full explode (page)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the notch and rebate corners; false: square, hand-cut
PART = "all";        // post | beam | brace | pin_post | pin_beam | all | none
POSE = 0;            // 0 = pinned in place; 0..0.5 pins withdraw +y; 0.5..1 the brace peels out +y
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module let_in_brace(stock=STOCK, ph=PH, bl=BL, bh=BH, bz=BZ, cx=CX, cz=CZ, run=RUN, bw=BW, bt=BT, clr=CLR,
        gain=GAIN, bury=BURY, pin=PIN, head=HEAD, head_h=HEAD_H, pin_end=PIN_END, td=TD, pull=PULL,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    pw = stock;  dp = stock;  c = clr;  s = sqrt(1/2);
    hw = bw/2;  w = hw + c;  L = run*sqrt(2);          // brace half width, notch half width, brace length
    pt = function(t, v) [cx + s*(t - v), cz + s*(t + v)];
    bx = pw + c;  x1 = bx + bl;  xb = pw - td;          // beam's shoulder plane, far end, let-in end
    xr = xb - c;  zr = bz - c;                          // post rebate wall and floor
    y_floor = dp - gain;  y_band = y_floor - bury;      // notch floor, pin bore floor
    y_b0 = y_floor + c;  y_b1 = y_b0 + bt;              // brace back and top
    y_n0 = y_band + c;  y_h0 = max(dp, y_b1) + c;  y_h1 = y_h0 + head_h;
    rb = pin/2 + c;                                     // bore radius
    n1 = pt(pin_end, 0);  n2 = pt(L - pin_end, 0);
    r = bit_d/2;  a = (r - 0.05)*s;                     // dogbone centre offset along each wall from the corner
    bite = dogbone ? a + sqrt(r*r - a*a) : 0;           // wall each dogbone takes, measured from the corner
    end_bearing = 2*w - 2*bite;
    tb = gain + pull;  tn = tb + y_h1 - y_n0 + pull;    // full brace and pin lifts (page)
    up_pin = tn*POSE;  up_brace = tb*max(0, 2*POSE - 1);
    post_wall = pt(-c, w)[0];  beam_wall = bz + bh - pt(L + c, w)[1];
    big = 4*(x1 + ph);
    assert(POSE >= 0 && POSE <= 1);
    assert(min(post_wall, pt(-c, -w)[1], beam_wall) >= 1.2, "wood beyond a notch end is under three 0.4 mm lines");
    assert(pt(-c, -w)[0] < pw && pt(L + c, -w)[1] > bz, "a notch end leaves its member");
    assert(y_band >= 1.2, "under three lines behind the pin bores");
    assert(pin_end - rb >= 1.2, "brace end beyond a pin bore is under three lines");
    assert(head/2 <= pin_end && head/2 <= hw, "pin head overhangs the brace");
    assert(end_bearing >= 2, "dogbones leave under 2 mm of notch end wall to bear on");
    assert(xr > 1.2 && zr > cz, "rebate leaves too little post");
    assert(pw - xr - bite >= 1.2, "rebate dogbone leaves under three lines of beam seat");
    assert(c + tn > tb, "pins would meet the brace while it peels");

    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module brace_frame() translate([cx, cz]) rotate(45) children();
    module bores(n, y0, y1) xz(y0, y1) translate(n) circle(r=rb);
    // A notch: the brace's footprint plus CLR, stopped at t_end, open past the member's edge; dogbones at its end.
    module notch(t_end, dir) xz(y_floor, dp + EPS) brace_frame() {
        translate([dir > 0 ? t_end - big : t_end, -w]) square([big, 2*w]);
        if (dogbone) for (sv = [-1, 1]) translate([t_end - dir*a, sv*(w - a)]) circle(r=r);
    }
    module post() difference() {
        xz(0, dp) polygon([[0, 0], [pw, 0], [pw, zr], [xr, zr], [xr, ph], [0, ph]]);
        notch(-c, -1);
        if (dogbone) xz(-EPS, dp + EPS) translate([xr + a, zr + a]) circle(r=r);
        bores(n1, y_band, y_floor + EPS);
    }
    module beam() difference() {
        xz(0, dp) translate([xb, bz]) square([x1 - xb, bh]);
        notch(L + c, 1);
        bores(n2, y_band, y_floor + EPS);
    }
    module brace() translate([0, up_brace, 0]) difference() {
        xz(y_b0, y_b1) brace_frame() translate([0, -hw]) square([L, bw]);
        for (n = [n1, n2]) bores(n, y_b0 - EPS, y_b1 + EPS);
    }
    module pinp(n) translate([n[0], y_n0 + up_pin, n[1]]) rotate([-90, 0, 0]) {
        cylinder(d=pin, h=y_h0 - y_n0 + head_h/2, $fn=24);
        translate([0, 0, y_h0 - y_n0]) cylinder(d=head, h=head_h, $fn=24);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") beam();
    if (PART == "brace" || PART == "all") brace();
    if (PART == "pin_post" || PART == "all") pinp(n1);
    if (PART == "pin_beam" || PART == "all") pinp(n2);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\",\"brace\",\"pin_post\",\"pin_beam\"],",
        "\"bear\":[[\"brace\",\"post\"],[\"brace\",\"beam\"],[\"pin_post\",\"brace\"],[\"pin_beam\",\"brace\"],",
        "[\"pin_post\",\"post\"],[\"pin_beam\",\"beam\"],[\"beam\",\"post\"]],",
        "\"moves\":[\"brace\",\"pin_post\",\"pin_beam\"],\"stays\":[\"post\",\"beam\"],",
        "\"print\":{\"post\":\"+y\",\"beam\":\"+y\",\"brace\":\"+y\",\"pin_post\":\"-y\",\"pin_beam\":\"-y\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " scale=", stock/15, " brace=", bw, "x", bt, "x", L,
        " notch=", 2*w, "x", gain, " flush=", dp - y_b1, " post_wall=", post_wall, " beam_wall=", beam_wall,
        " behind_notch=", y_floor, " end_bearing=", end_bearing, " dogbone_bite=", bite,
        " pin=", pin, "x", y_h0 - y_n0 + head_h, " bore=", 2*rb, " pin_engagement=", y_floor - y_n0,
        " rebate=", td + c, " beam_seat=", dogbone ? pw - xr - bite : pw - xr,
        " brace_lift=", up_brace, " of ", tb, " pin_lift=", up_pin, " of ", tn, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
let_in_brace(EMIT=true);
