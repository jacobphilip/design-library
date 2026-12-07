// A4-02 sinklaft + meddrag (no.) / knuttimring + drag (se.): scribed log corner, two courses. mm. 2026-10-20.
// Four octagonal logs: lower A (x) and lower B (y) carry a peaked crown on their horns; upper A (x) and upper B (y)
// carry a matching V groove underneath and drop on. At the corner (the nov) each log is sunk by a saddle cut across
// its full width. Load: course weight bears -z on the saddle floors and, along the wall, the groove flanks on the crown.
// No tension along the wall (that is laxknut). The peak and V stand in for the scribed round crown (page's own note).
// From web/model.js: octagon 20 AF, log 80, saddle 5, crown 4, crown half-width min(flat/2 - CLR - 0.1, crown),
// groove = crown + CLR, course pitch AF - 2*saddle + CLR. Every proportion follows STOCK; CLR does not scale.
// Chosen here: LIFT = STOCK (the upper course lifts off at POSE 1). No library: polygon/cube only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Body flats on the horns sit 2*CLR apart, the groove apex 2*CLR.
// CNC "hand": the saddles are through cuts across the log (no vertical inside corner, so DOGBONE has nothing to
// relieve): setup 1 top face up, setup 2 log turned over. The crown and the groove along the horns are sloped,
// scribed faces: meddrag compass, axe and gouge finish them; a router does not.
// Print (PETG), each log on a long flat: lower A bottom flat down (+z); upper B top flat down (-z), groove up;
// lower B and upper A are sunk both faces, so they lie on a side flat (+x, +y) and the saddles become side pockets.
// Watch: lower B's crown has one flank 46 deg from vertical on its side, and every octagon chamfer is 45 deg.
// The coupon proves the stack nests at the course pitch and lifts free, not a load rating.
STOCK = 20;          // mm log across flats, regular octagon (page 20; full-size logs are many times this, scale only)
LEN = 4*STOCK;       // mm each log's length (page 80)
ND = 0.25*STOCK;     // mm saddle depth at the nov, each sunk face (page 5)
G = 0.2*STOCK;       // mm crown height on the lowers' top flat; groove depth in the uppers (page 4)
CLR = 0.20;          // mm per face: saddle floors, saddle cheeks, groove, UNVERIFIED (page 0.20)
LIFT = STOCK;        // mm upper course lift at POSE 1 (chosen)
BIT_D = 6.35;        // mm router bit (1/4 in) for the saddle cuts
DOGBONE = true;      // inert here: the saddles are through cuts with no vertical inside corner
PART = "all";        // lower_a | lower_b | upper_a | upper_b | all | none
POSE = 0;            // 0 = both courses stacked and nested, 1 = upper course lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot

// Regular octagon, across flats af, bottom flat on v = 0, centred on u = 0 (the page's oct()).
function smd_oct(af) = let(r = af/2, q = af*tan(22.5)/2)
    [[r, r + q], [q, af], [-q, af], [-r, r + q], [-r, r - q], [-q, 0], [q, 0], [r, r - q]];
// Horn section: crown (peak on the top flat) or groove (V up into the bottom flat).
function smd_horn(af, kind, ph, gh, g) = let(o = smd_oct(af))
    kind == "crown" ? [o[0], o[1], [ph, af], [0, af + g], [-ph, af], o[2], o[3], o[4], o[5], o[6], o[7]]
                    : [o[0], o[1], o[2], o[3], o[4], o[5], [-gh, 0], [0, g], [gh, 0], o[6], o[7]];

// Composition API: one log along x, underside on z = 0, its saddles centred on x = 0. Explicit arguments.
module a4_02_log(af=STOCK, len=LEN, nd=ND, g=G, clr=CLR, kind="crown", bot=false, top=false) {
    sflat = af*tan(22.5);  nw = af + 2*clr;
    ph = min(sflat/2 - clr - 0.1, g);  gh = ph + clr;
    difference() {
        translate([-len/2, 0, 0]) rotate([90, 0, 90]) linear_extrude(len) polygon(smd_horn(af, kind, ph, gh, g));
        if (top) translate([-nw/2, -af, af - nd]) cube([nw, 2*af, nd + g + EPS]);
        if (bot) translate([-nw/2, -af, -EPS]) cube([nw, 2*af, nd + EPS]);
    }
}

