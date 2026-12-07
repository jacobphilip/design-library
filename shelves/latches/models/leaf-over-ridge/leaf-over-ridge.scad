// L5-05 leaf over a ridge, rotary click dial (speed dial / oven knob) — SOLID-SPEC. mm. 2026-10-20. No library.
// Four mouldings (frame: plate, collar, axle post, clamp block; ring: ridged OD, two drive pins; knob with pointer;
// pad) and two bought parts (spring-steel leaf, clamp screw). Load: leaf preload pushes the pad -X into a ring
// valley; turning the knob drives a ridge flank into the pad's contact face (-X) and lifts the leaf; torque passes
// knob holes -> ring pins. The ring rides on the collar top, the leaf root bears on the clamp block's -X face.
// Geometry and defaults are web/model.js's P, derive() and pieces(), 2026-10-18. Departures, chosen here: the
// grade counts 3 prints, but the page's pad is needed (a flat leaf would hit the next ridges), so it is a 4th,
// heat-staked to the leaf by its peg; ridges symmetric about the crest; pad CLR off the valley (page adds 0.15);
// collar under the ring, pins coupling knob to ring, pointer ends inside the knob (page's overhung 4 mm);
// leaf 0.3 thick (0.5 took ~9.6 N to lift 3.8 mm, ~0.7 N.m at the knob: no light click), M3 tapped in a Ø2.5 pilot.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (bore/post, ring/collar, pins/holes, pad/valley, peg/leaf hole).
// The leaf swings rigidly about its clamp edge (a CHORD, as the page draws it); swing solved so the pad face stays
// CLR off every ring vertex. Drawn unpreloaded; pre-bend the strip ~0.5 mm toward the ring before clamping. Click
// force and torque are cantilever estimates in DERIVED; fatigue and wear not modelled. Gravity holds the knob down.
// Print (PETG): frame, ring, knob flat (+z); the pilot is a teardrop. Pad on its contact face (+x), peg up:
// watch elephant foot there. Assembly: ring, knob, stake pad to leaf, screw the leaf to the clamp block.
N = 6;               // ridges = clicks per turn
R_RING = 18;         // mm ring OD between ridges (valley floor)
RIDGE_H = 3.5;       // mm ridge height above the valley floor
RIDGE_BASE = 7;      // mm ridge chord at its base
CREST_W = 3.2;       // mm ridge crest width
WHEEL_T = 6;         // mm ring thickness (z)
WHEEL_Z = 5;         // mm ring underside above the plate bottom
KNOB_R = 10;         // mm knob radius
KNOB_H = 6;          // mm knob height
AXLE_R = 3.2;        // mm axle post radius
AXLE_H = 18;         // mm axle post height above the plate
COLLAR_R = 5.7;      // mm collar radius under the ring (chosen)
PLATE_T = 3.2;       // mm frame plate thickness
PLATE_MARGIN = 3;    // mm plate margin around post and clamp block
PIN_D = 3;           // mm drive pin diameter (chosen)
PIN_R = 6.5;         // mm drive pin radius from the axis (chosen)
PIN_IN = 4;          // mm drive pin engagement into the knob (chosen)
POINTER = 2.4;       // mm pointer bar section
LEAF_T = 0.3;        // mm bought leaf thickness (chosen: EN 10132-4 C75S hardened strip; 0.5 clicks ~5x stiffer)
LEAF_W = 8;          // mm bought leaf width (z)
LEAF_Z = 4;          // mm leaf lower edge above the plate bottom
LEAF_TIP = 1;        // mm leaf past the pad's +Y side (chosen)
PAD_T = 5;           // mm pad standoff, contact face to leaf
PAD_W = 4;           // mm pad width along the leaf (y)
PEG_D = 2;           // mm pad stake peg diameter (chosen)
STAKE = 1;           // mm peg past the leaf, melted over to stake (chosen)
ROOT_Y = -32;        // mm clamp screw centre (y)
ANCHOR_L = 10;       // mm clamp block length (y)
ANCHOR_W = 6;        // mm clamp block depth (x)
ANCHOR_H = 10;       // mm clamp block height above the plate
LEAF_HOLE = 3.4;     // mm clearance hole in the leaf, ISO 273 medium
PILOT_D = 2.5;       // mm tapping pilot in the clamp block, for the M3 screw (chosen)
HEAD_D = 5.6;        // mm ISO 7045 M3 pan head diameter dk
HEAD_K = 2.4;        // mm ISO 7045 M3 pan head height k
SCREW_L = 6;         // mm screw length under the head (M3x6)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought leaf and screw drawn this far off their seats
PART = "all";        // frame | ring | knob | pad | leaf | screw | all | none
POSE = 0;            // 0 seated in a valley, 1 knob turned one ridge CCW into the next valley (the click)

