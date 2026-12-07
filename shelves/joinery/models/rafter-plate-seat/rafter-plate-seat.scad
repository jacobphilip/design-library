// A6-20 rafter-on-plate seat: flat housed saddle (default) or pitched bird's mouth. mm. 2026-10-19.
// Frame (web/model.js): plate along y, top face z=0, x across it; rafter in the x-z plane, width along y.
// Load: the rafter's weight bears -z on its level floor (flat) or level seat (pitched) onto the plate top.
// Flat: the two saddle shoulders stop travel along +-x. Pitched: the heel stops inward (+x) slide only.
// Nothing locks uplift or ties roof spread: a bare seat, so the rafter lifts straight off (+z).
// No library: cube(), polygon() and circle() only, so the file evaluates fast and can run live.
// From web/model.js: stock 20, plate 4s, rafter 4s x 0.7s x 1s, saddle 0.25 h, seat 0.4s, rise 6/12, clr .2.
// CHOSEN here: LIFT = 2*STOCK (the page's explode). MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1", one setup. Flat: the saddle is a through dado routed into the rafter's underside, face up; its
// floor-to-shoulder edges lie across the bit axis, so a flat end mill cuts them square: no dogbone needed.
// Pitched: the rafter is profiled lying on its side, cutter along y; the seat-heel corner gets a BIT_D
// dogbone in the cut-away. At STOCK 20 the bone would eat the 4 mm heel, so pitched needs STOCK >= 28
// or DOGBONE=false (asserted). The plate is uncut stock. DOGBONE=false gives the square hand-sawn notch.
// Print (PETG): plate on its underside (+z); rafter on a side face (+y), the profile on the bed, so the
// saddle and seat are vertical walls with no overhang. Watch the thin rafter over the notch for splitting.
// -D STOCK=88.9 makes a 4x4 plate with a 62 x 89 mm rafter; CLR stays 0.20 at every size.
STOCK = 20;          // mm plate square section; every length below follows it (-D STOCK=88.9 is a 4x4)
PLATE_L = 4*STOCK;   // mm plate length along y
RAFTER_L = 4*STOCK;  // mm rafter run along x
RAFTER_W = 0.7*STOCK; // mm rafter width along y
RAFTER_H = STOCK;    // mm rafter depth, normal to its length
PITCHED = false;     // false: flat pergola saddle (housed crossing); true: pitched bird's mouth
SADDLE = 0.25;       // flat saddle depth as a fraction of RAFTER_H
SEAT = 0.4*STOCK;    // mm pitched level seat length along x, heel to exit
RISE = 6;            // in per 12 in of run, pitched rafter slope (ignored when flat)
CLR = 0.20;          // mm clearance per face: floor or seat, and shoulders or heel, UNVERIFIED
LIFT = 2*STOCK;      // mm rafter lift at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // true: relieve the pitched seat-heel inside corner for the bit
PART = "all";        // plate | rafter | all | none
POSE = 0;            // 0 = rafter seated on the plate, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot

// Area of a simple polygon (shoelace), for the analytic volume.
function rps_area(q) = abs(0.5*rps_cross(q, 0));
function rps_cross(q, i) = i >= len(q) ? 0 :
    q[i][0]*q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0]*q[i][1] + rps_cross(q, i + 1);
// Area a circle of radius r loses beyond a line a from its centre.
function rps_seg(r, a) = r*r*acos(a/r)*PI/180 - a*sqrt(r*r - a*a);

// The rafter's x-z profile at rest (web/model.js derive()). Returns [points, left, right, exit].
function rps_profile(stock, rafter_l, rafter_h, pitched, saddle, seat, rise, clr) = let(
    L = rafter_l, left = -stock/2 - clr, right = stock/2 + clr, d = rafter_h*saddle,
    t = rise/12, exit = left + seat, low = function(x) clr + t*(x - exit),
    high = function(x) low(x) + rafter_h/cos(atan(t)))
    pitched
    ? [[[-L/2, low(-L/2)], [left, low(left)], [left, clr], [exit, clr],
        [L/2, low(L/2)], [L/2, high(L/2)], [-L/2, high(-L/2)]], left, right, exit]
    : [[[-L/2, clr - d], [left, clr - d], [left, clr], [right, clr], [right, clr - d],
        [L/2, clr - d], [L/2, clr - d + rafter_h], [-L/2, clr - d + rafter_h]], left, right, exit];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rafter_plate_seat(stock=STOCK, plate_l=PLATE_L, rafter_l=RAFTER_L, rafter_w=RAFTER_W,
        rafter_h=RAFTER_H, pitched=PITCHED, saddle=SADDLE, seat=SEAT, rise=RISE, clr=CLR, lift=LIFT,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    pr = rps_profile(stock, rafter_l, rafter_h, pitched, saddle, seat, rise, clr);
    q = pr[0];  left = pr[1];  right = pr[2];  exit = pr[3];
    a = atan(rise/12);
    notch = pitched ? seat*sin(a) : rafter_h*saddle;   // depth taken out, normal to the rafter
    rem = rafter_h - notch;                            // rafter left over the notch
    stop_h = pitched ? clr - q[1][1] : rafter_h*saddle; // heel or shoulder face height
    bearing = pitched ? exit - (-stock/2) : stock;     // level bearing length on the plate top
    bone_on = pitched && dogbone;
    r = bit_d/2;  fn = 32;
    // Dogbone: centred in the cut-away on the corner's bisector, its edge 0.05 mm past the corner.
    ab = (r - 0.05)/sqrt(2);
    bone = [left + ab, clr - ab];
    bite = ab + sqrt(r*r - ab*ab);                     // heel and seat each lose this from the corner
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(rem >= 3, "under 3 mm of rafter left over the notch");
    assert(stop_h > 0, "no shoulder or heel face");
    assert(!pitched || (rise > 0 && seat > clr && exit < stock/2), "seat must start and end on the plate top");
    assert(pitched || 2*right < rafter_l, "saddle wider than the rafter");
    assert(!bone_on || stop_h > bite + 1, "dogbone takes the whole heel: raise STOCK or set DOGBONE=false");

    module plate() translate([-stock/2, -plate_l/2, -stock]) cube([stock, plate_l, stock]);
    module rafter() translate([0, 0, up]) rotate([90, 0, 0])
        translate([0, 0, -rafter_w/2]) linear_extrude(rafter_w) difference() {
            polygon(q);
            if (bone_on) translate(bone) circle(r=r, $fn=fn);
        }
    if (PART == "plate" || PART == "all") plate();
    if (PART == "rafter" || PART == "all") rafter();

    v_plate = stock*stock*plate_l;
    v_rafter = (rps_area(q) - (bone_on ? 2*rps_seg(r, ab) : 0))*rafter_w;   // bone: two segments past the walls
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"rafter\"],\"bear\":[[\"plate\",\"rafter\"]],",
        "\"moves\":[\"rafter\"],\"stays\":[\"plate\"],",
        "\"print\":{\"plate\":\"+z\",\"rafter\":\"+y\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"plate\":", v_plate, ",\"rafter\":", v_rafter, "}}"));
    if (EMIT) echo("DERIVED", str("form=", pitched ? "pitched" : "flat", " stock=", stock,
        " pitch_deg=", pitched ? a : 0, " bearing=", bearing, " notch_normal=", notch, " remaining_depth=", rem,
        " stop_face_h=", stop_h, " saddle_w=", right - left, " seat_gap=", clr, " stop_gap=", clr, " lift=", up,
        " dogbone_corners=", bone_on ? 1 : 0, " uplift_lock=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
rafter_plate_seat(EMIT=true);
