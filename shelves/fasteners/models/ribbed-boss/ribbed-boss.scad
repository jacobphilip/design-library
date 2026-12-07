// F4-08 ribbed / gusseted boss — SOLID-SPEC. mm. 2026-10-19. A #8 screw driven into a boss on a floor, three gussets.
// Load: T +Z, the head bears down on the boss top; the formed thread pulls up on the bore (hoop in the annulus), the
// boss bends against the floor and the gussets carry that bending into the floor at their roots. No library.
// From web/model.js: floor 3 on a Ø42 disc, boss r5.5 x 12, ribs at 0/90/180°, rib_t 3, rib_inner 5, rib_run 12,
// rib_h 10, fillet_r 6, screw major r2.05, head r4 x 3, travel 28. The page's ribs and fillets are box steps; here
// the gusset is a true triangle and the fillet a true concave radius, trimmed under the gusset's slope.
// FILLET=false is the TUF defect: square roots. CHOSEN, not from the page: the same fillet round the boss root, the
// pilot through the floor, the #8 x 1/2" length. Departure: the page's bore is a sliding fit (r + clr) over a separate
// receiver; this part is one print, so the bore is a PILOT, 0.8·d, the thread-forming-screw preset, ⚠ UNVERIFIED.
// So there is no CLR fit. Dropped: the page's driver and receiver (teaching roles, not bought or printed).
// MEASURED: nothing. The screw is a bought ENVELOPE, #8 x 1/2" pan head (ASME B18.6.3 style; #8 major is 4.17, the
// page draws 4.1): shank at the pilot less DRAW_CLR, head DRAW_CLR above the seat. Thread not drawn. Torque and
// pull-out are unknown; the gusset root cracks first. Measure the screw's major and set SCREW_D.
// Print (PETG, 0.4 or 0.6): floor down (+z), boss standing, pilot vertical; no supports, no bridges. Watch: the
// fillet's layer steps at the root (that root is the lesson), elephant foot at the pilot's exit, two walls on 0.6.
// Driver: ribs stop RIB_H above the floor, below the seat, so the F4-01 cone over the head stays empty (asserted).
SCREW_D = 4.1;           // mm screw major diameter (page's 2 x 2.05; #8 nominal 4.17, measure it)
PILOT_D = 0.8*SCREW_D;   // mm pilot bore, ⚠ UNVERIFIED preset (thread-forming-screw page: 0.8·d for formers)
FLOOR = 3;               // mm floor thickness (7.5 lines on 0.4)
BASE_D = 42;             // mm floor disc diameter
BOSS_R = 5.5;            // mm boss outer radius
BOSS_H = 12;             // mm boss height above the floor
RIBS = [0, 90, 180];     // deg gusset angles about z
RIB_T = 3;               // mm gusset thickness
RIB_INNER = 5;           // mm radius where the gusset starts (inside the boss wall)
RIB_RUN = 12;            // mm gusset run along the floor
RIB_H = 10;              // mm gusset height above the floor at RIB_INNER, falling to 0 at the outer end
FILLET = true;           // true: exterior root fillets; false: square roots, the TUF defect
FILLET_R = 6;            // mm root fillet radius (15 lines on 0.4)
HEAD_R = 4;              // mm screw head radius (page; #8 pan head ~Ø8.2)
HEAD_H = 3;              // mm screw head height (page; #8 pan head ~2.9)
SCREW_L = 12.7;          // mm screw length under the head (#8 x 1/2", chosen)
DRAW_CLR = 0.05;         // mm a bought envelope is drawn under nominal on a face it seats on
TRAVEL = 28;             // mm screw backed out at POSE 1 (page)
PART = "all";            // boss | screw | all | none
POSE = 0;                // 0 screw seated in the boss, 1 backed out TRAVEL above it
$fn = 64;

