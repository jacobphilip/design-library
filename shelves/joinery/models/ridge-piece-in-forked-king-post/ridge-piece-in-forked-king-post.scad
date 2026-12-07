// A7-17 ridge piece in the king post's forked head, the sous-faitage through a mortise below, both pinned. mm. 2026-10-20.
// Frame (web/model.js): x along the roof, y across it, z up; the ridge piece's underside at z=0, the post's axis on z.
// Load: the ridge piece bears -z on the fork's floor; the sous-faitage bears -z on the mortise's lower face. The pins,
// on their bores, hold both against lifting and drawing; the fork's cheeks and the mortise's sides only locate sideways.
// HABS MO-1105 sh. 6: post 6.5 in, head 8.25, fork 4, sous-faitage 5.5 deep and 17.5 under the ridge piece, peg 1.25 sq
// in a 1 in hole. The library's reading (model.js): post 6.1 along the roof, ridge piece 5.5 deep, both members 4 wide
// (the fork), flare a step 7.875 below the fork, pins' places, length 23.6, tail 10, pins 0.8 proud. No library.
// CHOSEN here: the peg's hole is round (the drawing) but a clearance bore, PIN*sqrt2 + 2*CLR, so a rigid printed square
// pin passes it on its corners; the real tapered peg drives tight in an undersized hole. MEASURED: nothing.
// CNC "2". Setup 1, post lying on its x face: fork and mortise profiled through in x, 6 inside corners dogboned. Setup 2,
// post on its y face: both pin bores drilled through. Ridge piece and sous-faitage: one setup each on a y face, the bore.
// The head's flare step is left square: nothing seats in that corner, the bit's radius may stay there.
// Print (PETG): king post on its -x face (+x): fork, mortise and dogbones stand vertical, the pin bores lie across as
// 9.4 mm round holes. Ridge piece and sous-faitage on a side (+y), bore vertical. Pins flat (+z). The post is 196 mm
// long at 1:5 because the 17.5 in between the two longitudinals is the joint; -D SCALE=0.125 gives a 122 mm coupon.
// POSE: 0 assembled; then pins drawn (+y), ridge piece lifted (+z), sous-faitage slid out (+x), a third each.
SCALE = 0.2;          // 1:5 coupon (page scale); -D SCALE=1 is full size, 0.125 fits a 120 mm coupon
IN = 25.4*SCALE;      // mm per inch of the real timber, at SCALE
KX = 6.1*IN;          // mm king post along the roof, x (library reading, page 31 at 1:5)
KY = 6.5*IN;          // mm king post across the roof, y (HABS 6.5 in)
HY = 8.25*IN;         // mm head across the roof, y (HABS 8.25 in)
FW = 4*IN;            // mm ridge piece and sous-faitage width, y; the fork and mortise are FW + 2*CLR (HABS fork 4 in)
FD = 5.5*IN;          // mm ridge piece depth, z = the fork's depth (library reading, page 28 at 1:5)
LD = 5.5*IN;          // mm sous-faitage depth, z (HABS 5.5 in)
GAP = 17.5*IN;        // mm ridge piece underside to sous-faitage top (HABS 1'-5.5")
FLARE = 7.875*IN;     // mm head's step below the fork floor (library reading: the flare drawn as a step, page 40)
TAIL = 10*IN;         // mm post below the mortise (library reading, page 50)
LEN = 23.6*IN;        // mm ridge piece and sous-faitage length, x (library reading, page 120)
PIN = 1.25*IN;        // mm square pin side (HABS 1.25 in sq.)
PROUD = 0.8*IN;       // mm pin standing past each face (library reading, page 4)
CLR = 0.20;           // mm per face: fork, mortise, pin bores (absolute, does not scale), UNVERIFIED
BIT_D = 6.35;         // mm router bit (1/4 in)
DOGBONE = true;       // true: dogbone the fork's and mortise's inside corners; false: square, hand-cut
PART = "all";         // king_post | ridge | sous_faitage | pin_ridge | pin_sous | all | none
POSE = 0;             // 0 = assembled and pinned; 1 = pins drawn, ridge piece lifted, sous-faitage slid out
EPS = 0.01;           // mm cut overshoot
$fn = 48;             // a multiple of 8, so a bore's vertex lies on each pin corner's diagonal

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module ridge_piece_in_forked_king_post(kx=KX, ky=KY, hy=HY, fw=FW, fd=FD, ld=LD, gap=GAP, flare=FLARE, tail=TAIL,
        len=LEN, pin=PIN, proud=PROUD, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  f = fw/2 + c;                          // fork and mortise half width
    l1 = -gap;  l0 = l1 - ld;                         // sous-faitage underside and top
    zb = l0 - tail;  hz = -flare;                     // post foot, head step
    p1 = fd/2;  p2 = (l0 + l1)/2;                     // pin axes, z
    q = pin/2;
    br = (q*sqrt(2) + c)/cos(180/$fn);                // bore circumradius: its flats clear the pin corners by c
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);             // dogbone centre: on the bisector, edge 0.05 past the corner
    lp1 = hy + 2*proud;  lp2 = ky + 2*proud;          // pin lengths
    t1 = lp1/2 + f + 1;  t2 = lp2/2 + f + 1;          // pin draw: the pin's tail clears the member by 1 mm
    lift = fd + 0.4*fd;  slide = len/2 + kx/2 + 0.1*len;
    s1 = min(max(3*POSE, 0), 1);  s2 = min(max(3*POSE - 1, 0), 1);  s3 = min(max(3*POSE - 2, 0), 1);
    cheek_f = hy/2 - f;  cheek_m = ky/2 - f;  bite = r - k;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(cheek_f, cheek_m) >= 2.4, "a cheek is under six 0.4 mm lines");
    assert(p1 - br >= 1.2 && fd - p1 - br >= 1.2, "ridge pin bore leaves the ridge piece");
    assert(p2 - br - l0 >= 1.2 && l1 - p2 - br >= 1.2, "sous-faitage pin bore leaves the sous-faitage");
    assert(hz < -c - 2 && l1 + c < hz, "the head step must sit between the fork floor and the mortise");
    assert(br < kx/2 - 1.2, "a pin bore breaks out of the post along the roof");
    assert(!dogbone || (bite < cheek_m - 1.2 && k + r < p1 - br - c), "a dogbone eats a cheek or meets the ridge pin bore");

    module bore_y(z, h) translate([0, -h/2, z]) rotate([-90, 0, 0]) cylinder(r=br, h=h);
    module dog(y, z, dy, dz) translate([-kx/2 - EPS, y + dy*k, z + dz*k]) rotate([0, 90, 0]) cylinder(r=r, h=kx + 2*EPS);
    module king_post() difference() {
        union() {
            translate([-kx/2, -ky/2, zb]) cube([kx, ky, fd - zb]);
            translate([-kx/2, -hy/2, hz]) cube([kx, hy, fd - hz]);
        }
        translate([-kx/2 - EPS, -f, -c]) cube([kx + 2*EPS, 2*f, fd + c + EPS]);           // the fork
        translate([-kx/2 - EPS, -f, l0 - c]) cube([kx + 2*EPS, 2*f, ld + 2*c]);           // the mortise
        if (dogbone) for (sy = [-1, 1]) {
            dog(sy*f, -c, -sy, 1);                                                         // fork floor corners
            dog(sy*f, l0 - c, -sy, 1);  dog(sy*f, l1 + c, -sy, -1);                        // mortise corners
        }
        bore_y(p1, hy + 2);  bore_y(p2, ky + 2);
    }
    module member(z0, d, pz) difference() {
        translate([-len/2, -fw/2, z0]) cube([len, fw, d]);
        bore_y(pz, fw + 2);
    }
    module pin_y(z, l) translate([-q, -l/2, z - q]) cube([pin, l, pin]);

    if (PART == "king_post" || PART == "all") king_post();
    if (PART == "ridge" || PART == "all") translate([0, 0, lift*s2]) member(0, fd, p1);
    if (PART == "sous_faitage" || PART == "all") translate([slide*s3, 0, 0]) member(l0, ld, p2);
    if (PART == "pin_ridge" || PART == "all") translate([0, t1*s1, 0]) pin_y(p1, lp1);
    if (PART == "pin_sous" || PART == "all") translate([0, t2*s1, 0]) pin_y(p2, lp2);

    // Analytic volumes: stock less its cuts. A bore is the $fn-gon's area; a dogbone removes about r^2*(pi/2 - 1).
    a_bore = $fn/2*br*br*sin(360/$fn);
    n_dog = dogbone ? 6 : 0;
    v_post = kx*ky*(fd - zb) + kx*(hy - ky)*(fd - hz) - kx*2*f*(fd + c) - kx*2*f*(ld + 2*c)
        - n_dog*r*r*(PI/2 - 1)*kx - a_bore*2*(cheek_f + cheek_m);
    v_ridge = len*fw*fd - a_bore*fw;
    v_sous = len*fw*ld - a_bore*fw;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"king_post\",\"ridge\",\"sous_faitage\",\"pin_ridge\",\"pin_sous\"],",
        "\"bear\":[[\"ridge\",\"king_post\"],[\"sous_faitage\",\"king_post\"],[\"pin_ridge\",\"ridge\"],",
        "[\"pin_ridge\",\"king_post\"],[\"pin_sous\",\"sous_faitage\"],[\"pin_sous\",\"king_post\"]],",
        "\"moves\":[\"ridge\",\"sous_faitage\",\"pin_ridge\",\"pin_sous\"],\"stays\":[\"king_post\"],",
        "\"print\":{\"king_post\":\"+x\",\"ridge\":\"+y\",\"sous_faitage\":\"+y\",\"pin_ridge\":\"+z\",\"pin_sous\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"king_post\":", v_post, ",\"ridge\":", v_ridge,
        ",\"sous_faitage\":", v_sous, ",\"pin_ridge\":", pin*pin*lp1, ",\"pin_sous\":", pin*pin*lp2, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", SCALE, " post=", kx, "x", ky, " head=", hy, " fork=", 2*f, "x", fd + c,
        " mortise=", 2*f, "x", ld + 2*c, " members=", fw, "x", fd, "/", ld, " gap=", gap, " post_len=", fd - zb,
        " cheek_fork=", cheek_f, " cheek_mortise=", cheek_m, " pin=", pin, " bore_d=", 2*br, " pin_corner_gap=", br - q*sqrt(2),
        " pin_lens=", lp1, "/", lp2, " draw=", t1*s1, "/", t2*s1, " lift=", lift*s2, " slide=", slide*s3,
        " dogbone_corners=", n_dog, " dogbone_bite=", dogbone ? bite : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", ky, "}"));
}
ridge_piece_in_forked_king_post(EMIT=true);
