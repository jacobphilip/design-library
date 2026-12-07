// L1-01 push-push rotating cam (Parker Jotter / Bic Clic class), spring L6-01. mm, +z up, 2026-10-21. Enlarged coupon.
// Load at rest: spring -> rotor lug top -> sleeve seat (channel ceiling = deep stop, ramp notch = shallow catch) ->
// sleeve top -> housing cap underside; the spring's other end -> base -> BOSL2 thread flanks -> housing.
// Indexing (CHOSEN; the page prescribes rigid motion and omits its ramps): every cam face is a helix of RISE per
// 90 deg. The keyed plunger has four V teeth; a press pushes the two lugs MARGIN below the sleeve, its +x flanks turn
// them a quarter index; the release lands them on the sleeve ramp, which turns the rest of the index into a deep
// channel or a shallow notch, lifting the plunger on its next V. Proportions are web/model.js's (bore 5, cam 10,
// lugs 3..8, lane 32 deg, deep - shallow 6); RISE, LUG_W, MARGIN, the D-flat key, the V-key lugs, the base funnel stop
// and the thread are CHOSEN. Wraps BOSL2 threaded_rod. MEASURED: nothing; CLR 0.20 per face UNVERIFIED.
// Bought: helical compression spring (EN 13906-1), OD 7 x wire 0.6, drawn as an envelope; rate and solid length unknown.
// Assembly from below: plunger (shaft up through the D-hole), sleeve (top V-notches onto the cap lugs), rotor, spring
// over the stem, base screwed home. The output is the rotor's stem below the base: deep = in, shallow = out by DEEP.
// Print PETG, no supports: housing on its cap (-z); sleeve on its top rim (-z), ramps face up; rotor on its stem tip
// (+z), 50 deg cone, BRIM IT (~15 mm2 on the bed under 42 mm); plunger on its button (-z); base on its flange (+z).
// Watch ramp step edges, elephant foot on the D shaft, thread starts. POSE: 0 deep, ~0.4 shallow catch, 1 deep again.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
LANES = 2;            // deep channels (= shallow notches = lugs); index 360/(2*LANES) deg per click
LANE = 32;            // deg channel width, page lane
LUG_W = 24;           // deg lug width, chosen
RISE = 5;             // mm ramp rise per index, chosen
DEEP = 6;             // mm deep seat above shallow seat, page 18 - 12
MARGIN = 0.8;         // mm press below the sleeve's lowest point, chosen
LEAN = 1;             // deg lean on each step and channel wall, keeps every wall printable and monotonic
SLEEVE_RI = 5;        // mm sleeve bore radius, page
SLEEVE_RO = 10;       // mm sleeve outside radius, page camR
LUG_RI = 3;           // mm lug inner radius, page
LUG_RO = 8;           // mm lug outer radius and rotor disk radius, page
LUG_ROOM = 0.5;       // mm rotor disk below the sleeve at the deep stop, chosen
DISK_T = 1.5;         // mm rotor disk thickness, chosen
STEM_R = 2.2;         // mm output stem radius, page shaft
STEM_OUT = 1;         // mm stem tip below the base at the deep stop, chosen
CONE_K = 1.2;         // rise per mm of run on every printed cone (50 deg), chosen
PLUNGER_RI = 1.2;     // mm plunger tooth ring inner radius, chosen
TOOTH_T = 1.5;        // mm plunger ring above its tooth gullets, chosen
SHAFT_R = 3.5;        // mm plunger shaft (button) radius, chosen
FLAT = 2.6;           // mm D-flat key offset from the axis, chosen
TOP_GAP = 1;          // mm plunger collar under the cap at the deep stop, chosen
PROUD = 1.5;          // mm button above the cap at full press, chosen
CAP_T = 3;            // mm housing cap thickness, chosen
HOUSING_RO = 14;      // mm housing outside radius, chosen (page 12) for the thread wall
KEY_H = 2;            // mm cap V-lug depth into the sleeve top, chosen
KEY_HW = 1.7;         // mm cap V-lug half width at the cap, chosen
KEY_ANG = 45;         // deg cap V-lug angle (two, 180 apart)
SPRING_OD = 7;        // mm spring outside diameter, page springR 3.5
SPRING_WIRE = 0.6;    // mm spring wire, chosen
SPRING_MIN = 6;       // mm spring length at full press, chosen
FLOOR_Z = 1;          // mm spring pocket floor above the housing's bottom face
POCKET_R = 5;         // mm spring pocket radius in the base
FUNNEL_V = 0.35;      // mm rotor cone above the base funnel at full press (0.21 normal)
BASE_T = 3;           // mm base flange below the housing's bottom face
THREAD_ROOT = 11;     // mm thread minor radius, chosen
THREAD_DEPTH = 0.8;   // mm radial thread height, chosen
PITCH = 2;            // mm thread pitch, chosen
THREAD_L = 6;         // mm female thread length from the housing bottom, chosen
CLR = 0.20;           // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal on a face it seats on
PART = "all";         // housing | base | sleeve | rotor | plunger | spring | all | none
POSE = 0;             // 0 deep stop; 0-0.5 first press and release (shallow catch); 0.5-1 second (deep again)
$fn = 96;

