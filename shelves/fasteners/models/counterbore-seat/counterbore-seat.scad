// F4-10 counterbore seat — SOLID-SPEC. mm. MSI dock foot: Ø9 × 5 well over a Ø4.5 hole for a #8.
// Load: tension +Z. The head bears on the flat floor at z=FLOOR_T; no wedge. The bench thread is
// the other end and is not a solid — ENGAGE is the shank below the foot. Torque and pull-out unknown.
// No library. The bores are the page's plain diameters, not a BOSL2 #8-32 clearance hole.
// Geometry and the 0.7–1 screw lift are web/model.js. Laptop, PH2 driver and bench wood are not solids.
// MEASURED: nothing. CLR 0.20 radial, shank to bore, is the page's clr and is UNVERIFIED.
// Bought envelope: #8 wood screw, head Ø8 × 3, shank Ø4.1, no thread. The underside sits DRAW_CLR
// off the floor so the solids do not share a face; a real head sits on the floor.
// Print PETG, foot underside on the bed, well up (+z). No supports. Floor 4 mm is 10 walls on 0.4;
// under three walls the floor punches through.
CLR = 0.20;         // mm radial, shank to the Ø4.5 bore (page clr). UNVERIFIED
DRAW_CLR = 0.05;    // mm the #8 envelope is off the floor it seats on
FLOOR_T = 4;        // mm flat floor under the head (page floor)
WELL_D = 9;         // mm counterbore diameter (page well_r 4.5)
DEPTH = 5;          // mm counterbore depth
HOLE_D = 4.5;       // mm through hole (page hole_r 2.25)
BOSS_D = 18;        // mm boss outside diameter (page outer_r 9; the index's "9 mm boss")
FOOT_D = 36;        // mm foot outside diameter (page foot_r 18)
HEAD_D = 8;         // mm #8 head envelope diameter (page head_r 4)
HEAD_H = 3;         // mm #8 head envelope height
SHAFT_D = 4.1;      // mm #8 shank envelope diameter (page shaft_r 2.05)
ENGAGE = 10;        // mm of shank below the foot, the thread in the bench
TRAVEL = 26;        // mm the screw has risen at POSE 1 (page travel)
LIFT_AT = 0.7;      // POSE where the screw starts to rise (page window .7–1)
TIP_R = 1;          // mm PH2 tip radius at the head (page tip_r); the driver is not a solid
BIT_R = 3.175;      // mm bit radius at BIT_L, a 1/4 in bit (page bit_r)
BIT_L = 12;         // mm bit length from the head top
HOLDER_R = 4.5;     // mm bit-holder radius (page); it stays above the well
HOLDER_L = 10;      // mm holder length, in the page's straight run
HANDLE_L = 30;      // mm handle length, in the page's straight run
PART = "all";       // foot | screw | all | none
POSE = 0;           // 0 seated and working; the screw rises over LIFT_AT..1
$fn = 64;

