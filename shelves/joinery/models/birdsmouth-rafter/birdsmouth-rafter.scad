// A2-18 birdsmouth / seat cut: a rafter notched onto a top plate. mm. 2026-10-19.
// Frame (web/model.js): eave -x, ridge +x, z up, plate outer face at x=0, rafter width along y.
// Load: gravity -z through the level SEAT onto the plate top; down-slope thrust and the overhang bear +x
// through the plumb HEEL onto the plate's outer face. No uplift, no eave-ward hold: nothing ties it down.
// From web/model.js: d 20, width 12, 6:12, seat 12, plate 20 x 20 x 40, overhang 18, run 48. Every length is
// that ratio of STOCK (= d), so it scales; CLR does not. The 1/3 rule (seat*sin <= d/3) is a DERIVED flag.
// MEASURED: nothing. CLR 0.20 per face (seat and heel) is UNVERIFIED. OPEN 40 is the page's open slider.
// CNC "1": the rafter is one profile cut from a board RT thick, face down; the plate a square profile.
// One inside corner, heel meets seat: a BIT_D dogbone into the rafter on its bisector. The plate is unchanged,
// its square top-outer arris sits in the relief. Chosen, not from the page: the dogbone and its $fn.
// No library: polygon, cube, cylinder only.
// Print (PETG): rafter on its side (+y, its -y face on the bed) so seat and heel are walls; plate on its
// bottom (+z). Watch elephant foot on the rafter's bed face at the notch. Remaining depth under 3 mm peels.
// A printed coupon tests the fit, not a roof load.
STOCK = 20;          // mm rafter depth d, perpendicular to its length (-D STOCK=139.7 is a 2x6's depth)
RT = 0.6*STOCK;      // mm rafter width along y (page 12); a real 2x6 is 38.1, set it with -D RT=38.1
RISE = 6;            // pitch, rise per 12 of run (6:12)
SEAT = 0.6*STOCK;    // mm level seat cut, from the heel into the plate (page 12)
PLATE_T = STOCK;     // mm plate thickness along x, into the building (page 20)
PLATE_H = STOCK;     // mm plate height along z (page 20)
PLATE_W = 2*STOCK;   // mm plate length along y (page 40)
OH = 0.9*STOCK;      // mm horizontal overhang past the outer face (page 18)
RUN = 2.4*STOCK;     // mm horizontal rafter run past the seat toward the ridge (page 48)
CLR = 0.20;          // mm clearance per face, seat (z) and heel (x), UNVERIFIED
OPEN = 40;           // mm the rafter lifts +z at POSE 1 (page open slider)
BIT_D = 6.35;        // mm router bit, 1/4 in
DOGBONE = true;      // false: square heel/seat corner, the hand-sawn version
PART = "all";        // rafter | plate | all | none
POSE = 0;            // 0 = seated, faces CLR apart; 1 = rafter lifted OPEN straight up (the assembly move reversed)

function bm_area(p) = 0.5*abs(sum_cross(p, 0));
function sum_cross(p, i) = i >= len(p) ? 0
    : p[i][0]*p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0]*p[i][1] + sum_cross(p, i + 1);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module birdsmouth_rafter(stock=STOCK, rt=RT, rise=RISE, seat=SEAT, plate_t=PLATE_T, plate_h=PLATE_H,
        plate_w=PLATE_W, oh=OH, run=RUN, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    ang = atan2(rise, 12);  t = rise/12;  s = sin(ang);  c = cos(ang);
    z_seat = plate_h + clr;  x_heel = -clr;  x_seat = seat;      // the fitted faces, CLR off the plate
    x_eave = -oh;  x_ridge = seat + run;
    function zb(x) = z_seat + (x - x_seat)*t;                    // rafter underside
    function zt(x) = zb(x) + stock/c;                            // rafter top
    prof = [[x_eave, zb(x_eave)], [x_heel, zb(x_heel)], [x_heel, z_seat], [x_seat, z_seat],
            [x_ridge, zb(x_ridge)], [x_ridge, zt(x_ridge)], [x_eave, zt(x_eave)]];
    bm = seat*s;  third = stock/3;  rem = stock - bm;  heel = z_seat - zb(x_heel);
    r = bit_d/2;  fn = 32;
    // Dogbone: the bit runs in the cut-away, so its centre is there, on the bisector, its edge 0.05 past the corner
    // (a facet vertex exactly on the corner exported as not watertight; session review, 2026-10-19).
    dog = [x_heel + (r - 0.05)/sqrt(2), z_seat - (r - 0.05)/sqrt(2)];
    bite = r*sqrt(2);                                            // heel and seat each lose this from the corner
    lift = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(seat > 0 && seat <= plate_t, "seat must land on the plate");
    assert(rem >= 3, "remaining depth under 3 mm peels");
    assert(!dogbone || heel > bite + 1, "dogbone takes the whole heel face");
    assert(dogbone == true || dogbone == false);

    module rafter() translate([0, 0, lift]) difference() {
        rotate([90, 0, 0]) translate([0, 0, -rt/2]) linear_extrude(rt) polygon(prof);
        if (dogbone) translate([dog[0], 0, dog[1]]) rotate([90, 0, 0])
            cylinder(r=r, h=rt + 2, center=true, $fn=fn);
    }
    module plate() translate([0, -plate_w/2, 0]) cube([plate_t, plate_w, plate_h]);
    if (PART == "rafter" || PART == "all") rafter();
    if (PART == "plate" || PART == "all") plate();

    v_dog = dogbone ? r*r*(PI/2 - 1)*rt : 0;                    // two circular segments bite the rafter
    v_rafter = bm_area(prof)*rt - v_dog;
    v_plate = plate_t*plate_w*plate_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rafter\",\"plate\"],\"bear\":[[\"rafter\",\"plate\"]],",
        "\"moves\":[\"rafter\"],\"stays\":[\"plate\"],",
        "\"print\":{\"rafter\":\"+y\",\"plate\":\"+z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"rafter\":", v_rafter, ",\"plate\":", v_plate, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " rt=", rt, " pitch=", rise, ":12 angle_deg=", ang,
        " seat=", seat, " heel=", heel, " birdsmouth=", bm, " third=", third, " third_ok=", bm <= third ? 1 : 0,
        " remaining=", rem, " seat_mm2=", seat*rt, " plate=", plate_t, "x", plate_w, "x", plate_h,
        " overhang=", oh, " run=", run, " seat_gap=", clr, " heel_gap=", clr, " lift=", lift,
        " dogbone_corners=", dogbone ? 1 : 0, " heel_land=", dogbone ? heel - bite : heel, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
birdsmouth_rafter(EMIT=true);
