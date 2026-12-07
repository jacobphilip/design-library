// C4-09 switch boot and captured lip. mm. One printed part: the panel plate and open bay.
// Load is splash, inward (-Z). The boot lip bears on the panel's top (+Z) face; the nut clamps
// that lip, and that face cuts the flange-to-hole path. The switch flange bears on the underside.
// No library: polygon() and cylinder() only. The page's nut is a plain ring; no thread is drawn.
// Geometry and Close windows are web/model.js. POSE 0 is captured and pressed (page Close = 1):
// 0-0.4 releases the press, 0.4-0.7 the lip recovers, 0.7-1 the nut lifts clear.
// MEASURED: nothing. Sizes are the page's coupon choices, not an APEM drawing. CLR 0.20 per face
// is UNVERIFIED. The 20 % lip squeeze, 4 mm press and 1.5 mm plunger travel are the page's trials.
// Bought envelopes: boot and nut (the switch boot), switch and plunger (the push switch). Each
// seating face is drawn DRAW_CLR under nominal. Splash only; squeeze and stroke are untested.
// Print PETG, 0.4 nozzle, sealing face down (-z). 1.8 mm wall = 4 x 0.45 roads. The skirt stands
// on the plate. Watch the bed-side hole edge: a burr there cuts the boot.
RADIUS = 18;         // mm panel plate radius, under the wall
WALL = 1.8;          // mm plate, skirt and switch-flange thickness (4 x 0.45 roads)
SWITCH_R = 5;        // mm bought switch body radius
PLUNGER_R = 3;       // mm bought plunger radius
DEPTH = 8;           // mm open bay, below the plate
GUIDE = 6;           // mm switch guide standing above the plate underside
LIP_IN = 8.5;        // mm boot lip inner radius, and the switch flange outer radius
LIP_OUT = 14;        // mm boot lip outer radius, free
NECK = 10;           // mm boot neck radius where it leaves the lip
LIP = 3;             // mm free lip thickness
SQUEEZE = 0.2;       // fraction of free lip thickness taken when the nut is home
BOOT_WALL = 1.5;     // mm bought boot wall
CROWN = 14;          // mm free crown height above the plate underside (z = 0)
PRESS = 4;           // mm crown comes down at full press
TRAVEL = 1.5;        // mm plunger comes down at full press
PLUNGER_TOP = 10;    // mm plunger top, free, above z = 0
PLUNGER_L = 8;       // mm plunger length
NUT_H = 2;           // mm capture-nut thickness
LIFT = 6;            // mm the nut sits above the free lip at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
PART = "all";        // panel | boot | nut | switch | plunger | all | none
POSE = 0;            // 0 captured and pressed; 1 nut lifted, lip free, crown up
FACETS = 64;

function _win(s, a, b) = max(0, min(1, (s - a) / (b - a)));
function _z(p, dz) = [p[0], p[1] + dz];
function _sum(v, i=0, a=0) = i >= len(v) ? a : _sum(v, i + 1, a + v[i]);
function _rev(q) = abs(PI/3*_sum([for (i = [0:len(q) - 1])
    let (a = q[i], b = q[(i + 1) % len(q)]) (b[1] - a[1])*(a[0]*a[0] + a[0]*b[0] + b[0]*b[0])]));

// The page's boot section, then DRAW_CLR off the panel, the nut and the plunger.
function _boot(lip_in, ro, neck, switch_r, plunger_r, boot_wall, wall, z, nut_h, cap, draw_clr) = let (
    n = [[lip_in, wall], [ro, wall], [ro, z], [neck, z],
         [neck - boot_wall, z + nut_h], [switch_r + boot_wall, cap - boot_wall],
         [plunger_r + boot_wall, cap], [0, cap], [0, cap - boot_wall],
         [plunger_r + boot_wall, cap - boot_wall], [switch_r, cap - 2*boot_wall],
         [neck - 2*boot_wall, z + nut_h], [lip_in, z]])
    [_z(n[0], draw_clr), _z(n[1], draw_clr), _z(n[2], -draw_clr), _z(n[3], -draw_clr),
     n[4], n[5], n[6], n[7], _z(n[8], draw_clr), _z(n[9], draw_clr), n[10], n[11], n[12]];

