// A6-55 Principal rafter's foot in a jowled wall post, over a dropped tie: post, plate, tie, principal, 3 pegs. mm. 2026-10-20.
// Frame (web/model.js): x along the wall, y across it (+y outward; principal and tie come in from -y), z up from the plate's top.
// Load: the principal's thrust and weight bear on the joggle's level seat (-z) and the jowl's plumb face above it (+y); its
// pegged tenon only holds it there. The tie pulls -y on its peg in the jowl below. The plate bears -z on the post's head.
// No library. Sizes are the page's 1:8 coupon (an 8x8 post at STOCK 25.4), scaled by STOCK; the joggle, tenons and pegs are
// the page's reading, and A6-06's wedged half-dovetail is a plain pegged tenon. CHOSEN: post bottom, tie and principal
// lengths (the page's elevation), the travels. MEASURED: nothing. CLR 0.20 per face, UNVERIFIED, absolute at every STOCK.
// CNC "hand", post in 3 setups: its -y face (both mortises, dogboned; the joggle), an x face (peg bores), its head upright
// (head rebate, tenon). A saw cuts the jowl's sloped taper and the principal's foot (sloped underside to level seat, 153 deg,
// and plumb cut); a chisel squares the joggle and head rebates, which run out at both ends so want no dogbone. The obtuse
// corners stay square: a bit leaves under 0.2 mm in them and nothing mates there.
// PRINT_ROOF (coupon only): a 48 deg gable over each jowl mortise's tenon so the post prints standing; a router leaves it flat.
// Print PETG: post standing (+z, 190 tall, brim), plate flat (+z, mortise on the bed), tie and principal on their outer ends
// (+y, tenon up; the principal leans 26.8 deg, brim it), pegs on end. Tenon roots on tie and principal run across the
// layers: a fit coupon, not a strength test.
STOCK = 25.4;            // mm post section, square; 1:8 of an 8x8 (-D STOCK=203.2 is full size); every size below follows it
JOWL_LO = 19.4*STOCK/25.4;   // mm jowl inward of the post's face, below the joggle
JOWL_HI = 12.7*STOCK/25.4;   // mm jowl inward of the post's face, above the joggle (to the plate's top)
JOWL_FOOT = -140*STOCK/25.4; // mm z where the jowl's full width ends
JOWL_END = -165*STOCK/25.4;  // mm z where its sawn taper meets the post's face
POST_BOT = -190*STOCK/25.4;  // mm z of the post's cut-off bottom (CHOSEN, the page's elevation)
PLATE_D = 25.4*STOCK/25.4;   // mm plate depth, z (8x8)
PLATE_L = 120*STOCK/25.4;    // mm plate length, x
PT_X = 12.7*STOCK/25.4;      // mm the post's tenon into the plate, along x
PT_Y = 8*STOCK/25.4;         // mm the post's tenon, across y
PT_H = 10.4*STOCK/25.4;      // mm the post's tenon height
TIE_TOP = -76.2*STOCK/25.4;  // mm z of the tie's top
TIE_D = 31.75*STOCK/25.4;    // mm tie depth (8x10)
TIE_END = -110*STOCK/25.4;   // mm y of the tie's cut-off end (CHOSEN, the page's elevation)
TIE_TN = 17.5*STOCK/25.4;    // mm tie tenon length into the jowl
TIE_TN_IN = 4*STOCK/25.4;    // mm tie tenon inset from the tie's top and bottom
TIE_PEG_Y = 9.5*STOCK/25.4;  // mm tie peg in from the jowl's lower face
RAF_D = 31.75*STOCK/25.4;    // mm principal depth, square to its slope (8x10)
PITCH = 26.8;                // deg principal's slope
RAF_U = -58.4*STOCK/25.4;    // mm z of the principal's underside line at the jowl's upper face
SEAT = -55*STOCK/25.4;       // mm z of the joggle's level seat
RAF_END = -110*STOCK/25.4;   // mm y of the principal's cut-off end (CHOSEN, the page's elevation)
RAF_TN = 11*STOCK/25.4;      // mm principal tenon length into the jowl
RAF_TN_LO = 3*STOCK/25.4;    // mm principal tenon above the seat
RAF_TN_HI = 7*STOCK/25.4;    // mm principal tenon below the principal's top at the plumb face
RAF_PEG_Y = 5.5*STOCK/25.4;  // mm principal peg in from the jowl's upper face
TENON_T = 6.35*STOCK/25.4;   // mm thickness (x) of the tie's and principal's tenons
PEG = 3.2*STOCK/25.4;        // mm peg diameter (1 in full size)
PEG_PROUD = 3*STOCK/25.4;    // mm peg standing out of each face
DRAW = 1.5*STOCK;            // mm peg withdrawal at POSE 1 (CHOSEN)
CLR = 0.20;                  // mm per face, UNVERIFIED; does not scale
BIT_D = 6.35;                // mm router bit (1/4 in); does not scale
DOGBONE = true;              // true: dogbone the three mortises' corners; false: square, chisel-cut
PRINT_ROOF = true;           // true: gable roof over the jowl mortises so the post prints standing (coupon only)
PART = "all";                // post | plate | tie | principal | peg_principal | peg_tie | peg_plate | all | none
POSE = 0;                    // 0 = assembled; 1 = exploded in six stages, the page's order; the post stays
EPS = 0.01;                  // mm cut overshoot
$fn = 32;