// Wall band about z between radii r0 and r1; p = [[deg, z_bottom, z_top], ...] with deg increasing.
module band(r0, r1, p, closed) {
    n = len(p);
    pts = [for (q = p) let(c = cos(q[0]), s = sin(q[0])) each [[r0 * c, r0 * s, q[1]], [r1 * c, r1 * s, q[1]],
        [r1 * c, r1 * s, q[2]], [r0 * c, r0 * s, q[2]]]];
    faces = [for (i = [0:(closed ? n : n - 1) - 1]) let(a = 4 * i, b = 4 * ((i + 1) % n)) each [
        [a + 2, b + 2, b + 1, a + 1], [b + 3, a + 3, a, b], [a + 3, b + 3, b + 2], [a + 3, b + 2, a + 2],
        [a, a + 1, b + 1], [a, b + 1, b]],
        if (!closed) [3, 2, 1, 0], if (!closed) [4 * n - 4, 4 * n - 3, 4 * n - 2, 4 * n - 1]];
    polyhedron(pts, faces, convexity=10);
}
// Splits every segment of a key-point list into steps of at most `step` degrees.
function dens(k, step) = [for (i = [0:len(k) - 2]) let(a = k[i], b = k[i + 1],
    n = max(1, ceil((b[0] - a[0]) / step))) for (j = [0:n - 1]) a + (b - a) * j / n, k[len(k) - 1]];
// A 2D (tangential, z) section pushed radially from r0 to r1 along the ray at `ang`.
module radial(ang, r0, r1, pts) rotate([0, 0, ang]) translate([r0, 0, 0]) rotate([90, 0, 90])
    linear_extrude(r1 - r0) polygon(pts);
