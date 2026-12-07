// F4-09 countersink seat. mm. 2026-10-19. One coupon: an 82° sink and a 90° sink side by side.
// Load is tension +Z through the #8 head into the cone. The ASME B18.6.1 82° sink carries it on
// the whole band; the ISO 10642 90° sink carries it on the throat ring and leaves the head proud.
// No library: BOSL2 flat holes are 82° or 100°. Sinks are a cone and a cylinder; each screw is one turned profile.
// No thread and no drive recess — the bought screws are plain envelopes. MEASURED: nothing.
// Head Ø8, shank Ø4.10, hole Ø4.50, floor 4, rim 2, pitch 24, engage 8 are web/model.js.
// That shank is the page's, under ASME B18.6.1's 0.164 in (4.17 mm) major. CLR 0.20 is UNVERIFIED.
// Bought heads are DRAW_CLR under nominal on the cone. Plate is the hull of the two page rims.
// 82° sink at -X, 90° at +X. POSE 0 seats both heads; POSE 1 lifts them TRAVEL along +Z.
// Print PETG, bottom on the bed, cones up (+z). Rim 2 mm = 5 / 3.3 walls on 0.4 / 0.6.
// Both throats break the underside. The 90° wall is 45° off vertical, the FDM limit.
CLR = 0.20;          // mm per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought head is drawn under nominal on the cone it seats on
HEAD_R = 4;          // mm #8 flat-head radius (page)
SHAFT_R = 2.05;      // mm shank radius (page; ASME B18.6.1 major is 4.17 mm)
HOLE_R = 2.25;       // mm through-hole radius (page: shank + its 0.20 gap)
FLOOR = 4;           // mm coupon thickness
RIM = 2;             // mm ligament beyond the sink mouth
ANGLE_A = 82;        // deg matching sink, ASME B18.6.1 included angle
ANGLE_B = 90;        // deg mismatched sink, ISO 10642 included angle
HEAD_A = 82;         // deg included angle of both bought heads
PITCH = 24;          // mm between sink centres
ENGAGE = 8;          // mm of shank below the plate when the matching head is flush
TRAVEL = 20;         // mm both screws rise along +Z by POSE 1
PART = "all";        // coupon | screw82 | screw90 | all | none
POSE = 0;            // 0 both heads seated, 1 both withdrawn TRAVEL
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module countersink_seat(clr=CLR, draw_clr=DRAW_CLR, head_r=HEAD_R, shaft_r=SHAFT_R, hole_r=HOLE_R,
        floor=FLOOR, rim=RIM, angle_a=ANGLE_A, angle_b=ANGLE_B, head_a=HEAD_A, pitch=PITCH,
        engage=ENGAGE, travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    tan_h = tan(head_a/2);
    head_h = (head_r - shaft_r) / tan_h;
    outer = head_r + rim;
    th_a = floor - (head_r - hole_r) / tan(angle_a/2);
    th_b = floor - (head_r - hole_r) / tan(angle_b/2);
    bot_a = th_a - (hole_r - shaft_r) / tan_h;     // z of the head's small end, seated
    bot_b = th_b - (hole_r - shaft_r) / tan_h;
    top_a = bot_a + head_h;                         // flush with the plate when angle_a == head_a
    top_b = bot_b + head_h;
    screw_l = engage + top_a;                       // tip to head top; the matching tip sits at z=-engage
    join = -head_h + draw_clr / tan_h;              // inset cone meets the shank at shaft radius
    lift = travel * POSE;
    x_a = -pitch/2;
    x_b = pitch/2;
    v_hole = function(th) PI*hole_r*hole_r*th
        + PI*(floor - th)*(hole_r*hole_r + hole_r*head_r + head_r*head_r)/3;
    v_coupon = (PI*outer*outer + 2*outer*pitch)*floor - v_hole(th_a) - v_hole(th_b);
    assert(POSE >= 0 && POSE <= 1);
    assert(FACETS >= 32, "facet sagitta would cross DRAW_CLR");
    assert(th_a > 0.4 && th_b > 0.4, "throat does not break the floor");
    assert(rim >= 0.8, "rim under two 0.4 mm walls");
    assert(hole_r > shaft_r && head_r > hole_r, "hole is not between the shank and the head");
    assert(pitch - 2*head_r >= 2*rim, "the two mouths are closer than two rim ligaments");
    assert(draw_clr > 0 && draw_clr < hole_r - shaft_r, "DRAW_CLR closes the throat gap");
    assert(screw_l > head_h && join > -screw_l && join < 0, "head cone misses the shank");

    module blank() hull() {
        translate([x_a, 0, 0]) cylinder(r=outer, h=floor);
        translate([x_b, 0, 0]) cylinder(r=outer, h=floor);
    }
    module sink(th) {
        translate([0, 0, -0.02]) cylinder(r=hole_r, h=th + 0.04);
        translate([0, 0, th]) cylinder(r1=hole_r, r2=head_r, h=floor - th + 0.02);
    }
    module coupon() difference() {
        blank();
        translate([x_a, 0, 0]) sink(th_a);
        translate([x_b, 0, 0]) sink(th_b);
    }
    // Head top at z=0. One turned profile: the cone keeps the head angle, DRAW_CLR under in radius.
    module screw() intersection() {  // a lone revolve exports open at the axis (nightly, manifold); intersecting it closes the poles
        rotate_extrude() polygon([
            [0, -screw_l], [shaft_r, -screw_l], [shaft_r, join], [head_r - draw_clr, 0], [0, 0]]);
        cube(1e4, center=true);
    }
    if (PART == "coupon" || PART == "all") coupon();
    if (PART == "screw82" || PART == "all") translate([x_a, 0, top_a + lift]) screw();
    if (PART == "screw90" || PART == "all") translate([x_b, 0, top_b + lift]) screw();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"coupon\",\"screw82\",\"screw90\"],",
        "\"bear\":[[\"screw82\",\"coupon\"],[\"screw90\",\"coupon\"]],",
        "\"moves\":[\"screw82\",\"screw90\"],\"stays\":[\"coupon\"],",
        "\"print\":{\"coupon\":\"+z\"},\"bought\":[\"screw82\",\"screw90\"],\"clr\":", clr, ",",
        "\"analytic\":{\"coupon\":", v_coupon, "}}"));
    if (EMIT) echo("DERIVED", str("head_h=", head_h, " throat82=", th_a, " throat90=", th_b,
        " proud82=", top_a - floor, " proud90=", top_b - floor,
        " bearing82=band bearing90=throat-ring",
        " cone_radial_undercut=", draw_clr, " normal_gap=", draw_clr*cos(head_a/2),
        " shank_hole_gap=", hole_r - shaft_r,
        " hole_d=", 2*hole_r, " head_d=", 2*head_r, " shaft_d=", 2*shaft_r,
        " rim=", rim, " rim_lines_0.4=", rim/0.4, " rim_lines_0.6=", rim/0.6,
        " plate=", pitch + 2*outer, " x ", 2*outer, " x ", floor,
        " screw_l=", screw_l, " tip82=-", engage, " lift=", lift, " fit_verified=0"));
}
countersink_seat(EMIT=true, FACETS=$fn);
