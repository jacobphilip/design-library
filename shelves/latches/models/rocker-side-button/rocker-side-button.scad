// L1-10 see-saw / rocker side button (side-click pen); a chosen coupon, not client dimensions. mm. 2026-10-20.
// Four prints: two housing shells split at Y=0, the rocker (pad, beam, hook, trunnion hub, one body), the
// notched keeper stem; bought: one helical compression spring (DIN EN 13906-1), OD 2.6, free length 16.
// Load -Z on the stem: notch ceiling -> hook top -> trunnion hub -> lower arcs of the cheek bearings -> shells.
// That load urges release; only spring preload resists it. Holding force, spring rate: unknown, as the page says.
// Every dimension is web/model.js's P and derive(), 2026-10-20. No library. MEASURED: nothing.
// CHOSEN: hub keel (a 41.8 deg teardrop under the trunnions, so the rocker prints hook down) and the cheek cutout
// that clears its swept arc; pad underside chamfer; square spring socket on the end wall; two shell pegs;
// lands and notch ceiling CLR above the hook top; cheeks closed (the page's side window was a teaching view).
// CLR 0.20 per face is UNVERIFIED (bore, bearings, lands, notch, pegs). Shells meet face to face at Y=0.
// Assembly: shell_b cheek down; rocker trunnion into its bearing; stem into the half-bore over the hook; spring
// into the socket against the pad; shell_a on, pegs home; clamp or bond with CA (not drawn) for the test.
// POSE 0 holding; 0..1 presses the pad ANGLE; the stem stays until the hook clears, then drops WITHDRAW.
// Print (PETG): shells on their outer cheeks, cavity up (shell_a +y, shell_b -y): every face is a wall.
// Rocker hook down (+z): keel and chamfer stay under 45 deg; stem on its broad face. Watch elephant foot
// on the hook and bearing holes. The spring is 6:1 slender; the socket only locates its seat end.
ANGLE = 24;          // deg rocker travel about the trunnions at POSE 1
WIDTH = 6;           // mm rocker and hook width (y)
ARM = 10;            // mm pivot to the hook top
PIVOT = 20;          // mm pivot height above the housing underside
PIN = 2;             // mm trunnion radius
PIN_LENGTH = 3;      // mm trunnion length past the cavity, through each cheek
WALL = 3;            // mm cheek, roof and end wall thickness
REACH = 6;           // mm hook tip, from the pivot (x)
HOOK = 3;            // mm hook depth (z)
PAD = 7;             // mm beam above the pivot to the pad, and pad height
PAD_OUT = 4;         // mm pad depth outside the beam axis (-x)
BEAM = 3;            // mm rocker beam thickness (x)
KEEPER_X = 4;        // mm stem notch face, from the pivot (x)
SHOULDER = 6;        // mm stem depth (x)
STEM = 3;            // mm stem web left beside the notch (x)
STEM_WIDTH = 4;      // mm stem thickness (y)
STEM_LOW = -8;       // mm stem bottom at rest
STEM_HIGH = 24;      // mm stem top at rest
NOTCH_LOW = 4;       // mm notch floor
GUIDE_LOW = 3;       // mm floor top, the bore's lower -x guide
WINDOW_TOP = 14;     // mm hook window top; upper bore guides start here
GUIDE_TOP = 17;      // mm upper -x guide and land top
GUIDE_WALL = 1.5;    // mm upper -x guide wall thickness
SPRING_R = 1.3;      // mm spring outer radius
SPRING_FREE = 16;    // mm spring free length
SEAT = 14;           // mm end wall inner face, the spring seat (x)
WITHDRAW = 15;       // mm stem drop at POSE 1
KEEL = 1.5;          // keel tip depth, in trunnion radii (chosen; 1.5 gives 41.8 deg flanks)
KEEL_RELIEF = 0.3;   // mm extra cutout below the swept keel tip, so the tip never bears (chosen)
PAD_FACE = 4;        // mm pad -x thumb face height above the chamfer (chosen)
SOCKET = 1.5;        // mm spring socket depth from the seat (chosen)
SOCKET_WALL = 1;     // mm spring socket wall above and below the spring (chosen)
PEG_R = 1.25;        // mm shell alignment peg radius (chosen)
PEG_L = 3;           // mm peg length into shell_b (chosen)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought spring envelope setback at its seats
PART = "all";        // shell_a | shell_b | rocker | stem | spring | all | none
POSE = 0;            // 0 holding, 1 pad pressed ANGLE and stem withdrawn
$fn = 48;

