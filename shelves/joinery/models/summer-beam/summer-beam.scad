// A6-32 summer beam: end girt, summer with a tusk tenon and a peg, two dovetailed joists. mm. 2026-10-20.
// Frame (web/model.js): girt along y at x<0, summer along +x from it, z up, the tops flush at z=SUM_D.
// Load -z: joist -> tail underside on the housing floor -> summer -> tusk underside on the girt's lip. The tail's
// flare stops the joist pulling out along y; the tenon and the peg only locate and hold the girt from spreading.
// Proportions are the page's, all of STOCK; CLR does not scale. MEASURED: nothing. CLR 0.20 per face UNVERIFIED.
// Chosen, not from the page: STOCK 30 (page 20) so a 6.35 bit fits the mortise; the joist is as wide as the tail
// head (page draws the head wider than the joist; A3-16's rule, neck narrower than the joist); a round peg in
// drilled bores (page: square); every bearing face CLR apart, not touching; the dogbones and their $fn.
// CNC "2". Girt: 1) inner face up, tusk housing + mortise, 8 dogbones; 2) top up, peg bore drilled.
// Summer: 1) top up, rebate over the tenon, tenon cheeks (2 dogbones), two housings (4 dogbones), peg bore;
// 2) bottom up, rebate under the tusk and under the tenon (open, square corners). Joists: 1) top up, the tail
// outline through the depth (2 dogbones); 2) bottom up, rebate under the tail. No library.
// Print (PETG): girt on its back (+x); joists top face down (-z); peg standing (+z); summer on its far end, tenon
// up (-x): each housing's far dovetail flank roofs the pocket, its head-corner dogbone crown a 15.0 mm ledge (by the check before 2026-11-01: 12.5, +z
// 14.2, +-y 13.5). Accepted (print_accept, Jacob 2026-10-21): slicer supports in the crown (cut-away space, no
// bearing face). POSE: peg out, joists up, summer off; girt stays.
STOCK = 30;              // mm girt section, every default is a proportion of it (-D STOCK=203.2 is an 8x8)
SUM_D = 1.25*STOCK;      // mm summer depth (girt bottom sits SUM_D-STOCK above the summer's)
SUM_L = 2.2*STOCK;       // mm summer length from its shoulder
GIRT_L = 3.2*STOCK;      // mm girt length along y
TENON_W = 0.6*STOCK;     // mm tenon width, y
TENON_T = 0.25*STOCK;    // mm tenon thickness, z
TENON_L = 0.7*STOCK;     // mm tenon length into the girt
TENON_Z = 0.5*STOCK;     // mm tenon underside above the girt bottom
TUSK_D = 0.2*STOCK;      // mm tusk depth into the girt
TUSK_Z = 0.15*STOCK;     // mm tusk underside above the girt bottom (the lip's height)
NECK = 0.4*STOCK;        // mm dovetail neck at the summer face (page joist_w)
JOIST_D = STOCK;         // mm joist depth
JOIST_L = 1.4*STOCK;     // mm joist length beyond the summer
JX_A = 0.9*STOCK;        // mm joist_a (+y side) centre from the shoulder
JX_B = 1.5*STOCK;        // mm joist_b (-y side) centre from the shoulder
TAIL_L = 0.3*STOCK;      // mm tail length into the summer
ANG = 14;                // deg dovetail flare, each side, in plan
HOUSE = 0.5*STOCK;       // mm housing depth from the top (the tail's height)
PEG = 0.15*STOCK;        // mm peg diameter
PEG_PROUD = 0.25*STOCK;  // mm peg left proud of the girt top and bottom
CLR = 0.20;              // mm clearance per face, every fit and bearing face, UNVERIFIED
BIT_D = 6.35;            // mm router bit, 1/4 in
DOGBONE = true;          // false: square inside corners, the hand-cut version
FN = 32;                 // facets on the peg, bores and dogbones
PART = "all";            // girt | summer | joist_a | joist_b | peg | all | none
POSE = 0;                // 0 = assembled; 0-1/3 peg lifts out, 1/3-2/3 joists lift, 2/3-1 summer slides +x

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module summer_beam(stock=STOCK, sum_d=SUM_D, sum_l=SUM_L, girt_l=GIRT_L, tenon_w=TENON_W, tenon_t=TENON_T,
        tenon_l=TENON_L, tenon_z=TENON_Z, tusk_d=TUSK_D, tusk_z=TUSK_Z, neck=NECK, joist_d=JOIST_D,
        joist_l=JOIST_L, jx_a=JX_A, jx_b=JX_B, tail_l=TAIL_L, ang=ANG, house=HOUSE, peg=PEG,
        peg_proud=PEG_PROUD, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  D = sum_d;  zg = D - s;                // girt bottom
    zh = zg + tusk_z;  zt = zg + tenon_z;  zu = zt + tenon_t;    // tusk underside, tenon underside, tenon top
    xs = c;                                                      // summer shoulder, CLR off the girt face
    Yt = s/2 + c;  Ym = tenon_w/2 + c;                           // tusk housing and mortise half widths
    zf = D - house;                                              // housing floor
    tn = tan(ang);  W = neck + 2*tail_l*tn;                      // joist width = tail head
    yN = s/2 + c;  yH = yN - tail_l;                             // joist end face, tail head (the +y joist)
    function hw(y) = neck/2 + (yN - y)*tn + c/cos(ang);          // housing half width: tail flank + CLR square to it
    yHw = s/2 - tail_l;                                          // housing head wall
    xp = -(tusk_d + c + tenon_l)/2;                              // peg axis
    rb = peg/2 + c/cos(180/fn);                                  // bore: CLR between flats of same-$fn polygons
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);  e = 1;
    jt = D + c;  jb = jt - joist_d;                              // joist top and bottom
    t1 = min(1, max(0, 3*POSE));  t2 = min(1, max(0, 3*POSE - 1));  t3 = min(1, max(0, 3*POSE - 2));
    peg_lift = s + peg_proud + 2;  joist_lift = house + 2;  slide = tenon_l + 2;
    function unit(v) = v/norm(v);
    function dog(p, u1, u2) = p + (r - 0.05)*unit(u1 + u2);     // centred in the cut-away, edge 0.05 past p
    assert(POSE >= 0 && POSE <= 1);
    assert(dogbone == true || dogbone == false);
    assert(!dogbone || tenon_t + 2*c >= bit_d, "the mortise is narrower than the bit");
    assert(zh - c - zg >= 2, "the girt's lip under the tusk is under 2 mm");
    assert(D - (zu + c) >= 2 && s - tenon_l >= 2, "girt over or behind the mortise is under 2 mm");
    assert(xp - rb > xs - tenon_l + 2 && xp + rb < -tusk_d - 1, "the peg bore leaves the tenon past the tusk");
    assert(abs(jx_b - jx_a) > 2*hw(yHw) + bit_d || s - 2*tail_l >= 3, "the housings thin the summer's web");
    assert(jb < zf && zf > 2, "the joist must reach below its housing floor");
    assert(jx_a - hw(yHw) - r > 2 && jx_b + hw(yHw) + r < sum_l - 2, "a housing runs off the summer");

    module zcyl(p, z0, z1, rr) translate([p[0], p[1], z0]) cylinder(r=rr, h=z1 - z0, $fn=fn);
    module girt() difference() {
        translate([-s, -girt_l/2, zg]) cube([s, girt_l, s]);
        translate([-tusk_d, -Yt, zh - c]) cube([tusk_d + e, 2*Yt, zt - zh + 2*c]);
        translate([-tenon_l, -Ym, zt - c]) cube([tenon_l + e, 2*Ym, tenon_t + 2*c]);
        if (dogbone) for (sy = [-1, 1]) {
            for (q = [[[sy*Yt, zh - c], [0, 1]], [[sy*Yt, zt + c], [0, -1]]])     // tusk housing, 4 corners
                let(p = dog(q[0], [-sy, 0], q[1])) translate([-tusk_d, p[0], p[1]]) rotate([0, 90, 0])
                    cylinder(r=r, h=tusk_d + e, $fn=fn);
            for (q = [[[sy*Ym, zt - c], [0, 1]], [[sy*Ym, zu + c], [0, -1]]])     // mortise, 4 corners
                let(p = dog(q[0], [-sy, 0], q[1])) translate([-tenon_l, p[0], p[1]]) rotate([0, 90, 0])
                    cylinder(r=r, h=tenon_l + e, $fn=fn);
        }
        zcyl([xp, 0], zg - e, D + e, rb);
    }
    module housing() {                                           // the +y housing at x=0
        y1 = s/2 + e;
        translate([0, 0, zf]) linear_extrude(D + e - zf)
            polygon([[-hw(yHw), yHw], [hw(yHw), yHw], [hw(y1), y1], [-hw(y1), y1]]);
        if (dogbone) for (sx = [-1, 1]) zcyl(dog([sx*hw(yHw), yHw], [-sx, 0], [-sx*sin(ang), cos(ang)]), zf, D + e, r);
    }
    module summer() difference() {
        translate([xs - tenon_l, -s/2, 0]) cube([tenon_l + sum_l, s, D]);
        translate([xs - tenon_l - e, -s/2 - e, zu]) cube([tenon_l + e, s + 2*e, D - zu + e]);  // over the tenon
        translate([xs - tenon_l - e, -s/2 - e, -e]) cube([tenon_l + e, s + 2*e, zh + e]);      // under the tusk
        translate([xs - tenon_l - e, -s/2 - e, -e]) cube([tenon_l - tusk_d + e, s + 2*e, zt + e]); // under the tenon
        for (sy = [-1, 1]) {
            translate([xs - tenon_l - e, sy > 0 ? tenon_w/2 : -s/2 - e, zt])                  // cheeks
                cube([tenon_l + e, s/2 - tenon_w/2 + e, D - zt + e]);
            if (dogbone) zcyl(dog([xs, sy*tenon_w/2], [-1, 0], [0, sy]), zt, D + e, r);
        }
        translate([jx_a + xs, 0, 0]) housing();
        translate([jx_b + xs, 0, 0]) mirror([0, 1, 0]) housing();
        zcyl([xp, 0], zt - e, zu + e, rb);
    }
    module joist() difference() {                                // the +y joist at x=0
        translate([-W/2, yH, jb]) cube([W, yN + joist_l - yH, joist_d]);
        translate([-W/2 - e, yH - e, jb - e]) cube([W + 2*e, yN - yH + e, zf + c - jb + e]);  // under the tail
        for (sx = [-1, 1]) {
            translate([0, 0, jb - e]) linear_extrude(joist_d + 2*e)                             // beside the neck
                polygon([[sx*neck/2, yN], [sx*(W/2 + e), yN], [sx*(W/2 + e), yH - e], [sx*(W/2 + e*tn), yH - e]]);
            if (dogbone) zcyl(dog([sx*neck/2, yN], [sx, 0], [sx*sin(ang), -cos(ang)]), jb - e, jt + e, r);
        }
    }

    if (PART == "girt" || PART == "all") girt();
    if (PART == "summer" || PART == "all") translate([slide*t3, 0, 0]) summer();
    if (PART == "joist_a" || PART == "all") translate([jx_a + xs, 0, joist_lift*t2]) joist();
    if (PART == "joist_b" || PART == "all") translate([jx_b + xs, 0, joist_lift*t2]) mirror([0, 1, 0]) joist();
    if (PART == "peg" || PART == "all") zcyl([xp, 0], zg - peg_proud + peg_lift*t1, D + peg_proud + peg_lift*t1, peg/2);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"girt\",\"summer\",\"joist_a\",\"joist_b\",\"peg\"],",
        "\"bear\":[[\"summer\",\"girt\"],[\"joist_a\",\"summer\"],[\"joist_b\",\"summer\"],[\"peg\",\"girt\"],[\"peg\",\"summer\"]],",
        "\"moves\":[\"summer\",\"joist_a\",\"joist_b\",\"peg\"],\"stays\":[\"girt\"],",
        "\"print\":{\"girt\":\"+x\",\"summer\":\"-x\",\"joist_a\":\"-z\",\"joist_b\":\"-z\",\"peg\":\"+z\"},",
        "\"print_accept\":{\"summer\":{\"kind\":\"ledge\",\"upto\":15.0,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"slicer supports in the dogbone crown (cut-away space, no bearing face)\"}},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " summer=", s, "x", D, "x", sum_l, " girt=", s, "x", s, "x", girt_l,
        " tenon=", tenon_w, "x", tenon_t, "x", tenon_l, " mortise=", 2*Ym, "x", tenon_t + 2*c, " tusk=", tusk_d,
        "x", zt - zh, " lip=", zh - c - zg, " lip_bearing=", dogbone ? 2*Yt - 2*r*sqrt(2) : 2*Yt,
        " above_mortise=", D - zu - c, " behind_mortise=", s - tenon_l, " peg=", peg, " bore=", 2*rb,
        " relish=", xp - rb - (xs - tenon_l), " neck=", neck, " head=", W, " joist=", W, "x", joist_d,
        " tail=", tail_l, "x", house, " housing_neck=", 2*hw(s/2), " housing_head=", 2*hw(yHw),
        " web=", abs(jx_b - jx_a) > 2*hw(yHw) + bit_d ? s - tail_l : s - 2*tail_l,
        " tail_lock_y_square=", c/sin(ang), " peg_lift=", peg_lift, " joist_lift=", joist_lift, " slide=", slide, " dogbone_bite=", r*sqrt(2),
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
summer_beam(EMIT=true);