module lathe(pts) intersection() { rotate_extrude() polygon(pts); cube(1e4, center=true); }

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module push_push_rotating_cam(lanes=LANES, lane=LANE, lug_w=LUG_W, rise=RISE, deep=DEEP, margin=MARGIN, lean=LEAN,
        sleeve_ri=SLEEVE_RI, sleeve_ro=SLEEVE_RO, lug_ri=LUG_RI, lug_ro=LUG_RO, lug_room=LUG_ROOM, disk_t=DISK_T,
        stem_r=STEM_R, stem_out=STEM_OUT, cone_k=CONE_K, plunger_ri=PLUNGER_RI, tooth_t=TOOTH_T, shaft_r=SHAFT_R,
        flat=FLAT, top_gap=TOP_GAP, proud=PROUD, cap_t=CAP_T, housing_ro=HOUSING_RO, key_h=KEY_H, key_hw=KEY_HW,
        key_ang=KEY_ANG, spring_od=SPRING_OD, spring_wire=SPRING_WIRE, spring_min=SPRING_MIN, floor_z=FLOOR_Z,
        pocket_r=POCKET_R, funnel_v=FUNNEL_V, base_t=BASE_T, thread_root=THREAD_ROOT, thread_depth=THREAD_DEPTH,
        pitch=PITCH, thread_l=THREAD_L, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=96) {
    $fn = FACETS;
    c = max(0.05, clr);
    H = 360 / (2 * lanes);                 // deg per click; seats S_j = j*H, odd j a deep channel
    k = rise / H;                          // mm per deg on every helical face
    p = H / 4;                             // deg the press turns the lugs; plunger gullets at S_j + p
    ca = c / sleeve_ri * 180 / PI;         // deg: CLR at the sleeve bore, the tightest radius it guards
    lug_h = rise + deep + lug_room;        // lug tip above the rotor disk
    // Heights, built up from the spring pocket at full press.
    zc0_bot = floor_z + spring_min;                                        // rotor cone foot at full press
    zbot = zc0_bot + cone_k * (lug_ro - stem_r) + disk_t + lug_h;          // lug tip at full press
    zl = zbot + margin - k * lean;                                         // ramp origin; sleeve lowest zl + k*lean
    low = zl + k * lean;
    zt0 = zl + rise + deep - k * ca - c;                                   // lug tip at the deep stop (POSE 0)
    x0 = H - ca;                                                           // lug tip angle at POSE 0
    ring_top = low - c;                                                    // base ring under the sleeve
    zp_of = function(zt, off) zt + c - k * off;                            // plunger apex from the lug tip
    zp0 = zp_of(zt0, H / 4 - ca);
    bt0 = zp0 + rise / 2 + tooth_t;                                        // plunger ring top at the deep stop
    cap_u = bt0 + cone_k * (sleeve_ri - c - 0.02 - (flat + c)) + top_gap;  // cap underside
    zst = cap_u - c;                                                       // sleeve top
    cap_top = cap_u + cap_t;
    zp_min = zbot + c - k * (H / 4 - ca);
    btn = cap_top + proud - zp_min;                                        // button top above the apex
    housing_ri = sleeve_ro + c;
    ring_ri = lug_ro + c;
    spring_ri = spring_od / 2 - spring_wire;
    dims = [2 * thread_root, 2 * thread_root + thread_depth, 2 * (thread_root + thread_depth)];
    // Pose: two clicks, each press 0-.3, turn .3-.4, rise .4-.5, index .5-.8, channel rise .8-1.
    clamp = function(x) max(0, min(1, x));
    click = POSE < 0.5 ? 0 : 1;
    u = POSE < 0.5 ? 2 * POSE : 2 * POSE - 1;
    st = function(a, b) clamp((u - a) / (b - a));
    S = H + H * click;
    from_ch = click == 0;
    to_ch = click == 1;
    z_rest = zl + rise + (from_ch ? deep : 0) - k * ca - c;
    X = S - ca + (p + ca) * st(.3, .4) + (H - p - ca) * st(.5, .8);
    zt = u <= .3 ? z_rest + (zbot - z_rest) * st(0, .3)
        : u <= .4 ? zbot + k * (X - S + ca)
        : u <= .5 ? zbot + k * (p + ca) + (zl + k * p - c - zbot - k * (p + ca)) * st(.4, .5)
        : u <= .8 ? zl + k * (X - S) - c
        : zl + k * (H - ca) - c + (to_ch ? deep * st(.8, 1) : 0);
    A = S + 3 * H / 4;
    zp = u <= .3 ? zp_of(zt, H / 4 - ca) : u <= .4 ? zp_min : u <= .5 ? zp_of(zt, H / 2)
        : u <= .8 ? zp_of(zt, abs(A - X)) : zp_of(zt, H / 4 - ca);
    rot = X - x0;
    dz = zt - zt0;
    dzp = zp - zp0;
    assert(POSE >= 0 && POSE <= 1);
    assert(lug_w <= lane - 2 * ca - 2 * lean, "lug does not clear its channel");
    assert(p + lane + lean < H, "channel overlaps the landing ramp");
    assert(lug_w <= H && lug_ri < sleeve_ri - c && lug_ro < sleeve_ro);
    assert(zst - (zl + rise + deep) >= key_h + 2, "sleeve top too thin over the channels");
    assert(shaft_r > flat && shaft_r + c < sleeve_ri - c - 0.02, "plunger collar does not keep the plunger in");
    assert(spring_ri - draw_clr > stem_r + c && spring_od / 2 < pocket_r);
    assert(housing_ro - (thread_root + thread_depth + c) >= 1.6, "housing wall over the thread");
    assert(thread_root > sleeve_ro + c, "sleeve cannot pass the thread");

    // Sleeve: helical ramps up to each seat; deep channels are the ramp lifted DEEP over LANE deg.
    sleeve_key = [for (j = [0:2 * lanes - 1]) let(s = j * H, ch = j % 2 == 0) each concat(
        [[s + lean, low, zst]],
        ch ? [[s + H - lane - lean, zl + k * (H - lane - lean), zst], [s + H - lane, zl + k * (H - lane) + deep, zst],
              [s + H, zl + rise + deep, zst]]
           : [[s + H, zl + rise, zst]])];
    sleeve_p = let(d = dens(sleeve_key, 3)) d;
    key_s = key_h / key_hw;
    key_shift = c * sqrt(1 + key_s * key_s);
    module sleeve() difference() {
        band(sleeve_ri, sleeve_ro, sleeve_p, true);
        for (a = [key_ang, key_ang + 180]) let(ap = cap_u - key_h - key_shift, w = (zst + 1 - ap) / key_s)
            radial(a, sleeve_ri - 1, sleeve_ro + 1, [[-w, zst + 1], [w, zst + 1], [0, ap]]);
    }
    module housing() union() {
        difference() {
            lathe([[housing_ri, 0], [housing_ro, 0], [housing_ro, cap_top], [0, cap_top], [0, cap_u],
                   [housing_ri, cap_u]]);
            translate([0, 0, cap_u - 1]) intersection() {
                cylinder(r=shaft_r + c, h=cap_t + 2);
                translate([-housing_ro, -housing_ro, 0]) cube([housing_ro + flat + c, 2 * housing_ro, cap_t + 2]);
            }
            thread(true);
        }
        for (a = [key_ang, key_ang + 180])
            radial(a, sleeve_ri + 0.6, sleeve_ro - 0.4,
                [[-key_hw, cap_u + 0.5], [key_hw, cap_u + 0.5], [key_hw, cap_u], [0, cap_u - key_h], [-key_hw, cap_u]]);
    }
    // BOSL2 builds an internal mask half a pitch out of phase with the rod; 180 deg puts it back (filter-bowl C7-03).
    module thread(mask=false) translate([0, 0, -pitch]) rotate([0, 0, mask ? 180 : 0])
        threaded_rod(d=mask ? [for (d = dims) d + 2 * c] : dims, l=thread_l + pitch - (mask ? 0 : c), pitch=pitch,
            anchor=BOTTOM, internal=mask, blunt_start=false, bevel=false, $slop=0);
    funnel = function(r) zc0_bot + cone_k * (r - stem_r) - funnel_v;
    module base() difference() {
        union() {
            lathe([[0, -base_t], [housing_ro, -base_t], [housing_ro, -c], [sleeve_ro, -c], [sleeve_ro, ring_top],
                   [0, ring_top]]);
            thread();
        }
        lathe([[0, -base_t - 1], [stem_r + c, -base_t - 1], [stem_r + c, floor_z], [pocket_r, floor_z],
               [pocket_r, funnel(pocket_r)], [ring_ri, funnel(ring_ri)], [ring_ri, ring_top + 1], [0, ring_top + 1]]);
    }
    disk_top0 = zt0 - lug_h;
    zc00 = disk_top0 - disk_t - cone_k * (lug_ro - stem_r);
    lug_p = dens([[x0 - lug_w, disk_top0 - 0.3, zt0 - k * lug_w], [x0, disk_top0 - 0.3, zt0]], 2);
    module rotor() translate([0, 0, dz]) rotate([0, 0, rot]) union() {
        lathe([[0, -base_t - stem_out], [stem_r, -base_t - stem_out], [stem_r, zc00],
               [lug_ro, zc00 + cone_k * (lug_ro - stem_r)], [lug_ro, disk_top0], [0, disk_top0]]);
        for (i = [0:lanes - 1]) rotate([0, 0, i * 360 / lanes]) band(lug_ri, lug_ro - 0.01, lug_p, false);
    }
    // Plunger, modelled with its V-tooth apexes at z = 0: apexes at S_j + 3H/4, gullets at S_j + H/4.
    pr = sleeve_ri - c;
    bt = rise / 2 + tooth_t;
    plunger_p = let(d = dens([for (i = [0:2 * lanes]) each [[H / 4 + i * H, rise / 2, bt], if (i < 2 * lanes)
        [3 * H / 4 + i * H, 0, bt]]], 3)) [for (i = [0:len(d) - 2]) d[i]];
    module plunger() translate([0, 0, zp0 + dzp]) union() {
        band(plunger_ri, pr, plunger_p, true);
        lathe([[0, bt - 0.5], [pr - 0.02, bt - 0.5], [pr - 0.02, bt], [flat - 0.2, bt + cone_k * (pr - 0.02 - flat + 0.2)],
               [0, bt + cone_k * (pr - 0.02 - flat + 0.2)]]);
        intersection() {
            translate([0, 0, bt]) cylinder(r=shaft_r, h=btn - bt);
            translate([-shaft_r - 1, -shaft_r - 1, bt - 1]) cube([shaft_r + 1 + flat, 2 * shaft_r + 2, btn - bt + 2]);
        }
    }
    spring_top = zc00 + dz + cone_k * (spring_ri + draw_clr - stem_r) - draw_clr;
    module spring() translate([0, 0, floor_z + draw_clr])
        rotate_extrude() translate([spring_ri + draw_clr, 0])
            square([spring_od / 2 - spring_ri - 2 * draw_clr, spring_top - floor_z - draw_clr]);

    if (PART == "housing" || PART == "all") housing();
    if (PART == "base" || PART == "all") base();
    if (PART == "sleeve" || PART == "all") sleeve();
    if (PART == "rotor" || PART == "all") rotor();
    if (PART == "plunger" || PART == "all") plunger();
    if (PART == "spring" || PART == "all") spring();

    deep_len = zc00 + cone_k * (spring_ri - stem_r) - floor_z;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"base\",\"sleeve\",\"rotor\",\"plunger\",\"spring\"],",
        "\"bear\":[[\"rotor\",\"sleeve\"],[\"sleeve\",\"housing\"],[\"plunger\",\"rotor\"],[\"plunger\",\"housing\"],",
        "[\"base\",\"housing\"],[\"base\",\"sleeve\"],[\"spring\",\"base\"],[\"spring\",\"rotor\"]],",
        "\"moves\":[\"rotor\",\"plunger\",\"spring\"],\"stays\":[\"housing\",\"base\",\"sleeve\"],",
        // The spring envelope only shortens from POSE 0, so its surface stays inside its pose-0 tube; it is gated on
        // the two release strokes, where it lengthens from full press.
        "\"motion_windows\":{\"spring_moves\":[[0.15,0.5],[0.65,1]]},\"clr\":", c,
        ",\"print\":{\"housing\":\"-z\",\"base\":\"+z\",\"sleeve\":\"-z\",\"rotor\":\"+z\",\"plunger\":\"-z\"},",
        "\"bought\":[\"spring\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " index_deg=", H, " press_turn_deg=", p,
        " release_turn_deg=", H - p, " ramp_rise=", rise, " deep_minus_shallow=", deep,
        " press_from_deep=", zt0 - zbot, " press_from_shallow=", zt0 - deep - zbot, " press_margin=", margin,
        " landing_gap=", margin - k * (lean + ca), " lug_clear_in_lane_deg=", (lane - lug_w) / 2,
        " plunger_lift_deep_over_shallow=", deep, " button_proud_deep=", zp0 + btn - cap_top,
        " button_proud_shallow=", proud + zt0 - deep - zbot, " stem_out_deep=", stem_out, " stem_out_shallow=",
        stem_out + deep, " seat_at=[", 0.4, ",", 1, "] spring_len_deep=", deep_len, " spring_len_press=",
        deep_len - (zt0 - zbot), " sleeve_wall=", sleeve_ro - sleeve_ri, " housing_wall_thread=",
        housing_ro - thread_root - thread_depth - c, " overall=", zp0 + btn + base_t,
        " pose_rot_deg=", rot, " pose_dz=", dz, " fit_verified=0 force_modelled=0"));
}
push_push_rotating_cam(EMIT=true, FACETS=$fn);