module counterbore_seat(clr=CLR, draw_clr=DRAW_CLR, floor_t=FLOOR_T, well_d=WELL_D, depth=DEPTH,
        hole_d=HOLE_D, boss_d=BOSS_D, foot_d=FOOT_D, head_d=HEAD_D, head_h=HEAD_H, shaft_d=SHAFT_D,
        engage=ENGAGE, travel=TRAVEL, lift_at=LIFT_AT, tip_r=TIP_R, bit_r=BIT_R, bit_l=BIT_L,
        holder_r=HOLDER_R, holder_l=HOLDER_L, handle_l=HANDLE_L, PART=PART, POSE=POSE, EMIT=false,
        FACETS=64) {
    eps = 0.01;   // mm union overlap and cutter overshoot; volume below ignores the cancelled overlap
    $fn = FACETS;
    well_r = well_d/2;  hole_r = hole_d/2;  boss_r = boss_d/2;  foot_r = foot_d/2;
    head_r = head_d/2;  shaft_r = shaft_d/2;
    shank_gap = hole_r - shaft_r;
    head_radial = well_r - head_r;
    boss_wall = boss_r - well_r;
    lift = travel * max(0, min(1, (POSE - lift_at) / (1 - lift_at)));
    z_head = floor_t + draw_clr;                        // seated underside; the whole screw then rises by lift
    // Page's bit starts on the seated head and flares over BIT_L. Clearance is at the well rim.
    head_top = z_head + head_h;
    rim = floor_t + depth;
    bit_at_rim = tip_r + (bit_r - tip_r) * max(0, rim - head_top) / bit_l;
    well_access = well_r - bit_at_rim;
    holder_above = head_top + bit_l - rim;
    assert(POSE >= 0 && POSE <= 1);
    assert(lift_at >= 0 && lift_at < 1, "LIFT_AT must sit inside the stroke");
    assert(floor_t >= 1.2, "floor under three 0.4 mm walls");
    assert(boss_wall >= 1.2, "boss wall under three 0.4 mm lines");
    assert(head_radial > 0.2, "head does not clear the well");
    assert(shank_gap + 1e-9 >= clr, "shank closer than CLR");
    assert(foot_d + 1e-9 >= boss_d, "boss overhangs the foot");
    assert(draw_clr > 0 && draw_clr <= 1.5 * clr, "seat gap is not a real bearing gap");
    assert(depth > head_h, "head stands proud of the well");
    assert(holder_above > 0, "holder enters the well");

    if (PART == "foot" || PART == "all") difference() {
        union() {
            cylinder(d=foot_d, h=floor_t);
            // Tube only: the wall overlaps the foot, the seat at z=floor_t is the foot's own top.
            translate([0, 0, floor_t - eps]) difference() {
                cylinder(d=boss_d, h=depth + eps);
                translate([0, 0, -eps]) cylinder(d=well_d, h=depth + 3*eps);
            }
        }
        translate([0, 0, -eps]) cylinder(d=hole_d, h=floor_t + 2*eps);
    }
    // Tip at z=-engage when seated. The shank crosses the DRAW_CLR gap so the screw is one solid.
    if (PART == "screw" || PART == "all") translate([0, 0, lift]) union() {
        translate([0, 0, -engage]) cylinder(d=shaft_d, h=engage + z_head + eps);
        translate([0, 0, z_head]) cylinder(d=head_d, h=head_h);
    }

    A = function(r) FACETS/2 * r * r * sin(360/FACETS);
    v_foot = (A(foot_r) - A(hole_r))*floor_t + (A(boss_r) - A(well_r))*depth;
    v_screw = A(shaft_r)*(engage + floor_t + draw_clr) + A(head_r)*head_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"foot\",\"screw\"],\"bear\":[[\"screw\",\"foot\"]],",
        "\"moves\":[\"screw\"],\"stays\":[\"foot\",\"screw\"],",
        "\"motion_windows\":{\"screw_moves\":[", lift_at, ",1],\"screw_stays\":[0,", lift_at, "]},",
        "\"print\":{\"foot\":\"+z\"},\"bought\":[\"screw\"],\"clr\":", clr, ",",
        "\"analytic\":{\"foot\":", v_foot, ",\"screw\":", v_screw, "}}"));
    if (EMIT) echo("DERIVED", str("screw=#8 wood screw",
        " foot_d=", foot_d, " boss_d=", boss_d, " well_d=", well_d, " depth=", depth,
        " hole_d=", hole_d, " floor_t=", floor_t, " head_d=", head_d, " head_h=", head_h,
        " shaft_d=", shaft_d, " engage=", engage, " travel=", travel, " lift=", lift,
        " head_gap=", draw_clr + lift, " shank_gap=", shank_gap, " head_radial=", head_radial,
        " above_head=", depth - head_h - draw_clr, " boss_wall=", boss_wall,
        " floor_lines_0.4=", floor_t/0.4, " floor_lines_0.6=", floor_t/0.6,
        " boss_lines_0.4=", boss_wall/0.4, " boss_lines_0.6=", boss_wall/0.6,
        " well_access=", well_access, " holder_above_rim=", holder_above,
        " holder_vs_well=", well_r - holder_r,
        " straight_run=", bit_l + holder_l + handle_l + travel,
        " fit_verified=0"));
}
counterbore_seat(EMIT=true, FACETS=$fn);
