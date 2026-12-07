// A6-43 dormer framing (uses A2-08 header): trimmers, tusk-tenoned header, headed common, cheek post, plates. mm. 2026-10-21.
// Frame: rafters run up-slope along +y at RISE/12, header along x, z up. Load -z: common tenon -> header mortise floor;
// header tenons -> trimmer mortise floors; plate lap -> front plate -> post head -> raked post shoulders -> first trimmer.
// The tusks bear on the trimmers' outer faces and the slots' raked outer walls, holding the trimmers on the shoulders.
// Sizes are web/model.js's typical (not surveyed) 4x8 trimmers, 4x7 header, 3x6 common, 4x4 post and plates, x SCALE.
// CHOSEN, not on the page: header tenons barefaced flush with its -y face (centred, they hang 1.25 mm in air printed
// flat); the post foot runs the post's full x width in a plumb trench (the page's stub mortise leaves a 5.4 mm ledge
// printed on the broad face); trench floor 2*CLR under the foot so the raked shoulders bear; the common tenon's bottom
// flush with its soffit; tusk slot ceilings roofed 0.6 mm (unloaded) so they print. No library. MEASURED: nothing.
// CNC "2", BIT_D 1/8 in (1/4 in eats the 7.9 mm mortise floors). Trimmers: broad face up, profile, mortise, trench (1).
// Header: +y face up, profile through, barefaced cheeks and common mortise pocketed (1). Common: each broad face, cheeks
// (2). Post: broad face, profile; end upright, head boss (2). Front plate: lap from top, head mortise from below (2).
// HAND, chiselled square (1/8 in bones would leave under 1.5 mm of wall): tusk slots (2.9 mm), common mortise (3.4),
// front-plate head mortise (5.4); post foot corners pared. T-bones on the header and common shoulders and the trench
// floor keep those bearing faces flat. Assemble: header -x into trimmer_a, trimmer_b -x, common -y, post, plates, tusks.
// Print (PETG): trimmers +x, header +y, common -y, post +z, plates flat (side -z), tusks +y. Watch 2.3 mm slot cheeks.
SCALE = 2.5;          // mm per inch; every size below is inches x SCALE (page 2.5; -D SCALE=25.4 is full size)
RISE = 9;             // in per 12 in run, roof pitch
SPAN = 24;            // in between trimmer centrelines
RUN = 20;             // in trimmer length each side of the header, along y
TOP = 18;             // in trimmer top above z=0 at the header
TR_W = 4;             // in trimmer thickness, x
TR_H = 8;             // in trimmer depth, square to its slope
HDR_W = 4;            // in header width, y
HDR_H = 7;            // in header depth, z
HDR_DROP = 1;         // in header top below the trimmer top
TEN_Y = 3;            // in header tenon width, y (barefaced)
TEN_Z = 2.5;          // in header tenon depth, z
PROJ = 4;             // in tenon past the trimmer's outer face
TUSK = 1;             // in tusk thickness, y, and its x width at the foot
TUSK_PROUD = 2;       // in tusk below and above the tenon
TAPER = 0.12;         // tusk widening in x per unit of its length (about 1:8)
CR_W = 3;             // in common width, x
CR_H = 6;             // in common depth, square to its slope
CR_LEN = 18;          // in common's upper end, y
CT_W = 1.2;           // in common tenon width, x
CT_H = 3;             // in common tenon depth, z
CT_D = 2;             // in common tenon length into the header, y
POST = 4;             // in cheek post section
POST_Y = -8;          // in cheek post centre, y on the first trimmer
POST_TOP = 28;        // in cheek post top, z
FOOT_Y = 2;           // in post foot length, y (full post width in x, CHOSEN)
FOOT_D = 2;           // in post foot below the shoulder line at the post centre
HEAD_W = 2;           // in post head tenon, square
HEAD_D = 0.75;        // in post head tenon height
PLATE = 4;            // in front and side plate section
FRONT_END = 14;       // in front plate's free end, x
SIDE_END = 8;         // in side plate's free end, y
CLR = 0.20;           // mm per face, every fitted face; UNVERIFIED; does not scale
ROOF = 0.6;           // mm tusk-slot ceiling roof rise (0.5 mm run each side), a print aid; does not scale
BIT_D = 3.175;        // mm router bit (1/8 in); never scales
DOGBONE = true;       // true: inside corners relieved for the bit; false: square, hand-cut
PART = "all";         // trimmer_a | trimmer_b | header | common | post | front_plate | side_plate | tusk_a | tusk_b | all | none
POSE = 0;             // 0 = assembled; 1 = exploded in seven stages: tusks, side plate, front plate, post, common, trimmer_b, header
EPS = 0.01;           // mm cut overshoot
$fn = 24;

