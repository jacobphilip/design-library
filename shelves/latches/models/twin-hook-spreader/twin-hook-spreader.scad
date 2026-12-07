// L1-22 twin-hook spreader button (toolbox lid coupon). mm. 2026-10-21. Four prints: base (floor, end walls and two
// hook flexures), lid (two hook windows, the wedge port), housing (pinned on the lid) and button (cap, stem, wedge).
// Load: lid lift +Z; each tooth's flat underside bears on its land (lid between port and window), down the arm to the
// floor. Press: the wedge descends between the tips and turns both hooks outward about their outer root corners (the
// page's chord model, solved from wedge contact; the wedge face stays CLR off each tip corner). POSE 0-FLEX presses,
// FLEX-1 lifts lid, housing and button LIFT with the hooks held spread, as the page draws it. No library.
// From web/model.js: W, D, wall, lidT, xw, hkT, hkY, wedge, wBot, wY, stemW, btnW, btnT, liftMax, flex, clr.
// CHOSEN (the page's 12/3.2/4 gave ~13 % root strain, past PETG): Hb 20, armT 2, ov 2, so ~1.6 %; ch 2.4 >= ov + CLR
// so the land edge meets the ramp and the lid self-latches on closing; TRAVEL 4 (release ~3.1). Hooks run y 0..hkY,
// the wedge, port and cap y 2..8 (page: centred), so the base prints on its front face. Locating pins: chosen.
// The page's bias slider (unequal release, the jam) is not modelled: both teeth here are equal. Force unknown.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (windows, port, tooth over land, lid on walls, pins, stem port).
// Assembly (FIX: the roof's stem port is a slot open to the housing's open front, so the one-piece button slides
// in from -y, cap over the roof, wedge under it); housing pins into the lid, wedge down through the lid port, which
// then holds the button in y; lower the lid onto the base, the land edges cam both ramps open. CA optional.
// Print (PETG): base on its front face (+y), hooks in their strong plane; lid +z; housing roof down (-z); button +y.
W = 60;            // mm base and lid width (x)
D = 16;            // mm base and lid depth (y)
HB = 20;           // mm base wall height (page 12; chosen for flexure strain)
WALL = 2.4;        // mm floor, base and housing wall, roof thickness
LID_T = 2.4;       // mm lid thickness
XW = 10;           // mm land's outer edge (window inner edge), from the centre
OV = 2;            // mm tooth overhang past the land edge (page 4; chosen)
ARM_T = 2;         // mm hook arm thickness (x) (page 3.2; chosen)
HK_Y = 8;          // mm hook width (y)
HK_T = 6;          // mm tooth height
CH = 2.4;          // mm 45-degree lead-in on the tooth tip (page 1.2; chosen >= OV + CLR)
WEDGE = 37;        // deg wedge half-angle
W_BOT = 4;         // mm wedge tip width
W_Y = 6;           // mm wedge, stem and cap width (y)
W_Y0 = 2;          // mm wedge's front face (y) (chosen; page centres it)
TRAVEL = 4;        // mm button stroke (page 6.5; chosen to suit the shorter release)
STEM_W = 4.8;      // mm stem width (x)
BTN_W = 14;        // mm cap width (x)
BTN_T = 3.2;       // mm cap thickness
LIFT = 5;          // mm lid lift at POSE 1
PIN_D = 1.6;       // mm housing locating pin diameter (chosen)
CLR = 0.20;        // mm clearance per face, UNVERIFIED
FLEX = 0.7;        // POSE where the press ends and the lift starts
FACETS = 48;       // facets per circle
PART = "all";      // base | lid | housing | button | all | none
POSE = 0;          // 0 latched; FLEX pressed, both teeth clear; 1 lid lifted LIFT
EPS = 0.01;        // mm cut overshoot

function bisect(f, lo, hi, n=40) = n == 0 ? (lo + hi) / 2 :
    let(m = (lo + hi) / 2) f(m) < 0 ? bisect(f, m, hi, n - 1) : bisect(f, lo, m, n - 1);
