// A5-24 fir-tree / Christmas-tree panel clip into 3/4 in ply. mm. 2026-10-20.
// One moulding, the clip, through a bought ply offcut drilled 6.4. Load: pulling the panel off pulls the clip
// +z; the top rib's flat shoulder bears on the panel's underside (z=0) around the bore; the head's underside
// bears on the top face. The stem only locates. Geometry and defaults are web/model.js (2026-09-17).
// No library: rotate_extrude and polygon only. DEPARTURE (a choice): the clip is cut to a FLAT-wide slab, an
// arrow-type fir tree, so each rib is two in-plane fins that fold toward the head with no hoop strain; a full
// Ø10 disc cannot pass a Ø6.4 hole without its rim crumpling. The tip is a wedge in x for the same reason.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (stem in bore, head and first-shoulder end gaps). Real
// 3/4 in ply is often under 19.05: measure it and set PANEL_T, or the panel rattles by the difference.
// POSE 0 seated, 1 withdrawn +z (the page's Open). The ribs flex, so the clip's SHAPE follows POSE: a fin
// inside the bore is drawn folded flat to the stem. Gate it with --keyframes 13 --deform clip.
// Pull-out force, fin strain and how many removals it survives are not modelled; the fins fold plastically.
// Print (PETG): on its flat, -y face down ("+y"): every fin lies in the layer plane, so it bends within a
// layer, never across one. FLAT 4.2 keeps the stem's lower flank at 45 deg. Watch elephant foot on the fins'
// bed edge and a clean 0.2 gap at the rib rims; deburr the drilled hole without rounding its exit edge.
PANEL_T = 19.05;     // mm panel thickness (3/4 in nominal ply, bought)
WIDTH = 40;          // mm ply offcut drawn, square
STEM_D = 6;          // mm stem diameter
RIB_D = 10;          // mm rib outside diameter, relaxed
RIB_H = 2.5;         // mm rib axial height, root to shoulder
RIB_PITCH = 4;       // mm rib to rib
RIBS = 3;            // rib count
HEAD_R = 8;          // mm head radius
HEAD_H = 3;          // mm head thickness
TIP_H = 3;           // mm lead-in tip length
TIP_R = 1;           // mm tip end half-width
FLAT = 4.2;          // mm slab width across the flats (y), a choice
CLR = 0.20;          // mm clearance per face, UNVERIFIED
TIP_OUT = 1;         // mm tip clear above the panel at POSE 1
PART = "all";        // clip | panel | all | none
POSE = 0;            // 0 seated, 1 withdrawn above the panel
FACETS = 96;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module fir_tree_clip(panel_t=PANEL_T, width=WIDTH, stem_d=STEM_D, rib_d=RIB_D, rib_h=RIB_H,
        rib_pitch=RIB_PITCH, ribs=RIBS, head_r=HEAD_R, head_h=HEAD_H, tip_h=TIP_H, tip_r=TIP_R, flat=FLAT,
        clr=CLR, tip_out=TIP_OUT, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    stem = stem_d / 2;  rib = rib_d / 2;  bore = stem + c;
    head_z = panel_t + c;                                      // head underside, at rest
    root_z = -c - rib_h - (ribs - 1) * rib_pitch;              // bottom rib's root
    tip_z = root_z - tip_h;
    travel = panel_t + tip_out - tip_z;
    lift = travel * POSE;
    catch_depth = rib - bore;                                  // per side, at y = 0
    wall = width / 2 - bore;
    big = 4 * (panel_t + head_h + travel + width);
    assert(POSE >= 0 && POSE <= 1);
    assert(rib_pitch > rib_h, "ribs touch: no stem between them");
    assert(catch_depth > 0, "rib does not overhang the bore");
    assert(head_r > rib, "head smaller than a rib");
    assert(flat / 2 <= stem * sin(45) + 1e-6, "stem's lower flank overhangs past 45 deg");
    assert(flat / 2 >= tip_r && wall >= 2);

    // The revolved section from the bottom rib's root to the head, as [r, z] at rest.
    prof = concat([[0, root_z], [stem, root_z]],
        [for (i = [ribs - 1:-1:0], p = concat(i == ribs - 1 ? [] : [[stem, -c - i * rib_pitch - rib_h]],
            [[rib, -c - i * rib_pitch], [stem, -c - i * rib_pitch]])) p],
        [[stem, head_z], [head_r, head_z], [head_r, head_z + head_h], [0, head_z + head_h]]);
    // Where the clip may be at this pose: anywhere outside the bore's length, the stem's radius inside it.
    // A fin in the bore is folded flat to the stem; it springs back once it leaves either face.
    allowed = [[0, -big], [big, -big], [big, -c], [stem, -c], [stem, panel_t + c], [big, panel_t + c],
        [big, big], [0, big]];

    module slab() cube([big, flat, big], center=true);
    module clip() translate([0, 0, lift]) intersection() {
        slab();
        union() {
            rotate_extrude() intersection() {
                polygon(prof);
                translate([0, -lift]) polygon(allowed);
            }
            // Wedge tip in x, the slab's full width in y, trimmed to the stem; it runs 0.5 into the stem.
            intersection() {
                translate([0, flat, 0]) rotate([90, 0, 0]) linear_extrude(2 * flat)
                    polygon([[-tip_r, tip_z], [tip_r, tip_z], [stem, root_z], [stem, root_z + 0.5],
                             [-stem, root_z + 0.5], [-stem, root_z]]);
                translate([0, 0, tip_z - 1]) cylinder(r=stem, h=tip_h + 2);
            }
        }
    }
    // Bought: the ply offcut, drawn at nominal with the drilled 6.4 hole.
    module panel() difference() {
        translate([-width / 2, -width / 2, 0]) cube([width, width, panel_t]);
        translate([0, 0, -1]) cylinder(r=bore, h=panel_t + 2);
    }
    if (PART == "clip" || PART == "all") clip();
    if (PART == "panel" || PART == "all") panel();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"clip\",\"panel\"],\"bear\":[[\"clip\",\"panel\"]],",
        "\"moves\":[\"clip\"],\"stays\":[\"panel\"],\"print\":{\"clip\":\"+y\"},\"bought\":[\"panel\"],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " stem_d=", stem_d, " bore_d=", 2 * bore,
        " catch_per_side=", catch_depth, " catch_at_flat=", sqrt(rib * rib - flat * flat / 4)
        - sqrt(bore * bore - flat * flat / 4), " grip=", head_z + c, " panel_wall=", wall,
        " shoulder_gap=", c, " head_gap=", c, " clip_length=", head_z + head_h - tip_z, " flat=", flat,
        " travel=", travel, " lift=", lift, " fit_verified=0 force_modelled=0"));
}
fir_tree_clip(EMIT=true);