// 2D (u,v) = (y,z) extruded along x from x0 to x1; and (u,v) = (x,z) extruded along y from y0 to y1.
module dormer_yz(x0, x1) multmatrix([[0, 0, 1, x0], [1, 0, 0, 0], [0, 1, 0, 0]]) linear_extrude(x1 - x0) children();
module dormer_xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
// A dogbone for the inside corner [cx, cy] whose cut-away lies toward [sx, sy]: the bit circle centred in the
// cut-away on the bisector, its edge 0.05 mm past the corner.
module dormer_dogbone(cx, cy, sx, sy, bit_d=BIT_D) {
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);
    translate([cx + sx*k, cy + sy*k]) circle(r=r);
}
// A T-bone: the bit circle centred on the relieved face's plane at [cx, cy], along it toward [du, dv], turned half a
// facet so no vertex lands on that face, and set so its flat bites the kept face 0.05.
module dormer_tbone(cx, cy, du, dv, bit_d=BIT_D) {
    r = bit_d/2;  a = 180/$fn;  k = r*cos(a) - 0.05;
    translate([cx + du*k, cy + dv*k]) rotate(a) circle(r=r);
}
module dormer_pocket(x0, x1, y0, y1, bit_d=BIT_D, dogbone=DOGBONE) {
    translate([x0, y0]) square([x1 - x0, y1 - y0]);
    if (dogbone) for (i = [0, 1], j = [0, 1])
        dormer_dogbone(i ? x1 : x0, j ? y1 : y0, i ? -1 : 1, j ? -1 : 1, bit_d);
}

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dormer_framing(scale=SCALE, rise=RISE, span=SPAN, run=RUN, top=TOP, tr_w=TR_W, tr_h=TR_H, hdr_w=HDR_W,
        hdr_h=HDR_H, hdr_drop=HDR_DROP, ten_y=TEN_Y, ten_z=TEN_Z, proj=PROJ, tusk=TUSK, tusk_proud=TUSK_PROUD,
        taper=TAPER, cr_w=CR_W, cr_h=CR_H, cr_len=CR_LEN, ct_w=CT_W, ct_h=CT_H, ct_d=CT_D, post=POST,
        post_y=POST_Y, post_top=POST_TOP, foot_y=FOOT_Y, foot_d=FOOT_D, head_w=HEAD_W, head_d=HEAD_D, plate=PLATE,
        front_end=FRONT_END, side_end=SIDE_END, clr=CLR, roof=ROOF, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;  m = rise/12;  hy = sqrt(1 + m*m);  r = bit_d/2;  big = 1000;
    S = span*k;  w = tr_w*k;  L = run*k;  T = top*k;  h = tr_h*k*hy;
    hw = hdr_w*k;  hh = hdr_h*k;  ht = T - hdr_drop*k;  hb = ht - hh;  hz = (ht + hb)/2;
    th = ten_z*k;  lo = hz - th/2;  hi = hz + th/2;
    ty0 = -hw/2;  ty1 = ty0 + ten_y*k;  tyc = (ty0 + ty1)/2;            // barefaced tenon, y
    inner = S/2 - w/2;  outer = S/2 + w/2;  tend = outer + proj*k;  sh_x = inner - c;
    wy = tusk*k;  tx = outer + c;  low = lo - tusk_proud*k;  high = hi + tusk_proud*k;
    wx = function(z) tx + wy + taper*(z - low);                          // tusk's raked outer face
    ng = c*sqrt(1 + taper*taper);                                        // horizontal offset for CLR square to it
    s0 = tyc - wy/2 - c;  s1 = tyc + wy/2 + c;                           // slot, y
    top_z = function(y) T + m*y;                                         // trimmer top line
    y0 = hw/2 + c;  zc0 = top_z(y0) - cr_h*k*hy;  cl = cr_len*k;  crw = cr_w*k;
    ctw = ct_w*k;  cth = ct_h*k;  cty = hw/2 - ct_d*k;                   // common tenon end, y
    px = -S/2;  yp = post_y*k;  pw = post*k;  pt = post_top*k;  fy = foot_y*k;  hd = head_d*k;  hwid = head_w*k;
    gap = c*hy;  sh = function(y) top_z(y) + gap;                        // post shoulder line, CLR square to the slope
    fa = yp - fy/2;  fb = yp + fy/2;  fl = sh(yp) - foot_d*k;  floor_z = fl - 2*c;
    ph = plate*k;  x0 = px - ph/2;  x1 = front_end*k;  yb = yp - ph/2;  yt = yp + ph/2;
    fbot = pt + c;  mid = pt + ph/2;  ptop = pt + ph;  xs = px + ph/2 + c;  ys = yt + c;  ye = side_end*k;
    mz0 = lo - c;  mz1 = hi + c;  my0 = ty0 - c;  my1 = ty1 + c;        // trimmer mortise
    kb = (r - 0.05)/sqrt(2);  bite = kb + sqrt(r*r - kb*kb);            // dogbone reach along each wall
    flat_floor = (my1 - my0) - (dogbone ? 2*bite : 0);
    flat_side = (mz1 - mz0) - (dogbone ? 2*bite : 0);
    flat_shoulder = min(ht - hi, lo - hb) - (dogbone ? 2*r*cos(180/$fn) - 0.05 : 0);
    slot_wall = min(s0 - ty0, ty1 - s1);  roof_wall = ty1 - s1 - roof;
    tusk_top_w = wy + taper*(high - low);
    low_wall = sh(fa) - c*hy - floor_z;                                  // trench's lower end wall, above its floor
    // explode: stage and vector per part (web/model.js)
    st = function(s) max(0, min(1, POSE*7 - s));
    e_tusk = [0, 0, 12*ph]*st(0);  e_side = [0, 0, 11*ph]*st(1);  e_front = [0, 0, 8*ph]*st(2);
    e_post = [0, 0, 5*ph]*st(3);  e_common = [0, L, 0]*st(4);  e_trb = [S, 0, 0]*st(5);
    e_hdr = [w + proj*k + 2*c, 0, 0]*st(6);
    assert(POSE >= 0 && POSE <= 1);
    assert(slot_wall >= 1.2 && roof_wall >= 1.2, "a tusk-slot cheek is under three 0.4 mm lines");
    assert(!dogbone || min(flat_floor, flat_side) >= 1.5, "dogbones leave under 1.5 mm of a trimmer mortise face");
    assert(flat_shoulder >= 1.5, "T-bones leave under 1.5 mm of header shoulder");
    assert(low_wall >= 2, "the trench's low end wall is under 2 mm");
    assert(cty - c > -hw/2, "the common mortise breaks through the header");
    assert(zc0 - c > hb && zc0 + cth + c < ht, "the common mortise leaves the header");
    assert(fl > top_z(fb) - h, "the trench breaks through the trimmer");

    module trimmer(xc, trench) dormer_yz(xc - w/2, xc + w/2) difference() {
        polygon([[-L, top_z(-L) - h], [L, top_z(L) - h], [L, top_z(L)], [-L, top_z(-L)]]);
        dormer_pocket(my0, my1, mz0, mz1, bit_d, dogbone);
        if (trench) {
            translate([fa - c, floor_z]) square([fb - fa + 2*c, big]);
            if (dogbone) { dormer_tbone(fa - c, floor_z, 1, 0, bit_d);  dormer_tbone(fb + c, floor_z, -1, 0, bit_d); }
        }
    }
    // Tusk slot at the +x end: the raked outer wall CLR off the tusk, the ceiling roofed for printing on -y.
    module slot() hull() for (z = [lo - 1, hi + 1]) translate([0, 0, z]) linear_extrude(EPS)
        polygon([[outer, s0], [wx(z) + ng, s0], [wx(z) + ng, s1], [wx(z) + ng - 0.5, s1 + roof],
                 [outer + 0.5, s1 + roof], [outer, s1]]);
    module header() difference() {
        union() {
            translate([-sh_x, -hw/2, hb]) cube([2*sh_x, hw, hh]);
            for (sx = [-1, 1]) mirror([sx < 0 ? 1 : 0, 0, 0])
                translate([sh_x - EPS, ty0, lo]) cube([tend - sh_x + EPS, ty1 - ty0, th]);
        }
        for (sx = [-1, 1]) mirror([sx < 0 ? 1 : 0, 0, 0]) {
            translate([0, 0, -EPS]) slot();
            if (dogbone) dormer_xz(-hw/2 - EPS, hw/2 + EPS) {
                dormer_tbone(sh_x, hi, 0, 1, bit_d);  dormer_tbone(sh_x, lo, 0, -1, bit_d);
            }
        }
        translate([-ctw/2 - c, cty - c, zc0 - c]) cube([ctw + 2*c, hw/2 - cty + c + EPS, cth + 2*c]);
    }
    module tusk_piece(sx) mirror([sx < 0 ? 1 : 0, 0, 0]) dormer_xz(tyc - wy/2, tyc + wy/2)
        polygon([[tx, low], [wx(low), low], [wx(high), high], [tx, high]]);
    module common() difference() {
        union() {
            dormer_yz(-crw/2, crw/2)
                polygon([[y0, zc0], [cl, top_z(cl) - (top_z(y0) - zc0)], [cl, top_z(cl)], [y0, top_z(y0)]]);
            // tenon drawn to y0 itself, so it meets the end face flush instead of a sliver under the soffit
            dormer_yz(-ctw/2, ctw/2) polygon([[cty, zc0], [y0, zc0], [y0, zc0 + cth], [cty, zc0 + cth]]);
        }
        if (dogbone) dormer_yz(-crw/2 - EPS, crw/2 + EPS) dormer_tbone(y0, zc0 + cth, 0, 1, bit_d);
    }
    module cheek_post() union() {
        dormer_yz(px - pw/2, px + pw/2) polygon([[yp - pw/2, sh(yp - pw/2)], [fa, sh(fa)], [fa, fl], [fb, fl],
            [fb, sh(fb)], [yp + pw/2, sh(yp + pw/2)], [yp + pw/2, pt], [yp - pw/2, pt]]);
        translate([px - hwid/2, yp - fy/2, pt - EPS]) cube([hwid, fy, hd + EPS]);
    }
    module front_plate() difference() {
        dormer_xz(yb, yt) polygon([[x0, fbot], [x1, fbot], [x1, ptop], [xs, ptop], [xs, mid], [x0, mid]]);
        translate([px - hwid/2 - c, yp - fy/2 - c, fbot - EPS]) cube([hwid + 2*c, fy + 2*c, pt + hd + c - fbot + EPS]);
    }
    module side_plate() dormer_yz(x0, px + ph/2)
        polygon([[yb, mid + c], [ys, mid + c], [ys, pt], [ye, pt], [ye, ptop], [yb, ptop]]);

    if (PART == "trimmer_a" || PART == "all") trimmer(-S/2, true);
    if (PART == "trimmer_b" || PART == "all") translate(e_trb) trimmer(S/2, false);
    if (PART == "header" || PART == "all") translate(e_hdr) header();
    if (PART == "common" || PART == "all") translate(e_common) common();
    if (PART == "post" || PART == "all") translate(e_post) cheek_post();
    if (PART == "front_plate" || PART == "all") translate(e_front) front_plate();
    if (PART == "side_plate" || PART == "all") translate(e_side) side_plate();
    if (PART == "tusk_a" || PART == "all") translate(e_tusk) tusk_piece(-1);
    if (PART == "tusk_b" || PART == "all") translate(e_tusk) tusk_piece(1);

    names = ["tusk_a", "tusk_b", "side_plate", "front_plate", "post", "common", "trimmer_b", "header"];
    stages = [0, 0, 1, 2, 3, 4, 5, 6];
    // a moves window reaches half a stage either side, so two sampled poses always fall in it; stays windows are exact
    win = function(i) let(s = stages[i], a = s/7, b = (s + 1)/7) str("\"", names[i], "_moves\":[", max(0, a - 0.5/7), ",",
        min(1, b + 0.5/7), "],\"",
        names[i], "_stays\":[", a > 0 ? str("[0,", a, "]") : "", a > 0 && b < 1 ? "," : "", b < 1 ? str("[", b, ",1]") : "", "]");
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"trimmer_a\",\"trimmer_b\",\"header\",\"common\",\"post\",",
        "\"front_plate\",\"side_plate\",\"tusk_a\",\"tusk_b\"],",
        "\"bear\":[[\"trimmer_a\",\"header\"],[\"trimmer_b\",\"header\"],[\"header\",\"common\"],[\"trimmer_a\",\"post\"],",
        "[\"post\",\"front_plate\"],[\"front_plate\",\"side_plate\"],[\"tusk_a\",\"header\"],[\"tusk_a\",\"trimmer_a\"],",
        "[\"tusk_b\",\"header\"],[\"tusk_b\",\"trimmer_b\"]],",
        "\"moves\":[\"trimmer_b\",\"header\",\"common\",\"post\",\"front_plate\",\"side_plate\",\"tusk_a\",\"tusk_b\"],",
        "\"stays\":[\"trimmer_a\",\"trimmer_b\",\"header\",\"common\",\"post\",\"front_plate\",\"side_plate\",\"tusk_a\",\"tusk_b\"],",
        "\"motion_windows\":{", win(0), ",", win(1), ",", win(2), ",", win(3), ",", win(4), ",", win(5), ",", win(6), ",",
        win(7), "},",
        "\"print\":{\"trimmer_a\":\"+x\",\"trimmer_b\":\"+x\",\"header\":\"+y\",\"common\":\"-y\",\"post\":\"+z\",",
        "\"front_plate\":\"+z\",\"side_plate\":\"-z\",\"tusk_a\":\"+y\",\"tusk_b\":\"+y\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " pitch=", rise, "/12 trimmer=", w, "x", h, " header=", hw, "x", hh,
        " tenon=", ty1 - ty0, "x", th, " mortise=", my1 - my0, "x", mz1 - mz0, " tenon_past_trimmer=", tend - outer,
        " slot=", s1 - s0, " slot_cheeks=", slot_wall, " under_roof=", roof_wall, " tusk=", wy, "x", wy, "->", tusk_top_w,
        "x", high - low, " common_tenon=", ctw, "x", cth, "x", hw/2 - cty, " post=", pw, " foot=", pw, "x", fy, "x",
        sh(yp) - fl, " trench_floor_gap=", 2*c, " trench_low_wall=", low_wall, " head=", hwid, "x", hd, " plate=", ph,
        " lap=", ph/2 - c, " seat_gaps=", c, " bit=", bit_d, " dogbone=", dogbone ? 1 : 0, " dogbone_bite=", dogbone ? bite : 0,
        " mortise_floor_flat=", flat_floor, " mortise_side_flat=", flat_side, " shoulder_flat=", flat_shoulder,
        " header_withdraw=", w + proj*k + 2*c, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
dormer_framing(EMIT=true);
