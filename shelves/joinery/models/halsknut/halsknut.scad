// A4-06 halsknut (se.), necked log corner: two octagon logs cut to a square neck and half-lapped in it. mm. 2026-10-19.
// Log A along x keeps the lower half of its neck; log B along y keeps the upper half and drops -z onto it.
// Load: B's weight bears -z on A's lap floor (the seat, z = AF/2). The square cheeks stop roll and slide; lift is free.
// From web/model.js: octagon 20 AF x 80, neck 12 square x 28 long, both logs centred at AF/2, seat 1 CLR. Every
// proportion follows STOCK; CLR does not scale. CHOSEN here: CLR on the four cheeks too (the page has them touching).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. LIFT = 1.3 STOCK is the page's explode (26 at 20). No library.
// KEEL (print aid, CHOSEN): a neck reduced on all four faces leaves a 28 mm ceiling with free sides in any print
// orientation, so the neck face that carries nothing (A's underside, B's top) keeps the octagon. KEEL=false is the
// true neck. CNC "2" (KEEL=false): A top face up: top and both sides of the neck, the lap; flipped: the neck bottom.
// B underside up: bottom and both sides of the neck, the lap; flipped: the neck top. KEEL=true needs only the first.
// Dogbones: the four inside vertical corners per log where a neck side meets a shoulder; laps run through, none there.
// Print (PETG): A bottom flat on the bed (+z), lap up; B top flat on the bed (-z), lap up. The octagon's lower flats
// are the 45 degree limit; no bridge or ledge. The coupon proves the drop-in fit and the stops, not a load rating.
STOCK = 20;          // mm octagon across flats (page 20; -D STOCK=200 is a 200 mm hewn log, CHOSEN example)
LEN = 4*STOCK;       // mm each log's length (page 80)
NECK = 0.6*STOCK;    // mm square neck side (page 12)
NECK_L = 1.4*STOCK;  // mm neck length along the log, shoulder to shoulder (page 28)
CLR = 0.20;          // mm per face on the seat and the four cheeks, UNVERIFIED
LIFT = 1.3*STOCK;    // mm B's lift at POSE 1 (page explode 26)
KEEL = true;         // true: the print aid above; false: the true four-faced neck
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the neck's inside corners; false: square, hand-cut
PART = "all";        // log_a | log_b | all | none
POSE = 0;            // 0 = B seated on A's lap, 1 = B lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module halsknut(stock=STOCK, len=LEN, neck=NECK, neck_l=NECK_L, clr=CLR, lift=LIFT, keel=KEEL,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    af = stock;  zc = af/2;            // both log axes at AF/2, the page's course 1
    n2 = neck/2;  nl2 = neck_l/2;
    zb = zc - n2;  zt = zc + n2;       // neck bottom and top
    lap = n2 + clr;                    // half-width of each lap, cheeks one CLR off
    sh = nl2 - lap;                    // shoulder left past the lap
    big = af + 2;                      // a cut that runs past the log
    r = bit_d/2;  d = r - 0.05;  k = d/sqrt(2);   // dogbone centre d from the corner, edge 0.05 past it
    bite = k + sqrt(r*r - k*k);        // how far a dogbone reaches along each wall from its corner
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(neck < af - 2 && neck > 4*clr, "the neck must sit inside the octagon");
    assert(neck_l > neck + 2*clr && len/2 > nl2 + 2, "no shoulder or no horn");
    assert(sh >= 2, "shoulder past the lap under 2 mm");
    assert(n2 - clr >= 1.2, "B's upper half is under three 0.4 mm lines");
    assert(lift > n2 + clr, "LIFT does not clear the lap");
    assert(!dogbone || sh >= bite, "a dogbone reaches the cheek a lap bears on");

    rv = af/(2*cos(22.5));
    oct = [for (i = [0:7]) [rv*cos(22.5 + 45*i), zc + rv*sin(22.5 + 45*i)]];   // flats down, up, sideways
    module dogs(ax, ay) if (dogbone)    // corners at (+-ax, +-ay); cut-away is |x| < ax, |y| > ay (A frame)
        for (sx = [-1, 1], sy = [-1, 1]) translate([sx*(ax - k), sy*(ay + k), -EPS]) cylinder(r=r, h=af + 2*EPS);

    module log_a() difference() {
        rotate([90, 0, 90]) linear_extrude(height=len, center=true) polygon(oct);
        for (m = [0, 1]) mirror([0, m, 0]) translate([-nl2, n2, -EPS]) cube([neck_l, big, af + 2*EPS]);   // sides
        translate([-nl2, -big/2, zt]) cube([neck_l, big, big]);                                             // top
        if (!keel) translate([-nl2, -big/2, -EPS]) cube([neck_l, big, zb + EPS]);                         // bottom
        translate([-lap, -big/2, zc]) cube([2*lap, big, big]);                                              // lap
        dogs(nl2, n2);
    }
    module log_b() translate([0, 0, up]) difference() {
        rotate([90, 0, 0]) linear_extrude(height=len, center=true) polygon(oct);
        for (m = [0, 1]) mirror([m, 0, 0]) translate([n2, -nl2, -EPS]) cube([big, neck_l, af + 2*EPS]);   // sides
        translate([-big/2, -nl2, -EPS]) cube([big, neck_l, zb + EPS]);                                      // bottom
        if (!keel) translate([-big/2, -nl2, zt]) cube([big, neck_l, big]);                                 // top
        translate([-big/2, -lap, -EPS]) cube([big, 2*lap, zc + clr + EPS]);                                 // lap
        rotate([0, 0, 90]) dogs(nl2, n2);
    }
    if (PART == "log_a" || PART == "all") log_a();
    if (PART == "log_b" || PART == "all") log_b();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"log_a\",\"log_b\"],\"bear\":[[\"log_b\",\"log_a\"]],",
        "\"moves\":[\"log_b\"],\"stays\":[\"log_a\"],",
        "\"print\":{\"log_a\":\"+z\",\"log_b\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("af=", af, " len=", len, " neck=", neck, "x", neck, " neck_l=", neck_l,
        " seat_z=", zc, " a_half=", zc - zb, " b_half=", zt - zc - clr, " lap=", 2*lap, " shoulder=", sh,
        " horn=", len/2 - nl2, " seat_area=", neck*neck, " engagement=", zt - zc - clr, " lift=", up, " of ", lift,
        " keel=", keel, " dogbone_corners=", dogbone ? 8 : 0, " dogbone_bite=", dogbone ? bite : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", keel ? 1 : 2, ",\"bit\":", bit_d, ",\"stock\":", af, "}"));
}
halsknut(EMIT=true);