module sinklaft_meddrag(stock=STOCK, len=LEN, nd=ND, g=G, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    af = stock;  h = af;  nw = af + 2*clr;  horn = (len - nw)/2;
    rem = h - 2*nd;  rise = h - 2*nd + clr;  seat_h = 2*rise;
    body_gap = seat_h - h;  engage = g - body_gap;
    sflat = af*tan(22.5);  ph = min(sflat/2 - clr - 0.1, g);  gh = ph + clr;
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(rem >= 2 && horn >= 2, "under 2 mm left at the nov, or no horn");
    assert(nd <= (h - sflat)/2, "saddle reaches past the chamfers");
    assert(g < nd, "the groove must lie inside the bottom saddle cut");
    assert(ph > 0.05 && 2*gh <= sflat, "crown and groove must fit the flat");
    assert(body_gap >= 0 && engage > 0.05, "same-wall logs overlap, or the groove misses the crown");
    assert(lift > 0);

    // Wall A along x, wall B along y (rotated 90 deg about z; the section is symmetric).
    if (PART == "lower_a" || PART == "all")
        a4_02_log(af, len, nd, g, clr, "crown", false, true);
    if (PART == "lower_b" || PART == "all")
        translate([0, 0, rise]) rotate([0, 0, 90]) a4_02_log(af, len, nd, g, clr, "crown", true, true);
    if (PART == "upper_a" || PART == "all")
        translate([0, 0, 2*rise + up]) a4_02_log(af, len, nd, g, clr, "groove", true, true);
    if (PART == "upper_b" || PART == "all")
        translate([0, 0, 3*rise + up]) rotate([0, 0, 90]) a4_02_log(af, len, nd, g, clr, "groove", true, false);

    // Analytic volumes: two horns of the horn section plus the clipped octagon across the nov.
    a_oct = 2*(sqrt(2) - 1)*af*af;  cap = sflat*nd + nd*nd;   // a saddle cut inside the chamfer band
    v_log = function(dA, ncut) 2*horn*(a_oct + dA) + nw*(a_oct - ncut*cap);
    v_la = v_log(ph*g, 1);  v_lb = v_log(ph*g, 2);  v_ua = v_log(-gh*g, 2);  v_ub = v_log(-gh*g, 1);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower_a\",\"lower_b\",\"upper_a\",\"upper_b\"],",
        "\"bear\":[[\"lower_a\",\"lower_b\"],[\"lower_b\",\"upper_a\"],[\"upper_a\",\"upper_b\"],",
        "[\"lower_a\",\"upper_a\"],[\"lower_b\",\"upper_b\"]],",
        "\"moves\":[\"upper_a\",\"upper_b\"],\"stays\":[\"lower_a\",\"lower_b\"],",
        "\"print\":{\"lower_a\":\"+z\",\"lower_b\":\"+x\",\"upper_a\":\"+y\",\"upper_b\":\"-z\"},\"bought\":[],",
        "\"clr\":", clr, ",\"analytic\":{\"lower_a\":", v_la, ",\"lower_b\":", v_lb, ",\"upper_a\":", v_ua,
        ",\"upper_b\":", v_ub, "}}"));
    if (EMIT) echo("DERIVED", str("af=", af, " len=", len, " notch_w=", nw, " horn=", horn, " saddle=", nd,
        " rem_at_nov=", rem, " pitch=", rise, " seat_h=", seat_h, " body_gap=", body_gap, " crown=", g,
        " crown_half=", ph, " groove_half=", gh, " engage=", engage, " flat=", sflat,
        " crown_flank_deg=", atan(g/ph), " lift=", up, " of ", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", af, "}"));
}
sinklaft_meddrag(EMIT=true);
