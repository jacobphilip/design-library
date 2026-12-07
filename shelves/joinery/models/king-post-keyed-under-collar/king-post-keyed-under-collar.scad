// A7-16 king post through the collar, keyed under it (HABS MO-1105 sheet 5, the Bolduc House). mm. 2026-10-20.
// Frame (web/model.js): x across the truss, y along the collar, z up, the collar's underside at z=0.
// Load: the collar hangs on the key (collar underside on the key's top), the key in shear on the lower face of
// its hole in the tenon, the tenon in tension up into the king post. The shoulders sit on the collar's top.
// Sizes are the page's 1:5 coupon (web/model.js) x SCALE; the page reads the tenon's 3 in thickness, not the survey.
// Chosen here: 1/8 in bits (a 1/4 in bit's dogbones would eat the key hole's bearing face and break out through
// the 2.5 mm y shoulders at coupon size), the dogbone $fn, the two-stage explode. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "2". Collar, setup 1 (face down): the through mortise, BIT_D dogbones in its four corners. King post,
// setup 1 (lying on its -y face): the tenon's x cheeks cut through, dogbones at the two shoulder corners, and the
// square key hole through along y with KEY_BIT_D dogbones; setup 2 (on its -x face): the tenon's y edges. Even a
// 1/8 in bone leaves 0.26 mm of a y shoulder, so those two corners are chiselled square, no dogbone. The key is a
// square bar; the collar and key stay square outside. No library: cube, cylinder, difference only.
// Print (PETG): collar flat (+z), mortise vertical; king post standing on its top (-z), tenon up, the key hole a
// KEY+2*CLR bridge; key flat (+z). The dogbone scoops on the tenon cheeks leave ~1 mm overhangs. Layers cross the
// tenon walls beside the key hole: a fit coupon, not a strength test.
SCALE = 1;           // 1 = the page's 1:5 coupon; -D SCALE=5 is full size (collar 7 3/4 in deep)
CW = 30*SCALE;       // mm collar width, x (across the truss)
CD = 39*SCALE;       // mm collar depth, z (survey 7 3/4 in)
CL = 120*SCALE;      // mm collar length printed, y (page's choice)
KX = 31*SCALE;       // mm king post above the collar, x (survey 6 in)
KY = 33*SCALE;       // mm king post above the collar, y
KH = 80*SCALE;       // mm king post above the collar's underside to its printed top (page's choice)
TX = 15*SCALE;       // mm tenon thickness, x (this library's reading, 3 in)
TY = 28*SCALE;       // mm tenon width, y (survey 5 1/2 in below the collar)
BELOW = 29*SCALE;    // mm tenon below the collar's underside (survey 5 3/4 in)
KEY = 6.4*SCALE;     // mm key square side (survey 1 1/4 in)
KL = 46*SCALE;       // mm key length, y (survey 9 in)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
BIT_D = 3.175;       // mm router bit, 1/8 in: collar mortise and tenon x shoulders (see header)
KEY_BIT_D = 3.175;   // mm router bit, 1/8 in: the key hole (chosen)
DOGBONE = true;      // false: square inside corners, the hand-cut version
DRIVE = 70*SCALE;    // mm the key drives out along +y, POSE 0..0.5 (page explode)
LIFT = 90*SCALE;     // mm the king post lifts out along +z, POSE 0.5..1 (page explode)
PART = "all";        // collar | king_post | key | all | none
POSE = 0;            // 0 = assembled and keyed; 0.5 = key out; 1 = king post lifted clear of the collar
EPS = 0.01;          // mm cut overshoot

