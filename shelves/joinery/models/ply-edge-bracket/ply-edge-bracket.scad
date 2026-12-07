// A5-32 3/4 in ply edge bracket / channel: face-fasten, not edge. mm. 2026-10-19. Full size, no SCALE.
// One printed part, the bracket: a floor and two cheeks forming an 18.7 mm channel; the +x cheek carries two
// clearance bores. Frame: panel broad faces normal to x, its edge along y on z=0, screws driven along -x.
// Load: the panel's weight bears -z on the channel floor (top face z=-CLR); lateral load is taken by the
// cheeks and by the two screws in the panel's broad face, never in its laminated edge.
// No library: cube() and polygon() only (BOSL2 has no wood screw). Defaults are web/model.js's (2026-09-17).
// MEASURED: nothing. Panel 18.3 is the page's actual 3/4 in ply (INDEX: actual 23/32); measure your sheet and
// set STOCK. CLR 0.20 per face is UNVERIFIED. CHOSEN here: SCREW_L 20 (stock length; the page's 14 mm
// embed becomes 14.75), teardrop bores, and the panel's blind bore drawn at the shank envelope. Drill a real
// pilot to the screw maker's size. Screw and panel are bought envelopes, threads omitted; the screw is a 4 mm
// pan-head wood screw drawn to the page's head (Ø8 x 3), DRAW_CLR under on its shank and seat.
// POSE: 0 assembled; 0-0.5 both screws back out +x; 0.5-1 the panel lifts out +z.
// The bracket itself must be supported by or fixed to the surrounding work; this coupon rates nothing.
// Print (PETG): floor down (+z), no supports; the cheek bores are teardrops pointing +z so their crowns
// self-support. Watch elephant foot at the inside floor corners (it narrows the slot) and layer splits at the
// cheek roots under lateral load.
STOCK = 18.3;        // mm actual plywood thickness (the page's 3/4 in ply)
W = 60;              // mm bracket and panel length along the edge (y)
PANEL_H = 70;        // mm panel offcut height drawn above its edge
LAND_H = 26;         // mm cheek height above the panel edge
WALL = 5;            // mm cheek thickness
BASE = 5;            // mm floor thickness
SCREW_D = 4;         // mm wood screw nominal diameter
SCREW_L = 20;        // mm wood screw length under the head, CHOSEN stock length
SCREW_PITCH = 36;    // mm screw spacing along y
SCREW_Z = 13;        // mm screw axis above the panel edge
HEAD_D = 8;          // mm pan head diameter (page envelope)
HEAD_T = 3;          // mm pan head height (page envelope)
CLR = 0.20;          // mm clearance per face: slot cheeks, floor gap, bore radius, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
LIFT_EXTRA = 5;      // mm panel lift beyond the cheek tops at POSE 1
PART = "all";        // bracket | panel | screw_a | screw_b | all | none
POSE = 0;            // 0 assembled; 0-0.5 screws withdraw +x; 0.5-1 panel lifts +z
$fn = 48;