module switch_boot(radius=RADIUS, wall=WALL, switch_r=SWITCH_R, plunger_r=PLUNGER_R, depth=DEPTH,
        guide=GUIDE, lip_in=LIP_IN, lip_out=LIP_OUT, neck=NECK, lip=LIP, squeeze=SQUEEZE,
        boot_wall=BOOT_WALL, crown=CROWN, press=PRESS, travel=TRAVEL, plunger_top=PLUNGER_TOP,
        plunger_l=PLUNGER_L, nut_h=NUT_H, lift=LIFT, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    c = max(0.05, clr);
    s = 1 - POSE;                                    // the page's Close
    clamp = _win(s, 0.3, 0.6);
    press_t = _win(s, 0.6, 1);
    approach = _win(s, 0, 0.3);
    h = lip*(1 - squeeze*clamp);
    ro = sqrt(lip_in*lip_in + (lip_out*lip_out - lip_in*lip_in)*lip/h);
    cap = crown - press*press_t;
    top = plunger_top - travel*press_t;
    nut_z = wall + h + lift*(1 - approach);
    hole_r = switch_r + c;
    outer = radius + wall;
    bore_r = plunger_r + c;
    nut_ri = neck + c;
    nut_ro = radius - wall;
    q = _boot(lip_in, ro, neck, switch_r, plunger_r, boot_wall, wall, wall + h, nut_h, cap, draw_clr);
    // Flange top stops DRAW_CLR short of the plate underside. Guide top is z = guide.
    sw = [[0, -depth], [switch_r, -depth], [switch_r, -wall], [lip_in, -wall], [lip_in, -draw_clr],
          [switch_r, -draw_clr], [switch_r, guide], [bore_r, guide], [bore_r, -depth + wall],
          [0, -depth + wall]];
    pan = [[hole_r, 0], [hole_r, wall], [outer, wall], [outer, -depth], [radius, -depth], [radius, 0]];
    p_press = 0.4;                                   // POSE where the press is fully released
    p_free = 0.7;                                    // POSE where the lip is fully free
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 3*0.4, "plate under three 0.4 mm lines");
    assert(h > 2*draw_clr, "clamped lip thinner than the drawing gaps");
    assert(lip_in > hole_r, "lip falls into the switch hole");
    assert(ro < outer, "bulged lip overhangs the panel");
    assert(nut_ri < ro && nut_ro > nut_ri, "nut misses the lip");
    assert(radius > lip_in, "switch flange meets the bay skirt");
    assert(cap - boot_wall > wall + h + nut_h, "boot shoulder crosses the nut");
    assert(cap - 2*boot_wall > wall + h + nut_h, "boot inner wall crosses itself");
    assert(top - plunger_l > -depth + wall, "plunger hits the switch floor");

    module revolve(pts) intersection() { rotate_extrude(convexity=8, $fn=FACETS) polygon(pts); cube(1e4, center=true); }
    // a lone revolve exports open at the axis (nightly, manifold); intersecting it closes the poles
    if (PART == "panel" || PART == "all") revolve(pan);
    if (PART == "boot" || PART == "all") revolve(q);
    if (PART == "nut" || PART == "all") translate([0, 0, nut_z])
        revolve([[nut_ri, 0], [nut_ro, 0], [nut_ro, nut_h], [nut_ri, nut_h]]);
    if (PART == "switch" || PART == "all") revolve(sw);
    if (PART == "plunger" || PART == "all") translate([0, 0, top - plunger_l])
        cylinder(h=plunger_l, r=plunger_r, $fn=FACETS);

    v_panel = _rev(pan); v_boot = _rev(q); v_switch = _rev(sw);
    v_nut = PI*(nut_ro*nut_ro - nut_ri*nut_ri)*nut_h;
    v_plunger = PI*plunger_r*plunger_r*plunger_l;
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"panel\",\"boot\",\"nut\",\"switch\",\"plunger\"],",
        "\"bear\":[[\"boot\",\"panel\"],[\"boot\",\"nut\"],[\"boot\",\"plunger\"],[\"switch\",\"panel\"],[\"plunger\",\"switch\"]],",
        "\"moves\":[\"boot\",\"nut\",\"plunger\"],\"stays\":[\"panel\",\"switch\",\"boot\",\"nut\",\"plunger\"],",
        "\"motion_windows\":{\"boot_moves\":[0,", p_free, "],\"boot_stays\":[", p_free, ",1],",
        "\"nut_moves\":[", p_press, ",1],\"nut_stays\":[0,", p_press, "],",
        "\"plunger_moves\":[0,", p_press, "],\"plunger_stays\":[", p_press, ",1]},",
        "\"print\":{\"panel\":\"-z\"},\"bought\":[\"boot\",\"nut\",\"switch\",\"plunger\"],\"clr\":", c, ",",
        "\"analytic\":{\"panel\":", v_panel, ",\"boot\":", v_boot, ",\"nut\":", v_nut,
        ",\"switch\":", v_switch, ",\"plunger\":", v_plunger, "}}"));
    if (EMIT) echo("DERIVED", str("hole_d=", 2*hole_r, " panel_od=", 2*outer, " panel_t=", wall,
        " bay_id=", 2*radius, " bay_depth=", depth, " lip_h=", h, " lip_ro=", ro,
        " squeeze_pct=", 100*(1 - h/lip), " nut_land=", ro - nut_ri, " nut_z=", nut_z,
        " crown_gap=", cap - boot_wall - top, " drawn_gap=", draw_clr, " plunger_top=", top,
        " wall_roads_0.45=", wall/0.45, " fit_verified=0 compression_tested=0"));
}
switch_boot(EMIT=true);