function shoelace(p) = abs(sum([for (i = [0:len(p) - 1]) let(a = p[i], b = p[(i + 1) % len(p)]) a[0]*b[1] - b[0]*a[1]])) / 2;
function sum(v) = len(v) == 0 ? 0 : v[0] + sum([for (i = [1:1:len(v) - 1]) v[i]]);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module twin_hook_spreader(w=W, d=D, hb=HB, wall=WALL, lid_t=LID_T, xw=XW, ov=OV, arm_t=ARM_T, hk_y=HK_Y,
        hk_t=HK_T, ch=CH, wedge=WEDGE, w_bot=W_BOT, w_y=W_Y, w_y0=W_Y0, travel=TRAVEL, stem_w=STEM_W,
        btn_w=BTN_W, btn_t=BTN_T, lift_max=LIFT, pin_d=PIN_D, clr=CLR, flex=FLEX, PART=PART, POSE=POSE,
        EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    k = tan(wedge);
    wb2 = w_bot / 2;
    zl = hb + c;                                    // lid underside, CLR over the base walls
    lt = zl + lid_t;                                // lid top
    zr = wall;                                      // hook root (floor top); hooks turn about (xr, zr)
    ztb = lt + c;  ztt = ztb + hk_t;  ztc = ztt - ch;
    xa = xw + c;  xr = xa + arm_t;  xt = xw - ov;
    rot = function(p, a) [xr + (p[0] - xr)*cos(a) + (p[1] - zr)*sin(a), zr - (p[0] - xr)*sin(a) + (p[1] - zr)*cos(a)];
    z0c = ztc - (xt - wb2) / k;                     // tip height whose face passes through the tip corner
    dz = c / sin(wedge);                            // lift that holds the face CLR off that corner
    z0 = z0c + dz;                                  // drawn wedge tip at rest
    // The angle a press forces: the tip corner rides the face's CLR offset (virtual tip z0c - press).
    angle = function(press) bisect(function(a) let(q = rot([xt, ztc], a)) q[0] - wb2 - (q[1] - z0c + press)*k, 0, 30);
    clamp = function(x) max(0, min(1, x));
    press = travel * clamp(POSE / flex);
    lift = lift_max * clamp((POSE - flex) / (1 - flex));
    th = press == 0 ? 0 : angle(press);
    th_full = angle(travel);
    th_rel = bisect(function(a) rot([xt, ztb], a)[0] - xa, 0, 30);   // bottom inner corner past the land edge + CLR
    q_rel = rot([xt, ztc], th_rel);
    press_rel = (q_rel[0] - wb2) / k - (q_rel[1] - z0c);
    zc_full = rot([xt, ztc], th_full)[1];
    z_top = zc_full + 2 + travel;                   // wedge top at rest: 2 mm over the corner at full press
    w_h = z_top - z0;
    wt2 = wb2 + w_h * k;
    roof_z = z_top + c + 0.8;
    h = roof_z + wall;                              // housing top
    xwo = xr + (ztt - zr)*sin(th_full) + c + 1;     // window outer edge
    xhi = xwo + 1;  xho = xhi + wall;               // housing end walls
    px = wb2 + (lt - (z0 - travel))*k + c;          // port: the wedge's width at the lid top at full press, plus CLR
    ps = stem_w / 2 + c;
    yw1 = w_y0 + w_y;
    pin_x = xhi + wall / 2;  pin_l = lid_t - 0.4;  pin_y = d / 2;
    eps_root = 1.5 * arm_t * (ov + c) / pow(ztb - zr, 2);            // cantilever root strain at release, estimate
    assert(POSE >= 0 && POSE <= 1);
    assert(press_rel < travel, "the teeth never clear the lands at full stroke");
    assert(px < xt + 0.5 && px < xw - 1.2, "port leaves the tooth under 1.2 mm of land");
    assert(xt + ch > xw, "the closing land edge misses the lead-in ramp");
    assert(roof_z > rot([xt + ch, ztt], th_full)[1] + c, "hook top hits the housing roof");
    assert(xho < w / 2 && pin_x + pin_d / 2 + c < w / 2 - 0.8, "housing runs off the lid");
    assert(wt2 < xhi - c, "wedge wider than the housing");
    assert(w_y0 - c >= 1.2 && yw1 <= hk_y, "wedge not over the hooks or the port's front strip under 1.2 mm");

    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module box(x0, x1, y0, y1, z0, z1) translate([x0, y0, z0]) cube([x1 - x0, y1 - y0, z1 - z0]);
    hook_pts = [[xr, zr - 1], [xr, ztt], [xt + ch, ztt], [xt, ztc], [xt, ztb], [xa, ztb], [xa, zr - 1]];
    module hook(a) xz(0, hk_y) polygon([for (p = hook_pts) rot(p, a)]);
    module base() union() {
        box(-w / 2, w / 2, 0, d, 0, wall);
        for (s = [-1, 1]) mirror([s < 0 ? 1 : 0, 0, 0]) {
            box(w / 2 - wall, w / 2, 0, d, 0, hb);
            hook(th);
        }
    }
    module lid() translate([0, 0, lift]) difference() {
        box(-w / 2, w / 2, 0, d, zl, lt);
        for (s = [-1, 1]) mirror([s < 0 ? 1 : 0, 0, 0]) {
            box(xw, xwo, -1, hk_y + c, zl - 1, lt + 1);                          // window, a notch at the front
            translate([pin_x, pin_y, zl - 1]) cylinder(d=pin_d + 2*c, h=lid_t + 2);
        }
        box(-px, px, w_y0 - c, yw1 + c, zl - 1, lt + 1);                          // wedge port
    }
    module housing() translate([0, 0, lift]) union() {
        difference() {
            box(-xho, xho, 0, d, roof_z, h);
            box(-ps, ps, -1, yw1 + c, roof_z - 1, h + 1);                          // stem slot, open at the front
        }
        box(-xho, xho, d - wall, d, lt + c, h);                                   // back wall
        for (s = [-1, 1]) mirror([s < 0 ? 1 : 0, 0, 0]) {
            box(xhi, xho, 0, d, lt + c, h);
            translate([pin_x, pin_y, lt + c - pin_l]) cylinder(d=pin_d, h=pin_l + 0.5);
        }
    }
    z_tip = z0 - press + lift;
    z_cap = h + c + travel - press + lift;
    btn_pts = [[-wb2, 0], [wb2, 0], [wt2, w_h], [stem_w / 2, w_h], [stem_w / 2, z_cap - z_tip],
        [btn_w / 2, z_cap - z_tip], [btn_w / 2, z_cap - z_tip + btn_t], [-btn_w / 2, z_cap - z_tip + btn_t],
        [-btn_w / 2, z_cap - z_tip], [-stem_w / 2, z_cap - z_tip], [-stem_w / 2, w_h], [-wt2, w_h]];
    module button() translate([0, 0, z_tip]) xz(w_y0, yw1) polygon(btn_pts);

    if (PART == "base" || PART == "all") base();
    if (PART == "lid" || PART == "all") lid();
    if (PART == "housing" || PART == "all") housing();
    if (PART == "button" || PART == "all") button();

    // Analytic volumes at rest, by hand: boxes less their cuts, polygons by the shoelace formula, true circles.
    hook_a = shoelace([for (p = hook_pts) [p[0], max(p[1], zr)]]);
    v_base = w*d*wall + 2*wall*d*(hb - wall) + 2*hk_y*hook_a;
    v_lid = lid_t*(w*d - 2*(xwo - xw)*(hk_y + c) - 2*px*(w_y + 2*c) - 2*PI*pow(pin_d/2 + c, 2));
    v_housing = wall*(2*xho*d - 2*ps*(yw1 + c)) + (roof_z - lt - c)*(2*wall*d + 2*xhi*wall)
        + 2*PI*pow(pin_d/2, 2)*pin_l;
    v_button = w_y * shoelace([for (p = btn_pts) [p[0], p[1] + 0]]);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"base\",\"lid\",\"housing\",\"button\"],",
        "\"bear\":[[\"base\",\"lid\"],[\"button\",\"base\"],[\"button\",\"housing\"],[\"housing\",\"lid\"]],",
        "\"moves\":[\"button\",\"base\",\"lid\",\"housing\"],\"stays\":[\"base\",\"lid\",\"housing\"],",
        "\"motion_windows\":{\"base_moves\":[0,", flex, "],\"base_stays\":[[", flex, ",1]],",
        "\"lid_moves\":[", flex, ",1],\"lid_stays\":[[0,", flex, "]],",
        "\"housing_moves\":[", flex, ",1],\"housing_stays\":[[0,", flex, "]]},",
        "\"print\":{\"base\":\"+y\",\"lid\":\"+z\",\"housing\":\"-z\",\"button\":\"+y\"},\"bought\":[],",
        "\"clr\":", c, ",\"analytic\":{\"base\":", v_base, ",\"lid\":", v_lid, ",\"housing\":", v_housing,
        ",\"button\":", v_button, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " tooth_over_land=", xw - max(xt, px), " land=", xw - px,
        " port_half=", px, " release_stroke=", press_rel, " release_stroke_from_contact=", press_rel + dz,
        " release_pose=", flex * press_rel / travel, " travel=", travel, " release_deg=", th_rel,
        " full_spread_deg=", th_full, " spread_deg=", th, " press=", press, " lift=", lift,
        " release_L=release_R=", press_rel, " root_strain_est=", eps_root, " window=", xw, "..", xwo,
        " housing_inner=", xhi, " wedge_top=", 2*wt2, " click_at=0 fit_verified=0 force=unknown"));
}
twin_hook_spreader(EMIT=true);