// A dogbone for an inside corner at c (2D, in the cut plane), the cut-away lying along the unit diagonal s:
// a circle of radius r centred in the cut-away on the bisector, its edge 0.05 mm past the corner.
function kp_dog(c, s, r) = c + s*(r - 0.05)/sqrt(2);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module king_post_keyed_under_collar(cw=CW, cd=CD, cl=CL, kx=KX, ky=KY, kh=KH, tx=TX, ty=TY, below=BELOW,
        key=KEY, kl=KL, clr=CLR, bit_d=BIT_D, key_bit_d=KEY_BIT_D, dogbone=DOGBONE, drive=DRIVE, lift=LIFT,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  r = bit_d/2;  rk = key_bit_d/2;  fn = 32;
    mx = tx/2 + c;  my = ty/2 + c;                 // the collar mortise, half sizes
    q = key/2;  qc = q + c;                        // key and key hole, half widths
    kz = -c - key;                                 // key underside; its top is CLR under the collar
    hz0 = kz - c;  hz1 = 0;                        // key hole, bottom and top
    zs = cd + c;                                   // the shoulders, CLR above the collar's top
    reach = function(rr) (rr - 0.05)/sqrt(2) + sqrt(rr*rr - pow((rr - 0.05)/sqrt(2), 2));
    bite = reach(r);  kbite = reach(rk);           // each dogbone's bite along a wall from its corner
    seg = function(rr) rr*rr*(PI/2 - 1);           // area one dogbone adds past a square corner
    t_key = drive*min(1, 2*POSE);  t_post = lift*max(0, 2*POSE - 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(below > key + 4 && tx > key + 3, "tenon too short or thin for its key");
    assert(kl > ty + 2*c + 4, "key does not reach under the collar");
    assert(kx/2 > mx && ky/2 > my, "no shoulder");
    assert(cw/2 - mx >= 3 && cl/2 - my >= 3, "collar wall beside the mortise under 3 mm");
    assert(!dogbone || 2*kbite < key + 2*c - 1, "key-hole dogbones leave no bearing land");
    assert(!dogbone || 2*bite < tx + 2*c - 1, "mortise dogbones leave no land on the tenon cheek");
    assert(drive > kl/2 + ty/2 + c && lift > below + cd + c, "explode does not clear");

    module collar() difference() {
        translate([-cw/2, -cl/2, 0]) cube([cw, cl, cd]);
        translate([-mx, -my, -EPS]) cube([2*mx, 2*my, cd + 2*EPS]);
        if (dogbone) for (sx = [-1, 1], sy = [-1, 1]) {
            p = kp_dog([sx*mx, sy*my], [-sx, -sy], r);
            translate([p[0], p[1], -EPS]) cylinder(r=r, h=cd + 2*EPS, $fn=fn);
        }
    }
    module king_post() translate([0, 0, t_post]) difference() {
        union() {
            translate([-kx/2, -ky/2, zs]) cube([kx, ky, cd + kh - zs]);
            translate([-tx/2, -ty/2, -below]) cube([tx, ty, zs - (-below) + EPS]);
        }
        translate([-qc, -ty/2 - EPS - 1, hz0]) cube([2*qc, ty + 2*EPS + 2, hz1 - hz0]);
        if (dogbone) {
            // setup 1, tool along y: key-hole corners, and the cheek/shoulder corners (cut-away outside |x| > tx/2)
            for (sx = [-1, 1], sz = [0, 1]) {
                p = kp_dog([sx*qc, sz == 0 ? hz0 : hz1], [-sx, sz == 0 ? 1 : -1], rk);
                translate([p[0], 0, p[1]]) rotate([90, 0, 0]) cylinder(r=rk, h=ty + 4, center=true, $fn=fn);
            }
            for (sx = [-1, 1]) {
                p = kp_dog([sx*tx/2, zs], [sx, -1], r);
                translate([p[0], 0, p[1]]) rotate([90, 0, 0]) cylinder(r=r, h=ky + 2, center=true, $fn=fn);
            }
            // setup 2, tool along x: the edge/shoulder corners are chiselled square (see header)
        }
    }
    module key_bar() translate([-q, -kl/2 + t_key, kz]) cube([key, kl, key]);

    if (PART == "collar" || PART == "all") collar();
    if (PART == "king_post" || PART == "all") king_post();
    if (PART == "key" || PART == "all") key_bar();

    v_collar = (cw*cl - 4*mx*my - (dogbone ? 4*seg(r) : 0))*cd;
    v_key = key*key*kl;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"collar\",\"king_post\",\"key\"],",
        "\"bear\":[[\"king_post\",\"collar\"],[\"key\",\"king_post\"],[\"key\",\"collar\"]],",
        "\"moves\":[\"king_post\",\"key\"],\"stays\":[\"collar\"],",
        "\"print\":{\"collar\":\"+z\",\"king_post\":\"-z\",\"key\":\"+z\"},\"print_accept\":{\"king_post\":{\"kind\":\"island\",\"upto\":2.33,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer support under the key hole land, peeled off\"}},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"collar\":", v_collar, ",\"key\":", v_key, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", SCALE, " mortise=", 2*mx, "x", 2*my, " tenon=", tx, "x", ty,
        " below=", below, " key=", key, "x", key, "x", kl, " key_hole=", 2*qc, "x", hz1 - hz0,
        " key_under_collar_each_side=", kl/2 - my, " relish_below_hole=", hz0 + below,
        " tenon_wall_beside_hole=", tx/2 - qc - (dogbone ? rk - (rk - 0.05)/sqrt(2) : 0),
        " hole_bearing_land=", dogbone ? 2*qc - 2*kbite : 2*qc,
        " shoulder_x=", kx/2 - tx/2, " shoulder_x_land=", kx/2 - tx/2 - (dogbone ? bite : 0),
        " shoulder_y=", ky/2 - ty/2, " collar_wall_x=", cw/2 - mx, " gaps=", c,
        " key_drive=", t_key, " post_lift=", t_post, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", kx, "}"));
}
king_post_keyed_under_collar(EMIT=true);