// (u,v) 2D in the (y,z) plane, extruded along x from x0 to x1.
module pfj_yz(x0, x1) multmatrix([[0, 0, 1, x0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) linear_extrude(x1 - x0) children();
// (u,v) 2D in the (x,z) plane, extruded along y from y0 to y1.
module pfj_xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();

// Composition API: explicit arguments; every derived value is local.
module principal_foot_jowl(stock=STOCK, jowl_lo=JOWL_LO, jowl_hi=JOWL_HI, jowl_foot=JOWL_FOOT, jowl_end=JOWL_END,
        post_bot=POST_BOT, plate_d=PLATE_D, plate_l=PLATE_L, pt_x=PT_X, pt_y=PT_Y, pt_h=PT_H, tie_top=TIE_TOP,
        tie_d=TIE_D, tie_end=TIE_END, tie_tn=TIE_TN, tie_tn_in=TIE_TN_IN, tie_peg_y=TIE_PEG_Y, raf_d=RAF_D,
        pitch=PITCH, raf_u=RAF_U, seat=SEAT, raf_end=RAF_END, raf_tn=RAF_TN, raf_tn_lo=RAF_TN_LO, raf_tn_hi=RAF_TN_HI,
        raf_peg_y=RAF_PEG_Y, tenon_t=TENON_T, peg=PEG, peg_proud=PEG_PROUD, draw=DRAW, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, print_roof=PRINT_ROOF, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  h = stock/2;  s = tan(pitch);  dv = raf_d/cos(pitch);           // dv: the principal's depth, plumb
    yA = -h - jowl_hi;  yB = -h - jowl_lo;                                    // the jowl's upper and lower faces
    und = function(y) raf_u + (yA - y)*s + c;                                 // the principal's underside, CLR up
    ys = yA - (seat - raf_u)/s;                                               // where it meets the level seat
    tw = tenon_t/2;  m = tw + c;                                              // tenon and mortise half-thickness
    rb = peg/2 + c/cos(180/$fn);                                              // bore: CLR between the polygons' flats
    // the tie's tenon and peg
    ztb = tie_top - tie_d;  tz0 = ztb + tie_tn_in;  tz1 = tie_top - tie_tn_in;  ty1 = yB + tie_tn;
    tpy = yB + tie_peg_y;  tpz = (tz0 + tz1)/2;
    // the principal's tenon and peg
    rz0 = seat + raf_tn_lo;  rz1 = raf_u + dv - raf_tn_hi;  ry1 = yA + raf_tn;  rpy = yA + raf_peg_y;  rpz = (rz0 + rz1)/2;
    // the plate on the head, its tenon and peg
    zh = -plate_d - c;  ztn = -plate_d + pt_h;  ppz = -plate_d + pt_h/2;  yp = -h + c;
    plen = 2*h + 2*peg_proud;                                                 // tie and principal pegs, along x
    pplen = h + peg_proud - yp;                                               // plate peg, along y, inner end at the jowl
    r = bit_d/2;  D = r - 0.05;  e = D/sqrt(2);                               // dogbone centre: in the cut-away, on the bisector
    roof_t = 1.1;                                                             // gable rise per run (47.7 deg)
    seat_bear = yA - c - max(ys, yB);
    st = function(i) min(1, max(0, POSE*6 - i));                              // six stages
    wd = raf_tn + c + 0.3*stock;                                              // principal's draw before it lifts
    assert(POSE >= 0 && POSE <= 1);
    assert(ys < yA && ys > yB - 2, "the principal's seat misses the joggle");
    assert(seat > tie_top + 2, "the foot is not above the tie");
    assert(rz1 - rz0 > peg + 2 && tz1 - tz0 > peg + 2, "a tenon is too shallow for its peg");
    assert(ry1 + c < -h && ty1 + c < -h, "a mortise runs out of the jowl");
    assert(!dogbone || (2*m >= bit_d && pt_y + 2*c >= bit_d), "a mortise is narrower than the bit");
    assert(e/sqrt(r*r - e*e) < roof_t, "the gable roof does not cover the dogbone");
    assert(plen <= 256 && post_bot >= -256 + plate_d, "a part is bigger than the plate");

    // A mortise's section in (x,z): the slot, its four dogbones, and the printed gable roof.
    module mortise2d(za, zb) {
        translate([-m, za]) square([2*m, zb - za]);
        if (dogbone) for (sx = [-1, 1], cz = [za + e, zb - e]) translate([sx*(m - e), cz]) circle(r=r);
        if (print_roof) {
            z0 = dogbone ? zb - e + sqrt(r*r - e*e) : zb;                     // the dogbone's height at the wall
            polygon([[-m, zb - EPS], [m, zb - EPS], [m, z0], [0, z0 + roof_t*m], [-m, z0]]);
        }
    }
    module post() difference() {
        union() {
            pfj_yz(-h, h) polygon([[-h, post_bot], [h, post_bot], [h, zh], [-h, zh], [-h, 0], [yA, 0], [yA, seat],
                [yB, seat], [yB, jowl_foot], [-h, jowl_end]]);
            translate([-pt_x/2, -pt_y/2, zh - EPS]) cube([pt_x, pt_y, ztn - zh + EPS]);
        }
        pfj_xz(yA - EPS, ry1 + c) mortise2d(rz0 - c, rz1 + c);
        pfj_xz(yB - EPS, ty1 + c) mortise2d(tz0 - c, tz1 + c);
        for (p = [[rpy, rpz], [tpy, tpz]]) translate([-h - 1, p[0], p[1]]) rotate([0, 90, 0]) cylinder(r=rb, h=2*h + 2);
        translate([0, -pt_y/2 - 1, ppz]) rotate([-90, 0, 0]) cylinder(r=rb, h=pt_y + 2);
    }
    module plate() difference() {
        translate([-plate_l/2, yp, -plate_d]) cube([plate_l, h - yp, plate_d]);
        translate([0, 0, -plate_d - EPS]) linear_extrude(pt_h + c + EPS) {
            square([pt_x + 2*c, pt_y + 2*c], center=true);
            if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
                translate([sx*(pt_x/2 + c - e), sy*(pt_y/2 + c - e)]) circle(r=r);
        }
        translate([0, yp - 1, ppz]) rotate([-90, 0, 0]) cylinder(r=rb, h=h - yp + 2);
    }
    module tie() difference() {
        union() {
            translate([-h, tie_end, ztb]) cube([2*h, yB - c - tie_end, tie_d]);
            translate([-tw, yB - c - EPS, tz0]) cube([2*tw, ty1 - yB + c + EPS, tz1 - tz0]);
        }
        translate([-h - 1, tpy, tpz]) rotate([0, 90, 0]) cylinder(r=rb, h=2*h + 2);
    }
    module principal() difference() {
        union() {
            pfj_yz(-h, h) polygon([[raf_end, und(raf_end)], [ys, seat + c], [yA - c, seat + c],
                [yA - c, und(yA - c) + dv], [raf_end, und(raf_end) + dv]]);
            translate([-tw, yA - c - EPS, rz0]) cube([2*tw, ry1 - yA + c + EPS, rz1 - rz0]);
        }
        translate([-h - 1, rpy, rpz]) rotate([0, 90, 0]) cylinder(r=rb, h=2*h + 2);
    }
    module peg_x(py, pz) translate([-h - peg_proud, py, pz]) rotate([0, 90, 0]) cylinder(d=peg, h=plen);

    if (PART == "post" || PART == "all") post();
    if (PART == "plate" || PART == "all") translate([0, 0, stock*st(5)]) plate();
    if (PART == "tie" || PART == "all") translate([0, -1.2*stock*st(3), 0]) tie();
    if (PART == "principal" || PART == "all")
        translate([0, -wd*min(1, 2*st(1)), 1.2*stock*max(0, 2*st(1) - 1)]) principal();
    if (PART == "peg_principal" || PART == "all") translate([draw*st(0), 0, 0]) peg_x(rpy, rpz);
    if (PART == "peg_tie" || PART == "all") translate([draw*st(2), 0, 0]) peg_x(tpy, tpz);
    if (PART == "peg_plate" || PART == "all")
        translate([0, yp + draw*st(4), ppz]) rotate([-90, 0, 0]) cylinder(d=peg, h=pplen);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"plate\",\"tie\",\"principal\",\"peg_principal\",\"peg_tie\",\"peg_plate\"],",
        "\"bear\":[[\"plate\",\"post\"],[\"tie\",\"post\"],[\"principal\",\"post\"],[\"peg_principal\",\"principal\"],",
        "[\"peg_principal\",\"post\"],[\"peg_tie\",\"tie\"],[\"peg_tie\",\"post\"],[\"peg_plate\",\"plate\"],[\"peg_plate\",\"post\"]],",
        "\"moves\":[\"plate\",\"tie\",\"principal\",\"peg_principal\",\"peg_tie\",\"peg_plate\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"plate\":\"+z\",\"tie\":\"+y\",\"principal\":\"+y\",\"peg_principal\":\"+x\",",
        "\"peg_tie\":\"+x\",\"peg_plate\":\"+y\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " scale=1:", 203.2/stock, " drop_over_tie=", seat - tie_top,
        " drop_full_in=", (seat - tie_top)*203.2/stock/25.4, " joggle=", yA - yB, " seat_bear=", seat_bear,
        " plumb_face=", und(yA - c) + dv - seat - c, " raf_depth_plumb=", dv, " raf_tenon=", 2*tw, "x", raf_tn, "x", rz1 - rz0,
        " tie_tenon=", 2*tw, "x", tie_tn, "x", tz1 - tz0, " mortise_w=", 2*m, " plate_tenon=", pt_x, "x", pt_y, "x", pt_h,
        " peg=", peg, " bore=", 2*rb, " peg_len=", plen, " plate_peg_len=", pplen, " raf_draw=", wd,
        " dogbone_bite=", dogbone ? e + sqrt(r*r - e*e) : 0, " dogbone=", dogbone ? 1 : 0, " print_roof=", print_roof ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
principal_foot_jowl(EMIT=true);
