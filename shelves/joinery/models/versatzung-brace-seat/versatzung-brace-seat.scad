// A4-11 Versatzung, Fersenversatz: a 45 deg brace, its heel on a step in a post; a tenon only locates. mm. 2026-10-20.
// Frame (web/model.js): post x 0..STOCK, y 0..STOCK, z 0..POST_H; the brace leaves the post's +x face rising +x+z.
// Load: compression along the brace, -x-z: its heel bears -z on the SEAT (step floor, z=z_seat) and -x on the STEP
// face (x=x_s) below the tenon. The tenon and mortise only keep the heel from kicking off the step. No tension.
// From web/model.js: post 20x20x80, brace 16 at 45 deg, 64 long, step 6, tenon 8x6, notch through in y, brace
// width STOCK-2*CLR. Every length is that ratio of STOCK; CLR and BIT_D do not scale. OPEN = STOCK is CHOSEN.
// MEASURED: nothing. CLR 0.20 per face (seat, step, notch top, tenon end and cheeks) is UNVERIFIED.
// CNC "2". Setup 1: post lying on its -x face, +x face up; the bit plunges -x and runs along y: a through dado
// STEP deep for the notch, then the TENON_T+2*CLR slot to the back of the mortise. Its corners are floor-to-wall,
// so a flat end mill leaves them square: no dogbone. Setup 2: brace profiled from a board on its -y face; three
// inside corners (two tenon shoulders, heel top) get dogbones. 1/8 in bit: a 1/4 in bit's would take 55 % of the
// step bearing face (this: 28 %, DERIVED step_land); T-bones would leave 2.8 of the 6 mm tenon root. DOGBONE=false: square.
// No library: cube, cylinder, polygon. Print (PETG): both parts on their -y face (+y), so seat, step and mortise
// are walls with no ceiling. The page says post on its foot; standing, the notch top and mortise top are open-ended
// ledges of 6 and 8.2 mm, so it was changed. Layers lie in the load plane. Watch elephant foot on the bed edges of
// the seat and tenon. A fit coupon; it bears by hand, not a frame load.
STOCK = 20;            // mm post section, square (-D STOCK=88.9 is a 4x4)
POST_H = 4*STOCK;      // mm post length, z (page 80)
BRACE_T = 0.8*STOCK;   // mm brace thickness square to its length (page 16)
BRACE_L = 3.2*STOCK;   // mm brace length along its underside from the post face (page 64)
ANG = 45;              // deg brace angle from horizontal (page 45)
STEP = 0.3*STOCK;      // mm seat depth into the post, x (page 6)
TENON_L = 0.4*STOCK;   // mm tenon length past the step face, x (page 8)
TENON_T = 0.3*STOCK;   // mm tenon thickness, z, centred in the notch (page 6)
CLR = 0.20;            // mm clearance per face, UNVERIFIED
OPEN = STOCK;          // mm brace withdrawal along +x at POSE 1, CHOSEN (tenon clears at TENON_L+CLR)
BIT_D = 3.175;         // mm router bit, 1/8 in flat end mill (see the header); does not scale
DOGBONE = true;        // false: square brace corners, the hand-cut version
PART = "all";          // post | brace | all | none
POSE = 0;              // 0 = assembled, fitted faces CLR apart; 1 = brace drawn OPEN along +x (assembly reversed)
EPS = 0.01;            // mm cut overshoot

function vb_area(p) = 0.5*abs(vb_cross(p, 0));
function vb_cross(p, i) = i >= len(p) ? 0
    : p[i][0]*p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0]*p[i][1] + vb_cross(p, i + 1);
