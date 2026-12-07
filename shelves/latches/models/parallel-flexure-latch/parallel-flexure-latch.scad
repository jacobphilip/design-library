// L6-05 folded / parallel-motion flexure latch (soap-dispenser vocabulary). mm. 2026-10-20.
// Two prints: latch (anchor post, foot, two flat blades, platform, pad, catch arm and nose: one body) and
// keeper (the lid wall with its window). Load: the lid pulls +X; the rail over the window bears on the
// nose's -X face. The blades carry no latch load; they guide the platform down without tilt and return it.
// Geometry and defaults are web/model.js's derive() and pieces(), 2026-10-19. No library: polygon(),
// square() and cube() only. Blades are drawn bent as fixed-guided cubic S-curves of constant chord, as the
// page draws them; the 3d^2/5L shortening toward the post is reported in DERIVED, not drawn.
// CHOSEN here, not on the page: pad and catch arm are W wide (page: W+4 and 8) so the whole latch is one XZ
// section extruded in y and starts on the bed; the keeper runs down to the foot's underside (page: z 0)
// so both stand on one bench, its inner face CLR off the foot's end. MEASURED: nothing. CLR UNVERIFIED.
// Blade strain 3*t*d/L^2 is 5.3 % at full travel and 3.5 % at release: above PLA's limit, at PETG's edge.
// A blade that sets is a latch that no longer returns (the L6 failure). Force and fatigue are not modelled.
// Print (PETG): latch on its side, -y face down ("+y"), so each blade lies in every layer and bends along
// them; across layers it snaps at the root. Keeper flat on its inner face ("+x"); the window is a through hole.
// Watch elephant foot on the blade edges and the nose's -X face (the bearing face). Keyframe the latch
// (--deform latch): its blades change shape with POSE.
TA = 6;              // mm anchor post thickness (x)
W = 12;              // mm moulding width (y): post, blades, platform, pad, arm
H = 30;              // mm post and platform height
L = 26;              // mm blade length (chord), post face to platform face
TB = 2;              // mm blade thickness
ZB1 = 10;            // mm lower blade underside at the post
ZB2 = 22;            // mm upper blade underside at the post
TP = 6;              // mm platform thickness (x)
DZ = 6;              // mm platform travel to the hard stop
ENG = 4;             // mm nose height above the window rim at rest
PAD_H = 3;           // mm push pad height
ARM_Z = 16;          // mm catch arm underside at rest
ARM_T = 3;           // mm catch arm thickness (z)
HN = 6;              // mm nose height above the arm
NW = 4;              // mm nose width (x)
TK = 3;              // mm lid wall thickness (x)
LID_Y = 9;           // mm lid wall half-width (y)
GAP_IN = 8;          // mm platform face to the lid wall's inner face
FOOT_T = 4;          // mm foot thickness under the post
RAIL_T = 6;          // mm lid wall above the window (page: lidZ1 = zw1 + 6)
CLR = 0.20;          // mm clearance per face, UNVERIFIED (nose to lid, arm in window, platform to foot)
N = 16;              // segments per blade curve
PART = "all";        // latch | keeper | all | none
POSE = 0;            // 0 holding, ENG/DZ nose clears the rim, 1 platform CLR above the foot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module parallel_flexure_latch(ta=TA, w=W, h=H, l=L, tb=TB, zb1=ZB1, zb2=ZB2, tp=TP, dz=DZ, eng=ENG,
        pad_h=PAD_H, arm_z=ARM_Z, arm_t=ARM_T, hn=HN, nw=NW, tk=TK, lid_y=LID_Y, gap_in=GAP_IN,
        foot_t=FOOT_T, rail_t=RAIL_T, clr=CLR, n=N, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    d = POSE * dz;                                     // platform descent
    xp0 = ta + l;  xp1 = xp0 + tp;                     // platform faces
    xk0 = xp1 + gap_in;  xk1 = xk0 + tk;               // lid wall inner and outer faces
    xn0 = xk1 + c;  xn1 = xn0 + nw;                    // nose bearing face and tip
    zp0 = dz + c;                                      // platform underside at rest
    nose_top = arm_z + arm_t + hn;
    zw1 = nose_top - eng;                              // window top (the rim the nose holds on)
    zw0 = arm_z - dz - c;                              // window bottom
    lid_z1 = zw1 + rail_t;
    wy = w / 2 + c;                                    // window half-width
    foot_x1 = xk0 - c;                                 // foot ends CLR short of the lid wall
    margin = dz - eng;
    overlap_at = eng / dz;
    shift = 3 * dz * dz / (5 * l);
    strain = 300 * tb * dz / (l * l);                  // % at full travel
    strain_rel = 300 * tb * eng / (l * l);             // % where the nose clears
    above = nose_top - d - zw1;
    assert(POSE >= 0 && POSE <= 1);
    assert(margin > 0, "engagement exceeds the travel: it never releases");
    assert(zw1 > arm_z + arm_t, "arm hits the window rail at rest");
    assert(zw0 > 0, "window bottom below the foot");
    assert(lid_y - wy >= 1.2, "a window jamb is under three 0.4 mm lines");
    assert(zb1 - dz > 0, "lower blade reaches the foot");

    // A fixed-guided blade: zero slope at both roots, centreline drop d*(3u^2 - 2u^3), offset by its normal.
    function bl_pt(zb, u, s) = let(hh = tb / 2, tz = -d * 6 * u * (1 - u), m = sqrt(l * l + tz * tz))
        [ta + u * l + s * (-tz / m * hh), zb + hh - d * (3 * u * u - 2 * u * u * u) + s * (l / m * hh)];
    module blade(zb) polygon(concat([for (i = [0:n]) bl_pt(zb, i / n, 1)],
                                    [for (i = [n:-1:0]) bl_pt(zb, i / n, -1)]));
    module section() union() {
        translate([0, 0]) square([ta, h]);                                   // anchor post
        translate([0, -foot_t]) square([foot_x1, foot_t + 0.01]);            // foot and hard stop
        blade(zb1);
        blade(zb2);
        translate([xp0, zp0 - d]) square([tp, h + pad_h - zp0]);             // platform and pad
        translate([xp1 - 0.01, arm_z - d]) square([xn1 - xp1 + 0.01, arm_t]);  // catch arm
        translate([xn0, arm_z + arm_t - d - 0.01]) square([nw, hn + 0.01]);  // nose
    }
    module latch() rotate([90, 0, 0]) linear_extrude(w, center=true) section();
    module keeper() difference() {
        translate([xk0, -lid_y, -foot_t]) cube([tk, 2 * lid_y, lid_z1 + foot_t]);
        translate([xk0 - 1, -wy, zw0]) cube([tk + 2, 2 * wy, zw1 - zw0]);
    }
    if (PART == "latch" || PART == "all") latch();
    if (PART == "keeper" || PART == "all") keeper();

    // Analytic volumes at rest: the section's rectangles (blades straight) times W; the wall less its window.
    a_latch = ta * h + foot_x1 * foot_t + 2 * l * tb + tp * (h + pad_h - zp0)
        + (xn1 - xp1) * arm_t + nw * hn;
    v_keeper = tk * 2 * lid_y * (lid_z1 + foot_t) - tk * 2 * wy * (zw1 - zw0);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"latch\",\"keeper\"],\"bear\":[[\"latch\",\"keeper\"]],",
        "\"moves\":[\"latch\"],\"stays\":[\"keeper\"],\"print\":{\"latch\":\"+y\",\"keeper\":\"+x\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"latch\":", a_latch * w, ",\"keeper\":", v_keeper, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " descent=", d, " engagement=", eng,
        " nose_above_rim=", above, " overlap_at=", overlap_at, " release_margin=", margin,
        " stop_gap=", zp0 - d, " arm_top_clr=", zw1 - (arm_z + arm_t), " arm_bottom_clr_at_stop=",
        arm_z - dz - zw0, " window=", 2 * wy, "x", zw1 - zw0, " tilt_deg=0 parasitic_shift=", shift,
        " strain_full_pct=", strain, " strain_release_pct=", strain_rel, " click_at=none",
        " fit_verified=0 force_modelled=0"));
}
parallel_flexure_latch(EMIT=true);
