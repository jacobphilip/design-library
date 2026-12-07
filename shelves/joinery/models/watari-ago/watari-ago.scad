// A3-18 渡腮 watari-ago, crossing cog (A4-14 Verkämmung is its cousin): two beams crossing at a right angle. mm. 2026-10-20.
// Lower beam along x: shallow side notches leave an uncut central ago; the upper beam along y drops its dado over it.
// Load: the upper beam bears -z on the two side seats (notch floors). The ago's cheeks stop it sliding along y,
// the horn shoulders stop it sliding along x. Lift is free: nothing retains it upward.
// From web/model.js: 20 x 20 stock, 80 long, side notch 6 deep, ago 8 wide, 0.20 gaps; the right angle is the page's
// choice among the source's 90/45 degrees. Every proportion follows STOCK; CLR does not scale. No library.
// Same geometry as A6-15 cogged-crossing at the defaults (INDEX links them); this file keeps the page's W/T split.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. LIFT = 2*T is the page's explode distance.
// CNC "1", one setup per member, from one face: lower beam top up, both side notches (4 dogboned inside corners where
// the ago's cheeks meet the horn shoulders); upper beam underside up, one through dado (no vertical inside corner).
// The dogbones cut the lower beam only; the upper beam is not changed to suit. DOGBONE=false is the hand-cut version.
// Print (PETG): lower beam bottom on the bed (+z), notches up; the ago stands across the layers, so it snaps at its
// root before wood would. Upper beam top face on the bed (-z), dado up. No bridge, no overhang on either.
// The coupon proves the drop-on fit and the in-plane stops, not a load rating.
STOCK = 20;          // mm section scale of both beams (page 20; -D STOCK=88.9 is a 4x4)
W = STOCK;           // mm beam width, horizontal (page 20)
T = STOCK;           // mm beam depth, z (page 20)
LEN = 4*STOCK;       // mm length of each beam (page 80)
NOTCH = 0.3*STOCK;   // mm side-notch depth in the lower beam and dado depth in the upper (page 6)
AGO = 0.4*STOCK;     // mm uncut central ago width across the lower beam, y (page 8)
CLR = 0.20;          // mm per face on seats, crown, cheeks and shoulders, UNVERIFIED
LIFT = 2*T;          // mm upper-beam lift at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the lower beam's four inside corners; false: square, hand-cut
PART = "all";        // lower | upper | all | none
POSE = 0;            // 0 = upper beam seated on the side seats, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module watari_ago(w=W, t=T, len=LEN, notch=NOTCH, ago=AGO, clr=CLR, lift=LIFT,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    hw = w/2;  a = ago/2;
    seat = t - notch;                  // lower beam left under the side seats
    sx = hw + clr;                     // horn shoulders, x (n/2 on the page)
    dado_y = a + clr;                  // dado walls, y
    z0 = seat + clr;                   // upper beam underside (page lift)
    crown = z0 + notch;                // dado roof = t + clr
    z1 = z0 + t;                       // upper beam top
    cheek = hw - a;                    // each side seat's width, y
    horn = (len - 2*sx)/2;             // horn past the crossing
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);  // dogbone centre on the bisector, its edge 0.05 past the corner
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(ago > 0 && ago < w && notch > 0 && notch < t, "ago and notch must leave wood");
    assert(min(cheek - clr, seat, t - notch) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(horn >= 2, "no horn past the crossing");
    assert(lift > notch, "LIFT does not clear the ago");
    assert(!dogbone || a + k + r <= hw, "a dogbone breaks out of the lower beam's side");
    assert(!dogbone || ago - 2*(r - k) >= 2.4, "dogbones leave the ago under six 0.4 mm lines");

    module lower() difference() {
        translate([-len/2, -hw, 0]) cube([len, w, t]);
        for (m = [0, 1]) mirror([0, m, 0]) {
            translate([-sx, a, seat]) cube([2*sx, hw - a + EPS, notch + EPS]);
            if (dogbone) for (s = [-1, 1])
                translate([s*(sx - k), a + k, seat]) cylinder(r=r, h=notch + EPS);
        }
    }
    module upper() translate([0, 0, up]) difference() {
        translate([-hw, -len/2, z0]) cube([w, len, t]);
        translate([-hw - EPS, -dado_y, z0 - EPS]) cube([w + 2*EPS, 2*dado_y, crown - z0 + EPS]);
    }
    if (PART == "lower" || PART == "all") lower();
    if (PART == "upper" || PART == "all") upper();

    // Analytic volumes: stock less its cuts. Each dogbone adds about r^2*(pi/2 - 1) per unit depth
    // (the 0.05 mm overreach changes it by well under the gate's 2 %).
    n_dog = dogbone ? 4 : 0;
    v_lower = len*w*t - 2*(2*sx)*cheek*notch - n_dog*r*r*(PI/2 - 1)*notch;
    v_upper = len*w*t - 2*dado_y*w*notch;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower\",\"upper\"],\"bear\":[[\"upper\",\"lower\"]],",
        "\"moves\":[\"upper\"],\"stays\":[\"lower\"],",
        "\"print\":{\"lower\":\"+z\",\"upper\":\"-z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"lower\":", v_lower, ",\"upper\":", v_upper, "}}"));
    if (EMIT) echo("DERIVED", str("w=", w, " t=", t, " len=", len, " notch=", notch, " ago=", ago, " seat=", seat,
        " side_seat=", cheek, " bearing_width=", cheek - clr, " dado=", 2*dado_y, "x", notch,
        " bridge_over_dado=", z1 - crown, " horn=", horn, " engagement=", t - z0, " lift=", up, " of ", lift,
        " dogbone_corners=", n_dog, " dogbone_bite=", dogbone ? r - k : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
watari_ago(EMIT=true);
