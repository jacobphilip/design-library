// A6-33 gambrel curb: lower rafter, stub tenon and peg into a curb tie, curb plate, upper rafter. mm. 2026-10-20.
// Frame (web/model.js): x out toward the wall, y along the roof, z up; the outer roof surface breaks at the origin.
// Load -z: upper rafter's level seat -> plate -> plate's level underside on the tie -> tie on the lower rafter's
// level head. The upper rafters' spread goes plate -> tie; the peg only keeps the tie on its tenon.
// From web/model.js (its 8 mm coupon, here x STOCK/8): rafters 8x12, tie 8x9, plate 9x6x30, slopes 10.4 and 3.3/12,
// tenon 3 thick x 6 high, peg 3, member lengths, explode order and distances. No library.
// CHOSEN here: STOCK 16 (so the 6.4 mm mortise takes BIT_D); the tenon moved inboard of the page's mid-head so its
// mortise keeps END_WALL inside the tie's sloped end (the page's breaks out through it); a level foot cut so the
// lower rafter stands; an octagonal peg in a round bore (a router bores round). MEASURED: nothing. CLR UNVERIFIED.
// CNC "2". Lower rafter: 1 face down, profile with the head cut level at the tenon top, bore; 2 held head up, mill
// the head down around the tenon (floor corners square, no dogbone). Tie: 1 face down, profile and bore; 2 underside
// up, the mortise, four dogbones. Plate: on its underside, the bevel a ball-nose pass along y. Upper rafter: 1 face.
// Print (PETG): lower rafter +z on its foot, tenon standing (its soffit leans 49 deg from vertical: watch it droop);
// tie +z, mortise to the bed (6.4 mm bridge); plate +x on its back, bearing faces as walls; upper rafter +y on a side;
// peg +z lying on a flat. -D STOCK=50.8 is a 2 in rafter 3 in deep; CLR stays 0.20 at every size.
STOCK = 16;               // mm rafter and tie thickness, y; every length below follows it (page coupon 8)
RAFTER_D = 1.5*STOCK;     // mm rafter depth, square to its slope (both rafters)
TIE_D = 1.125*STOCK;      // mm curb tie depth, z
PLATE_W = 1.125*STOCK;    // mm curb plate top width, x
PLATE_H = 0.75*STOCK;     // mm curb plate height, z
PLATE_L = 3.75*STOCK;     // mm curb plate length along the roof, y
LOWER = 10.4;             // in per 12 in, lower (steep) slope
UPPER = 3.3;              // in per 12 in, upper (shallow) slope
TENON_H = 0.75*STOCK;     // mm stub tenon height above the head
TENON_T = 0.375*STOCK;    // mm stub tenon thickness, y
PEG = 0.375*STOCK;        // mm peg across its corners (octagon), bore PEG + 2*CLR
PEG_PROUD = 0.25*STOCK;   // mm peg standing out of each tie face
END_WALL = 0.15*STOCK;    // mm wood kept between the mortise (with dogbones) and the tie's sloped end, CHOSEN
LOWER_OUT = 5.25*STOCK;   // mm lower rafter's foot (top corner) outboard of the curb
TIE_IN = 2.25*STOCK;      // mm tie's inner end inboard of the plate
UPPER_IN = 5*STOCK;       // mm upper rafter's inner end inboard of the plate
CLR = 0.20;               // mm clearance per face: every bearing face, tenon cheeks, peg bore. UNVERIFIED
BIT_D = 6.35;             // mm router bit
DOGBONE = true;           // true: relieve the mortise's four inside corners for the bit
PART = "all";             // lower_rafter | curb_tie | curb_plate | upper_rafter | peg | all | none
POSE = 0;                 // 0 = framed; 1 = raising reversed: upper rafter up, plate up, peg out +y, tie up
FN = 48;                  // facets on bores and dogbones
EPS = 0.01;               // mm cut overshoot

function gc_area(q) = abs(0.5*gc_cross(q, 0));
function gc_cross(q, i) = i >= len(q) ? 0 :
    q[i][0]*q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0]*q[i][1] + gc_cross(q, i + 1);
function gc_stage(p, i) = min(1, max(0, 4*p - i));

