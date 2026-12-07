// L3-15 quarter-turn + ratchet fuel cap, a printed coupon (OE filler vocabulary, not a teardown). mm. 2026-10-20.
// Four prints: neck (pipe, two lug roofs, two lug stops, wide rim), plate (lugs, cone flange, ratchet, snap stem),
// pawl (keyed ring, flexure arm, head), cap (grip cup, pawl grooves, stem hole). Load +Z on the cap: its top face
// on the stem barb's underside, then lug TOPS on roof UNDERSIDES. -Z: cap top on the hub top, skirt on the rim. Turn: the
// pawl's ring tabs sit in the cap's grooves; its head drives the next tooth's steep beta face opening (silent)
// and climbs the alpha ramps tightening, once the lugs hit the stops (the click). Assembly: pawl up into the
// cap, tabs in the grooves; plate up into it, head in a tooth gap; the split stem snaps over the cap top.
// Dims are web/model.js P, 2026-10-18; tooth profile is its toothPts (no library has a ratchet; no BOSL2).
// My choices, not the page: rim flush with the roof tops and widened to the cap; lug stops; a flexure arm
// (the page's pawl is rigid and cannot click); cone flange, snap stem, ring, tabs, all sizes marked "mine".
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED; slip torque, click force, seal not modelled. BETA 100, not the
// page's 78: the drive face is undercut 10 deg, so opening drives at any friction; tightening, the head backs out of
// the undercut as it climbs (backout_ratio < 0.5, DERIVED). POSE 0 seated; to TURN_END turn TWIST open; then lift.
// Print (PETG): neck rim-down (-z), roofs and stops grow from the bed. Plate standing (+z) on its lugs; the
// flange underside is a CONE deg cone. Pawl flat (+z). Cap top-down (-z). Watch elephant foot on the rim, the
// lug tops and the pawl head (fitted faces); the stem snaps once, keep its prongs whole.
NECK_RO = 19;        // mm neck pipe outside radius
NECK_RI = 16.4;      // mm neck pipe inside radius
BORE = 12.2;         // mm roof inner radius
PIPE = 8;            // mm pipe below z 0
ROOF_SPAN = 68;      // deg each roof's arc
ROOF_T = 2.4;        // mm roof thickness
COLLAR_H = 3;        // mm rim collar depth below the rim, mine
LUG = 3.6;           // mm lug radial depth past the plate body
LUG_W = 9;           // mm lug width
LUG_H = 2.6;         // mm lug height
LUG_Z = 5.2;         // mm lug underside (plate bottom)
STOP_W = 3;          // mm lug stop tangential thickness, mine
STOP_X0 = 13;        // mm lug stop inner end (x, lug frame), mine
N_TOOTH = 8;         // ratchet teeth
T_RI = 8.2;          // mm tooth root radius (hub)
T_RO = 11.2;         // mm tooth outer radius
TIP = 0.8;           // mm tooth tip land
ALPHA = 34;          // deg ramp face, climbs and clicks tightening
BETA = 100;          // deg drive face, drives silently opening; > 90 is undercut (page 78; Jacob 2026-10-21)
PAWL_T = 3.2;        // mm pawl thickness (z)
ARM_RI = 12.6;       // mm flexure arm inner radius, mine
ARM_T = 1.4;         // mm flexure arm radial thickness, mine
ARM_SPAN = 110;      // deg arm, head middle to spoke, mine
RING_W = 1.3;        // mm pawl ring radial width, mine
SPOKE_W = 3;         // mm spoke width, mine
TAB = 1.2;           // mm tab radial depth past the ring, mine
TAB_W = 3;           // mm tab width, mine
CAP_RO = 22.2;       // mm cap outside radius
CAP_RI = 19.5;       // mm cap skirt inside radius
CAP_T = 2.4;         // mm cap top thickness
FLANGE_T = 1.2;      // mm plate flange thickness above its cone, mine
CONE = 50;           // deg plate flange underside from horizontal, mine (prints standing)
STEM_R = 3;          // mm snap stem radius, mine
BARB = 0.5;          // mm snap barb past the stem, mine
SLOT_W = 1.6;        // mm snap stem split, mine
MOAT_W = 1;          // mm relief round the stem, mine
MOAT_D = 6;          // mm relief depth below the hub top, mine
TWIST = 90;          // deg seated to lugs in the slots
LIFT = 14;           // mm lift at POSE 1
TURN_END = 0.62;     // POSE where the turn ends and the lift starts
CLR = 0.20;          // mm clearance per face, UNVERIFIED
SIDES = 96;          // facets per circle
PART = "all";        // neck | plate | pawl | cap | all | none
POSE = 0;            // 0 seated, TURN_END lugs in the slots, 1 lifted

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module fuel_cap_ratchet(neck_ro=NECK_RO, neck_ri=NECK_RI, bore=BORE, pipe=PIPE, roof_span=ROOF_SPAN,
        roof_t=ROOF_T, collar_h=COLLAR_H, lug=LUG, lug_w=LUG_W, lug_h=LUG_H, lug_z=LUG_Z, stop_w=STOP_W,
        stop_x0=STOP_X0, n_tooth=N_TOOTH, t_ri=T_RI, t_ro=T_RO, tip=TIP, alpha=ALPHA, beta=BETA,
        pawl_t=PAWL_T, arm_ri=ARM_RI, arm_t=ARM_T, arm_span=ARM_SPAN, ring_w=RING_W, spoke_w=SPOKE_W,
        tab=TAB, tab_w=TAB_W, cap_ro=CAP_RO, cap_ri=CAP_RI, cap_t=CAP_T, flange_t=FLANGE_T, cone=CONE,
        stem_r=STEM_R, barb=BARB, slot_w=SLOT_W, moat_w=MOAT_W, moat_d=MOAT_D, twist=TWIST, lift=LIFT,
        turn_end=TURN_END, clr=CLR, sides=SIDES, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    theta = twist * clamp(POSE / turn_end);                          // deg, opening (+z, counter-clockwise)
    up = lift * clamp((POSE - turn_end) / (1 - turn_end));           // mm
    roof_z = lug_z + lug_h + c;                                      // roof underside
    z_rim = roof_z + roof_t;                                         // neck rim = roof tops
    rb = bore - c;                                                   // plate body radius
    rf = cap_ri - c;                                                 // plate flange radius
    z0 = z_rim + c;                                                  // cone foot, above the roof tops
    cone_h = (rf - rb) * tan(cone);
    z_f = z0 + cone_h + flange_t;                                    // flange top
    z_t = z_f + c + pawl_t;                                          // hub, tooth and pawl tops
    z_ct = z_t + c + cap_t;                                          // cap top face
    z_h = z_ct + c;                                                  // barb underside
    ring_ro = cap_ri - c;
    ring_ri = ring_ro - ring_w;
    arm_ro = arm_ri + arm_t;
    // Tooth i, the page's toothPts, its root run 0.3 mm into the hub along both faces.
    yb = (t_ro - t_ri) / tan(beta);
    ya = (t_ro - t_ri) / tan(alpha);
    tip_r = sqrt(t_ro * t_ro + (yb + tip) * (yb + tip));
    function tooth(i) = let(a = (i + 0.5) * 360 / n_tooth,
        pts = [[t_ri - 0.3, -0.3 / tan(beta)], [t_ro, yb], [t_ro, yb + tip], [t_ri - 0.3, ya + 0.3 / tan(alpha)]])
        [for (p = pts) [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)]];
    // The head sits in the gap behind tooth 1 and drives its beta face; undercut, it fills under the tip to the root.
    phi_a = 0.5 * 360 / n_tooth + atan2(yb + tip, t_ro);             // tooth 0's tip, far corner
    phi_b = 1.5 * 360 / n_tooth + max(0, atan2(yb, t_ro));           // tooth 1's tip near corner, or its face root
    phi_m = (phi_a + phi_b) / 2;
    phi_s = phi_m + arm_span;                                        // spoke and first tab
    rise = tip_r - t_ri;                                             // head lift to clear a tip
    arm_l = arm_span * PI / 180 * (arm_ri + arm_t / 2);
    arm_strain = 1.5 * arm_t * rise / (arm_l * arm_l);
    snap_l = moat_d - 0.3 + c + cap_t + c;
    snap_squeeze = barb - c;                                         // per prong
    snap_strain = 1.5 * (stem_r - slot_w / 2) * snap_squeeze / (snap_l * snap_l);
    lug_half = atan((lug_w / 2) / (rb + lug));
    overlap_at = turn_end * (roof_span / 2 + lug_half) / twist;
    slot_gap = (twist - roof_span / 2 - lug_half) * PI / 180 * bore;  // lug edge to roof edge in the slot
    released = lug_z + up - z_rim;
    co = c / cos(180 / 48);                                          // offset circle circumscribes c
    assert(POSE >= 0 && POSE <= 1);
    assert(arm_ri - tip_r >= 1, "arm runs over the tooth tips");
    assert(arm_ro + rise < ring_ri - 0.3, "a lifted arm hits the pawl ring");
    assert(phi_s + 3 < 360 + phi_a, "arm laps round onto its own head");
    assert(slot_gap > c, "lugs do not clear the roofs in the slots");
    assert(beta <= 90 || tan(beta - 90) * tan(alpha) < 0.5, "undercut too deep: the head cannot back out to click");
    assert(stop_x0 < rb + lug - 1, "stop barely meets the lug");
    assert(stem_r + moat_w < t_ri - 1, "moat breaks into the teeth");
    assert(released > 0 || POSE < 1, "lugs still under the roofs at full lift");

    module ring(r0, r1, z0_, z1) rotate_extrude($fn=sides) polygon([[r0, z0_], [r1, z0_], [r1, z1], [r0, z1]]);
    module wedge(a0, a1, rad=4 * cap_ro) polygon(concat([[0, 0]],
        [for (i = [0:8]) let(a = a0 + (a1 - a0) * i / 8) rad / cos((a1 - a0) / 16) * [cos(a), sin(a)]]));
    module arc(r0, r1, a0, a1) let(n = max(4, ceil((a1 - a0) / 2))) polygon(concat(
        [for (i = [0:n]) r1 * [cos(a0 + (a1 - a0) * i / n), sin(a0 + (a1 - a0) * i / n)]],
        [for (i = [n:-1:0]) r0 * [cos(a0 + (a1 - a0) * i / n), sin(a0 + (a1 - a0) * i / n)]]));
    module ratchet2d() union() {
        circle(r=t_ri, $fn=sides);
        for (i = [0:n_tooth - 1]) polygon(tooth(i));
    }
    module lug_frame() for (a = [0, 180]) rotate([0, 0, a]) children();

    module neck() union() {
        ring(neck_ri, neck_ro, -pipe, z_rim);
        ring(neck_ro - 0.5, cap_ro, z_rim - collar_h, z_rim);
        lug_frame() {
            intersection() {
                ring(bore, neck_ri + 0.5, roof_z, z_rim);
                translate([0, 0, roof_z - 1]) linear_extrude(roof_t + 2) wedge(-roof_span / 2, roof_span / 2);
            }
            // Tightening stop: the lug's -y face lands here, c clear, at POSE 0.
            translate([stop_x0, -lug_w / 2 - c - stop_w, lug_z - 1])
                cube([neck_ri + 0.5 - stop_x0, stop_w, roof_z + 0.5 - (lug_z - 1)]);
        }
    }
    module plate() translate([0, 0, up]) rotate([0, 0, theta]) union() {
        difference() {
            union() {
                rotate_extrude($fn=sides) polygon([[0, lug_z], [rb, lug_z], [rb, z0], [rf, z0 + cone_h],
                    [rf, z_f], [0, z_f]]);
                lug_frame() translate([rb - 0.5, -lug_w / 2, lug_z]) cube([lug + 0.5, lug_w, lug_h]);
                translate([0, 0, z_f - 0.5]) linear_extrude(z_t - z_f + 0.5) ratchet2d();
            }
            translate([0, 0, z_t - moat_d]) cylinder(r=stem_r + moat_w, h=moat_d + 1, $fn=sides);
        }
        difference() {
            union() {
                translate([0, 0, z_t - moat_d - 0.5]) cylinder(r=stem_r, h=z_h - (z_t - moat_d - 0.5) + 0.3,
                    $fn=sides);
                translate([0, 0, z_h]) cylinder(r=stem_r + barb, h=0.8, $fn=sides);
                translate([0, 0, z_h + 0.8]) cylinder(r1=stem_r + barb, r2=stem_r - 0.4, h=1.0, $fn=sides);
            }
            translate([-slot_w / 2, -stem_r - 1, z_t - moat_d + 0.3]) cube([slot_w, 2 * stem_r + 2, z_h]);
        }
    }
    module pawl() translate([0, 0, up]) rotate([0, 0, theta]) translate([0, 0, z_f + c])
        linear_extrude(pawl_t) union() {
            difference() {
                intersection() { wedge(phi_a, phi_b); circle(r=arm_ri + 0.4, $fn=sides); }
                offset(r=co, $fn=48) ratchet2d();
            }
            arc(arm_ri, arm_ro, phi_m, phi_s);
            rotate(phi_s) translate([arm_ri + 0.3, -spoke_w / 2]) square([ring_ri + 0.5 - arm_ri - 0.3, spoke_w]);
            difference() { circle(r=ring_ro, $fn=sides); circle(r=ring_ri, $fn=sides); }
            for (a = [phi_s, phi_s + 180]) rotate(a) translate([ring_ro - 0.5, -tab_w / 2])
                square([tab + 0.5, tab_w]);
        }
    module cap() translate([0, 0, up]) rotate([0, 0, theta]) difference() {
        translate([0, 0, z0]) cylinder(r=cap_ro, h=z_ct - z0, $fn=sides);
        translate([0, 0, z0 - 0.01]) cylinder(r=cap_ri, h=z_t + c - z0 + 0.01, $fn=sides);
        for (a = [phi_s, phi_s + 180]) rotate([0, 0, a]) translate([cap_ri - 1, -tab_w / 2 - c, z0 - 0.01])
            cube([ring_ro + tab + c - cap_ri + 1, tab_w + 2 * c, z_t + c - z0 + 0.01]);
        translate([0, 0, z_t]) cylinder(r=stem_r + c, h=cap_t + 2 * c, $fn=sides);
    }
    if (PART == "neck" || PART == "all") neck();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "pawl" || PART == "all") pawl();
    if (PART == "cap" || PART == "all") cap();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"neck\",\"plate\",\"pawl\",\"cap\"],",
        "\"bear\":[[\"neck\",\"plate\"],[\"neck\",\"cap\"],[\"cap\",\"pawl\"],[\"pawl\",\"plate\"],[\"cap\",\"plate\"]],",
        "\"moves\":[\"plate\",\"pawl\",\"cap\"],\"stays\":[\"neck\"],",
        "\"print\":{\"neck\":\"-z\",\"plate\":\"+z\",\"pawl\":\"+z\",\"cap\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " roof_z=", roof_z, " rim_z=", z_rim, " flange_top=", z_f,
        " hub_top=", z_t, " cap_top=", z_ct, " outside_d=", 2 * cap_ro, " height=", z_h + 1.8 + pipe,
        " lug_land=", rb + lug - bore, " lug_half_deg=", lug_half, " slot_edge_gap=", slot_gap,
        " overlap_at=", overlap_at, " click_at=none(opening) click_on=tighten theta_deg=", theta, " lift=", up,
        " released=", released, " tooth_tip_r=", tip_r, " head_deg=", phi_a, "..", phi_b,
        " head_rise_to_click=", rise, " arm_len=", arm_l, " arm_strain=", arm_strain,
        " snap_squeeze=", snap_squeeze, " snap_len=", snap_l, " snap_strain=", snap_strain,
        " undercut_deg=", beta - 90, " drive_needs_mu=", max(0, tan(90 - beta)),
        " backout_ratio=", beta > 90 ? tan(beta - 90) * tan(alpha) : 0, " fit_verified=0 force_modelled=0"));
}
fuel_cap_ratchet(EMIT=true);
