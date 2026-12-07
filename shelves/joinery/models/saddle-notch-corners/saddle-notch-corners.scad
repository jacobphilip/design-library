// A4-03 single-notch / A4-04 double-notch log corner (A4-26 is the family label), at coupon size. mm. 2026-10-19.
// Two octagon logs cross at a corner: log_a along x on the bed, log_b along y dropped onto it from above.
// Load: log_b's weight bears -z from its notch floor onto log_a (single: log_a's top flat; double: log_a's notch
// floor). The notch cheeks (log_b's in y, and in double also log_a's in x) stop sliding; double also locks roll.
// Neither takes a pull along the wall: that is the dovetail corner, A4-05. Lift is free.
// From web/model.js: octagon 20 across flats, length 80, notch width AF + 2*CLR, depth 1/2 (single) or 1/4 (double)
// of the log, one CLR at the seat and on each cheek. Every proportion follows STOCK; CLR does not scale.
// CHOSEN here: LIFT = STOCK (the page has no single explode for a two-log coupon). No library: cube/polygon only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Swedish names are unverified, as the page says.
// CNC "1": the octagon is the stock (ripped and chamfered first, like the page's 4x4); the router cuts only each
// notch, one setup per log, notch face up: log_a top up (double only), log_b underside up. Each notch is a through
// dado across the log, so it has no vertical inside corner and DOGBONE changes nothing; it is kept for the brief.
// Print (PETG): each log on a long flat. log_a bottom flat on the bed (+z); log_b top flat on the bed (-z), so its
// notch faces up and is no bridge. The lower chamfers are 45 degrees. A thin waist at the notch peels across layers.
// The coupon proves the drop-on fit and, single against double, the roll lock; it is not a load rating.
STOCK = 20;          // mm octagon across flats, both ways (page 20; -D STOCK=88.9 is a chamfered 4x4)
LEN = 4*STOCK;       // mm length of each log (page 80 at 20)
DOUBLE = false;      // false: single notch (A4-03, log_b only); true: double notch (A4-04, both logs)
ND = (DOUBLE ? 0.25 : 0.5)*STOCK; // mm notch depth into each notched log (page 10 single, 5 double)
CLR = 0.20;          // mm per face: seat and each cheek, UNVERIFIED
LIFT = STOCK;        // mm log_b lift at POSE 1, CHOSEN
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // through dados have no vertical inside corner; no effect, kept for the brief
PART = "all";        // log_a | log_b | all | none
POSE = 0;            // 0 = log_b seated on log_a, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot

// Octagon section, flats on the bed, top and sides; (across, up) with the bottom flat on up=0.
function saddle_oct(af) = let(r = af/2, c = r*tan(22.5))
    [[c, 0], [r, r - c], [r, r + c], [c, af], [-c, af], [-r, r + c], [-r, r - c], [-c, 0]];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module saddle_notch_corners(stock=STOCK, len=LEN, double=DOUBLE, nd=ND, clr=CLR, lift=LIFT,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    af = stock;  h = af;  big = len + 2;
    nw = af + 2*clr;                               // notch width along the notched log
    rise = double ? h - 2*nd + clr : h - nd + clr; // log_b underside
    seat = rise + nd;                              // log_b notch floor: h + clr single, h - nd + clr double
    horn = (len - nw)/2;                           // log past the notch
    rem = h - nd;                                  // log left at the crossing, one notch
    wall_rem = double ? h - 2*nd : h - nd;         // a wall log notched top and bottom keeps this
    engage = h - rise;                             // log_b cheeks below log_a's top
    k = af/2 - af/2*tan(22.5);                     // chamfer height
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(nd > 0 && nd <= af - k, "notch depth leaves the octagon's straight sides");
    assert(wall_rem >= h/2 - 1e-9, "page: leave at least half the log at the crossing");
    assert(horn >= 2, "no horn past the notch");
    assert(lift > engage, "LIFT does not clear the cheeks");

    module log_a() difference() {
        rotate([90, 0, 90]) linear_extrude(height=len, center=true) polygon(saddle_oct(af));
        if (double) translate([-nw/2, -big/2, h - nd]) cube([nw, big, nd + EPS]);
    }
    module log_b() translate([0, 0, rise + up]) difference() {
        rotate([90, 0, 0]) linear_extrude(height=len, center=true) polygon(saddle_oct(af));
        translate([-big/2, -nw/2, -EPS]) cube([big, nw, nd + EPS]);
    }
    if (PART == "log_a" || PART == "all") log_a();
    if (PART == "log_b" || PART == "all") log_b();

    // Analytic volumes: octagon area 2(sqrt2 - 1)af^2, less a through dado nd deep from a flat
    // (cap area 2c*t + t^2 over the chamfer, t = min(nd, k), plus af*(nd - k) below it; nd <= af - k asserted).
    c = af/2*tan(22.5);  t = min(nd, k);
    v_log = 2*(sqrt(2) - 1)*af*af*len;
    v_cut = nw*(2*c*t + t*t + af*max(0, nd - k));
    v_a = v_log - (double ? v_cut : 0);
    v_b = v_log - v_cut;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"log_a\",\"log_b\"],\"bear\":[[\"log_a\",\"log_b\"]],",
        "\"moves\":[\"log_b\"],\"stays\":[\"log_a\"],",
        "\"print\":{\"log_a\":\"+z\",\"log_b\":\"-z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"log_a\":", v_a, ",\"log_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("notch=", double ? "double" : "single", " af=", af, " len=", len,
        " notch_w=", nw, " notch_d=", nd, " rem=", rem, " wall_rem=", wall_rem, " horn=", horn,
        " seat_z=", seat, " seat_gap=", clr, " cheek_gap=", clr, " engagement=", engage,
        " bearing=", nw*af, " lift=", up, " of ", lift, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
saddle_notch_corners(EMIT=true);
