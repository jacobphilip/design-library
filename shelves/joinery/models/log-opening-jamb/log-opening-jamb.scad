// A4-34 grooved jamb in a log-wall opening — coupon. mm. 2026-10-20. Frame: wall along +y (faces x=0, x=STOCK),
// the opening at y<0, the log ends' shoulders on y=0, courses stacked +z on the bed (the bed stands in for the sill).
// Load: the wall's weight goes -z log on log (end_a on the bed, end_b, end_c, log_above); the jamb carries none.
// The jamb's groove cheeks take only the log ends' sideways push (±x) on the tongue faces; the log above clears
// the jamb's top by GAP, so the tongues slide down the groove as the wall settles. No library: cube() only.
// Proportions are web/model.js (wall 16, course 24, jamb 10, tongue 6 x 4, gap 4, log 44), as fractions of STOCK.
// Parts follow the grade: three log ends, the jamb, the log above (model.js draws two ends on a log below; here
// the bed is that log). ASSUMED: OPEN, the log above's reach over the opening (model.js's 24 at STOCK 16).
// MEASURED: nothing. CLR 0.2 per face is UNVERIFIED. POSE is the settling slide drawn in the wall's frame: the
// jamb rises up the tongues by GAP - CLR (in the wall the logs come down past it; the bed can't show that).
// CNC "2": setup 1, log end lying face x=0 up, rebate one tongue cheek, and the jamb on its back cutting the
// groove; setup 2, log end flipped face x=t up, the other cheek. Every cut is a through rebate or groove whose
// corners lie across the bit, so there is no inside vertical corner and DOGBONE has nothing to relieve.
// Printing (PETG): log ends and log above flat as modelled (+z); the jamb on its back, groove up (+y). No overhangs.
// Watch: the groove must take the tongue along its full height with the jamb lifted by hand (the settling test).
STOCK = 16;            // mm wall thickness = jamb thickness; every default below is a proportion of it (-D STOCK=150 ~ a 6 in hewn wall, assumed)
COURSE = 1.5*STOCK;    // mm log height (course pitch)
JAMB_W = 0.625*STOCK;  // mm jamb depth along y, across the opening's reveal
TONGUE_W = 0.375*STOCK; // mm tongue width across the wall, x
TONGUE_D = 0.25*STOCK; // mm tongue length into the jamb, y
GAP = 0.25*STOCK;      // mm settling gap between the jamb top and the log above
LOG_L = 2.75*STOCK;    // mm log end length behind the shoulder, +y
OPEN = 1.5*STOCK;      // mm log above's reach into the opening past the jamb, -y (ASSUMED, model.js 24 at 16)
N = 3;                 // log ends (courses) beside the opening
CLR = 0.20;            // mm clearance per face, groove and course gaps — UNVERIFIED, never scaled
BIT_D = 6.35;          // mm router bit (1/4 in)
DOGBONE = true;        // no inside vertical corner exists here (see header); kept for the CNC brief
PART = "all";          // end_a | end_b | end_c | jamb | log_above | all | none
POSE = 0;              // 0 = as built, jamb on the bed GAP under the log above; 1 = settled, the gap down to CLR
EPS = 0.01;            // mm cut overshoot

// JSON helpers: a quoted name, a list of quoted names, strings concatenated.
function q(s) = str("\"", s, "\"");
function join_b(v, i=0) = i >= len(v) ? "" : str(v[i], join_b(v, i + 1));
function list(v) = str("[", join_b([for (i = [0:1:len(v) - 1]) str(i > 0 ? "," : "", q(v[i]))]), "]");

// Composition API: explicit arguments; every derived value is local.
module log_opening_jamb(stock=STOCK, course=COURSE, jamb_w=JAMB_W, tongue_w=TONGUE_W, tongue_d=TONGUE_D,
        gap=GAP, log_l=LOG_L, open=OPEN, n=N, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  c = clr;  H = n*course;
    gx0 = (t - tongue_w)/2 - c;  gx1 = (t + tongue_w)/2 + c;     // groove sides, tongue centred
    y0 = -jamb_w - c;  y1 = -c;  yb = -tongue_d - c;             // jamb back, jamb front, groove floor
    jamb_h = H - gap;  settle = (gap - c)*POSE;
    back = jamb_w - tongue_d - c;  cheek = gx0;
    names = ["end_a", "end_b", "end_c", "end_d", "end_e", "end_f"];
    assert(POSE >= 0 && POSE <= 1);
    assert(n >= 1 && n <= len(names), "N must be 1 to 6");
    assert(cheek >= 1.2, "a groove cheek is under three 0.4 mm lines");
    assert(back >= 1.2, "the jamb back behind the groove is under three 0.4 mm lines");
    assert(gap > c, "the settling gap must exceed CLR");

    module log_end(k) {                                          // course k: body plus tongue, CLR under the next course
        z0 = k*course;  hh = course - c;
        translate([0, 0, z0]) {
            cube([t, log_l, hh]);
            translate([(t - tongue_w)/2, -tongue_d, 0]) cube([tongue_w, tongue_d + 1, hh]);
        }
    }
    module jamb() translate([0, 0, settle]) difference() {
        translate([0, y0, 0]) cube([t, jamb_w, jamb_h]);
        translate([gx0, yb, -EPS]) cube([gx1 - gx0, y1 - yb + EPS, jamb_h + 2*EPS]);
    }
    module log_above() translate([0, y0 - open, H]) cube([t, log_l - y0 + open, course]);

    for (k = [0:1:n - 1]) if (PART == names[k] || PART == "all") log_end(k);
    if (PART == "jamb" || PART == "all") jamb();
    if (PART == "log_above" || PART == "all") log_above();

    // Analytic volumes, by hand.
    v_end = (t*log_l + tongue_w*tongue_d)*(course - c);
    v_jamb = (t*jamb_w - (gx1 - gx0)*tongue_d)*jamb_h;
    v_above = t*(log_l - y0 + open)*course;
    ends = [for (k = [0:1:n - 1]) names[k]];
    bears = str("[", q("end_a"), ",", q("jamb"), "]",
        join_b([for (k = [1:1:n - 1]) str(",[", q(names[k]), ",", q("jamb"), "],[", q(names[k]), ",", q(names[k - 1]), "]")]),
        ",[", q("log_above"), ",", q(names[n - 1]), "]");
    prints = str(join_b([for (e = ends) str(q(e), ":\"+z\",")]), q("jamb"), ":\"+y\",", q("log_above"), ":\"+z\"");
    vols = str(join_b([for (e = ends) str(q(e), ":", v_end, ",")]), q("jamb"), ":", v_jamb, ",", q("log_above"), ":", v_above);
    if (EMIT) echo("MANIFEST", str("{\"parts\":", list(concat(ends, ["jamb", "log_above"])), ",\"bear\":[", bears, "],",
        "\"moves\":[\"jamb\"],\"stays\":", list(concat(ends, ["log_above"])), ",\"clr\":", c,
        ",\"print\":{", prints, "},\"bought\":[],\"analytic\":{", vols, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " course=", course, " tongue=", tongue_w, "x", tongue_d,
        " groove=", gx1 - gx0, "x", tongue_d + c, " engagement=", tongue_d, " jamb_back=", back, " cheek=", cheek,
        " jamb_h=", jamb_h, " settling_gap=", gap, " settle_travel=", gap - c, " wall_h=", H + course, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
log_opening_jamb(EMIT=true);
