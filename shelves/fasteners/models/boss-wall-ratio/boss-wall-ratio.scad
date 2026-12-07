// F4-07 annular screw boss, D/d = 2 / 2.5 / 3 for one screw — SOLID-SPEC. mm. 2026-10-19. A coupon, not a rule.
// One plate, three standing bosses on the page's 16 mm pitch; drive the same ~2.5 mm self-threading screw into each to
// snug-plus and see which splits. Load: T +Z, the head bears down on the boss top; the formed thread pushes the bore
// out radially (hoop), and the hoop is what splits it, along a road. No library: cube()/cylinder() only.
// From web/model.js: screw d 2.4, ratios 2/2.5/3 on d, pitch 16, boss_h 10, head r 2.8 x 3, travel 16.
// Departure: the page's bore is d + 2·clr, a smooth sliding fit that forms no thread and loads no hoop. Here the
// bore is a PILOT under the major, 0.8·d: the thread-forming-screw page's former preset, ⚠ unverified, set per screw.
// So there is no CLR fit in this part. CHOSEN, not from the page: pilot, the plate (48 x 16 x 2), the pilot through
// the plate, no ~1° draft. The page's driver envelope is not drawn: the neighbours stand no higher than the seat.
// MEASURED: nothing. Screw is a bought ENVELOPE (self-threading, ~2.5 mm, ISO 1481-style pan head as the page draws
// it): shank drawn at the pilot less DRAW_CLR, head DRAW_CLR above the seat. The formed thread is not drawn.
// Torque and pull-out are unknown; there is no torque wrench. Measure the screw's major and set SCREW_D.
// Print (PETG): plate down (+z), bosses standing, so the hoop is unbroken perimeters; no supports, no bridges.
// Watch: slicer line width (walls in DERIVED assume line = nozzle), and that the 0.6 nozzle still lays two walls
// on D/d 2. Elephant foot narrows the pilot at the plate; it is the exit end, not the engagement.
SCREW_D = 2.4;           // mm screw major diameter (page's choice; the bought screw is ~2.5, measure it)
PILOT_D = 0.8*SCREW_D;   // mm pilot bore, ⚠ UNVERIFIED preset (thread-forming-screw page: 0.8·d for formers)
RATIOS = [2, 2.5, 3];    // boss OD / SCREW_D, one boss each (EJOT/SPIROL 2–3x, speculative for FDM)
PITCH = 16;              // mm boss centre spacing along x
BOSS_H = 10;             // mm boss height above the plate
PLATE_L = 48;            // mm plate along x (chosen: 3 pitches)
PLATE_W = 16;            // mm plate along y (chosen: one pitch)
PLATE_T = 2;             // mm plate thickness (chosen: 5 / 3.3 lines on 0.4 / 0.6)
HEAD_R = 2.8;            // mm screw head radius (page)
HEAD_H = 3;              // mm screw head height (page)
SCREW_L = 10;            // mm screw length under the head (page: the full boss)
DRAW_CLR = 0.05;         // mm a bought envelope is drawn under nominal on a face it seats on
TRAVEL = 16;             // mm screw backed out at POSE 1 (page)
PART = "all";            // plate | screw | all | none
POSE = 0;                // 0 screw seated in the D/d 2.5 boss, 1 backed out TRAVEL above it
$fn = 64;

