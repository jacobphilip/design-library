// A4-32 full dovetail log corner, cut flush: hewn logs, two courses of each wall, scaled. mm. 2026-10-20.
// Frame (web/model.js): corner square [0,STOCK]^2; A logs run +x (ends at x=0, outer face y=0), B logs run +y (ends
// at y=0, outer face x=0), z up. B's courses sit half a log above A's; the B wall starts on a half log (b_half).
// Each tenon lies between two sloped beds, each bed one plane z = level +/- SLOPE*(y-x), tilted about the diagonal
// from the outer arris to the inner corner, alternately up and down, so every tenon widens toward its own log's end.
// Load -z: the courses above bear on the sloped beds and on the logs' flat tops along each wall; a log pulled out
// along its length must lift the whole corner, so weight holds it. Nothing takes uplift. No pegs, no hardware.
// Proportions are the page's: thickness 16, course 1.5x, body 3.5x, slope 1 in 5 (ESTIMATED on the page), one CLR
// at every bed, shoulder and course. CHOSEN: two courses each wall (5 parts, the grade's count; the page draws 3).
// No library: cube() and polyhedron() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "hand": a router can only rough each bed flat to the plane's high point, from the top face and then the bottom
// (2 setups); the beds are compound slopes, so a saw cuts the shoulders and a chisel pares every bed to its plane.
// No vertical inside corner, so BIT_D and DOGBONE change no geometry; the bed-to-shoulder corner is square.
// Print (PETG): every log on a hewn face, A logs outer face down (+y), B logs and b_half outer face down (+x). The beds
// then stand as walls leaning atan(SLOPE) = 11.3 deg, and the tenon root is across the layers; check the thinnest
// tenon (DERIVED thin) at steep SLOPE. The coupon proves the stack drops together and locks, not a load rating.
STOCK = 16;          // mm hewn log thickness = wall thickness = corner square (page 16; full size not recorded, GAP)
COURSE = 1.5*STOCK;  // mm course height, each tenon averages half of it (page 24)
BODY = 3.5*STOCK;    // mm log length past the corner square (page 56)
SLOPE = 0.2;         // bed slope each way, rise per run (page 1 in 5, ESTIMATED there)
CLR = 0.20;          // mm per face at every bed, shoulder and course, UNVERIFIED
EXPLODE = COURSE + 4; // mm lift step per log at POSE 1 (page explode: course + 4)
BIT_D = 6.35;        // mm router bit (1/4 in), roughing only
DOGBONE = true;      // no effect: no vertical inside corner (see header)
PART = "all";        // a_log1 | a_log2 | b_half | b_log1 | b_log2 | all | none
POSE = 0;            // 0 = corner stacked and locked, 1 = logs lifted off top first, EXPLODE per log in stack order
EXT = 0.05;          // fraction of STOCK each tenon runs into its own log body, so the union overlaps

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module full_dovetail_corner(stock=STOCK, course=COURSE, body=BODY, slope=SLOPE, clr=CLR, explode=EXPLODE,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  h = course;  s = slope;  c = clr;  L = t + c + body;  e = EXT*t;
    // beds as affine planes [z0, dz/dx, dz/dy]: I(k) over A log k (under B log k+1), J(k) over B log k (under A log k)
    function I(k, dz=0) = [(k + .75)*h + dz, -s, s];
    function J(k, dz=0) = [(k + .25)*h + dz, s, -s];
    function flat(z) = [z, 0, 0];
    function at(p, x, y) = p[0] + p[1]*x + p[2]*y;
    thin = .5*h - 2*s*(t + c) - c;     // thinnest tenon: an A tenon at its shoulder on the outer face (B mirrors it)
    deg = atan(s);
    assert(POSE >= 0 && POSE <= 1);
    assert(s >= 0 && thin >= 2, "tenon under 2 mm at its shoulder: lower SLOPE or raise COURSE");
    assert(at(J(1), t + c + e, 0) + c/2 > h + c/2 && at(I(1), t + c + e, 0) - c/2 < 2*h - c/2, "A tenon leaves its body");

    // a convex footprint [x0,x1]x[y0,y1] between two planes: planar caps, plumb sides
    module slab(x0, y0, x1, y1, bot, top) {
        q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        polyhedron(points=concat([for (p = q) [p[0], p[1], at(bot, p[0], p[1])]],
                                 [for (p = q) [p[0], p[1], at(top, p[0], p[1])]]),
                   faces=[[0,1,2,3], [4,5,1,0], [7,6,5,4], [5,6,2,1], [6,7,3,2], [7,4,0,3]]);
    }
    // A log k (0-based): tenon in the square, body x in [t+c, L]
    module a_log(k) union() {
        slab(0, 0, t + c + e, t, k ? J(k, c/2) : flat(0), I(k, -c/2));
        translate([t + c, 0, k ? k*h + c/2 : 0]) cube([L - t - c, t, (k + 1)*h - c/2 - (k ? k*h + c/2 : 0)]);
    }
    // B log k (1-based, k = 2 is the top, flat over the corner): tenon in the square, body y in [t+c, L]
    module b_log(k) union() {
        slab(0, 0, t, t + c + e, I(k - 1, c/2), k < 2 ? J(k, -c/2) : flat((k + .5)*h));
        translate([0, t + c, (k - .5)*h + c/2]) cube([t, L - t - c, h - c/2 - (k < 2 ? c/2 : 0)]);
    }
    module b_half() translate([0, t + c, 0]) cube([t, L - t - c, .5*h - c/2]);

    up = explode*POSE;
    if (PART == "a_log1" || PART == "all") translate([0, 0, 1*up]) a_log(0);
    if (PART == "b_log1" || PART == "all") translate([0, 0, 2*up]) b_log(1);
    if (PART == "a_log2" || PART == "all") translate([0, 0, 3*up]) a_log(1);
    if (PART == "b_log2" || PART == "all") translate([0, 0, 4*up]) b_log(2);
    if (PART == "b_half" || PART == "all") b_half();

    // Analytic volumes: an affine slab is its footprint times its thickness at the footprint's centre
    vs = function(x1, y1, bot, top) x1*y1*(at(top, x1/2, y1/2) - at(bot, x1/2, y1/2));
    v_a1 = vs(t + c, t, flat(0), I(0, -c/2)) + (L - t - c)*t*(h - c/2);
    v_a2 = vs(t + c, t, J(1, c/2), I(1, -c/2)) + (L - t - c)*t*(h - c);
    v_b1 = vs(t, t + c, I(0, c/2), J(1, -c/2)) + (L - t - c)*t*(h - c);
    v_b2 = vs(t, t + c, I(1, c/2), flat(2.5*h)) + (L - t - c)*t*(h - c/2);
    v_bh = (L - t - c)*t*(.5*h - c/2);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"a_log1\",\"a_log2\",\"b_half\",\"b_log1\",\"b_log2\"],",
        "\"bear\":[[\"a_log1\",\"b_log1\"],[\"b_log1\",\"a_log2\"],[\"a_log2\",\"b_log2\"],[\"a_log1\",\"a_log2\"],",
        "[\"b_half\",\"b_log1\"],[\"b_log1\",\"b_log2\"],[\"a_log1\",\"b_half\"]],",
        "\"moves\":[\"a_log1\",\"b_log1\",\"a_log2\",\"b_log2\"],\"stays\":[\"b_half\"],",
        "\"print\":{\"a_log1\":\"+y\",\"a_log2\":\"+y\",\"b_half\":\"+x\",\"b_log1\":\"+x\",\"b_log2\":\"+x\"},",
        "\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"a_log1\":", v_a1, ",\"a_log2\":", v_a2, ",\"b_half\":", v_bh, ",\"b_log1\":", v_b1,
        ",\"b_log2\":", v_b2, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " course=", h, " log_len=", L, " slope_deg=", deg,
        " tenon_avg=", .5*h - c, " thin=", thin, " thick=", .5*h + 2*s*(t + c) - c, " bed_rise_across_square=", 2*s*t,
        " corner_h=", 2.5*h, " a_wall_h=", 2*h - c/2, " explode=", explode, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
full_dovetail_corner(EMIT=true);