module ply_edge_bracket(stock=STOCK, w=W, panel_h=PANEL_H, land_h=LAND_H, wall=WALL, base=BASE,
        screw_d=SCREW_D, screw_l=SCREW_L, screw_pitch=SCREW_PITCH, screw_z=SCREW_Z, head_d=HEAD_D,
        head_t=HEAD_T, clr=CLR, draw_clr=DRAW_CLR, lift_extra=LIFT_EXTRA, PART=PART, POSE=POSE, EMIT=false) {
    inside = stock + 2*clr;  outer = inside + 2*wall;
    xi = inside/2;  xo = xi + wall;                  // cheek inner and outer faces
    r = screw_d/2 + clr;                            // bore radius
    ys = [-screw_pitch/2, screw_pitch/2];
    seat = xo + draw_clr;                           // head underside
    tip = seat - screw_l;
    embed = stock/2 - tip;                          // thread length in the panel
    pilot_end = tip - 0.5;
    travel = screw_l + 2;                           // tip clears the cheek's outer face
    lift = land_h + clr + lift_extra;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    sx = travel*win(0, 0.5);  pz = lift*win(0.5, 1);
    edge_y = w/2 - screw_pitch/2 - r;  edge_z = land_h - screw_z - r*sqrt(2);
    assert(POSE >= 0 && POSE <= 1);
    assert(min(wall, base) >= 2, "cheek or floor under 2 mm");
    assert(embed < stock - 1, "screw tip within 1 mm of the far face");
    assert(screw_z - r > 2 && edge_z > 2 && edge_y > 2, "bore under 2 mm from an edge");
    assert(tip + travel > xo, "withdrawn screw still in the cheek");

    module tear(rr) polygon(concat([for (i = [0:$fn]) let(a = 45 - 270*i/$fn) [rr*cos(a), rr*sin(a)]],
        [[0, rr*sqrt(2)]]));   // circle plus a 45-degree crown on +z (2D: x = y, y = z)
    module bracket() difference() {
        union() {
            translate([-xo, -w/2, -clr - base]) cube([outer, w, base]);
            translate([-xo, -w/2, -clr - 0.01]) cube([wall, w, land_h + clr + 0.01]);
            translate([xi, -w/2, -clr - 0.01]) cube([wall, w, land_h + clr + 0.01]);
        }
        for (y = ys) translate([xi - 0.01, y, screw_z]) rotate([90, 0, 90])
            linear_extrude(wall + 0.02) tear(r);
    }
    module panel() translate([0, 0, pz]) difference() {
        translate([-stock/2, -w/2, 0]) cube([stock, w, panel_h]);
        for (y = ys) translate([pilot_end, y, screw_z]) rotate([0, 90, 0])
            cylinder(d=screw_d, h=stock/2 - pilot_end + 0.01);
    }
    module screw(y) translate([sx, y, screw_z]) rotate([0, 90, 0]) {
        translate([0, 0, tip]) cylinder(d=screw_d - 2*draw_clr, h=seat - tip + 0.01);
        translate([0, 0, seat]) cylinder(d=head_d, h=head_t);
    }
    if (PART == "bracket" || PART == "all") bracket();
    if (PART == "panel" || PART == "all") panel();
    if (PART == "screw_a" || PART == "all") screw(ys[0]);
    if (PART == "screw_b" || PART == "all") screw(ys[1]);

    a_tear = PI*r*r + r*r*(1 - PI/4);
    v_bracket = outer*w*base + 2*wall*w*(land_h + clr) - 2*a_tear*wall;
    v_panel = stock*w*panel_h - 2*PI*(screw_d/2)^2*(stock/2 - pilot_end);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"bracket\",\"panel\",\"screw_a\",\"screw_b\"],",
        "\"bear\":[[\"panel\",\"bracket\"],[\"screw_a\",\"bracket\"],[\"screw_b\",\"bracket\"],",
        "[\"screw_a\",\"panel\"],[\"screw_b\",\"panel\"]],",
        "\"moves\":[\"screw_a\",\"screw_b\",\"panel\"],\"stays\":[\"bracket\"],",
        "\"print\":{\"bracket\":\"+z\"},\"bought\":[\"panel\",\"screw_a\",\"screw_b\"],\"clr\":", clr, ",",
        "\"analytic\":{\"bracket\":", v_bracket, "}}"));
    if (EMIT) echo("DERIVED", str("panel=", stock, " slot=", inside, " outer=", outer, " bore_d=", 2*r,
        " screw=", screw_d, "x", screw_l, " embed=", embed, " far_face_left=", stock - embed,
        " floor_bearing_mm2=", stock*w, " cheek_face_mm2=", 2*land_h*w, " bore_edge_y=", edge_y,
        " crown_to_top=", edge_z, " screw_travel=", travel, " panel_lift=", lift, " fit_verified=0"));
}
ply_edge_bracket(EMIT=true);
