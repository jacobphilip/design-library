// A10-23 open stringer cut to the treads and risers, the wall stringer housed (A2-03). mm. 2026-10-20.
// Frame (web/model.js): x up the flight's going, z up, y across the flight; open stringer at y 0..OS_T, wall at +y.
// Load: each tread bears -z on the open stringer's level cuts and on its housing's lower face in the wall stringer;
// risers stand on the tread below, backs to the plumb cuts. Nothing holds a step in -y but nails: they slide.
// From web/model.js (page 1:6): rise 31, going 40, tread 5, nosing 7, riser 4, open stringer 7 x 40, wall stringer
// 4 x 50 housed 2 deep, its top 10 above the riser line, 6 past the nosing, head at (n+1)*going; width 60; 3 steps.
// SCALE multiplies all of them (-D SCALE=6 is full size); CLR does not scale. MEASURED: nothing. CLR UNVERIFIED.
// Chosen, not from the page: the wall stringer's foot cut level at the risers' floor line (the page's band runs
// below it), the riser-1 housing run out through that foot, the slide TRAVEL, the dogbone $fn.
// CNC "1": every piece is a profile from one face of board; the wall stringer's stepped housing is one pocket from
// its inner face. Dogbones: 2 at the open stringer's notch roots, 10 at the housing's inside corners. 1/8 in bit,
// absolute at every SCALE: a 1/4 in bit won't enter the 4.4 mm riser housing at 1:6 (full size may use 6.35).
// The housing's top wall over each nosing is the page's: about 1.1 mm at 1:6. Watch it; it is the weak spot.
// Print (PETG): open stringer on its side (+y); wall stringer outer face down, housings up (-y); treads flat (+z);
// risers on their faces (+x). Elephant foot on the stringers' bed faces tightens the fit: chamfer or trim it.
// No library: polygon, square, circle, cube only. A printed coupon tests the fit and that it stands, not a load.
SCALE = 1;           // the page's 1:6 coupon = 1; -D SCALE=6 is full size
RISE = 31*SCALE;     // mm rise per step
GOING = 40*SCALE;    // mm going per step
TREAD_T = 5*SCALE;   // mm tread thickness
NOSE = 7*SCALE;      // mm nosing past the riser's face
RISER_T = 4*SCALE;   // mm riser thickness
OS_T = 7*SCALE;      // mm open stringer thickness, y
OS_D = 40*SCALE;     // mm open stringer depth, square to the pitch
WS_T = 4*SCALE;      // mm wall stringer thickness, y
WS_D = 50*SCALE;     // mm wall stringer depth, square to the pitch
HOUSE = 2*SCALE;     // mm the steps' ends enter the wall stringer
WS_UP = 10*SCALE;    // mm wall stringer top above the line through the riser tops at x=0
WS_FRONT = 6*SCALE;  // mm wall stringer runs past the first nosing
WIDTH = 60*SCALE;    // mm tread and riser length across the flight, y
N = 3;               // steps
CLR = 0.20;          // mm clearance per face, every fitted face, UNVERIFIED
TRAVEL = 12;         // mm the treads and risers slide -y at POSE 1, out of the housings (chosen)
BIT_D = 3.175;       // mm router bit (1/8 in), a real bit: never scales
DOGBONE = true;      // false: square inside corners, the hand-cut version
PART = "all";        // open_stringer | wall_stringer | tread_1..3 | riser_1..3 | all | none
POSE = 0;            // 0 = assembled; 1 = treads and risers slid TRAVEL out of the housings (the assembly reversed)

function os_area(p) = 0.5*abs(os_cross(p, 0));
function os_cross(p, i) = i >= len(p) ? 0
    : p[i][0]*p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0]*p[i][1] + os_cross(p, i + 1);

function os_q(l) = [for (s = l) str("\"", s, "\"")];
function os_jl(l, i=0) = i >= len(l) ? "" : str(i ? "," : "", l[i], os_jl(l, i + 1));

