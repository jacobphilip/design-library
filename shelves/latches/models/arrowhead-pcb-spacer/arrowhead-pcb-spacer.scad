// L2-14 arrowhead / split-post PCB support (Essentra / Richco CBS), latches shelf. mm. 2026-10-20.
// Two prints: spacer (crown, split column, flange halves, legs, arrowheads: one body) and plate (the board).
// Load: the board pulled -Z off the post; each arrowhead's square upper shoulder bears on the plate's
// underside. The flange halves bear on its top face and take +Z. The legs carry no load in the hole.
// Geometry and defaults are web/model.js's P and derive(), 2026-09-23: gap, leg, land, shoulder, taper,
// hole R6.5, flange R9.5, board 2.4, slab 3.4, squeeze 0-0.62 then pull. No library: polygon() only.
// CHOICE (not on the page): the split runs up through the flange into a COLUMN-tall standoff with a crown
// and a round slot end, so each leg is an 18.7 mm beam (~2.9 % strain, estimated). Split at the flange
// alone, the 2.45 mm squeeze would strain a 6.7 mm beam ~23 %. Plate 36 x 28 is the page's board.
// POSE: as the page, legs TRANSLATE inward as a stand-in for bending, then the spacer withdraws +Z.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (shoulder and flange gaps, hole running fit).
// Snap force, strain and the click are not modelled; the page says force unknown.
// Print (PETG): spacer on its side, -y face down ("+y"): the split, shoulders and slot end are walls of
// layers and the legs bend in the layer plane. Watch elephant foot on the shoulders and peel at the slot
// end. Plate flat ("+z"); elephant foot narrows the hole's lower edge, so deburr it if the head drags.
// The plate stands in for a PCB: 2.4 mm is the page's board, not 1.6 mm FR-4.
GAP = 5.2;           // mm split gap between the legs at rest
LEG_W = 2.8;         // mm leg (and column) thickness in x, the bending direction
LAND = 3.0;          // mm shoulder land past the leg
LAND_T = 2.6;        // mm shoulder (head) thickness in z
TAPER = 4.2;         // mm lead-in taper below the shoulder
HOLE_R = 6.5;        // mm board hole radius (hole Ø13)
FLANGE_R = 9.5;      // mm flange half-span from the axis
FLANGE_T = 2.6;      // mm flange thickness
BT = 2.4;            // mm board (plate) thickness
SLAB = 3.4;          // mm spacer thickness in y (the page's legY)
PLATE_X = 36;        // mm plate length
PLATE_Y = 28;        // mm plate width
COLUMN = 12;         // mm split length above the flange, CHOICE
CROWN = 5.4;         // mm crown above the split: GAP/2 slot round + LEG_W over it, CHOICE
CLR = 0.20;          // mm clearance per face, UNVERIFIED
TRAVEL = 16;         // mm withdrawal at POSE 1
MARGIN = 0.35;       // mm squeeze past the hole at full stroke
SQUEEZE_END = 0.62;  // POSE where the squeeze ends and the withdrawal starts
PART = "all";        // spacer | plate | all | none
POSE = 0;            // 0 seated, SQUEEZE_END head clears the hole, 1 withdrawn TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module arrowhead_pcb_spacer(gap=GAP, leg_w=LEG_W, land=LAND, land_t=LAND_T, taper=TAPER, hole_r=HOLE_R,
        flange_r=FLANGE_R, flange_t=FLANGE_T, bt=BT, slab=SLAB, plate_x=PLATE_X, plate_y=PLATE_Y,
        column=COLUMN, crown=CROWN, clr=CLR, travel=TRAVEL, margin=MARGIN, squeeze_end=SQUEEZE_END,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    g0 = gap / 2;
    neck = g0 + leg_w;
    head = neck + land;
    need = head - (hole_r - c);                        // squeeze per leg for the head to pass
    squeeze_max = max(0.2, need + margin);
    sq = squeeze_max * clamp(POSE / squeeze_end);
    head_now = head - sq;
    pull = (head_now <= hole_r - c ? travel : 0) * clamp((POSE - squeeze_end) / (1 - squeeze_end));
    z_s = -c;                                          // shoulder, CLR under the board
    z_t = z_s - land_t;
    z_tip = z_t - taper;
    z_f = bt + c;                                      // flange underside, CLR over the board
    z_ft = z_f + flange_t;
    z_top = z_ft + column;                             // slot end
    z_cr = z_top + crown;
    beam = z_top - (z_s - land_t / 2);                 // slot end to the middle of the shoulder
    strain = 3 * leg_w * squeeze_max / (2 * beam * beam);   // tip-loaded cantilever, an estimate
    split_min = gap - 2 * squeeze_max;
    corner = sqrt(pow(head - squeeze_max, 2) + pow(slab / 2, 2));   // head corner radius, squeezed
    overlap_at = squeeze_end * need / squeeze_max;
    assert(POSE >= 0 && POSE <= 1);
    assert(split_min > 0.15, "the legs close before the head clears the hole");
    assert(corner < hole_r - c, "the squeezed head's corner still catches the hole");
    assert(sqrt(neck * neck + slab * slab / 4) < hole_r - c, "the legs bind in the hole");
    assert(flange_r - squeeze_max > hole_r + 0.5, "the squeezed flange drops into the hole");
    assert(head > hole_r + 1, "under 1 mm of shoulder overlap");
    assert(crown >= g0 + leg_w - 1e-9, "the crown over the slot end is thinner than a leg");

    // Right half in XZ at the leg's inner face g: arrowhead, leg, flange, column, 0.5 mm into the crown.
    function half(g, top) = [[g, z_tip], [g + 0.35 * leg_w, z_tip], [g + leg_w + land, z_t],
        [g + leg_w + land, z_s], [g + leg_w, z_s], [g + leg_w, z_f], [flange_r - (g0 - g), z_f],
        [flange_r - (g0 - g), z_ft], [g + leg_w, z_ft], [g + leg_w, top], [g, top]];
    function area(p, i=0) = i >= len(p) ? 0
        : (p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1]) / 2 + area(p, i + 1);
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    // One 2D union, then one extrusion, so the halves and the crown are one body with no shared faces.
    module spacer() translate([0, 0, pull]) xz(slab) union() {
        for (m = [0, 1]) mirror([m, 0]) polygon(half(g0 - sq, z_top + 0.5));
        difference() {
            translate([-neck, z_top]) square([2 * neck, crown]);
            translate([0, z_top]) circle(r=g0, $fn=48);           // round slot end
        }
    }
    module plate() difference() {
        translate([-plate_x / 2, -plate_y / 2, 0]) cube([plate_x, plate_y, bt]);
        translate([0, 0, -1]) cylinder(r=hole_r, h=bt + 2, $fn=96);
    }
    if (PART == "spacer" || PART == "all") spacer();
    if (PART == "plate" || PART == "all") plate();

    // Analytic volumes at rest: two half sections plus the crown less its half-circle notch, by shoelace.
    v_spacer = (2 * area(half(g0, z_top)) + 2 * neck * crown - PI * g0 * g0 / 2) * slab;
    v_plate = (plate_x * plate_y - PI * hole_r * hole_r) * bt;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"spacer\",\"plate\"],\"bear\":[[\"spacer\",\"plate\"]],",
        "\"moves\":[\"spacer\"],\"stays\":[\"plate\"],\"print\":{\"spacer\":\"+y\",\"plate\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"spacer\":", v_spacer, ",\"plate\":", v_plate, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " shoulder_overlap=", head - hole_r,
        " seated_land=", land - c, " squeeze_needed=", need, " squeeze_max=", squeeze_max, " squeeze=", sq,
        " split_now=", gap - 2 * sq, " split_min=", split_min, " head_now=", head_now,
        " squeezed_corner_r=", corner, " overlap_at=", overlap_at, " click_at=0 pull=", pull,
        " beam=", beam, " strain_est=", strain, " height=", z_cr - z_tip,
        " fit_verified=0 force_modelled=0"));
}
arrowhead_pcb_spacer(EMIT=true);
