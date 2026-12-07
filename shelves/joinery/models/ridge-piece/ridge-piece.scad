// A6-42 ridge piece let over the rafter heads: a 3x3 ridge in a notch across a tenoned, pinned rafter pair. mm. 2026-10-20.
// Frame: rafters in the xz plane meeting at x=0, ridge along y, pin driven along +y. Load: each rafter's thrust down
// its axis meets the other head's plumb face; the ridge bears -z on the two notch floors; the pin, in both cheeks and
// the tenon, holds the heads together. The notch walls only keep the ridge from sliding off across x.
// From web/model.js (inches x SCALE): rafter 3 wide, 6 deep, pitch 9/12, ridge 3x3, tenon 1x2x3, pin 0.75 square,
// 1 in of wood above the mortise, pin 1.5 proud. CHOSEN, not on the page: SCALE 6 mm/in (page 2.5), so the 1 in
// mortise takes BIT_D; RUN 8 in and RIDGE_L 15 in (page 21 and 22) to keep the coupon under 120 mm. Square pin and
// bores turned 45 deg about y so no bore roof is a flat bridge; in wood the bore is drilled. No drawbore offset.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. No library: cube/cylinder/polygon only.
// CNC "2". Tenon rafter, face +y up: profile through (notch corner and both tenon-root corners dogboned through),
// cheek A pocketed to the tenon, bore drilled; flipped, face -y up: cheek B pocketed. Mortise rafter, side face up:
// profile through (notch corner dogboned), bore drilled; head held upright, plumb face up: mortise pocketed, four
// dogbones. The tenon is not resized; the root dogbones nick its edges 0.97 mm. DOGBONE=false is the hand-cut joint.
// Print (PETG): tenon rafter on its far plumb end (+x), tenon up; mortise rafter on its far end (-x), mortise open
// upward; both slopes lean 37 deg from vertical. Ridge on a broad face (+z); pin standing on its end (+y). Watch
// the thin wood between the upper root dogbone and the notch floor. POSE: pin out, ridge up, mortise rafter off.
SCALE = 6;           // mm per inch of the real joint (CHOSEN; -D SCALE=25.4 is full size, page uses 2.5)
RAFTER_W = 3;        // in rafter thickness along the ridge, y (page 3)
RAFTER_D = 6;        // in rafter depth square to its slope (page 6, typical)
RISE = 9;            // in rise per 12 run (page 9)
RUN = 8;             // in head run kept each side of the peak (CHOSEN; page 21)
RIDGE = 3;           // in ridge section, square (page 3, the stated 3x3)
RIDGE_L = 15;        // in ridge length along y (CHOSEN; page 22)
TENON_T = 1;         // in tenon thickness, y (page 1)
TENON_H = 2;         // in tenon height, z (page 2)
TENON_L = 3;         // in tenon length past the plumb face, x (page 3)
ROOF = 1;            // in wood between the mortise and the notch floor (page 1)
PIN = 0.75;          // in square pin side (page 0.75)
PROUD = 1.5;         // in pin past each rafter face (page 1.5)
CLR = 0.20;          // mm per face: heads, tenon, mortise, notch, ridge and bores, UNVERIFIED (does not scale)
BIT_D = 6.35;        // mm router bit (1/4 in flat end mill)
DOGBONE = true;      // true: dogboned inside corners for the router; false: square, hand-cut
PART = "all";        // tenon_rafter | mortise_rafter | ridge | pin | all | none
POSE = 0;            // 0 = assembled; to 1/3 the pin withdraws -y, to 2/3 the ridge lifts, to 1 the mortise rafter slides +x
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module ridge_piece(scale=SCALE, rafter_w=RAFTER_W, rafter_d=RAFTER_D, rise=RISE, run=RUN, ridge=RIDGE,
        ridge_l=RIDGE_L, tenon_t=TENON_T, tenon_h=TENON_H, tenon_l=TENON_L, roof=ROOF, pin=PIN, proud=PROUD,
        clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;  m = rise/12;
    w = rafter_w*k;  h = rafter_d*k*sqrt(1 + m*m);  L = run*k;  R = ridge*k;
    Z = h + m*L;                       // rafter top produced to x=0; the far ends' soffits sit on z=0
    n = R/2 + c;  zb = Z - R;  fl = zb - c;   // notch half-width, ridge underside, notch floor
    tw = tenon_t*k;  th = tenon_h*k;  td = tenon_l*k;
    mt = fl - roof*k;  mb = mt - th;  zp = (mt + mb)/2;  xp = td/2;
    p = pin*k;  b = p + 2*c;  pl = w + 2*proud*k;
    top = function(x) Z - m*abs(x);  bot = function(x) top(x) - h;
    r = bit_d/2;  a = (r - 0.05)/sqrt(2);     // dogbone centre: on the bisector, its edge 0.05 past the corner
    s1 = min(max(POSE*3, 0), 1);  s2 = min(max(POSE*3 - 1, 0), 1);  s3 = min(max(POSE*3 - 2, 0), 1);
    pin_out = pl;  ridge_up = 2*R;  slide = td + R;
    wall = (w - tw)/2 - c;  under = mb - c - bot(0);  over = fl - (mt + c);
    relish = td - xp - b/sqrt(2);  bore_wood = th/2 - b/sqrt(2);
    assert(POSE >= 0 && POSE <= 1);
    assert(min(wall, under, over) >= 2, "wood round the mortise under 2 mm");
    assert(top(n) > fl + c, "the notch has no wall");
    assert(min(relish, bore_wood) >= 1.2, "tenon wood round the bore under three 0.4 mm lines");
    assert(!dogbone || bit_d <= tw + 2*c, "the bit does not fit the mortise width");
    assert(!dogbone || mt + a + r < fl, "the tenon-root dogbone breaks into the notch floor");

    module xz(pts, y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(pts);
    module bore(len, side) translate([xp, 0, zp]) rotate([0, 45, 0]) cube([side, len, side], center=true);
    module dog_y(x, z) translate([x, 0, z]) rotate([90, 0, 0]) cylinder(r=r, h=w + 2*EPS, center=true);

    module tenon_rafter() difference() {
        union() {
            xz([[-L, bot(L)], [-c, bot(c)], [-c, fl], [-n, fl], [-n, top(n)], [-L, top(L)]], -w/2, w/2);
            translate([-c - 1, -tw/2, mb]) cube([td + c + 1, tw, th]);
        }
        bore(w + 2*EPS, b);
        if (dogbone) { dog_y(-n + a, fl + a);  dog_y(-c + a, mt + a);  dog_y(-c + a, mb - a); }
    }
    module mortise_rafter() translate([slide*s3, 0, 0]) difference() {
        xz([[0, bot(0)], [L, bot(L)], [L, top(L)], [n, top(n)], [n, fl], [0, fl]], -w/2, w/2);
        translate([-EPS, -tw/2 - c, mb - c]) cube([td + c + EPS, tw + 2*c, th + 2*c]);
        bore(w + 2*EPS, b);
        if (dogbone) {
            dog_y(n - a, fl + a);
            for (sy = [-1, 1], sz = [-1, 1])
                translate([-EPS, sy*(tw/2 + c - a), zp + sz*(th/2 + c - a)]) rotate([0, 90, 0])
                    cylinder(r=r, h=td + c + EPS);
        }
    }
    module ridge_p() translate([-R/2, -ridge_l*k/2, zb + ridge_up*s2]) cube([R, ridge_l*k, R]);
    module pin_p() translate([0, -pin_out*s1, 0]) bore(pl, p);

    if (PART == "tenon_rafter" || PART == "all") tenon_rafter();
    if (PART == "mortise_rafter" || PART == "all") mortise_rafter();
    if (PART == "ridge" || PART == "all") ridge_p();
    if (PART == "pin" || PART == "all") pin_p();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tenon_rafter\",\"mortise_rafter\",\"ridge\",\"pin\"],",
        "\"bear\":[[\"tenon_rafter\",\"mortise_rafter\"],[\"ridge\",\"tenon_rafter\"],[\"ridge\",\"mortise_rafter\"],",
        "[\"pin\",\"tenon_rafter\"],[\"pin\",\"mortise_rafter\"]],",
        "\"moves\":[\"pin\",\"ridge\",\"mortise_rafter\"],\"stays\":[\"tenon_rafter\"],",
        "\"print\":{\"tenon_rafter\":\"+x\",\"mortise_rafter\":\"-x\",\"ridge\":\"+z\",\"pin\":\"+y\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " rafter=", w, "x", rafter_d*k, " plumb_depth=", h, " span=", 2*L,
        " height=", Z, " ridge=", R, "x", R, "x", ridge_l*k, " notch=", 2*n, "x", top(n) - fl,
        " ridge_proud=", Z - top(n), " tenon=", tw, "x", th, "x", td, " mortise=", tw + 2*c, "x", th + 2*c, "x", td + c,
        " cheek=", wall, " under=", under, " over=", over, " pin=", p, "x", pl, " bore=", b, " relish=", relish,
        " bore_wood=", bore_wood, " root_nick=", dogbone ? r - a : 0, " travel=", pin_out, "/", ridge_up, "/", slide,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
ridge_piece(EMIT=true);
