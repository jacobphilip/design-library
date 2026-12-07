// A4-01 findalslaft (no.): medieval oval-log corner, no lengthwise groove, at coupon size. mm. 2026-10-19.
// Two crossing logs: log_a along x (unnotched), log_b along y on top with a shallow saddle cut in its underside
// at the crossing (the nov). Section: an octagon STOCK across flats, stretched OVAL in z (web/model.js).
// Load: stack weight -z through log_b's saddle floor onto log_a's top flat. The saddle cheeks resist a little
// roll and sideways slip; nothing takes tension along a wall. That is the teaching point: walls can spread.
// No library: polygon, linear_extrude, cube.
// CNC "1": the octagon is the blank (hewn, or chamfered on a saw), not a router cut. The router's one cut is
// the saddle, from log_b's underside in one setup: a dado through the full width, open at both ends, so it
// has no inside vertical corner and DOGBONE has nothing to relieve. Its floor-to-cheek edges are square.
// MEASURED: nothing. Proportions are the teaching page's (len 4, nd 0.3 of STOCK, oval 1.3). STOCK=20 is the
// INDEX row's quarter scale, so full size is STOCK=80 (my reading of "print 1/4-scale", not a measured log).
// LIFT (POSE travel) is my choice: the saddle depth plus 4 mm. CLR 0.20 per face is UNVERIFIED.
// Fit: CLR on each cheek (notch STOCK+2*CLR wide), CLR at the seat; at CLR=0 the faces touch.
// Printing (PETG): log_a +z on its bottom flat; log_b -z, upside down on its top flat, so the saddle opens
// upward and nothing bridges. The chamfers rise at 52 deg from the bed and need no support. The page says
// "on a long side", but there the 38 deg chamfer would overhang. Watch the saddle's thin waist (REM).
STOCK = 20;          // mm octagon across flats, the log's width (-D STOCK=80 is the full-size log)
OVAL = 1.3;          // height / width stretch of the octagon (unitless)
LOG_L = 4*STOCK;     // mm each log's length
NOTCH_D = 0.3*STOCK; // mm saddle depth into log_b's underside
CLR = 0.20;          // mm clearance per face, cheeks and seat. UNVERIFIED
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no effect here: the saddle is a through dado with no inside vertical corner
LIFT = NOTCH_D + 4;  // mm log_b travel at POSE=1 (chosen: clears the saddle by 4 mm)
PART = "all";        // log_a | log_b | all | none
POSE = 0;            // 0 = log_b seated on log_a, 1 = lifted LIFT clear (the drop-on fit, run backwards)
EPS = 0.01;          // mm cut overshoot

// Octagon of apothem af/2, bottom flat on z=0, stretched oval in z. Same vertices as web/model.js oct().
function a4_01_oct(af, oval) = let(r = af/2, R = r/cos(22.5))
    [for (i = [0:7]) let(a = 22.5 + i*45) [R*cos(a), (R*sin(a) + r)*oval]];
// Area of that section below height z (for the analytic volume).
function a4_01_area_below(af, oval, z) = let(r = af/2, t = r*tan(22.5), k = r - t, v = min(z/oval, af))
    v <= k ? 2*oval*(t*v + v*v/2)
    : v <= af - k ? 2*oval*(t*k + k*k/2 + r*(v - k))
    : 8*r*r*tan(22.5)*oval - a4_01_area_below(af, oval, (af - v)*oval);

// The saddle cut, in log_b's own frame (axis y, underside on z=0): everything below nd across the notch.
module a4_01_saddle_cut(af=STOCK, nd=NOTCH_D, clr=CLR, big=1000) {
    nw = af + 2*clr;
    translate([-big/2, -nw/2, -big/2]) cube([big, nw, big/2 + nd]);
}

module findalslaft(af=STOCK, oval=OVAL, log_l=LOG_L, nd=NOTCH_D, clr=CLR, lift=LIFT,
                   PART=PART, POSE=POSE, EMIT=false) {
    h = af*oval;  nw = af + 2*clr;  horn = (log_l - nw)/2;  rem = h - nd;  rise = h + clr - nd;
    sec = a4_01_oct(af, oval);
    assert(POSE >= 0 && POSE <= 1);
    assert(nd > 0 && rem >= 2, "saddle leaves under 2 mm of log_b above it");
    assert(horn >= 2, "log_b horn past the saddle is under 2 mm");
    assert(clr >= 0);

    // Profile in (across, z) extruded along x or y, centred on the crossing.
    module log_x() rotate([90, 0, 90]) linear_extrude(log_l, center=true) polygon(sec);
    module log_y() rotate([90, 0, 0]) linear_extrude(log_l, center=true) polygon(sec);

    if (PART == "log_a" || PART == "all") log_x();
    if (PART == "log_b" || PART == "all")
        translate([0, 0, rise + lift*POSE]) difference() { log_y(); a4_01_saddle_cut(af, nd, clr); }

    a_sec = 8*(af/2)*(af/2)*tan(22.5)*oval;
    v_a = a_sec*log_l;
    v_b = a_sec*log_l - a4_01_area_below(af, oval, nd)*nw;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"log_a\",\"log_b\"],\"bear\":[[\"log_a\",\"log_b\"]],",
        "\"moves\":[\"log_b\"],\"stays\":[\"log_a\"],",
        "\"print\":{\"log_a\":\"+z\",\"log_b\":\"-z\"},\"bought\":[],\"clr\":", clr, ",",
        "\"analytic\":{\"log_a\":", v_a, ",\"log_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", af, " oval_h=", h, " log_l=", log_l, " notch_w=", nw,
        " notch_d=", nd, " rem=", rem, " horn=", horn, " seat_gap=", clr, " cheek_gap=", clr,
        " log_b_z=", rise, " lift=", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", BIT_D, ",\"stock\":", af, "}"));
}

findalslaft(EMIT=true);
