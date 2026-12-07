// A6-18 step-lap rafter foot and plate seat: a stepped rafter tail housed in a shaped plate notch, pegged. mm. 2026-10-20.
// Frame (web/model.js): plate along x, rafter rising to +x at RISE in 12, peg driven along y; section in xz.
// Load: outward thrust -x bears on the notch's upright abutment (x=A); weight -z on the level seat (z=SEAT).
// The inner step and the cheeks only locate. The peg, on the plate bore's roof, holds the foot against lifting.
// Proportions are the page's, times STOCK. No library: cube(), polygon(), circle() only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; every fitted face sits CLR apart at POSE 0.
// CHOSEN (not on the page): the peg's top edges are chamfered 45° to a ridge, and the bores follow it, so the
// plate's bore has a self-supporting roof instead of a 4.4 mm ceiling; the peg is the page's 0.2*STOCK square
// otherwise. The plate notch's four vertical corners get BIT_D dogbones centred in the cut-away.
// CNC "hand", two setups on the plate: (1) top face, the notch pocket; (2) one side face, the peg bore. Rafter:
// one setup lying on its side, the stepped profile. HAND: the notch is stopped at both ends between the cheeks,
// so DOGBONE=false is the chisel-squared notch; the step root (upright face into the sloped underside) is two
// saw kerfs, square, and the sloped underside is a rip cut. The page's notch faces are square; only the rafter's
// underside is sloped. Print (PETG): plate bottom down (+z), rafter on its -y side (+y), peg lying (+z, flat
// side down, ridge up). Watch the tail root: in the rafter print its layers run across it, fine for fit only.
STOCK = 20;          // mm plate section and rafter depth (-D STOCK=88.9 is a 4x4 plate)
LEN = 3;             // rafter run past the step, in STOCK
RISE = 6;            // in 12, roof pitch (page offers 6 or 12)
SEAT = 0.55;         // seat height above the plate's underside, in STOCK
TAIL = -0.6;         // abutment (tail end) x, in STOCK
STEP = 0.4;          // inner step x, in STOCK
RAFTER_W = 0.6;      // rafter width (y), in STOCK
PEG = 0.2;           // peg side, in STOCK
PEG_L = 1.5;         // peg length, in STOCK (page: +-0.75)
PEG_OUT = 2;         // peg withdrawal at POSE 0.5, in STOCK (page explode)
LIFT = 3;            // rafter lift at POSE 1, in STOCK (page explode: LEN)
CLR = 0.20;          // mm per face, UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit (1/4 in); never scales
DOGBONE = true;      // true: dogbone the notch's four vertical corners; false: square, chisel-cut
PART = "all";        // plate | rafter | peg | all | none
POSE = 0;            // 0 = assembled and pegged; 0..0.5 peg withdraws -y; 0.5..1 rafter lifts +z
EPS = 0.01;          // mm cut overshoot

// Shoelace area of a closed polygon, mm^2.
function slr_area(q) = abs(0.5 * [for (i = [0:len(q) - 1]) let(a = q[i], b = q[(i + 1) % len(q)])
    a[0]*b[1] - b[0]*a[1]] * [for (i = [0:len(q) - 1]) 1]);
// Ridged peg section (x, z) about its axis: side p, top edges at 45°, grown by c per face.
function slr_peg2d(p, c) = let(h = p/2 + c, z1 = c*(sqrt(2) - 1), za = p/2 + c*sqrt(2))
    [[-h, -h], [h, -h], [h, z1], [0, za], [-h, z1]];

