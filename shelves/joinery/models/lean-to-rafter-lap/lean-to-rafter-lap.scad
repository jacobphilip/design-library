// A6-39 lean-to rafter lapped onto the house roof (Comfort Starr, HABS CONN,5-GUIL,18- sheet 9). mm. 2026-10-20.
// Frame (web/model.js): house roof rises to +x, plate outer face and the house tail's plumb cut at x=0, z up,
// widths along y. Roof frame (u up the house slope, n its outward normal) is the page's; `put` maps it to world.
// Load: the lean-to head bears -n on the house rafter's BACK through its lap face (cut to the house roof plane);
// the house rafter bears -z on the plate through its level SEAT. The pin, driven along +/-n through both, takes
// sliding down the lap face and uplift. The lean-to's own rear plate is off the coupon (as on the page).
// From web/model.js: pitches 13 3/8 and 7.7 /12 (INDEX row, read off the sheet), every length the page's ratio
// of STOCK (= house rafter depth, page 14), so it scales; CLR does not. The lap itself is the page's reading of
// the sheet, not a drawn detail. MEASURED: nothing. CLR 0.20 per face (lap, seat, pin bore) is UNVERIFIED.
// CNC "1" for the profiles: plate and both rafters are each one profile cut from a board face down, with no inside
// corner, so DOGBONE has nothing to relieve. The square pin hole is "hand": it runs along the roof normal, in the
// board's plane, so drill it on the bench square to the lap face and chisel it square to take the square pin.
// No library: polygon, cube only. Print (PETG): plate on its bottom (+z); both rafters on a side face (+y), so
// the bore roofs are ledges half the bore wide (1.4 mm at STOCK 14; over 2 mm past STOCK ~19, support them);
// pin lengthwise on a face (+y). Watch the feathered head tip (15 deg wedge). Tests fit, not a roof load.
STOCK = 14;               // mm house rafter depth, normal to its slope (page 14); -D STOCK=152.4 is a 6 in rafter (not from the sheet)
HOUSE = 13.375;           // house roof pitch, rise per 12 (sheet 9, by pixel)
LEAN = 7.7;               // lean-to roof pitch, rise per 12 (sheet 9, by pixel)
RW = STOCK*12/14;         // mm house rafter width, y (page 12)
LH = STOCK*8/14;          // mm lean-to rafter depth, normal to its own slope (page 8)
LW = STOCK*12/14;         // mm lean-to rafter width, y (page 12)
HOUSE_L = STOCK*54/14;    // mm house rafter length up its slope (page 54)
LEAN_L = STOCK*40/14;     // mm lean-to rafter reach down-slope of the roof frame origin (page 40)
SEAT = STOCK*10/14;       // mm level seat on the plate, from the plumb tail (page 10)
LAP_START = STOCK*8/14;   // mm up the house roof where the lean-to underside meets it (page 8)
PLATE_W = STOCK*20/14;    // mm plate width along x (page 20)
PLATE_H = STOCK*16/14;    // mm plate height (page 16)
PLATE_L = STOCK*56/14;    // mm plate length along y (page 56)
PEG = STOCK*2.4/14;       // mm square pin side (page 2.4)
PROUD = STOCK*3/14;       // mm pin left proud of each outer face (page 3)
WITHDRAW = 2*STOCK;       // mm pin travel along +n at POSE 1, enough to clear the lean-to (chosen)
CLR = 0.20;               // mm clearance per face: lap, seat, pin bores. UNVERIFIED
BIT_D = 6.35;             // mm router bit, 1/4 in
DOGBONE = true;           // no inside corner in any profile, so true and false cut the same parts
PART = "all";             // plate | house_rafter | lean_rafter | pin | all | none
POSE = 0;                 // 0 = assembled, pin driven; 1 = pin withdrawn WITHDRAW along the roof normal