// Composition API: explicit arguments; every derived value is local.
module boss_wall_ratio(screw_d=SCREW_D, pilot_d=PILOT_D, ratios=RATIOS, pitch=PITCH, boss_h=BOSS_H,
        plate_l=PLATE_L, plate_w=PLATE_W, plate_t=PLATE_T, head_r=HEAD_R, head_h=HEAD_H, screw_l=SCREW_L,
        draw_clr=DRAW_CLR, travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    n = len(ratios);  mid = floor(n/2);
    xs = [for (i = [0:n - 1]) (i - (n - 1)/2)*pitch];
    ods = [for (r = ratios) r*screw_d];
    t_pilot = [for (D = ods) (D - pilot_d)/2];     // the row's t = (D - b)/2, wall around the bore as printed
    t_major = [for (D = ods) (D - screw_d)/2];     // wall left outside the formed thread
    bite = (screw_d - pilot_d)/2;                  // radial depth of plastic the thread forms
    lift = travel*POSE;
    shank_r = pilot_d/2 - draw_clr;
    head_z = boss_h + draw_clr + lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(pilot_d < screw_d, "pilot at or over the screw major: no thread is formed");
    assert(shank_r > 0 && draw_clr > 0 && draw_clr < 0.2);
    assert(min(t_major) > 0, "a boss is no bigger than the screw");
    assert(xs[n - 1] + max(ods)/2 <= plate_l/2 && max(ods)/2 <= plate_w/2, "a boss overhangs the plate");
    assert(abs(xs[mid] - xs[0]) - ods[0]/2 > head_r, "the head overlaps the neighbouring boss");
    assert(screw_l <= boss_h + plate_t, "the screw runs out of the plate's underside");

    module plate() difference() {
        union() {
            translate([-plate_l/2, -plate_w/2, -plate_t]) cube([plate_l, plate_w, plate_t]);
            for (i = [0:n - 1]) translate([xs[i], 0, -0.01]) cylinder(d=ods[i], h=boss_h + 0.01);
        }
        for (x = xs) translate([x, 0, -plate_t - 0.01]) cylinder(d=pilot_d, h=plate_t + boss_h + 0.02);
    }
    module screw() translate([xs[mid], 0, head_z]) {
        cylinder(r=head_r, h=head_h);
        translate([0, 0, -screw_l]) cylinder(r=shank_r, h=screw_l + 0.01);
    }
    if (PART == "plate" || PART == "all") plate();
    if (PART == "screw" || PART == "all") screw();

    // Analytic volumes, faceted as drawn: a regular n-gon of radius r has area n/2·r²·sin(360/n).
    A = function(r) FACETS/2*r*r*sin(360/FACETS);
    sum = function(v, i=0) i >= len(v) ? 0 : v[i] + sum(v, i + 1);
    v_plate = plate_l*plate_w*plate_t - n*A(pilot_d/2)*plate_t + sum([for (D = ods) (A(D/2) - A(pilot_d/2))*boss_h]);
    v_screw = A(head_r)*head_h + A(shank_r)*screw_l;
    // 2026-11-01: clr_why, for Gate 0 (a clr under 0.10 mm says why). The 0.05 is DRAW_CLR: no printed fit here (header).
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"screw\"],\"bear\":[[\"plate\",\"screw\"]],",
        "\"moves\":[\"screw\"],\"stays\":[\"plate\"],\"print\":{\"plate\":\"+z\"},\"bought\":[\"screw\"],",
        "\"clr\":", draw_clr, ",\"clr_why\":\"There is no printed fit: clr is DRAW_CLR, the bought screw envelope drawn under the pilot and above the seat so faces do not coincide, and the bore is a pilot the screw forms its thread in.\",",
        "\"analytic\":{\"plate\":", v_plate, ",\"screw\":", v_screw, "}}"));
    if (EMIT) echo("DERIVED", str("d=", screw_d, " b=", pilot_d, " bite=", bite, " ratios=", ratios, " D=", ods,
        " t=", t_pilot, " t_major=", t_major, " walls_0.4=", [for (t = t_major) t/0.4], " walls_0.6=", [for (t = t_major) t/0.6],
        " two_walls_0.6=", [for (t = t_major) t >= 1.2 ? 1 : 0], " engagement=", min(screw_l, boss_h),
        " head_over_seat=", [for (D = ods) head_r - D/2], " lift=", lift, " plate=", plate_l, "x", plate_w, "x", plate_t,
        " pilot_verified=0 torque_known=0"));
}
boss_wall_ratio(EMIT=true, FACETS=$fn);