// Composition API: explicit arguments; every derived value is local.
module gambrel_curb(stock=STOCK, rafter_d=RAFTER_D, tie_d=TIE_D, plate_w=PLATE_W, plate_h=PLATE_H,
        plate_l=PLATE_L, lower=LOWER, upper=UPPER, tenon_h=TENON_H, tenon_t=TENON_T, peg=PEG,
        peg_proud=PEG_PROUD, end_wall=END_WALL, lower_out=LOWER_OUT, tie_in=TIE_IN, upper_in=UPPER_IN,
        clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  t1 = lower/12;  t2 = upper/12;
    e1 = rafter_d*sqrt(1 + t1*t1);  e2 = rafter_d*sqrt(1 + t2*t2);    // rafter depths measured plumb
    // web/model.js derive(): the plate's outer top corner on the lower plane, the upper rafter's top on the upper plane.
    xc = (e2 - plate_w*t2)/(t1 - t2);  zct = -t1*xc;  zcb = zct - plate_h;
    zkt = zcb - c;  zkb = zkt - tie_d;  zh = zkb - c;                  // tie top, tie bottom, lower rafter's head
    xh0 = -(zh + e1)/t1;  xh1 = -zh/t1;                                // head: soffit corner, roof corner
    tl = min(tenon_t*2.6, (xh1 - xh0)*0.6);                            // tenon length along x (page rule)
    r = bit_d/2;  d = r - 0.05;  ext = r - d/sqrt(2);                  // dogbone past each mortise wall
    zmt = zkb + tenon_h + c;                                           // mortise top
    xm = min((xh0 + xh1)/2, -zmt/t1 - end_wall - ext - c - tl/2);      // tenon centre, x
    zp = zkb + tenon_h/2 + c/2;                                        // peg axis (page)
    rb = peg/2 + c;  rbf = rb/cos(180/fn);                             // bore radius; faceted, flats at rb
    xout = xc + lower_out;  zf = -t1*xout;  xf0 = xout - e1/t1;        // level foot through the page's foot corner
    xt0 = xc - plate_w - tie_in;  xu0 = xc - plate_w - upper_in;
    zs = zct + c;  xs0 = xc - plate_w - c/t2;  xs1 = -zs/t1;           // upper rafter's seat
    peg_l = stock + 2*peg_proud;
    mw = [tl + 2*c, tenon_t + 2*c];                                    // mortise, x and y

    low_q = [[xh0, zh], [xh1, zh], [xout, zf], [xf0, zf]];
    tie_q = [[xt0, zkb], [-zkb/t1, zkb], [-zkt/t1, zkt], [xt0, zkt]];
    plate_q = [[xc - plate_w, zcb], [-zcb/t1, zcb], [xc, zct], [xc - plate_w, zct]];
    up_q = [[0, 0], [xs1, zs], [xs0, zs], [xu0, zct + t2*(xc - plate_w - xu0)], [xu0, -t2*xu0]];

    relish = zkb + tenon_h - (zp + rb);
    shoulder = xm - tl/2 - xh0;
    wall = -zmt/t1 - (xm + tl/2 + c + ext);
    cheek = stock/2 - mw[1]/2 - ext;
    assert(POSE >= 0 && POSE <= 1);
    assert(t1 > t2 && xc > 0, "no break: the lower slope must be steeper");
    assert(xs1 - xs0 > 1, "upper rafter's seat under 1 mm");
    assert(shoulder >= 1, "tenon runs off the lower rafter's head");
    assert(wall >= end_wall - 0.001, "mortise breaks out of the tie's sloped end");
    assert(zp - rb > zh + 1 && relish >= 1, "peg bore leaves the tenon");
    assert(!dogbone || min(mw) >= bit_d, "the bit does not fit the mortise: raise STOCK");
    assert(cheek >= 1.2, "tie cheek under three 0.4 mm lines");
    assert(zf < zh, "foot above the head");

    u = [for (i = [0:3]) gc_stage(POSE, i)];
    module bore(l) translate([xm, 0, zp]) rotate([90, 0, 0]) cylinder(r=rbf, h=l, center=true, $fn=fn);
    module xz(q, w) translate([0, w/2, 0]) rotate([90, 0, 0]) linear_extrude(w) polygon(q);

    module lower_rafter() union() {
        xz(low_q, stock);
        difference() {
            translate([xm - tl/2, -tenon_t/2, zh - 1]) cube([tl, tenon_t, tenon_h + c + 1]);
            bore(stock);
        }
    }
    module curb_tie() difference() {
        xz(tie_q, stock);
        translate([xm - mw[0]/2, -mw[1]/2, zkb - EPS]) cube([mw[0], mw[1], zmt - zkb + EPS]);
        // Dogbones: the bit runs in the mortise, so each centre is in it, on the bisector, its edge 0.05 past the corner.
        if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
            translate([xm + sx*(mw[0]/2 - d/sqrt(2)), sy*(mw[1]/2 - d/sqrt(2)), zkb - EPS])
                cylinder(r=r, h=zmt - zkb + EPS, $fn=fn);
        bore(stock + 2);
    }
    module curb_plate() xz(plate_q, plate_l);
    module upper_rafter() xz(up_q, stock);
    module pegp() translate([xm, peg_l/2, zp]) rotate([90, 0, 0]) linear_extrude(peg_l)
        rotate(22.5) circle(r=peg/2, $fn=8);

    lift_up = 3*rafter_d;  lift_pl = 2.2*rafter_d;  lift_tie = 2.2*rafter_d;  slide = 2*stock;   // page explode
    if (PART == "lower_rafter" || PART == "all") lower_rafter();
    if (PART == "curb_tie" || PART == "all") translate([0, 0, lift_tie*u[3]]) curb_tie();
    if (PART == "curb_plate" || PART == "all") translate([0, 0, lift_pl*u[1]]) curb_plate();
    if (PART == "upper_rafter" || PART == "all") translate([0, 0, lift_up*u[0]]) upper_rafter();
    if (PART == "peg" || PART == "all") translate([0, slide*u[2], 0]) pegp();

    // Analytic volumes, by hand: sections times thickness, less the cuts.
    ab = fn*rbf*rbf*sin(360/fn)/2;
    v_low = gc_area(low_q)*stock + tl*tenon_t*(tenon_h + c) - ab*tenon_t;
    v_tie = gc_area(tie_q)*stock - mw[0]*mw[1]*(zmt - zkb) - (dogbone ? 4*r*r*(PI/2 - 1)*(zmt - zkb) : 0)
        - ab*(stock - mw[1]);
    v_plate = gc_area(plate_q)*plate_l;
    v_up = gc_area(up_q)*stock;
    v_peg = 2*sqrt(2)*(peg/2)*(peg/2)*peg_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower_rafter\",\"curb_tie\",\"curb_plate\",\"upper_rafter\",\"peg\"],",
        "\"bear\":[[\"lower_rafter\",\"curb_tie\"],[\"curb_tie\",\"curb_plate\"],[\"curb_plate\",\"upper_rafter\"],",
        "[\"peg\",\"curb_tie\"],[\"peg\",\"lower_rafter\"]],",
        "\"moves\":[\"curb_tie\",\"curb_plate\",\"upper_rafter\",\"peg\"],\"stays\":[\"lower_rafter\"],",
        "\"print\":{\"lower_rafter\":\"+z\",\"curb_tie\":\"+z\",\"curb_plate\":\"+x\",\"upper_rafter\":\"+y\",\"peg\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"lower_rafter\":", v_low, ",\"curb_tie\":", v_tie,
        ",\"curb_plate\":", v_plate, ",\"upper_rafter\":", v_up, ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " lower_deg=", atan(t1), " upper_deg=", atan(t2),
        " plate_below_break=", -zct, " head_width=", xh1 - xh0, " tenon=", tl, "x", tenon_t, "x", tenon_h,
        " mortise=", mw[0], "x", mw[1], "x", zmt - zkb, " tenon_x=", xm, " page_tenon_x=", (xh0 + xh1)/2,
        " inner_shoulder=", shoulder, " end_wall=", wall, " tie_cheek=", cheek, " relish=", relish,
        " peg=", peg, " bore=", 2*rb, " peg_len=", peg_l, " seat=", xs1 - xs0, " gaps=", c,
        " dogbone=", dogbone ? 1 : 0, " dogbone_bite=", r*sqrt(2), " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
gambrel_curb(EMIT=true);