$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module leaf_over_ridge(n=N, r_ring=R_RING, ridge_h=RIDGE_H, ridge_base=RIDGE_BASE, crest_w=CREST_W,
        wheel_t=WHEEL_T, wheel_z=WHEEL_Z, knob_r=KNOB_R, knob_h=KNOB_H, axle_r=AXLE_R, axle_h=AXLE_H,
        collar_r=COLLAR_R, plate_t=PLATE_T, plate_margin=PLATE_MARGIN, pin_d=PIN_D, pin_r=PIN_R, pin_in=PIN_IN,
        pointer=POINTER, leaf_t=LEAF_T, leaf_w=LEAF_W, leaf_z=LEAF_Z, leaf_tip=LEAF_TIP, pad_t=PAD_T,
        pad_w=PAD_W, peg_d=PEG_D, stake=STAKE, root_y=ROOT_Y, anchor_l=ANCHOR_L, anchor_w=ANCHOR_W,
        anchor_h=ANCHOR_H, leaf_hole=LEAF_HOLE, pilot_d=PILOT_D, head_d=HEAD_D, head_k=HEAD_K, screw_l=SCREW_L,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    dc = draw_clr;
    pitch = 360 / n;
    b = atan((ridge_base / 2) / r_ring);                 // deg, half the ridge base
    ca = atan((crest_w / 2) / (r_ring + ridge_h));       // deg, half the crest
    r2 = r_ring + ridge_h;
    NV = 24; NF = 8;                                     // valley and flank subdivisions (even NV)
    P = function(r, a) [r * cos(a), r * sin(a)];
    L = function(p, q, t) p + (q - p) * t;
    ring_pts = [for (k = [0:n - 1]) let(cr = k * pitch + pitch / 2) each concat(
        [for (i = [0:NV - 1]) P(r_ring, cr - pitch + b + (pitch - 2 * b) * i / NV)],     // valley, centre at k*pitch
        [for (j = [0:NF - 1]) L(P(r_ring, cr - b), P(r2, cr - ca), j / NF)],             // leading flank
        [P(r2, cr - ca), P(r2, cr + ca)],                                                // crest
        [for (j = [1:NF - 1]) L(P(r2, cr + ca), P(r_ring, cr + b), j / NF)])];          // trailing flank
    pad_in = r_ring + c;                                 // pad contact face, at rest
    lx0 = pad_in + pad_t + dc;                           // leaf inner face
    anchor_x = lx0 + leaf_t + dc;                        // clamp block's bearing face
    piv = [lx0 + leaf_t, root_y + anchor_l / 2];         // leaf bends about the clamp edge, outer corner
    zs = leaf_z + leaf_w / 2;                            // screw axis height
    zp = wheel_z + wheel_t / 2;                          // peg axis height
    F = pad_in - c - piv[0];
    win = pad_w / 2 + 1.5;
    rotp = function(p, a) [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
    // Swing (deg, clockwise about piv) that keeps every ring vertex near the pad CLR behind its contact face.
    swing_at = function(phi) max(0, max(concat([0], [for (q = ring_pts) let(w = rotp(q, phi), d = w - piv,
        rho = norm(d)) if (w[0] > 0 && abs(w[1]) <= win) acos(max(-1, min(1, F / rho))) - atan2(d[1], d[0])])));
    phi = pitch * POSE;
    sw = swing_at(phi);
    lift_at = function(a) let(v = rotp([pad_in, 0] - piv, -a) + piv) norm(v) - pad_in;
    sweep = [for (i = [0:60]) swing_at(pitch * i / 60)];
    sw_max = max(sweep);
    lift_max = lift_at(sw_max);
    lever = norm([pad_in + pad_t, 0] - piv);
    stress = 3 * 200000 * leaf_t * lift_max / (2 * lever * lever);    // MPa, cantilever, E 200 GPa assumed
    // Click effort, estimated: cantilever rate, the force at full lift, and an upper bound on the knob torque
    // (full-lift force on the flank at mid-flank radius, flank angle from tangent, friction mu 0.3 assumed).
    k_leaf = 3 * 200000 * (leaf_w * pow(leaf_t, 3) / 12) / pow(lever, 3);   // N/mm
    f_lift = k_leaf * lift_max;  f_pre = k_leaf * 0.5;                       // N
    fl_a = P(r_ring, -b);  fl_b = P(r2, -ca);  fl_m = (fl_a + fl_b) / 2;
    flank_deg = asin(abs((fl_b - fl_a) * fl_m) / (norm(fl_b - fl_a) * norm(fl_m)));
    torque = f_lift * tan(min(85, flank_deg + atan(0.3))) * norm(fl_m) / 1000;   // N.m
    valley_w = (pitch - 2 * b) * PI / 180 * r_ring;
    post_edge = axle_r + plate_margin;
    c_left = anchor_x - plate_margin; c_right = anchor_x + anchor_w + plate_margin;
    c_bot = root_y - anchor_l / 2 - plate_margin; c_top = root_y + anchor_l / 2 + plate_margin;
    frame_pts = [[-post_edge, post_edge], [-post_edge, -post_edge], [c_left, c_bot], [c_right, c_bot],
        [c_right, c_top], [post_edge, post_edge]];
    knob_z = wheel_z + wheel_t + c;
    y_tail = root_y - anchor_l / 2;
    y_tip = pad_w / 2 + leaf_tip;
    assert(POSE >= 0 && POSE <= 1);
    assert(pad_w < valley_w - 1, "pad wider than the valley: it never seats");
    assert(r2 < lx0 - 0.5, "ridges reach the leaf");
    assert(collar_r < post_edge && pin_r - pin_d / 2 > axle_r + c + 1 && pin_r + pin_d / 2 + c < knob_r - 1);
    assert(root_y + head_d / 2 < piv[1] - 1, "screw head under the free leaf");
    assert(sw_max < 15, "leaf cannot swing over the ridge");

    module swung() translate([piv[0], piv[1], 0]) rotate([0, 0, -sw]) translate([-piv[0], -piv[1], 0]) children();
    module xbore(d, x0, len, y, z) translate([x0, y, z]) rotate([0, 90, 0]) cylinder(d=d, h=len, $fn=32);

    module frame() difference() {
        union() {
            linear_extrude(plate_t) polygon(frame_pts);
            translate([0, 0, plate_t - 0.01]) cylinder(r=collar_r, h=wheel_z - c - plate_t + 0.01);
            translate([0, 0, plate_t - 0.01]) cylinder(r=axle_r, h=axle_h + 0.01);
            translate([anchor_x, y_tail, plate_t - 0.01]) cube([anchor_w, anchor_l, anchor_h + 0.01]);
        }
        // Tapping pilot along +X, teardrop roof up so the horizontal bore prints without a ledge.
        translate([anchor_x - 0.01, root_y, zs]) rotate([0, 90, 0]) linear_extrude(anchor_w + 0.02)
            hull() { circle(d=pilot_d, $fn=32); translate([-pilot_d / 2 * sqrt(2), 0]) square(0.01, center=true); }
    }
    module ring() rotate([0, 0, phi]) union() {
        translate([0, 0, wheel_z]) linear_extrude(wheel_t) difference() {
            polygon(ring_pts);
            circle(r=axle_r + c);
        }
        for (a = [90, 270]) translate([pin_r * cos(a), pin_r * sin(a), wheel_z + wheel_t - 0.01])
            cylinder(d=pin_d, h=c + pin_in + 0.01, $fn=32);
    }
    module knob() rotate([0, 0, phi]) union() {
        translate([0, 0, knob_z]) difference() {
            cylinder(r=knob_r, h=knob_h);
            translate([0, 0, -0.01]) cylinder(r=axle_r + c, h=knob_h + 0.02);
            for (a = [90, 270]) translate([pin_r * cos(a), pin_r * sin(a), -0.01])
                cylinder(d=pin_d + 2 * c, h=knob_h + 0.02, $fn=32);
        }
        translate([axle_r + c + 0.5, -pointer / 2, knob_z + knob_h - 0.01])
            cube([knob_r - 1 - (axle_r + c + 0.5), pointer, pointer + 0.01]);
    }
    module pad() swung() union() {
        translate([pad_in, -pad_w / 2, wheel_z]) cube([pad_t, pad_w, wheel_t]);
        xbore(peg_d, pad_in + pad_t - 0.01, dc + leaf_t + stake + 0.01, 0, zp);
    }
    module leaf() union() {
        difference() {
            translate([lx0, y_tail, leaf_z]) cube([leaf_t, piv[1] - y_tail, leaf_w]);
            xbore(leaf_hole, lx0 - 0.01, leaf_t + 0.02, root_y, zs);
        }
        swung() difference() {
            translate([lx0, piv[1] - 1, leaf_z]) cube([leaf_t, y_tip - piv[1] + 1, leaf_w]);
            xbore(peg_d + 2 * c, lx0 - 0.01, leaf_t + 0.02, 0, zp);
        }
    }
    module screw() union() {   // ISO 7045 M3x6 pan head, the shank drawn as its core in the pilot
        xbore(head_d - 2 * dc, lx0 - dc - head_k, head_k, root_y, zs);
        xbore(pilot_d - 2 * dc, lx0 - dc - 0.01, screw_l + 0.01, root_y, zs);
    }
    if (PART == "frame" || PART == "all") frame();
    if (PART == "ring" || PART == "all") ring();
    if (PART == "knob" || PART == "all") knob();
    if (PART == "pad" || PART == "all") pad();
    if (PART == "leaf" || PART == "all") leaf();
    if (PART == "screw" || PART == "all") screw();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"frame\",\"ring\",\"knob\",\"pad\",\"leaf\",\"screw\"],",
        "\"bear\":[[\"frame\",\"ring\"],[\"ring\",\"knob\"],[\"pad\",\"ring\"],[\"pad\",\"leaf\"],[\"leaf\",\"frame\"],",
        "[\"screw\",\"leaf\"],[\"screw\",\"frame\"]],",
        "\"moves\":[\"ring\",\"knob\",\"pad\",\"leaf\"],\"stays\":[\"frame\",\"screw\"],",
        "\"print\":{\"frame\":\"+z\",\"ring\":\"+z\",\"knob\":\"+z\",\"pad\":\"+x\"},",
        "\"bought\":[\"leaf\",\"screw\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " clicks_per_turn=", n, " pitch_deg=", pitch,
        " valley_w=", valley_w, " pad_w=", pad_w, " crest_r=", r2, " leaf_inner_x=", lx0,
        " pivot=", piv, " swing_deg=", sw, " lift_now=", lift_at(sw), " swing_max_deg=", sw_max,
        " lift_max=", lift_max, " leaf_lever=", lever, " leaf_stress_est_MPa=", stress,
        " leaf_rate_N_per_mm=", k_leaf, " force_full_lift_N=", f_lift, " preload_N_at_0.5=", f_pre,
        " flank_deg_from_tangent=", flank_deg, " click_torque_max_est_Nm=", torque,
        " crest_from=", (pitch / 2 - b) / pitch, " crest_to=", (pitch / 2 + b) / pitch, " click_at=1",
        " pin_engagement=", pin_in, " fit_verified=0 force_estimated=1 preload_drawn=0"));
}
leaf_over_ridge(EMIT=true);