// Composition API: explicit arguments; every derived value is local.
module step_lap_rafter_foot(stock=STOCK, len=LEN, rise=RISE, seat=SEAT, tail=TAIL, step=STEP, rafter_w=RAFTER_W,
        peg=PEG, peg_l=PEG_L, peg_out=PEG_OUT, lift=LIFT, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  a = s*tail;  b = s*step;  z = s*seat;  w = s*rafter_w/2;  p = s*peg;  m = rise/12;
    L = s*len;  px = (a + b)/2;  pz = (s + z)/2;  pl = s*peg_l;
    hole = [for (q = slr_peg2d(p, c)) [px + q[0], pz + q[1]]];
    pegq = slr_peg2d(p, 0);
    raf = [[a + c, z + c], [b - c, z + c], [b - c, s + c], [L, s + c + (L - b)*m], [L, 2*s + (L - b)*m],
           [a + c, 2*s + (a + c - b)*m]];
    wn = w + c;                                       // notch half width
    cheek = s/2 - wn;                                 // plate cheek beside the notch
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);             // dogbone centre: in the cut-away, on the bisector, edge 0.05 past the corner
    bite = d + sqrt(r*r - d*d);                       // each wall loses this from the corner
    seg = r*r*acos(d/r)*PI/180 - d*sqrt(r*r - d*d);   // one circular segment past one wall
    above = s - (pz + p/2 + c*sqrt(2));               // plate wood over the bore's ridge
    below = pz - p/2 - c - (z + c);                   // rafter wood under its bore
    tpeg = POSE < 0.5 ? POSE*2 : 1;  traf = POSE < 0.5 ? 0 : (POSE - 0.5)*2;
    assert(POSE >= 0 && POSE <= 1);
    assert(a > -s && b < s && b - a > bit_d, "notch must sit inside the plate and take the bit");
    assert(cheek - (dogbone ? r - d : 0) >= 1.2, "a cheek is under three 0.4 mm lines");
    assert(!dogbone || 2*bite < min(b - a, 2*wn) + EPS, "dogbones meet across the notch");
    assert(above >= 1.2 && below >= 1.2, "a bore leaves under 1.2 mm of wood");
    assert(px - p/2 - c > a + c && px + p/2 + c < b - c, "bore leaves the tail");
    assert(pl > s, "peg shorter than the plate");
    assert(max(2*s, L - a, 2*s + (L - b)*m) <= 256, "a part is bigger than the plate");

    module plate() difference() {
        translate([-s, -s/2, 0]) cube([2*s, s, s]);
        translate([a, -wn, z]) cube([b - a, 2*wn, s - z + EPS]);
        if (dogbone) for (x = [[a, 1], [b, -1]], y = [-1, 1])
            translate([x[0] + x[1]*d, y*(wn - d), z]) cylinder(r=r, h=s - z + EPS, $fn=48);
        translate([0, s/2 + EPS, 0]) rotate([90, 0, 0]) linear_extrude(s + 2*EPS) polygon(hole);
    }
    module rafter() translate([0, w, 0]) rotate([90, 0, 0]) linear_extrude(2*w) difference() {
        polygon(raf);
        polygon(hole);
    }
    module pegp() translate([px, pl/2, pz]) rotate([90, 0, 0]) linear_extrude(pl) polygon(pegq);

    if (PART == "plate" || PART == "all") plate();
    if (PART == "rafter" || PART == "all") translate([0, 0, lift*s*traf]) rafter();
    if (PART == "peg" || PART == "all") translate([0, -peg_out*s*tpeg, 0]) pegp();

    v_hole = slr_area(hole);
    v_plate = 2*s*s*s - (b - a)*2*wn*(s - z) - (dogbone ? 4*2*seg*(s - z) : 0) - 2*cheek*v_hole;
    v_raf = (slr_area(raf) - v_hole)*2*w;
    v_peg = slr_area(pegq)*pl;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"rafter\",\"peg\"],",
        "\"bear\":[[\"rafter\",\"plate\"],[\"peg\",\"rafter\"],[\"peg\",\"plate\"]],",
        "\"moves\":[\"rafter\",\"peg\"],\"stays\":[\"plate\"],",
        "\"print\":{\"plate\":\"+z\",\"rafter\":\"+y\",\"peg\":\"+z\"},\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"plate\":", v_plate, ",\"rafter\":", v_raf, ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " notch=", b - a, "x", 2*wn, "x", s - z, " seat_z=", z,
        " abutment_h=", s - z, " seat_area=", (b - a - 2*c)*2*w, " rafter_w=", 2*w, " cheek=", cheek,
        " dogbone_bite=", dogbone ? bite : 0, " peg=", p, " peg_l=", pl, " peg_proud=", (pl - s)/2,
        " bore_at=[", px, ",", pz, "] wood_over_bore=", above, " wood_under_rafter_bore=", below,
        " pitch=", rise, "/12 rafter_run=", L - a, " peg_out=", peg_out*s, " lift=", lift*s,
        " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
step_lap_rafter_foot(EMIT=true);
