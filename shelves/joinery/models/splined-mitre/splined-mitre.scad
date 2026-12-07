// A2-15 splined mitre: two boards meet on a 45° mitre, a loose spline let into a groove in each mitre face. mm. 2026-10-20.
// Plan in xy, height z: board A runs along +x, board B along +y, outside corner at the origin, mitre on x=y.
// Load: racking the corner slides the mitre faces along each other; the spline takes it in shear across the mitre
// plane, bearing on the groove side walls. Closing bears mitre face on mitre face. Dry it locates; glued it holds tension.
// From web/model.js: stock 20 square, length 70, spline 3 thick x 6 into each board, groove through the height,
// CLR per face on the groove walls and floor. CHOSEN here: the mitre faces sit CLR apart (CLR/2 off each face) so no
// fitted pair touches; LIFT = 1.3*STOCK (the page's 26 mm explode). No library: polygon/cylinder only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1", one setup, every part a through profile from one face of STOCK-thick board: both boards (mitre, groove,
// 2 dogboned floor corners each) and the spline, nested with its 12 mm along the grain so the grain crosses the mitre.
// BIT_D is 1/8 in, CHOSEN: a 1/4 in bit is wider than the 3.4 mm groove. DOGBONE=false is the saw-kerf version.
// Print (PETG), all three +z as modelled, plan on the bed: every wall vertical, no overhang, no bridge. The spline
// stands 20 mm on a 3 x 12 footprint (brim it); this departs from the page's "on its edge" so the racking shear
// crosses every layer instead of running along one. Watch the wall behind the groove (DERIVED wall_min).
STOCK = 20;            // mm board section, square in plan (page 20; -D STOCK=19 is 3/4 in frame stock)
H = STOCK;             // mm board height along z, through-length of groove and spline (page 20)
LEN = 3.5*STOCK;       // mm each board from the outside corner (page 70)
SPLINE_T = 0.15*STOCK; // mm spline thickness along the mitre face (page 3)
SPLINE_D = 0.3*STOCK;  // mm spline depth into each board, normal to the mitre (page 6)
CLR = 0.20;            // mm per face: groove walls, groove floor, mitre gap; UNVERIFIED; never scales
LIFT = 1.3*STOCK;      // mm spline lift at POSE 1 (page explode 26)
BIT_D = 3.175;         // mm router bit (1/8 in); must not exceed the groove width
DOGBONE = true;        // true: dogbone the groove's two floor corners in each board; false: square, saw-kerf
PART = "all";          // board_a | board_b | spline | all | none
POSE = 0;              // 0 = spline seated, corner assembled; 1 = spline lifted LIFT straight up out of the grooves
EPS = 0.01;            // mm cut overshoot
$fn = 40;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module splined_mitre(stock=STOCK, h=H, len=LEN, spline_t=SPLINE_T, spline_d=SPLINE_D, clr=CLR, lift=LIFT,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    T = stock;  s2 = sqrt(2);
    u = [1, 1]/s2;  n = [1, -1]/s2;          // along the mitre; into board A
    M = [T/2, T/2];                           // groove centre on the mitre plane
    g = clr/2;                                // each mitre face stands off the plane
    hw = spline_t/2 + clr;                    // groove half-width
    gd = spline_d + clr;                      // groove floor from the mitre plane
    r = bit_d/2;  db = r - 0.05;              // dogbone: centre db from the corner on the bisector, edge 0.05 past it
    up = lift*POSE;
    P = function(a, b) M + a*u + b*n;         // a along the mitre, b into board A
    Fm = P(-hw, gd);  Fp = P(hw, gd);         // groove floor corners in board A
    cm = Fm + db*[0, 1];  cp = Fp + db*[-1, 0];   // their bisectors into the cut-away: (u-n)/√2 = +y, (-u-n)/√2 = -x
    wall_min = Fm[1] - (dogbone ? r - db : 0);    // wood left between the groove and board A's outside face y=0
    cheek = (T*s2 - 2*hw)/2;                  // mitre face beside the groove mouth
    assert(POSE >= 0 && POSE <= 1);
    assert(len > T + 2, "board shorter than its mitre");
    assert(spline_t > 0 && spline_d > 0 && hw < T*s2/2, "spline does not fit the mitre face");
    assert(bit_d <= 2*hw, "router bit wider than the groove");
    assert(wall_min >= 1.2 && cheek >= 1.2, "a wall is under three 0.4 mm lines");
    assert(lift >= h, "LIFT does not clear the grooves");

    module board_a() difference() {
        linear_extrude(h) polygon([[g*s2, 0], [len, 0], [len, T], [T + g*s2, T],
            P(hw, g), Fp, Fm, P(-hw, g)]);
        if (dogbone) for (c = [cm, cp]) translate([c[0], c[1], -EPS]) cylinder(r=r, h=h + 2*EPS);
    }
    module spline() translate([0, 0, up]) linear_extrude(h)
        polygon([P(-spline_t/2, -spline_d), P(spline_t/2, -spline_d), P(spline_t/2, spline_d), P(-spline_t/2, spline_d)]);

    if (PART == "board_a" || PART == "all") board_a();
    if (PART == "board_b" || PART == "all") mirror([1, -1, 0]) board_a();
    if (PART == "spline" || PART == "all") spline();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"board_a\",\"board_b\",\"spline\"],",
        "\"bear\":[[\"spline\",\"board_a\"],[\"spline\",\"board_b\"],[\"board_a\",\"board_b\"]],",
        "\"moves\":[\"spline\"],\"stays\":[\"board_a\",\"board_b\"],",
        "\"print\":{\"board_a\":\"+z\",\"board_b\":\"+z\",\"spline\":\"+z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", T, " h=", h, " len=", len, " spline=", spline_t, "x", 2*spline_d, "x", h,
        " groove=", 2*hw, "x", gd, " engagement_each=", spline_d, " floor_gap=", gd - spline_d, " side_gap=", clr,
        " mitre_gap=", 2*g, " mitre_face=", T*s2, " cheek=", cheek, " wall_min=", wall_min,
        " glue_area=", 4*spline_d*h + 2*spline_t*h, " lift=", up, " of ", lift,
        " dogbone_corners=", dogbone ? 4 : 0, " dogbone_bite=", dogbone ? r*s2 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", h, "}"));
}
splined_mitre(EMIT=true);
