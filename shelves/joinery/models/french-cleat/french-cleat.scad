// A1-20 hook-and-seat hanger / A5-21 printed French cleat: a printed cleat on a printed rail coupon. mm. 2026-10-19.
// Frame: wall at x=0, +x into the room, y along the wall, z up; rail underside on z=0 (the page's z0=30 dropped).
// Load: the holder's weight bears -z through the cleat's lower 45° bevel onto the rail's upper bevel; the bevel
// turns it into a pull toward the wall, so the cleat's back (x=0) seats on the wall. No lock against uplift.
// Two #8 flat-head wood screws hold the rail to the wall (heads at the front); two hold a holder to the cleat
// (heads at the back, wall side). The holder, the panel and its bottom spacer of web/model.js are not drawn.
// Proportions are web/model.js's (2026-09-17): d 12, rail and cleat 24, 45°, 0.20 normal gap, span 40.
// Chosen here: screw size, lengths and positions, the lift-and-pull release. No library: cube/polygon only.
// MEASURED: nothing. CLR 0.20 normal to the bevel and per face of the screw holes is UNVERIFIED.
// Print (PETG), both parts standing on their -y end ("+y"): every profile face, bevels included, is then a
// wall, and the hook lip bends within its layers, not across them. The page prints them on the wall face;
// that hangs the rail's bevel at exactly 45° and puts the cleat's lip across layers. Screw holes run
// horizontal, so they are teardrops pointing +y (30° from vertical). Watch elephant foot on the -y end and
// the sharp bevel edges (1 line at the arris).
// POSE: 0 hung and seated at CLR, 0…LIFT_END lift +z by the bevel rise, then pull +x clear of the rail.
D = 12;              // mm rail and cleat thickness (x); -D D=19.05 is the 3/4" ply shop rail
HR = 2*D;            // mm rail height at its front (the page's 24)
HC = 2*D;            // mm cleat height at its back (the page's 24)
ANG = 45;            // deg bevel, from horizontal
SPAN = 40;           // mm length of both parts along the wall (y)
CLR = 0.20;          // mm clearance, normal to the bevel and per face of the screw holes, UNVERIFIED
SCREW_D = 4.2;       // mm #8 wood screw major diameter (ASME B18.6.1)
HEAD_D = 8.4;        // mm #8 flat (82°, drawn 90°) head diameter (ASME B18.6.1)
RAIL_SCREW_L = 31.75;   // mm #8 x 1-1/4" into the wall, chosen
CLEAT_SCREW_L = 15.875; // mm #8 x 5/8" into the holder, chosen
DRAW_CLR = 0.05;     // mm bought envelopes under nominal where they seat
TRAVEL = D + 4;      // mm pull away from the wall after the lift
LIFT_END = 0.5;      // POSE where the lift ends and the pull starts
PART = "all";        // rail | cleat | rail_screw_a | rail_screw_b | cleat_screw_a | cleat_screw_b | all | none
POSE = 0;            // 0 hung, 1 lifted and pulled clear
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module french_cleat(d=D, hr=HR, hc=HC, ang=ANG, span=SPAN, clr=CLR, screw_d=SCREW_D, head_d=HEAD_D,
        rail_screw_l=RAIL_SCREW_L, cleat_screw_l=CLEAT_SCREW_L, draw_clr=DRAW_CLR, travel=TRAVEL,
        lift_end=LIFT_END, PART=PART, POSE=POSE, EMIT=false) {
    rise = d*tan(ang);  rail_back = hr - rise;  cleat_front = hc - rise;
    zc0 = rail_back + clr/cos(ang);          // cleat's back-bottom arris: parallel lines clr apart
    top = zc0 + hc;
    hole_r = screw_d/2 + clr;  head_r = head_d/2;
    zr = rail_back/2;                        // rail screw axis: middle of the rail's full-depth band
    zs = top - cleat_front/2;                // cleat screw axis: middle of the cleat's full-depth band
    ys = [-span/4 - head_d/4, span/4 - head_d/4];   // shifted -y so the +y teardrop tips keep a wall
    clamp = function(x) max(0, min(1, x));
    lift = (rise + 2*clr) * clamp(POSE/lift_end);
    pull = travel * clamp((POSE - lift_end)/(1 - lift_end));
    assert(POSE >= 0 && POSE <= 1);
    assert(rail_back >= 3 && cleat_front >= 3, "rail back or cleat front under 3 mm");
    assert(zr - head_r >= 1.2 && rail_back - zr - hole_r >= 1.2, "rail screw leaves under three lines");
    assert(zs - hole_r - (zc0 + rise) >= 1.2 && zs - head_r - (zc0 + head_r - hole_r) >= 1.2, "cleat screw leaves the cleat front");
    assert(top - zs - head_r >= 1.2, "cleat screw too near the cleat top");
    assert(span/2 - (ys[1] + 2*head_r) >= 1.2 && ys[0] - head_r + span/2 >= 1.2, "screw too near an end");

    // Sections in xz, extruded along y over the span.
    module xz() translate([0, span/2, 0]) rotate([90, 0, 0]) linear_extrude(span) children();
    // Teardrop in the yz section, tip toward +y (the build direction), for a hole along x.
    module drop(r) hull() { circle(r=r, $fn=48); polygon([[-0.01, 2*r - 0.02], [0.01, 2*r - 0.02], [0, 2*r]]); }
    // A countersunk teardrop hole along x, its face at x=x_face, head side toward `dir` (+1 or -1).
    module cs_hole(x_face, dir, y, z, len) {
        cs = head_r - hole_r;  // countersink depth at 90°
        translate([x_face, y, z]) scale([dir, 1, 1]) rotate([0, 90, 0]) {
            translate([0, 0, -len - EPS]) linear_extrude(len + 2*EPS) drop(hole_r);
            // One 90° cone run 1 mm past the face, so no cut face lies on the part's face.
            translate([0, 0, -cs]) linear_extrude(cs + 1, scale=(head_r + 1)/hole_r) drop(hole_r);
        }
    }
    // #8 flat-head wood screw envelope: head top at x_face, shank toward -dir.
    module screw(x_face, dir, y, z, len) {
        rh = head_r - sqrt(2)*draw_clr;  rs = screw_d/2 - draw_clr;
        translate([x_face, y, z]) scale([dir, 1, 1]) rotate([0, -90, 0]) {
            cylinder(r1=rh, r2=rs, h=rh - rs, $fn=32);
            cylinder(r=rs, h=len - 2, $fn=32);
            translate([0, 0, len - 2 - EPS]) cylinder(r1=rs, r2=0.5, h=2 + EPS, $fn=32);
        }
    }

    module rail() difference() {
        xz() polygon([[0, 0], [d, 0], [d, hr], [0, rail_back]]);
        for (y = ys) cs_hole(d, 1, y, zr, d);
    }
    module cleat() difference() {
        xz() polygon([[0, zc0], [d, zc0 + rise], [d, top], [0, top]]);
        for (y = ys) cs_hole(0, -1, y, zs, d);
    }
    names = ["a", "b"];
    if (PART == "rail" || PART == "all") rail();
    for (i = [0:1]) if (PART == str("rail_screw_", names[i]) || PART == "all")
        screw(d, 1, ys[i], zr, rail_screw_l);
    translate([pull, 0, lift]) {
        if (PART == "cleat" || PART == "all") cleat();
        for (i = [0:1]) if (PART == str("cleat_screw_", names[i]) || PART == "all")
            screw(0, -1, ys[i], zs, cleat_screw_l);
    }

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail\",\"cleat\",\"rail_screw_a\",\"rail_screw_b\",",
        "\"cleat_screw_a\",\"cleat_screw_b\"],",
        "\"bear\":[[\"rail\",\"cleat\"],[\"rail\",\"rail_screw_a\"],[\"rail\",\"rail_screw_b\"],",
        "[\"cleat\",\"cleat_screw_a\"],[\"cleat\",\"cleat_screw_b\"]],",
        "\"moves\":[\"cleat\",\"cleat_screw_a\",\"cleat_screw_b\"],\"stays\":[\"rail\",\"rail_screw_a\",\"rail_screw_b\"],",
        "\"print\":{\"rail\":\"+y\",\"cleat\":\"+y\"},",
        "\"bought\":[\"rail_screw_a\",\"rail_screw_b\",\"cleat_screw_a\",\"cleat_screw_b\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("rise=", rise, " rail_back=", rail_back, " cleat_front=", cleat_front,
        " normal_gap=", (zc0 - rail_back)*cos(ang), " vertical_gap=", zc0 - rail_back, " bearing=", d/cos(ang),
        " cleat_bottom_z=", zc0, " cleat_top_z=", top, " lift=", lift, " pull=", pull,
        " lift_to_clear=", rise + clr/cos(ang), " screw_hole=", 2*hole_r, " countersink=", head_d,
        " rail_screw_z=", zr, " cleat_screw_z=", zs, " screw_y=", ys, " fit_verified=0 load_tested=0"));
}
french_cleat(EMIT=true);