// A profile in (x, z), extruded across y0..y1.
module os_xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module open_stringer_stair(rise=RISE, going=GOING, tread_t=TREAD_T, nose=NOSE, riser_t=RISER_T, os_t=OS_T,
        os_d=OS_D, ws_t=WS_T, ws_d=WS_D, house=HOUSE, ws_up=WS_UP, ws_front=WS_FRONT, width=WIDTH, n=N,
        clr=CLR, travel=TRAVEL, bit_d=BIT_D, dogbone=DOGBONE, scale=SCALE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  t = rise/going;  co = cos(atan(t));
    function S(k) = (k - 1)*going;                               // riser k's back face, the plumb cut
    function Lv(k) = k*rise - tread_t;                           // tread k's underside
    function rz0(k) = k == 1 ? c : (k - 1)*rise + c;             // riser k's foot
    function zb(x) = -tread_t + rise + x*t - os_d/co;            // open stringer's lower edge
    x_os = (c - zb(0))/t;                                        // where that edge meets the foot
    os_prof = concat([[c, c]],
        [for (k = [1:n]) each [[S(k) + c, Lv(k) - c], [S(k + 1) + c, Lv(k) - c]]],
        [[S(n + 1) + c, zb(S(n + 1))], [x_os, c]]);
    // Wall stringer: top parallel to the pitch, foot level at z=c, head plumb at (n+1)*going.
    function wt(x) = rise + ws_up + x*t;
    function wb(x) = wt(x) - ws_d/co;
    wx0 = -riser_t - nose - ws_front;  wx1 = (n + 1)*going;  x_ws = (c - wb(0))/t;
    ws_prof = [[wx0, c], [x_ws, c], [wx1, wb(wx1)], [wx1, wt(wx1)], [wx0, wt(wx0)]];
    y_in = width - house;                                        // wall stringer inner face
    // The housing outline: each tread and riser grown by c; riser 1 runs out through the foot.
    function ta(k) = S(k) - riser_t - nose - c;
    function tb(k) = S(k + 1) + c;
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);  fn = 24;             // dogbone radius, its centre off the corner
    os_dogs = [for (k = [1:n - 1]) [S(k + 1) + c - d, Lv(k) - c + d]];
    ws_dogs = concat(
        [for (k = [1:n]) each [[ta(k) + d, Lv(k) - c + d], [ta(k) + d, k*rise + c - d], [tb(k) - d, Lv(k) - c + d]]],
        [[tb(n) - d, n*rise + c - d]]);
    seg = r*r*(PI/2 - 1);                                        // wood one dogbone removes, per unit depth
    nose_wall = wt(ta(1)) - (rise + c);                          // housing to top edge over a nosing, vertical
    throat = (Lv(1) - c - zb(S(2) + c))*co;                      // open stringer left under its notch root
    back = ws_t - house - c;                                     // wall stringer behind a housing
    slide = -travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(n >= 1 && os_d > 1.2*rise, "open stringer too shallow for its notches");
    assert(throat >= 3 && back >= 1.2, "a stringer is under three lines where it is cut");
    assert(nose_wall >= 0.8, "the housing breaks out over a nosing");
    assert(x_os > c && x_ws > wx0 && wb(tb(1)) < Lv(1) - c, "a stringer's foot or edge cuts a step");
    assert(!dogbone || r > 0.1, "dogbone smaller than its 0.05 mm overrun");
    assert(!dogbone || bit_d < riser_t + 2*c, "the bit will not enter the riser housing: use a smaller BIT_D");
    assert(travel > house + c, "the slide does not clear the housings");
    assert(dogbone == true || dogbone == false);

    module housing2d() {
        for (k = [1:n]) {
            translate([ta(k), Lv(k) - c]) square([tb(k) - ta(k), tread_t + 2*c]);
            z0 = k == 1 ? c - 1 : (k - 1)*rise;
            translate([S(k) - riser_t - c, z0]) square([riser_t + 2*c, Lv(k) - z0]);
        }
        if (dogbone) for (p = ws_dogs) translate(p) circle(r=r, $fn=fn);
    }
    module open_stringer() os_xz(0, os_t) difference() {
        polygon(os_prof);
        if (dogbone) for (p = os_dogs) translate(p) circle(r=r, $fn=fn);
    }
    module wall_stringer() difference() {
        os_xz(y_in, y_in + ws_t) polygon(ws_prof);
        os_xz(y_in - 1, width + c) housing2d();
    }
    module tread(k) translate([S(k) - riser_t - nose, slide, Lv(k)]) cube([going + riser_t + nose, width, tread_t]);
    module riser(k) translate([S(k) - riser_t, slide, rz0(k)]) cube([riser_t, width, Lv(k) - c - rz0(k)]);

    if (PART == "open_stringer" || PART == "all") open_stringer();
    if (PART == "wall_stringer" || PART == "all") wall_stringer();
    for (k = [1:n]) {
        if (PART == str("tread_", k) || PART == "all") tread(k);
        if (PART == str("riser_", k) || PART == "all") riser(k);
    }

    // Analytic volumes: stock less its cuts, by hand.
    v_tread = (going + riser_t + nose)*tread_t*width;
    v_riser = riser_t*(rise - tread_t - 2*c)*width;
    v_os = (os_area(os_prof) - (dogbone ? (n - 1)*seg : 0))*os_t;
    a_house = n*(tb(1) - ta(1))*(tread_t + 2*c) + n*(riser_t + 2*c)*(rise - tread_t - 2*c)
        + (dogbone ? len(ws_dogs)*seg : 0);
    v_ws = os_area(ws_prof)*ws_t - a_house*(house + c);
    steps = [for (k = [1:n]) each [str("tread_", k), str("riser_", k)]];
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"open_stringer\",\"wall_stringer\",", os_jl(os_q(steps)), "],",
        "\"bear\":[", os_jl([for (s = steps) each [str("[\"", s, "\",\"open_stringer\"]"),
                                                str("[\"", s, "\",\"wall_stringer\"]")]]), "],",
        "\"moves\":[", os_jl(os_q(steps)), "],\"stays\":[\"open_stringer\",\"wall_stringer\"],",
        "\"print\":{\"open_stringer\":\"+y\",\"wall_stringer\":\"-y\",",
        os_jl([for (k = [1:n]) each [str("\"tread_", k, "\":\"+z\""), str("\"riser_", k, "\":\"+x\"")]]), "},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"open_stringer\":", v_os, ",\"wall_stringer\":", v_ws, ",",
        os_jl([for (k = [1:n]) each [str("\"tread_", k, "\":", v_tread), str("\"riser_", k, "\":", v_riser)]]), "}}"));
    if (EMIT) echo("DERIVED", str("scale=1:", 6/scale, " rise=", rise, " going=", going, " pitch_deg=", atan(t),
        " tread=", going + riser_t + nose, "x", width, "x", tread_t, " riser=", riser_t, "x", width, "x",
        rise - tread_t - 2*c, " housing_slot=", tread_t + 2*c, "/", riser_t + 2*c, " housing_depth=", house + c,
        " bearing_on_open=", going - riser_t, "x", os_t, " throat=", throat, " ws_behind=", back,
        " nose_wall=", nose_wall, " dogbone_r=", dogbone ? r : 0, " dogbones=", dogbone ? n - 1 + len(ws_dogs) : 0,
        " slide=", -slide, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", os_t, "}"));
}
open_stringer_stair(EMIT=true);