// Composition API: explicit arguments; every derived value is local.
module ribbed_boss(screw_d=SCREW_D, pilot_d=PILOT_D, floor_t=FLOOR, base_d=BASE_D, boss_r=BOSS_R, boss_h=BOSS_H,
        ribs=RIBS, rib_t=RIB_T, rib_inner=RIB_INNER, rib_run=RIB_RUN, rib_h=RIB_H, fillet=FILLET, fillet_r=FILLET_R,
        head_r=HEAD_R, head_h=HEAD_H, screw_l=SCREW_L, draw_clr=DRAW_CLR, travel=TRAVEL,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    seat = floor_t + boss_h;                       // boss top, the face the head bears on
    rib_top = floor_t + rib_h;                     // highest gusset point
    wall = boss_r - screw_d/2;                     // annulus outside the formed thread
    bite = (screw_d - pilot_d)/2;                  // radial depth of plastic the thread forms
    rib_end = rib_inner + rib_run;
    reach = sqrt(rib_end*rib_end + (rib_t/2 + (fillet ? fillet_r : 0))^2);
    lift = travel*POSE;
    shank_r = pilot_d/2 - draw_clr;
    head_z = seat + draw_clr + lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(pilot_d < screw_d, "pilot at or over the screw major: no thread is formed");
    assert(shank_r > 0 && draw_clr > 0 && draw_clr < 0.2);
    assert(rib_inner <= boss_r, "the gusset does not reach the boss");
    assert(rib_top < seat, "a gusset stands above the seat, into the driver cone");
    assert(!fillet || fillet_r + floor_t < seat, "the boss root fillet climbs past the seat");
    assert(reach <= base_d/2, "a gusset or its fillet overhangs the floor");
    assert(screw_l < seat, "the screw runs out of the floor's underside");
    assert(head_r <= boss_r, "the head overhangs the seat");

    // Concave fillet profile in (u, v): the corner at the origin, wall along +v, floor along +u.
    module cove(r) difference() {
        square([r, r]);
        translate([r, r]) circle(r=r);
    }
    module gusset() rotate([90, 0, 0]) linear_extrude(height=rib_t, center=true)
        polygon([[rib_inner, -0.01], [rib_end, -0.01], [rib_inner, rib_h]]);
    module gusset_fillets() intersection() {
        for (s = [-1, 1]) scale([1, s, 1]) translate([rib_inner, rib_t/2 - 0.01, -0.01])
            rotate([90, 0, 90]) linear_extrude(height=rib_run) cove(fillet_r + 0.01);
        rotate([90, 0, 0]) linear_extrude(height=rib_t + 4*fillet_r, center=true)
            polygon([[rib_inner, -0.02], [rib_end, -0.02], [rib_inner, rib_h]]);
    }
    module boss() difference() {
        union() {
            cylinder(d=base_d, h=floor_t);
            translate([0, 0, floor_t - 0.01]) {
                cylinder(r=boss_r, h=boss_h + 0.01);
                for (a = ribs) rotate([0, 0, a]) { gusset(); if (fillet) gusset_fillets(); }
                if (fillet) rotate_extrude() translate([boss_r - 0.01, 0]) cove(fillet_r + 0.01);
            }
        }
        translate([0, 0, -0.01]) cylinder(d=pilot_d, h=seat + 0.02);
    }
    module screw() translate([0, 0, head_z]) {
        cylinder(r=head_r, h=head_h);
        translate([0, 0, -screw_l]) cylinder(r=shank_r, h=screw_l + 0.01);
    }
    if (PART == "boss" || PART == "all") boss();
    if (PART == "screw" || PART == "all") screw();

    // 2026-11-01: clr_why, for Gate 0 (a clr under 0.10 mm says why). The 0.05 is DRAW_CLR: no CLR fit here (header).
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"boss\",\"screw\"],\"bear\":[[\"boss\",\"screw\"]],",
        "\"moves\":[\"screw\"],\"stays\":[\"boss\"],\"print\":{\"boss\":\"+z\"},\"bought\":[\"screw\"],",
        "\"clr\":", draw_clr, ",\"clr_why\":\"There is no printed fit: clr is DRAW_CLR, the bought #8 screw envelope drawn under the pilot and above the seat so faces do not coincide, and the bore is a pilot the screw forms its thread in.\"}"));
    if (EMIT) echo("DERIVED", str("screw=#8x1/2_pan d=", screw_d, " b=", pilot_d, " bite=", bite,
        " wall=", wall, " walls_0.4=", wall/0.4, " walls_0.6=", wall/0.6, " rib_count=", len(ribs),
        " rib_t=", rib_t, " rib_over_wall=", rib_t/wall, " fillet=", fillet ? 1 : 0, " fillet_r=", fillet ? fillet_r : 0,
        " fillet_lines_0.4=", fillet ? fillet_r/0.4 : 0, " seat_z=", seat, " rib_top_z=", rib_top,
        " rib_below_seat=", seat - rib_top, " rib_in_cone=0 engagement=", screw_l, " tip_above_underside=", seat - screw_l,
        " head_gap=", draw_clr + lift, " lift=", lift, " reach=", reach, " pilot_verified=0 torque_known=0"));
}
ribbed_boss(EMIT=true, FACETS=$fn);
