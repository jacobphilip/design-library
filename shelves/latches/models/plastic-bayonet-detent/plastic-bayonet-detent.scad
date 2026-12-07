// L3-01 all-plastic bayonet + moulded bump detent (Canon EW lens hood), with L2-10's lugs + detent. mm. 2026-10-20.
// Two prints: female ring (outer wall, three inward roofs, open bore, a notch in the wall) and male spigot (tube,
// three lugs, the first forked round an integral axial tongue whose bump drops into the notch). Load +Z (pull-off):
// lug TOPS bear on the roof UNDERSIDES; the bump only resists reverse twist. Nothing here stops the male going -Z.
// Defaults are web/model.js's P and derive(), 2026-10-20. No library: rotate_extrude and polygon only.
// My choices, changed from the page: the tube and tongue run down to z=0 (page 3.2 and 6) so the tongue starts on
// the bed and the lugs' and bump's undersides can be OVERHANG deg chamfers; the bump's underside chamfer is also
// its lead-in over the wall top. The notch flanks are 45 deg in plan (NOTCH wide at the bore) and the bump's tip
// corners BUMP_CH chamfers, so a twist cams the tongue in instead of locking. The notch floor is a gable apex at
// NOTCH_FLOOR. The tongue is SHEARED about its root plane, a linear stand-in for bending (page: rigid rotation).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (radial, axial; slot edges get SLOT_MARGIN more). Tongue
// strain (~3 % at 1.6 mm in PETG by beam theory), click force and life are not modelled. Coupon, not a hood.
// POSE 0 locked; 0-TURN_END twists TWIST deg (the bump cams out at click_at); TURN_END-1 withdraws +Z WITHDRAW.
// Print (PETG): female upside down (-z), roof tops and wall rim on the bed; the notch floor is then a 50 deg peak.
// Male standing (+z) on its tube end; lug tops (bearing) face up. The tongue bends: gate with --deform male.
// Watch the 0.3 mm tongue reliefs fusing, and elephant foot on the roofs' inner edges (fitted faces).
R = 14;              // mm male tube outside radius
WALL = 2.2;          // mm male tube wall, also the tongue's radial thickness
LUG = 3.2;           // mm lug radial depth, past R
LUG_W = 7;           // mm lug width, tangential at mid-depth
LUG_H = 2.4;         // mm lug height at its outer face
LUG_Z = 6;           // mm lug outer face's bottom, above the tube end
HEIGHT = 22;         // mm male tube length
ROOF_T = 2.4;        // mm roof thickness (z)
OWALL = 2.8;         // mm female outer wall thickness
TONGUE_ROOT = 19;    // mm tongue root plane (the slit's top)
BUMP_H = 1.6;        // mm bump reach past the lug's outer face
BUMP_W = 1.6;        // mm bump and tongue width (tangential)
BUMP_T = 1.2;        // mm bump height at its tip
BUMP_CH = 0.4;       // mm 45 deg chamfer on the bump tip's corners, my choice
RELIEF = 0.3;        // mm slit gap each side of the tongue, at the tube bore
NOTCH = 16;          // deg notch width at the female bore
NOTCH_FLOOR = 1.0;   // mm notch floor apex above the female's bottom, my choice
OVERHANG = 50;       // deg lug and bump underside chamfers, and the notch floor's peak, from horizontal
TWIST = 45;          // deg lock twist, lugs under roofs to lugs centred in the slots
SLOT_MARGIN = 0.8;   // mm extra entry-slot width per side, beyond CLR
WITHDRAW = 16;       // mm male lift at POSE 1
TURN_END = 0.65;     // POSE where the twist ends and the withdrawal starts
MIN_LAND = 2;        // mm lug land under its roof below which the lock is marginal
CLR = 0.20;          // mm clearance per face, UNVERIFIED
SIDES = 96;          // facets per circle
PART = "all";        // female | male | all | none
POSE = 0;            // 0 locked, TURN_END twisted to the slots, 1 withdrawn

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module plastic_bayonet_detent(r=R, wall=WALL, lug=LUG, lug_w=LUG_W, lug_h=LUG_H, lug_z=LUG_Z, height=HEIGHT,
        roof_t=ROOF_T, owall=OWALL, tongue_root=TONGUE_ROOT, bump_h=BUMP_H, bump_w=BUMP_W, bump_t=BUMP_T,
        bump_ch=BUMP_CH, relief=RELIEF, notch=NOTCH, notch_floor=NOTCH_FLOOR, overhang=OVERHANG, twist=TWIST,
        slot_margin=SLOT_MARGIN, withdraw=WITHDRAW, turn_end=TURN_END, min_land=MIN_LAND, clr=CLR, sides=SIDES,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    m = 0.05;                                                        // mm running gap kept on a cam flank
    clamp = function(x) max(0, min(1, x));
    theta = twist * clamp(POSE / turn_end);                          // deg, male turned +Z
    lift = withdraw * clamp((POSE - turn_end) / (1 - turn_end));     // mm, male raised +Z
    ri = r + c;                                                      // roof inner radius
    rw = r + lug + c;                                                // female bore radius
    ro = rw + owall;                                                 // female outside radius
    roof_z = lug_z + lug_h + c;                                      // roof underside
    h = roof_z + roof_t;                                             // female height
    lug_half = atan((lug_w / 2) / (r + lug / 2));                    // deg
    slot_half = lug_half + (c + slot_margin) / ri * 180 / PI;        // deg
    slit_half = atan((bump_w / 2 + relief) / (r - wall));            // deg
    tip = r + lug + bump_h;                                          // bump tip radius
    slope = tan(overhang);
    z_lug = lug_z - (lug + 1) * slope;                               // lug chamfer root, 1 mm inside the wall
    z_bump = lug_z - bump_h * slope - lug * slope;                   // bump chamfer root, on the tongue face
    wb = rw * tan(notch / 2);                                        // notch half-width at the bore
    kf = rw + wb;                                                    // notch flank: x + |y| = kf
    hw = bump_w / 2 + c;                                             // notch half-width outside the flanks
    // Flex the bump's top corners need to clear the +y flank at male angle a (exact: the flank is a plane).
    need = function(a, x0, y0) (x0 * (cos(a) + sin(a)) + y0 * (cos(a) - sin(a)) - (kf - m * sqrt(2)))
        / (cos(a) + sin(a));
    need_at = function(a) max(need(a, tip - bump_ch, bump_w / 2), need(a, tip, bump_w / 2 - bump_ch));
    safe_r = rw * cos(180 / sides) - c;                              // bump rides the bore's flats, CLR off
    d_max = tip - sqrt(safe_r * safe_r - pow(bump_w / 2 - bump_ch, 2));
    z_safe = lug_z - (tip - safe_r) * slope;                         // lowest unflexed bump point past safe_r
    riding = z_safe + lift < h + c;
    delta = riding ? min(d_max, max(0, need_at(theta))) : 0;         // mm inward at the bump's top
    l_bump = tongue_root - lug_z - bump_t;                           // mm root plane to the bump's top
    click_deg = [for (a = [0:0.05:twist]) if (need_at(a) > 0) a][0];
    click_at = turn_end * click_deg / twist;
    overlap_at = turn_end * (twist - slot_half + lug_half) / twist;
    edge = twist - slot_half - theta;                                // page derive(): land, less the slit
    land = (max(0, min(2 * lug_half, edge + lug_half)) - max(0, min(2 * slit_half, edge + slit_half)))
        * PI / 180 * ri;
    land_rest = (2 * lug_half - 2 * slit_half) * PI / 180 * ri;
    nd = min_land / ri * 180 / PI;
    adequate_at = overlap_at - turn_end * (nd + (nd > lug_half - slit_half ? 2 * slit_half : 0)) / twist;
    released = lug_z + lift - h;
    assert(POSE >= 0 && POSE <= 1);
    assert(sides >= 24, "too few facets: a twisted lug can touch the bore's chords");
    assert(120 - 2 * slot_half > 0, "lugs too wide for three slots and three roofs");
    assert(twist - slot_half - lug_half >= 0, "a lug is not wholly under its roof at rest");
    assert(z_lug >= 0 && z_bump >= 0, "an underside chamfer runs out of the tube end");
    assert(kf - hw > tip, "the notch narrows inside the bump's reach");
    assert(click_deg != undef && click_deg < twist - slot_half, "the bump never leaves its notch");
    assert(notch_floor + (wb + 0.05) * slope + 0.2 < lug_z - (tip - rw + 0.05) * slope,
        "the notch floor reaches the bump");

    // A 2D wedge from the axis between two angles, straight radial edges, so a sector has exact flanks.
    module wedge(a0, a1, rad=4 * ro) polygon(concat([[0, 0]],
        [for (i = [0:8]) let(a = a0 + (a1 - a0) * i / 8) rad / cos((a1 - a0) / 16) * [cos(a), sin(a)]]));
    module ring(r0, r1, z0, z1) rotate_extrude($fn=sides) polygon([[r0, z0], [r1, z0], [r1, z1], [r0, z1]]);
    // XZ section extruded across y, centred.
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();

    module notch_cut() intersection() {
        translate([0, 0, -1]) linear_extrude(h + 2) difference() {
            polygon([[rw - 1, -(wb + 1)], [kf - hw, -hw], [ro + 1, -hw], [ro + 1, hw], [kf - hw, hw],
                [rw - 1, wb + 1]]);
            circle(r=rw - 0.05, $fn=sides);                          // cuts the roof 0.05 inside the bore
        }
        translate([rw - 2, 0, 0]) rotate([90, 0, 90]) linear_extrude(ro - rw + 4)    // floor: a peak
            polygon([[-(wb + 2), notch_floor + (wb + 2) * slope], [0, notch_floor],
                [wb + 2, notch_floor + (wb + 2) * slope], [wb + 2, h + 1], [-(wb + 2), h + 1]]);
    }
    module female() difference() {
        union() {
            ring(rw, ro, 0, h);
            for (i = [0:2]) intersection() {
                ring(ri, rw + 1, roof_z, h);                         // overlaps the wall 1 mm
                translate([0, 0, roof_z - 1]) linear_extrude(roof_t + 2)
                    wedge(i * 120 + twist + slot_half, (i + 1) * 120 + twist - slot_half);
            }
        }
        notch_cut();
    }
    module tongue() union() {
        translate([r - wall, -bump_w / 2, 0]) cube([wall, bump_w, tongue_root]);
        intersection() {
            xz(bump_w + 2) polygon([[r - 1, z_bump], [r, z_bump], [tip + 1, lug_z + slope],
                [tip + 1, lug_z + bump_t], [r - 1, lug_z + bump_t]]);
            translate([0, 0, z_bump - 1]) linear_extrude(lug_z + bump_t - z_bump + 2)
                polygon([[r - 1, -bump_w / 2], [tip - bump_ch, -bump_w / 2], [tip, -bump_w / 2 + bump_ch],
                    [tip, bump_w / 2 - bump_ch], [tip - bump_ch, bump_w / 2], [r - 1, bump_w / 2]]);
        }
    }
    module male() translate([0, 0, lift]) rotate([0, 0, theta]) union() {
        difference() {
            union() {
                ring(r - wall, r, 0, height);
                for (i = [0:2]) intersection() {
                    rotate_extrude($fn=sides) polygon([[r - 1, z_lug], [r + lug, lug_z],
                        [r + lug, lug_z + lug_h], [r - 1, lug_z + lug_h]]);
                    translate([0, 0, z_lug - 1]) linear_extrude(lug_z + lug_h - z_lug + 2)
                        wedge(i * 120 - lug_half, i * 120 + lug_half);
                }
            }
            translate([0, 0, -1]) linear_extrude(tongue_root + 1) wedge(-slit_half, slit_half);
        }
        // Shear about the root plane: x moves -delta at the bump's top, 0 at the root.
        translate([0, 0, tongue_root]) multmatrix([[1, 0, delta / l_bump, 0], [0, 1, 0, 0], [0, 0, 1, 0]])
            translate([0, 0, -tongue_root]) tongue();
    }
    if (PART == "female" || PART == "all") female();
    if (PART == "male" || PART == "all") male();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"female\",\"male\"],\"bear\":[[\"female\",\"male\"]],",
        "\"moves\":[\"male\"],\"stays\":[\"female\"],\"print\":{\"female\":\"-z\",\"male\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " roof_inner_r=", ri, " bore_r=", rw, " outside_d=", 2 * ro,
        " female_h=", h, " roof_z=", roof_z, " lug_half_deg=", lug_half, " slot_half_deg=", slot_half,
        " slit_half_deg=", slit_half, " slot_edge_gap=", (slot_half - lug_half) * PI / 180 * ri,
        " land_at_rest=", land_rest, " land=", land, " min_land=", min_land, " radial_capture=", lug - c,
        " bump_engagement=", tip - rw, " notch_half_at_bore=", wb, " tongue_flex_max=", d_max,
        " tongue_flex=", delta, " click_deg=", click_deg, " click_at=", click_at, " overlap_at=", overlap_at,
        " adequate_at=", adequate_at, " false_click=", click_at > adequate_at ? 1 : 0,
        " theta_deg=", theta, " lift=", lift, " released=", released,
        " fit_verified=0 force_modelled=0 strain_modelled=0"));
}
plastic_bayonet_detent(EMIT=true);
