// A10-25 sill corner tenoned and pinned; A10-26 balloon studs stub-tenoned into a timber sill. mm. 2026-10-20.
// Long sill along x (outer face y=0); the end sill along +y, its tenon in a blind mortise in the long sill's inner face
// (y=W), pinned by a dowel down through both; the corner post (two pieces spiked together, one mortise) and a stud
// stub-tenoned into the sill's top; a joist notched down over its inner half. Load: the corner is held by the pin in
// the tenon's bore; the studs' shoulders bear -z on the sill top, their tenons only locate; the joist's notch seat
// bears -z on the sill top. From web/model.js at 1:5 (STOCK 38): every number there, scaled by STOCK; CLR does not.
// CHOSEN: the page draws each stub tenon 10 wide on a 9-thick stud, so here a tenon is the piece's full thickness in x
// and TT along its 4 in face; the page tenons only the first post piece, here both are (model.js header: "each cut to a
// stub tenon"). MEASURED: nothing. CLR 0.20 per face UNVERIFIED; the dowel bore is PIN + 2*CLR, a dowel's size unchecked.
// CNC "2", 1/8 in bit (a 1/4 in bit's dogbones would leave ~1 mm of the 10 mm stub mortise walls flat): long sill, setup 1
// top up (stud and post mortises, 8 dogboned corners; pin bore drilled), setup 2 inner face up (tenon mortise, 4 corners);
// end sill, end upright (tenon profiled, outside corners only), then top up (pin bore drilled); stud and post pieces end
// upright (tenon); joist underside up (notch open 3 sides, corner horizontal, square). DOGBONE=false: hand-cut; tenons same.
// Print (PETG): long sill +y (outer face on bed): an 8.0 mm ledge 19.5 mm up, the wood's true shape (every axis fails;
// +z gave 17.2 by the check before 2026-11-01), accepted: print_accept, Jacob 2026-10-28, slicer supports under it. End sill -y (far end on
// bed, tenon up); stud and post pieces -z (top on bed, tenon up); joist +x (on its side). POSE 0 = assembled.
STOCK = 38;          // mm long sill width at 1:5 (page 38; -D STOCK=193.7 is the full-size 7 5/8 in sill)
U = STOCK/38;        // scale from the page's numbers
W = 38*U;            // mm sill width, y (end sill: x)
H = 36*U;            // mm sill height, z
L = 120*U;           // mm long sill length, x
END_Y = 110*U;       // mm the end sill's far end, y
TW = 22*U;           // mm tenon width, x
TH = 16*U;           // mm tenon height, z (mortise height; the tenon is TH - 2*CLR)
TL = 18*U;           // mm tenon length into the long sill, y
T0 = 8*U;            // mm tenon's near side from the corner, x
PIN = 6*U;           // mm pin diameter: 6 mm hardwood dowel, bought
PIN_PROUD = 8*U;     // mm pin left above the sill top (page)
PIN_FOOT = 2*U;      // mm pin's foot above the tenon mortise floor (page)
SD = 20*U;           // mm stud depth, y (the 4 in face)
ST = 9*U;            // mm stud thickness, x
PA = 10*U;           // mm corner post first piece thickness, x (page ST + 1)
TT = 10*U;           // mm stub tenon along the stud's depth, y (mortise; the tenon is TT - 2*CLR)
MD = 8*U;            // mm stub mortise depth, z
STUD_H = 70*U;       // mm stud length shown above the sill
POST_X = 4*U;        // mm corner post from the corner, x
POST_Y = 4*U;        // mm corner post from the outer face, y
STUD_X = 60*U;       // mm stud from the corner, x
STUD_Y = 2*U;        // mm stud from the outer face, y
JX = 90*U;           // mm joist from the corner, x
JT = 10*U;           // mm joist thickness, x
JD = 40*U;           // mm joist depth, z
JUP = 6*U;           // mm joist top above the sill top
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
BIT_D = 3.175;       // mm router bit (1/8 in, see header)
DOGBONE = true;      // true: dogbone every mortise's vertical inside corners; false: square, hand-cut
PART = "all";        // long_sill | end_sill | pin | post_a | post_b | stud | joist | all | none
POSE = 0;            // 0 = assembled; to 0.5 the pin, posts, stud and joist lift; to 1 the end sill draws its tenon out
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module balloon_sill_corner(w=W, h=H, l=L, end_y=END_Y, tw=TW, th=TH, tl=TL, t0=T0, pin=PIN, pin_proud=PIN_PROUD,
        pin_foot=PIN_FOOT, sd=SD, st=ST, pa=PA, tt=TT, md=MD, stud_h=STUD_H, post_x=POST_X, post_y=POST_Y,
        stud_x=STUD_X, stud_y=STUD_Y, jx=JX, jt=JT, jd=JD, jup=JUP, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  t1 = t0 + tw;  z0 = (h - th)/2;  z1 = z0 + th;      // tenon mortise, x t0-c..t1+c, z z0..z1
    px = (t0 + t1)/2;  py = w - tl/2;  pr = pin/2;               // pin axis, centred in the tenon
    pin_z0 = z0 + pin_foot;  pin_z1 = h + pin_proud;
    pb_x0 = post_x + pa + c;  pb_x1 = post_x + pa + c + st;     // post_b beside post_a, CLR between
    mf = h - md;                                                // stub mortise floor
    zt = h + jup;  j_y0 = sd + c;                               // joist top; its end (page: the stud depth + CLR)
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);                       // dogbone centre, on the bisector, in the cut-away
    s0 = min(2*POSE, 1);  s1 = max(2*POSE - 1, 0);              // the page's two explode stages
    lift_pin = 2.6*h*s0;  lift_stud = 2*h*s0;  lift_joist = 1.6*h*s0;  draw = 1.6*w*s1;
    assert(POSE >= 0 && POSE <= 1);
    assert(tl <= w - sd, "the tenon reaches under the studs (page check)");
    assert(t0 - c - (r - k) >= 1.2 && w - t1 - c - (r - k) >= 1.2, "a tenon mortise cheek is under three 0.4 mm lines");
    assert(z0 - (r - k) >= 1.2 && mf - z1 >= 1.2, "the wood over or under the tenon mortise is under 1.2 mm");
    assert(tt - 2*c >= 2 && st >= 2, "a stub tenon is under 2 mm");
    assert(post_x - c - (r - k) >= 1.2, "the post mortise's end wall is under 1.2 mm");
    assert(!dogbone || min(tt, st + 2*c, tw + 2*c, th) > bit_d, "a mortise is narrower than the bit");
    assert(pin_z0 > z0 + c && py - pr - c > w - tl, "the pin leaves the tenon");
    assert(pb_x1 < px - pr - c || post_y + sd < py - pr - c, "the post stands on the pin");

    // One rectangular pocket, xy plan, z from zb up h: its four vertical inside corners dogboned.
    module pocket(x0, x1, y0, y1, zb, hh) {
        translate([x0, y0, zb]) cube([x1 - x0, y1 - y0, hh]);
        if (dogbone) for (sx = [0, 1], sy = [0, 1])
            translate([sx ? x1 - k : x0 + k, sy ? y1 - k : y0 + k, zb]) cylinder(r=r, h=hh);
    }
    // A stud piece, x x0..x1, y y0..y0+sd: full length, its foot cut to a stub tenon of the piece's full thickness.
    module stud_piece(x0, x1, y0) {
        ym = y0 + sd/2;
        difference() {
            translate([x0, y0, mf + c]) cube([x1 - x0, sd, h + c + stud_h - (mf + c)]);
            translate([x0 - EPS, y0 - EPS, mf + c - EPS]) cube([x1 - x0 + 2*EPS, ym - tt/2 + c - y0 + EPS, md + EPS]);
            translate([x0 - EPS, ym + tt/2 - c, mf + c - EPS]) cube([x1 - x0 + 2*EPS, y0 + sd - (ym + tt/2 - c) + EPS, md + EPS]);
        }
    }
    module stub_mortise(x0, x1, y0) pocket(x0 - c, x1 + c, y0 + sd/2 - tt/2, y0 + sd/2 + tt/2, mf, md + EPS);

    module long_sill() difference() {
        cube([l, w, h]);
        // tenon mortise in the inner face, routed with that face up: its corners are vertical in that setup
        translate([t0 - c, w - tl - c, z0]) cube([tw + 2*c, tl + c + EPS, th]);
        if (dogbone) for (sx = [0, 1], sz = [0, 1])
            translate([sx ? t1 + c - k : t0 - c + k, w - tl - c, sz ? z1 - k : z0 + k])
                rotate([-90, 0, 0]) cylinder(r=r, h=tl + c + EPS);
        translate([px, py, z1 - EPS]) cylinder(r=pr + c, h=h - z1 + 2*EPS);   // pin bore, roof to top
        stub_mortise(post_x, pb_x1, post_y);                                     // one mortise for the post pair
        stub_mortise(stud_x, stud_x + st, stud_y);
    }
    module end_sill() translate([0, draw, 0]) difference() {
        union() {
            translate([0, w + c, 0]) cube([w, end_y - w - c, h]);
            translate([t0, w - tl, z0 + c]) cube([tw, tl + c + EPS, th - 2*c]);
        }
        translate([px, py, z0]) cylinder(r=pr + c, h=th);
    }
    module pin_env() translate([px, py, pin_z0 + lift_pin]) cylinder(d=pin, h=pin_z1 - pin_z0);   // 6 mm hardwood dowel
    module joist() translate([jx, 0, lift_joist]) rotate([90, 0, 90]) linear_extrude(jt)
        polygon([[w + c, zt - jd], [end_y, zt - jd], [end_y, zt], [j_y0, zt], [j_y0, h + c], [w + c, h + c]]);

    if (PART == "long_sill" || PART == "all") long_sill();
    if (PART == "end_sill" || PART == "all") end_sill();
    if (PART == "pin" || PART == "all") pin_env();
    if (PART == "post_a" || PART == "all") translate([0, 0, lift_stud]) stud_piece(post_x, post_x + pa, post_y);
    if (PART == "post_b" || PART == "all") translate([0, 0, lift_stud]) stud_piece(pb_x0, pb_x1, post_y);
    if (PART == "stud" || PART == "all") translate([0, 0, lift_stud]) stud_piece(stud_x, stud_x + st, stud_y);
    if (PART == "joist" || PART == "all") joist();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"long_sill\",\"end_sill\",\"pin\",\"post_a\",\"post_b\",\"stud\",\"joist\"],",
        "\"bear\":[[\"end_sill\",\"long_sill\"],[\"pin\",\"long_sill\"],[\"pin\",\"end_sill\"],[\"post_a\",\"long_sill\"],",
        "[\"post_b\",\"long_sill\"],[\"stud\",\"long_sill\"],[\"joist\",\"long_sill\"]],",
        "\"moves\":[\"end_sill\",\"pin\",\"post_a\",\"post_b\",\"stud\",\"joist\"],\"stays\":[\"long_sill\"],",
        "\"print\":{\"long_sill\":\"+y\",\"end_sill\":\"-y\",\"post_a\":\"-z\",\"post_b\":\"-z\",\"stud\":\"-z\",\"joist\":\"+x\"},",
        "\"print_accept\":{\"long_sill\":{\"kind\":\"ledge\",\"upto\":8.0,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"the mortise's own shape; slicer supports under it\"}},",
        "\"bought\":[\"pin\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("scale=", U, " tenon=", tw, "x", th - 2*c, "x", tl + c, " mortise=", tw + 2*c, "x", th,
        "x", tl + c, " pin=", pin, "x", pin_z1 - pin_z0, " bore=", pin + 2*c, " pin_in_tenon=", z1 - c - pin_z0,
        " relish=", tl/2 - pr - c, " stub_tenon=", st, "x", tt - 2*c, "x", md - c, " post_pair=", pb_x1 - post_x,
        " post_end_wall=", post_x - c, " roof_over_mortise=", h - z1, " joist_seat=", w + c - j_y0, " joist_notch=",
        h + c - (zt - jd), " joist_over_sill=", zt - h - c, " dogbone_bite=", dogbone ? r*sqrt(2) : 0,
        " dogbone_corners=", dogbone ? 12 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
balloon_sill_corner(EMIT=true);