function vb_seg(r, h) = r*r*acos(h/r)*PI/180 - h*sqrt(r*r - h*h);   // circle area beyond a line h from its centre

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module versatzung_brace_seat(stock=STOCK, post_h=POST_H, brace_t=BRACE_T, brace_l=BRACE_L, ang=ANG, step=STEP,
        tenon_l=TENON_L, tenon_t=TENON_T, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = cos(ang);  s = sin(ang);
    notch_h = brace_t/c;  z_seat = (post_h - notch_h)/2;  z_top = z_seat + notch_h;
    x_s = stock - step;  x_back = x_s - tenon_l - clr;             // step face; back of the mortise
    z_ten0 = z_seat + (notch_h - tenon_t)/2;  z_ten1 = z_ten0 + tenon_t;
    z_mort0 = z_ten0 - clr;  z_mort1 = z_ten1 + clr;
    z_lo = z_seat + clr;  z_hi = z_top - clr;                      // heel underside and top
    x_h = x_s + clr;  x_t = x_s - tenon_l;  xp = stock;            // heel back face; tenon tip; post face
    y0 = clr;  y1 = stock - clr;  bw = y1 - y0;                    // brace width
    mt = (z_hi - z_lo)*c;                                          // brace thickness as fitted
    prof = [[x_t, z_ten0], [x_h, z_ten0], [x_h, z_lo], [xp, z_lo], [xp + brace_l*c, z_lo + brace_l*s],
            [xp + brace_l*c - mt*s, z_lo + brace_l*s + mt*c], [xp, z_hi], [x_h, z_hi], [x_h, z_ten1], [x_t, z_ten1]];
    r = bit_d/2;  dd = r - 0.05;  fn = 32;
    // Dogbones in the cut-away, on the bisector, edge 0.05 past the corner: [x, z, half-angle of the air]
    a_top = (180 + ang)/2;                                         // air at the heel top spans 180 deg .. ANG
    dogs = [[x_h - dd/sqrt(2), z_ten0 - dd/sqrt(2), 45], [x_h - dd/sqrt(2), z_ten1 + dd/sqrt(2), 45],
            [xp + dd*cos(a_top), z_hi + dd*sin(a_top), (180 - ang)/2]];
    bite = r*sqrt(2);                                              // a shoulder dogbone's reach along each wall
    behind = x_back;  horn_lo = z_seat;  horn_hi = post_h - z_top;
    step_land = dogbone ? z_ten0 - bite - z_lo : z_ten0 - z_lo;    // heel step face left under each shoulder dogbone
    shift = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(ang >= 30 && ang <= 60, "brace angle outside 30..60 deg");
    assert(behind >= 3, "wall behind the mortise under 3 mm peels");
    assert(min(horn_lo, horn_hi) >= 3, "post horn under 3 mm");
    assert(tenon_t + 2*clr < notch_h - 2, "tenon eats the notch");
    assert(!dogbone || step_land >= 1, "shoulder dogbone takes the heel's step face");
    assert(!dogbone || tenon_l + clr > bite + 1, "shoulder dogbone takes the tenon");

    module post() difference() {
        cube([stock, stock, post_h]);
        translate([x_s, -1, z_seat]) cube([step + 1, stock + 2, notch_h]);
        translate([x_back, -1, z_mort0]) cube([x_s - x_back + EPS, stock + 2, z_mort1 - z_mort0]);
    }
    module brace() translate([shift, 0, 0]) difference() {
        translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(bw) polygon(prof);
        if (dogbone) for (d = dogs) translate([d[0], (y0 + y1)/2, d[1]]) rotate([90, 0, 0])
            cylinder(r=r, h=bw + 2, center=true, $fn=fn);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "brace" || PART == "all") brace();

    v_post = stock*stock*post_h - step*notch_h*stock - (x_s - x_back)*(z_mort1 - z_mort0)*stock;
    v_dog = dogbone ? bw*(4*vb_seg(r, dd*sin(45)) + 2*vb_seg(r, dd*sin(dogs[2][2]))) : 0;
    v_brace = vb_area(prof)*bw - v_dog;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"brace\"],\"bear\":[[\"brace\",\"post\"]],",
        "\"moves\":[\"brace\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+y\",\"brace\":\"+y\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"post\":", v_post, ",\"brace\":", v_brace, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " post_h=", post_h, " ang_deg=", ang, " brace_t=", mt,
        " brace_w=", bw, " notch_h=", notch_h, " z_seat=", z_seat, " seat=", step, " seat_land=", step - clr,
        " seat_mm2=", (step - clr)*bw, " step_land=", step_land, " tenon=", tenon_l, "x", tenon_t,
        " mortise=", tenon_l + clr, "x", tenon_t + 2*clr, " behind=", behind, " horn_lo=", horn_lo,
        " horn_hi=", horn_hi, " gap=", clr, " travel=", shift, " clears_at=", tenon_l + clr,
        " bit_fits_mortise=", tenon_t + 2*clr >= bit_d ? 1 : 0, " dogbone_corners=", dogbone ? 3 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
versatzung_brace_seat(EMIT=true);
