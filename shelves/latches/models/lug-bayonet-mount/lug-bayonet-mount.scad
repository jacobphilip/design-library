// L3-03 lug bayonet (Canon EF / Nikon F as lugs only), a printed coupon, not a measured mount. mm. 2026-10-20.
// Two prints: female ring (outer wall, three inward roofs, open rear bore) and male flange (tube, three lugs).
// Load +Z (pull-off): the male lugs' TOP faces bear on the roofs' UNDERSIDES. Radial location: the tube's
// outside on the roofs' inner faces, the lugs' outer faces on the wall's bore. The lugs do not lock rotation
// and give no click (that is L1-07's pin, not drawn). Nothing on the bench end stops the male going -Z.
// Defaults are web/model.js's P and derive(), 2026-10-18. No library: rotate_extrude and polygon only.
// Changed from the page, my choice: the female wall is a full ring (the page sections ~100 deg for the view);
// the lug undersides are chamfered OVERHANG deg so the male prints standing (the bearing tops stay flat).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (radial, axial and the slot-edge margin). Real EF lug
// widths and the 60 deg twist are unverified (the page's own words). Force unknown; a coupon locates only.
// POSE 0 locked; 0-TURN_END twists TWIST deg until the lugs face the gaps; TURN_END-1 withdraws +Z WITHDRAW.
// Print (PETG): female upside down (-z), its roof tops and wall rim on the bed, so the roofs grow from the
// bed and nothing overhangs. Male standing (+z) on its plain tube end; lug undersides are the chamfer, the
// bearing tops face up. Watch elephant foot on the female's roof inner edge (it is a fitted face).
R = 16;              // mm male tube outside radius
WALL = 2.6;          // mm male tube wall
LUG = 4.2;           // mm lug radial depth, past R
LUG_W = 11;          // mm lug width, tangential at mid-depth
LUG_H = 3.4;         // mm lug height at its outer face
LUG_Z = 7;           // mm lug outer face's bottom, above the tube end
HEIGHT = 22;         // mm male tube length
ROOF_T = 3.4;        // mm roof thickness (z)
OWALL = 3.4;         // mm female outer wall thickness
TWIST = 60;          // deg lock twist, lugs centred under roofs to lugs centred in gaps (unverified)
SLOT_MARGIN = 0.8;   // mm extra entry-gap width per side, beyond CLR
WITHDRAW = 16;       // mm male lift at POSE 1
TURN_END = 0.62;     // POSE where the twist ends and the withdrawal starts
OVERHANG = 50;       // deg lug underside from horizontal, my choice for printing standing
MIN_LAND = 2;        // mm lug land under its roof below which the lock is marginal
CLR = 0.20;          // mm clearance per face, UNVERIFIED
SIDES = 96;          // facets per circle; >= 24 keeps a twisted lug clear of the bore's chords
PART = "all";        // female | male | all | none
POSE = 0;            // 0 locked, TURN_END twisted to the gaps, 1 withdrawn

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module lug_bayonet_mount(r=R, wall=WALL, lug=LUG, lug_w=LUG_W, lug_h=LUG_H, lug_z=LUG_Z, height=HEIGHT,
        roof_t=ROOF_T, owall=OWALL, twist=TWIST, slot_margin=SLOT_MARGIN, withdraw=WITHDRAW,
        turn_end=TURN_END, overhang=OVERHANG, min_land=MIN_LAND, clr=CLR, sides=SIDES,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    theta = twist * clamp(POSE / turn_end);                          // deg, male turned -Z
    lift = withdraw * clamp((POSE - turn_end) / (1 - turn_end));     // mm, male raised +Z
    ri = r + c;                                                      // roof inner radius
    rw = r + lug + c;                                                // female bore radius
    ro = rw + owall;                                                 // female outside radius
    roof_z = lug_z + lug_h + c;                                      // roof underside
    h = roof_z + roof_t;                                             // female height
    lug_half = atan((lug_w / 2) / (r + lug / 2));                    // deg
    slot_half = lug_half + (c + slot_margin) / ri * 180 / PI;        // deg
    roof_half = 60 - slot_half;                                      // deg
    overlap_at = turn_end * (twist - slot_half + lug_half) / twist;
    land = max(0, (twist - slot_half - theta + lug_half) * PI / 180 * ri);
    land_rest = max(0, (twist - slot_half + lug_half) * PI / 180 * ri);
    slope = tan(overhang);
    z_root = lug_z - (lug + 1) * slope;                              // chamfer, 1 mm inside the tube wall
    released = lug_z - lug * slope + lift - h;                       // lug's lowest point above the roofs
    assert(POSE >= 0 && POSE <= 1);
    assert(sides >= 24, "too few facets: a twisted lug can touch the bore's chords");
    assert(roof_half > 0, "lugs too wide for three gaps and three roofs");
    assert(twist - slot_half + lug_half > 0, "the lug never gets under its roof");
    assert(twist <= 60 + 1e-9, "past 60 deg the lugs run under the next roof");
    assert(z_root >= 0, "lug chamfer runs out of the tube end");
    assert(wall > 1 + 0.8, "lug root is not inside the tube wall");

    // A 2D wedge from the axis between two angles, straight radial edges, so a sector has exact flanks.
    module wedge(a0, a1, rad=4 * ro) polygon(concat([[0, 0]],
        [for (i = [0:8]) let(a = a0 + (a1 - a0) * i / 8) rad / cos((a1 - a0) / 16) * [cos(a), sin(a)]]));
    module ring(r0, r1, z0, z1) rotate_extrude($fn=sides) polygon([[r0, z0], [r1, z0], [r1, z1], [r0, z1]]);

    module female() union() {
        ring(rw, ro, 0, h);
        for (i = [0:2]) let(cen = 180 + i * 120) intersection() {
            ring(ri, rw + 1, roof_z, h);                             // overlaps the wall 1 mm
            translate([0, 0, roof_z - 1]) linear_extrude(roof_t + 2) wedge(cen - roof_half, cen + roof_half);
        }
    }
    module male() translate([0, 0, lift]) rotate([0, 0, -theta]) union() {
        ring(r - wall, r, 0, height);
        for (i = [0:2]) let(cen = 180 + i * 120) intersection() {
            rotate_extrude($fn=sides) polygon([[r - 1, z_root], [r + lug, lug_z], [r + lug, lug_z + lug_h],
                [r - 1, lug_z + lug_h]]);
            translate([0, 0, z_root - 1]) linear_extrude(lug_z + lug_h - z_root + 2)
                wedge(cen - lug_half, cen + lug_half);
        }
    }
    if (PART == "female" || PART == "all") female();
    if (PART == "male" || PART == "all") male();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"female\",\"male\"],\"bear\":[[\"female\",\"male\"]],",
        "\"moves\":[\"male\"],\"stays\":[\"female\"],\"print\":{\"female\":\"-z\",\"male\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " roof_inner_r=", ri, " bore_r=", rw, " outside_d=", 2 * ro,
        " female_h=", h, " roof_z=", roof_z, " lug_half_deg=", lug_half, " slot_half_deg=", slot_half,
        " roof_half_deg=", roof_half, " slot_edge_gap=", (slot_half - lug_half) * PI / 180 * ri,
        " land_at_rest=", land_rest, " land=", land, " min_land=", min_land, " radial_capture=", lug - c,
        " overlap_at=", overlap_at, " click_at=none theta_deg=", theta, " lift=", lift,
        " released=", released, " lock_rotation=0 fit_verified=0 force_modelled=0"));
}
lug_bayonet_mount(EMIT=true);