function ltl_area(p) = 0.5*abs(ltl_cross(p, 0));
function ltl_cross(p, i) = i >= len(p) ? 0
    : p[i][0]*p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0]*p[i][1] + ltl_cross(p, i + 1);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module lean_to_rafter_lap(stock=STOCK, house=HOUSE, lean=LEAN, rw=RW, lh=LH, lw=LW, house_l=HOUSE_L,
        lean_l=LEAN_L, seat=SEAT, lap_start=LAP_START, plate_w=PLATE_W, plate_h=PLATE_H, plate_l=PLATE_L,
        peg=PEG, proud=PROUD, withdraw=WITHDRAW, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    a = atan2(house, 12);  b = atan2(lean, 12);  d = a - b;  cs = cos(a);  sn = sin(a);  c = clr;
    t = tan(d);  v = lh/cos(d);                                  // lean-to depth measured along n
    start = lap_start;  end = start + v/t;  up = (start + end)/2;  r = peg/2 + c;
    H = c + stock/cs - seat*tan(a);                              // world z of the roof frame origin
    function loc(x, z) = [cs*x + sn*(z - H), -sn*x + cs*(z - H)];   // world (x,z) -> roof (u,n)
    function top(u) = c + v - t*(u - start);                     // lean-to back, in n
    function base(u) = c - t*(u - start);                        // lean-to underside, in n
    foot = loc(0, c);  seat_p = loc(seat, c);                    // plumb tail foot and seat end, CLR over the plate
    house_p = [foot, seat_p, [house_l, -stock], [house_l, 0], [0, 0]];
    lean_p = [[-lean_l, base(-lean_l)], [start, c], [end, c], [-lean_l, top(-lean_l)]];
    pin_bot = -stock - proud;  pin_top = top(up - r) + proud;  pin_len = pin_top - pin_bot;
    clear = top(up - r) - pin_bot;                               // travel for the pin to leave the lean-to
    w = withdraw*POSE;
    peg_wall = min(rw - 2*r, lw - 2*r)/2;  tip = end - up - r;
    low = H + (up - peg/2)*sn + pin_bot*cs;                      // world z of the pin's lowest corner
    assert(POSE >= 0 && POSE <= 1);
    assert(d > 0, "the lean-to must be flatter than the house roof");
    assert(end < house_l && up - r > seat_p[0], "the lap must land on the house rafter's back past its seat");
    assert(peg_wall >= 1.2, "a wall beside the pin bore is under three 0.4 mm lines");
    assert(tip >= 3, "pin bore within 3 mm of the feathered tip");
    assert(low > c, "pin end reaches the plate");
    assert(withdraw >= clear || POSE == 0, "WITHDRAW leaves the pin in the lean-to");
    assert(dogbone == true || dogbone == false);

    module put() translate([0, 0, H]) rotate([0, -a, 0]) children();          // roof (u,y,n) -> world
    module prof(p, wd) rotate([90, 0, 0]) linear_extrude(wd, center=true) polygon(p);
    module bore(n0, n1) translate([up - r, -r, n0]) cube([2*r, 2*r, n1 - n0]);

    module plate() translate([0, -plate_l/2, -plate_h]) cube([plate_w, plate_l, plate_h]);
    module house_rafter() put() difference() { prof(house_p, rw); bore(-stock - 1, 1); }
    module lean_rafter() put() difference() { prof(lean_p, lw); bore(c - 1, c + v + 1); }
    module pin() put() translate([up - peg/2, -peg/2, pin_bot + w]) cube([peg, peg, pin_len]);

    if (PART == "plate" || PART == "all") plate();
    if (PART == "house_rafter" || PART == "all") house_rafter();
    if (PART == "lean_rafter" || PART == "all") lean_rafter();
    if (PART == "pin" || PART == "all") pin();

    bb = 4*r*r;
    v_plate = plate_w*plate_l*plate_h;
    v_house = ltl_area(house_p)*rw - bb*stock;
    v_lean = ltl_area(lean_p)*lw - bb*(top(up) - c);
    v_pin = peg*peg*pin_len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"house_rafter\",\"lean_rafter\",\"pin\"],",
        "\"bear\":[[\"house_rafter\",\"plate\"],[\"lean_rafter\",\"house_rafter\"],[\"pin\",\"house_rafter\"],",
        "[\"pin\",\"lean_rafter\"]],\"moves\":[\"pin\"],\"stays\":[\"plate\",\"house_rafter\",\"lean_rafter\"],",
        "\"print\":{\"plate\":\"+z\",\"house_rafter\":\"+y\",\"lean_rafter\":\"+y\",\"pin\":\"+y\"},\"bought\":[],",
        "\"clr\":", clr, ",\"analytic\":{\"plate\":", v_plate, ",\"house_rafter\":", v_house,
        ",\"lean_rafter\":", v_lean, ",\"pin\":", v_pin, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " house_deg=", a, " lean_deg=", b, " pitch_diff_deg=", d,
        " lean_depth_n=", v, " lap_len=", end - start, " lap_mm2=", (end - start)*lw - bb, " lap_start=", start,
        " pin_at_u=", up, " pin=", peg, " bore=", 2*r, " pin_len=", pin_len, " peg_wall=", peg_wall,
        " bore_to_tip=", tip, " bore_roof_ledge=", r, " seat=", seat, " seat_mm2=", seat*rw,
        " lap_gap=", c, " seat_gap=", c, " bore_gap=", c, " pin_clear_travel=", clear, " withdraw=", w,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
lean_to_rafter_lap(EMIT=true);
