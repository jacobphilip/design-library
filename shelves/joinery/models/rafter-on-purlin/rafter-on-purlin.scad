// A6-11 common-rafter seat on a principal purlin, bearing-only crossing. mm. 2026-10-19.
// Frame (web/model.js): purlin along y, top face z=0, x across it; common rafter in the x-z plane,
// rising +x at RISE/12, width along y. Load: the common's weight bears -z through its level seat
// onto the purlin top. The vertical heel stops inward (+x) slide against the purlin's -x face.
// Nothing locks uplift or ties spread: a bare seat, so the rafter lifts straight off (+z).
// No library: cube(), polygon() and circle() only, so the file evaluates fast and can run live.
// From web/model.js: stock 20, purlin 4s long, common 4s x 0.5s x 0.8s, seat 0.4s, rise 9/12, clr .2.
// CHOSEN here: LIFT = 2*STOCK (the page's explode); the dogbone at the seat-heel corner.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; it sits on the seat and on the heel.
// CNC "1": one setup. The common is profiled from 0.5*STOCK flat stock, face down, cutter along y;
// its one inside corner (seat meets heel) gets a BIT_D dogbone up-and-back into the rafter.
// The purlin is uncut stock. DOGBONE=false gives the square hand-sawn notch.
// Print (PETG): purlin on its underside (+z); common on a side face (+y), the profile on the bed,
// so the dogbone is a vertical hole. Watch the seat-heel corner for a split along layers.
// -D STOCK=88.9 makes a 4x4 purlin with a 44 x 71 mm common; CLR stays 0.20 at every size.
STOCK = 20;          // mm principal purlin square section; every length below follows it
PURLIN_L = 4*STOCK;  // mm purlin length along y
COMMON_L = 4*STOCK;  // mm common rafter run along x
COMMON_W = 0.5*STOCK; // mm common width along y (its flat stock thickness)
COMMON_H = 0.8*STOCK; // mm common depth, normal to its slope
SEAT = 0.4*STOCK;    // mm level seat length along x, heel to exit
RISE = 9;            // in per 12 in of run, common pitch
CLR = 0.20;          // mm clearance per face: seat and heel, UNVERIFIED
LIFT = 2*STOCK;      // mm common lift at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // true: relieve the seat-heel inside corner for the bit
PART = "all";        // purlin | rafter | all | none
POSE = 0;            // 0 = common seated on the purlin, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot

// Area of a simple polygon (shoelace), for the analytic volume.
function rp_area(q) = abs(0.5*sum_cross(q, 0));
function sum_cross(q, i) = i >= len(q) ? 0 :
    q[i][0]*q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0]*q[i][1] + sum_cross(q, i + 1);

// The common rafter's x-z profile, seat underside at z=clr. Returns [points, heel_x, exit_x].
function rp_profile(stock, common_l, common_h, seat, rise, clr) = let(
    t = rise/12, cs = cos(atan(t)), heel = -stock/2 - clr, exit = heel + seat,
    low = function(x) clr + t*(x - exit), high = function(x) low(x) + common_h/cs)
    [[[-common_l/2, low(-common_l/2)], [heel, low(heel)], [heel, clr], [exit, clr],
      [common_l/2, low(common_l/2)], [common_l/2, high(common_l/2)], [-common_l/2, high(-common_l/2)]],
     heel, exit];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rafter_on_purlin(stock=STOCK, purlin_l=PURLIN_L, common_l=COMMON_L, common_w=COMMON_W,
        common_h=COMMON_H, seat=SEAT, rise=RISE, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    pr = rp_profile(stock, common_l, common_h, seat, rise, clr);
    q = pr[0];  heel = pr[1];  exit = pr[2];
    a = atan(rise/12);
    notch = seat*sin(a);                         // seat depth normal to the rafter
    rem = common_h - notch;                      // rafter left over the seat, normal to slope
    heel_h = clr - q[1][1];                      // vertical heel face, seat down to the soffit
    bearing = exit - (-stock/2);                 // seat length over the purlin top
    r = bit_d/2;  fn = 32;
    // Dogbone: the bit runs in the cut-away, so its centre is there, r from the corner on the bisector (session review, 2026-10-19).
    bone = [heel + r/sqrt(2), clr - r/sqrt(2)];
    bite = r*sqrt(2);                            // heel and seat each lose this from the corner
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(rise > 0 && seat > clr && exit < stock/2, "seat must start and end on the purlin top");
    assert(rem >= 3, "under 3 mm of common left over the seat");
    assert(heel_h > 0 && q[0][1] < q[1][1], "heel must stand below the seat");
    assert(!dogbone || heel_h > bite + 1, "dogbone takes the whole heel face");

    module purlin() translate([-stock/2, -purlin_l/2, -stock]) cube([stock, purlin_l, stock]);
    module rafter() translate([0, 0, up]) rotate([90, 0, 0])
        translate([0, 0, -common_w/2]) linear_extrude(common_w) difference() {
            polygon(q);
            if (dogbone) translate(bone) circle(r=r, $fn=fn);
        }
    if (PART == "purlin" || PART == "all") purlin();
    if (PART == "rafter" || PART == "all") rafter();

    v_purlin = stock*stock*purlin_l;
    v_rafter = (rp_area(q) - (dogbone ? r*r*(PI/2 - 1) : 0))*common_w;      // two circular segments
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"purlin\",\"rafter\"],\"bear\":[[\"purlin\",\"rafter\"]],",
        "\"moves\":[\"rafter\"],\"stays\":[\"purlin\"],",
        "\"print\":{\"purlin\":\"+z\",\"rafter\":\"+y\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"purlin\":", v_purlin, ",\"rafter\":", v_rafter, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " pitch_deg=", a, " seat=", seat, " bearing=", bearing,
        " notch_normal=", notch, " remaining_depth=", rem, " heel_h=", heel_h, " heel_x=", heel,
        " exit_x=", exit, " seat_gap=", clr, " heel_gap=", clr, " lift=", up,
        " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 1 : 0, " uplift_lock=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
rafter_on_purlin(EMIT=true);