// Composition API: explicit arguments; every derived value is local.
module rocker_side_button(angle=ANGLE, width=WIDTH, arm=ARM, pivot=PIVOT, pin=PIN, pin_length=PIN_LENGTH,
        wall=WALL, reach=REACH, hook=HOOK, pad=PAD, pad_out=PAD_OUT, beam=BEAM, keeper_x=KEEPER_X,
        shoulder=SHOULDER, stem=STEM, stem_width=STEM_WIDTH, stem_low=STEM_LOW, stem_high=STEM_HIGH,
        notch_low=NOTCH_LOW, guide_low=GUIDE_LOW, window_top=WINDOW_TOP, guide_top=GUIDE_TOP,
        guide_wall=GUIDE_WALL, spring_r=SPRING_R, spring_free=SPRING_FREE, seat=SEAT, withdraw=WITHDRAW,
        keel=KEEL, keel_relief=KEEL_RELIEF, pad_face=PAD_FACE, socket=SOCKET, socket_wall=SOCKET_WALL,
        peg_r=PEG_R, peg_l=PEG_L, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    // The page's threshold(): the stroke fraction at which the hook tip's top corner reaches x.
    threshold = function(x) (acos(x / sqrt(reach * reach + arm * arm)) - atan2(arm, reach)) / angle;
    overlap_at = threshold(keeper_x);
    clear_at = threshold(keeper_x - c);
    theta = angle * POSE;
    drop = withdraw * clamp((POSE - clear_at) / (1 - clear_at));
    tip_x = function(t) reach * cos(t) - arm * sin(t);
    overlap = tip_x(theta) - keeper_x;
    end_margin = keeper_x - tip_x(angle);
    bore_l = keeper_x - c;
    bore_r = keeper_x + shoulder + c;
    bore_y = stem_width / 2 + c;
    cav_y = width / 2 + c;
    land_z = pivot - arm + c;                          // land and notch ceiling, CLR over the hook top
    roof = pivot + sqrt(4 * pad * pad + pad_out * pad_out) + c;
    top = roof + wall;
    x0 = -pad_out;
    x1 = seat + wall;
    y_pin = cav_y + pin_length;                        // trunnion ends, flush with the cheeks' outer faces
    zs = pivot + 1.5 * pad;                            // spring axis
    sr = spring_r - draw_clr;                          // spring envelope radius
    s0 = (1.5 * pad + sr) * tan(theta) + draw_clr;     // spring end on the tilted pad face
    s1 = seat - draw_clr;
    sock = spring_r + c;                               // socket half-width
    peg_x = (bore_r + x1) / 2;
    peg_z = [stem_high / 4, 3 * stem_high / 4];
    assert(POSE >= 0 && POSE <= 1);
    assert(overlap_at > 0 && clear_at < 1, "the hook never holds, or never clears");
    assert(end_margin > c, "the pressed hook does not clear the stem");
    assert(bore_r + peg_r + c + 1 <= peg_x && peg_x + peg_r + c + 1 <= x1, "pegs too close to the bore or end");
    assert(1.5 * pad - sr > pad && (1.5 * pad + sr) / cos(angle) < 2 * pad, "spring misses the pad face");

    // XZ section extruded over y0..y1; the 2D y is the model's z.
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module box(xa, xb, ya, yb, za, zb) translate([xa, ya, za]) cube([xb - xa, yb - ya, zb - za]);
    // Trunnion hub: a circle with a keel pointing -z, in the rocker's frame about the pivot.
    // Its flanks are tangent to the circle, so the tip is a true edge, not a flat that would print as a ledge.
    module teardrop(r, d) let(a = acos(r / d)) union() {
        circle(r = r, $fn = FACETS);
        polygon([[0, 0], [-r * sin(a), -r * cos(a)], [0, -d], [r * sin(a), -r * cos(a)]]);
    }
    module rocker_profile() polygon([[-beam / 2, -arm - hook], [reach, -arm - hook], [reach, -arm],
        [beam / 2, -arm], [beam / 2, pad], [0, pad], [0, 2 * pad], [-pad_out, 2 * pad],
        [-pad_out, 2 * pad - pad_face], [-beam / 2, pad]]);
    module rocker() translate([0, 0, pivot]) rotate([0, theta, 0]) union() {
        xz(-width / 2, width / 2) rocker_profile();
        xz(-y_pin, y_pin) teardrop(pin, keel * pin);
    }
    // The bearing: the hub's swept area, CLR out, with the keel tip relieved; through the cheek.
    module bearing_cut() translate([0, pivot]) for (i = [0 : 11]) hull()
        for (t = [-2 + i * (angle + 4) / 12, -2 + (i + 1) * (angle + 4) / 12]) rotate(-t)
            teardrop(pin + c, keel * pin + c + keel_relief);
    module stem_part() translate([0, 0, -drop]) xz(-stem_width / 2, stem_width / 2) polygon([
        [keeper_x, stem_low], [keeper_x + shoulder, stem_low], [keeper_x + shoulder, stem_high],
        [keeper_x, stem_high], [keeper_x, land_z], [keeper_x + shoulder - stem, land_z],
        [keeper_x + shoulder - stem, notch_low], [keeper_x, notch_low]]);
    // One half housing on the +y side; shell_a is its mirror with pegs, shell_b carries the peg holes.
    yb = cav_y + 0.5;                                  // inner boxes run 0.5 into the cheek
    module half(holes) difference() {
        union() {
            box(x0, x1, cav_y, cav_y + wall, 0, top);                                   // cheek
            box(seat, x1, 0, yb, 0, top);                                                // end wall
            box(x0, seat, 0, yb, roof, top);                                             // roof
            box(x0, bore_l, 0, yb, 0, guide_low);                                        // floor, low guide
            box(bore_r, seat, 0, yb, 0, stem_high + c);                                  // +x bore wall
            box(bore_l - guide_wall, bore_l, 0, yb, window_top, guide_top);              // upper -x guide
            box(bore_l, bore_r, bore_y, yb, 0, notch_low);                               // bore cheeks
            box(bore_l, bore_r, bore_y, yb, window_top, stem_high + c);
            box(keeper_x, reach, bore_y, yb, land_z, guide_top);                         // hook rest lands
            difference() {                                                               // spring socket
                box(seat - socket, seat, 0, yb, zs - sock - socket_wall, zs + sock + socket_wall);
                box(seat - socket - 1, seat + 0.01, -1, sock, zs - sock, zs + sock);
            }
        }
        xz(cav_y - 1, cav_y + wall + 1) bearing_cut();
        if (holes) for (z = peg_z) translate([peg_x, -0.01, z]) rotate([-90, 0, 0])
            cylinder(r = peg_r + c, h = peg_l + c + 0.01, $fn = FACETS);
    }
    module shell_a() union() {
        mirror([0, 1, 0]) half(false);
        for (z = peg_z) translate([peg_x, -0.5, z]) rotate([-90, 0, 0]) cylinder(r = peg_r, h = peg_l + 0.5, $fn = FACETS);
    }
    module shell_b() half(true);
    // Bought: helical compression spring envelope, seat end DRAW_CLR off the socket floor.
    module spring() translate([s0, 0, zs]) rotate([0, 90, 0]) rotate([0, 0, 180 / FACETS])
        cylinder(r = sr, h = s1 - s0, $fn = FACETS);

    if (PART == "shell_a" || PART == "all") shell_a();
    if (PART == "shell_b" || PART == "all") shell_b();
    if (PART == "rocker" || PART == "all") rocker();
    if (PART == "stem" || PART == "all") stem_part();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"shell_a\",\"shell_b\",\"rocker\",\"stem\",\"spring\"],",
        "\"bear\":[[\"shell_a\",\"shell_b\"],[\"rocker\",\"shell_a\"],[\"rocker\",\"shell_b\"],[\"rocker\",\"stem\"],",
        "[\"stem\",\"shell_a\"],[\"stem\",\"shell_b\"],[\"spring\",\"rocker\"],[\"spring\",\"shell_a\"],[\"spring\",\"shell_b\"]],",
        "\"moves\":[\"rocker\",\"stem\",\"spring\"],\"stays\":[\"shell_a\",\"shell_b\",\"stem\"],",
        "\"motion_windows\":{\"stem_moves\":[", clear_at, ",1],\"stem_stays\":[[0,", clear_at, "]]},",
        "\"clr\":", c, ",\"print\":{\"shell_a\":\"+y\",\"shell_b\":\"-y\",\"rocker\":\"+z\",\"stem\":\"+y\"},",
        "\"bought\":[\"spring\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " theta_deg=", theta, " overlap_rest=", reach - keeper_x,
        " overlap=", overlap, " overlap_at=", overlap_at, " clear_at=", clear_at, " click_at=0",
        " false_click=", overlap_at <= 0 ? 1 : 0, " release_margin=", end_margin, " drop=", drop,
        " bore=", bore_r - bore_l, "x", 2 * bore_y, " stem=", shoulder, "x", stem_width,
        " bearing_r=", pin + c, " trunnion_r=", pin, " keel_tip=", keel * pin,
        " spring_length=", s1 - s0, " spring_rest=", s1 - draw_clr, " spring_free=", spring_free,
        " spring_deflection=", spring_free - (s1 - s0 + 2 * draw_clr), " socket=", 2 * sock, "x", socket,
        " housing=", x1 - x0, "x", 2 * (cav_y + wall), "x", top,
        " fit_verified=0 force_modelled=0"));
}
rocker_side_button(EMIT=true, FACETS=$fn);
