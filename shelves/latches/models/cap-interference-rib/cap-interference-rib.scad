// L5-15 interference rib, pen cap: a continuous rib inside a cap snaps past a bead on a Ø16 barrel. mm. 2026-10-20.
// Two printed parts: barrel (tube with an integral bead) and cap (cup with an integral inside rib). No hook, no window.
// Load: the cap pulled +Z; the rib's upper flank bears on the bead's lower (far) flank, CLR off it radially at rest.
// The hold and the click are hoop strain: the cap must grow OV in radius to ride the rib over the bead crest.
// Geometry follows web/model.js (r 8, wall 2.6, crest 2, cap 22, crown 2.6, barrel 20, bead at 8, mouth 2).
// CHOSEN, not the page: OV 0.4 mm, not 2.2 (the page draws 2.2 "so it reads"; 2.2 on r 8 is ~27 % hoop strain, which
// splits a printed cap; 0.4 is ~4.9 %, near PETG's yield, so tune it on the print). FLANK 40 deg from the axis, not
// the page's 45, so both overhanging flanks clear Gate 7's 45-degree limit with margin. -D OV=2.2 gives the page's.
// Motion as the page: the whole cap grows radially by the derived interference (plus EPS) as the rib rides the bead;
// the barrel's own squeeze is ignored. Polygons and rotate_extrude only, no library.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (rib on barrel, cap bore on bead crest, flank to flank).
// Pull force and click loudness are not modelled; the page says force unknown too.
// Print (PETG): barrel standing on its end (+z), the bead's lower flank a 40-degree overhang. Cap upside down on its
// crown (-z), mouth up; the rib's upper flank becomes the 40-degree overhang. Watch elephant foot on the cap mouth
// and the rib's crest: a blobby seam there is the whole fit. A polished or worn rib loses hold and click together.
// POSE 0 capped (rib seated below the bead); 1 pulled off +Z by TRAVEL, rib clear above the bead.
R = 8;               // mm barrel outside radius (Ø16)
WALL = 2.6;          // mm barrel and cap wall
OV = 0.4;            // mm peak radial interference, rib over bead crest (CHOSEN; the page draws 2.2)
FLANK = 40;          // deg bead and rib flank angle from the axis (CHOSEN; the page's is 45)
CREST = 2.0;         // mm axial length of the bead land and the rib land
CAP_H = 22;          // mm cap length
CROWN = 2.6;         // mm cap crown (closed end) thickness
BARREL_H = 20;       // mm barrel length
BEAD_Z = 8;          // mm bead's lower flank start, above the barrel's bottom
MOUTH = 2;           // mm cap mouth above the barrel's bottom, seated
CLR = 0.20;          // mm clearance per face, UNVERIFIED
EPS = 0.02;          // mm running gap kept while the cap is grown over the bead (so the pair never interpenetrates)
TRAVEL_MARGIN = 5;   // mm the rib clears the bead top by at POSE 1, as the page
FACETS = 96;         // facets per circle
PART = "all";        // barrel | cap | all | none
POSE = 0;            // 0 capped; 1 pulled off +Z by TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cap_interference_rib(r=R, wall=WALL, ov=OV, flank=FLANK, crest=CREST, cap_h=CAP_H, crown=CROWN,
        barrel_h=BARREL_H, bead_z=BEAD_Z, mouth=MOUTH, clr=CLR, eps=EPS, travel_margin=TRAVEL_MARGIN,
        facets=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    $fn = facets;
    c = max(0.05, clr);
    lead = ov + c;                       // radial height of the bead and of the rib
    ax = lead / tan(flank);              // axial run of each flank
    bead_o = r + lead;                   // bead crest radius
    rib_i = r + c;                       // rib crest radius: CLR off the barrel
    cap_i = bead_o + c;                  // cap bore: CLR off the bead crest
    cap_o = cap_i + wall;
    r_in = r - wall;                     // barrel bore
    zb = [bead_z, bead_z + ax, bead_z + ax + crest, bead_z + 2 * ax + crest];
    zr = [bead_z - crest - ax, bead_z - crest, bead_z, bead_z + ax];      // rib, seated: upper flank below the bead's
    travel = 3 * ax + 2 * crest + travel_margin;
    lift = travel * POSE;
    kb = [[zb[0], r], [zb[1], bead_o], [zb[2], bead_o], [zb[3], r]];
    kr = [for (i = [0:3]) [zr[i] + lift, i == 0 || i == 3 ? cap_i : rib_i]];
    // Both radii are piecewise linear (lookup clamps past the ends), so the peak is at one of the eight knots.
    inter = max([for (k = concat(kb, kr)) lookup(k[0], kb) - lookup(k[0], kr)]);
    grow = max(0, inter + eps);          // hoop growth of the cap at this pose
    click_at = (ax + 2 * crest) / travel;           // rib land leaves the bead land: the rebound
    overlap_at = (3 * ax + 2 * crest) / travel;     // rib axially clear of the bead
    z_top = mouth + cap_h;
    assert(POSE >= 0 && POSE <= 1);
    assert(zr[0] > mouth + 1, "rib runs out of the cap mouth");
    assert(z_top - crown > barrel_h + c, "crown sits on the barrel");
    assert(r_in > 1, "barrel bore closed");

    module barrel() rotate_extrude() polygon([[r_in, 0], [r, 0], [r, zb[0]], [bead_o, zb[1]], [bead_o, zb[2]],
        [r, zb[3]], [r, barrel_h], [r_in, barrel_h]]);
    // The cap's profile touches the axis at the crown: the intersection keeps the export watertight.
    module cap() translate([0, 0, lift]) intersection() {
        g = grow;
        rotate_extrude() polygon([[cap_i + g, mouth], [cap_o + g, mouth], [cap_o + g, z_top], [0, z_top],
            [0, z_top - crown], [cap_i + g, z_top - crown], [cap_i + g, zr[3]], [rib_i + g, zr[2]],
            [rib_i + g, zr[1]], [cap_i + g, zr[0]]]);
        cube(1e4, center=true);
    }
    if (PART == "barrel" || PART == "all") barrel();
    if (PART == "cap" || PART == "all") cap();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"barrel\",\"cap\"],\"bear\":[[\"barrel\",\"cap\"]],",
        "\"moves\":[\"cap\"],\"stays\":[\"barrel\"],\"print\":{\"barrel\":\"+z\",\"cap\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " overlap=", ov, " hoop_strain_pct=", 100 * ov / rib_i,
        " lead=", lead, " flank_axial=", ax, " flank_gap_normal=", c * cos(flank), " bead_od=", 2 * bead_o,
        " rib_id=", 2 * rib_i, " cap_id=", 2 * cap_i, " cap_od=", 2 * cap_o, " crown_gap=", z_top - crown - barrel_h,
        " travel=", travel, " lift=", lift, " grow=", grow, " click_at=", click_at, " overlap_at=", overlap_at,
        " false_click=", (ov <= 0 || click_at >= overlap_at) ? 1 : 0, " fit_verified=0 force_modelled=0"));
}
cap_interference_rib(EMIT=true);
