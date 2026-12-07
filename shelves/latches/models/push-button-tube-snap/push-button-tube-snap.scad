// L1-13 / L5-04 push-button tube snap: a sprung button on an inner tube pops through an outer tube's window. mm.
// Load: an axial pull +Z on the inner tube goes from its guide land's port edge into the button shank, then onto the
// outer window's UPPER rim (its teardrop's two flanks). The flange, seated on the land's flat inner face, keeps the
// button in. Release: press -X until the tip is under the inner tube's skin, then withdraw +Z.
// Geometry and defaults are web/model.js (2026-09). Departures: both windows (and the land's port) are one BOSL2
// teardrop cut along +X, radius PORT, point up, with parallel sides instead of the page's square radial wedge: a flat
// window top was a 2.5 mm ledge standing on end (Gate 7). The shank now loads two 45-degree flanks, CLR off each.
// The guide land is the bore with a flat at x = GUIDE left in, not separate blocks.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; switch to slop_measured("PETG", 0.4, "round") once the slop
// coupon (coupons/slop/) is read. Spring rate and button force are unknown; the spring is a bought length envelope,
// drawn DRAW_CLR short at each seated end, and its length follows POSE.
// Printing (PETG): both tubes standing on end (+z); the teardrop tops need no support, and the land's underside is a
// ledge under 1 mm. Button on its flange (+x), shank up.
// Assembly: drop the spring, then the button, down the inner tube's bore; the flange stops on the land.
// POSE 0..PRESS_END presses the button -X to TARGET; PRESS_END..1 slides the inner tube +Z by TRAVEL, still pressed.
RO = 11;          // mm outer tube outside radius
WALL = 1.8;       // mm outer tube wall
IN_WALL = 1.2;    // mm inner tube wall
OUT_L = 36;       // mm outer tube length
IN_L = 58;        // mm inner tube length
Z_OUT = 10;       // mm outer tube's lower end above the inner tube's
BTN_R = 2.3;      // mm button shank radius
FLANGE_T = 1.4;   // mm button flange thickness
FLANGE_R = 3.2;   // mm button flange radius
SPRING_R = 1.15;  // mm spring envelope radius (bought)
SEAT_R = 1.4;     // mm spring seat half-width
PROUD = 2.2;      // mm button tip past the outer wall at rest
CLR = 0.20;       // mm per face: tube fit, windows, land port. UNVERIFIED
DRAW_CLR = 0.05;  // mm a bought envelope is drawn under nominal on each seated face
TRAVEL = 26;      // mm inner tube withdrawal at POSE=1
PRESS_END = 0.5;  // POSE where the press ends and the slide begins
FACETS = 96;      // facets per circle, as the page
PART = "all";     // outer | button | inner | spring | all | none
POSE = 0;         // 0 locked; PRESS_END pressed; 1 pressed and withdrawn TRAVEL
EPS = 0.01;       // mm cut overshoot
include <BOSL2/std.scad>

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module push_button_tube_snap(ro=RO, wall=WALL, in_wall=IN_WALL, out_l=OUT_L, in_l=IN_L, z_out=Z_OUT,
        btn_r=BTN_R, flange_t=FLANGE_T, flange_r=FLANGE_R, spring_r=SPRING_R, seat_r=SEAT_R, proud=PROUD,
        clr=CLR, draw_clr=DRAW_CLR, travel=TRAVEL, press_end=PRESS_END, PART=PART, POSE=POSE,
        EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    f = cos(180/FACETS);                                    // facet chord factor, as the page
    ri_o = ro - wall;  ro_i = ri_o - clr;  ri_i = ro_i - in_wall;
    port = btn_r + clr;                                     // window half-size, square
    z_w = z_out + out_l/2;                                  // window centre at rest
    guide = sqrt((ri_i*f)^2 - flange_r^2) - clr;            // the land's flat face; the flange seats on it
    x_fl = guide - flange_t;                                // flange's rear face at rest
    x_seat = -sqrt((ri_i*f)^2 - seat_r^2) + clr;            // spring seat face
    target = sqrt((ro_i*f - clr)^2 - btn_r^2);              // tip x when fully pressed: under the inner skin by clr
    press_max = ro + proud - target;
    press = press_max*min(1, POSE/press_end);
    slide = travel*max(0, (POSE - press_end)/(1 - press_end));
    tip = ro + proud;
    limit = sqrt((ri_o*f)^2 - btn_r^2);                     // tip x where the shank leaves the outer wall
    overlap_at = press_end*(tip - limit)/press_max;
    spring_now = x_fl - press - x_seat;
    flange_gap = ri_i*f - norm([x_fl - press_max, flange_r]);
    end_gap = z_w + travel - btn_r - (z_out + out_l);
    assert(POSE >= 0 && POSE <= 1);
    assert(flange_r > port + 0.4, "flange does not overlap the land port");
    assert(guide - flange_t > x_seat + 2*draw_clr, "no room for the spring at rest");
    assert(x_fl - press_max > x_seat + 2*draw_clr, "spring has no length left at full press");
    assert(flange_gap > 0, "pressed flange rim hits the inner bore");
    assert(end_gap > 0, "TRAVEL does not take the button past the outer tube's end");
    assert(norm([guide, flange_r]) < ri_i*f, "land face corner leaves the bore");

    module window(z0) translate([(ro + 1)/2, 0, z0]) rotate([0, 0, -90]) teardrop(r=port, l=ro + 1, ang=45);
    module outer() difference() {
        translate([0, 0, z_out]) cylinder(r=ro, h=out_l);
        translate([0, 0, z_out - EPS]) cylinder(r=ri_o, h=out_l + 2*EPS);
        window(z_w);
    }
    module inner() translate([0, 0, slide]) difference() {
        cylinder(r=ro_i, h=in_l);
        difference() {                                      // the bore, less the guide land and the spring seat
            translate([0, 0, -EPS]) cylinder(r=ri_i, h=in_l + 2*EPS);
            translate([guide, -flange_r, z_w - flange_r]) cube([ro, 2*flange_r, 2*flange_r]);
            translate([-ro, -seat_r, z_w - seat_r]) cube([ro + x_seat, 2*seat_r, 2*seat_r]);
        }
        translate([guide - EPS, 0, 0]) window(z_w);         // land port and wall window, one square cut
    }
    module button() translate([-press, 0, z_w + slide]) rotate([0, 90, 0]) {
        translate([0, 0, x_fl]) cylinder(r=flange_r, h=flange_t);
        translate([0, 0, guide - EPS]) cylinder(r=btn_r, h=tip - guide + EPS);
    }
    module spring() translate([x_seat + draw_clr, 0, z_w + slide]) rotate([0, 90, 0])
        cylinder(r=spring_r, h=spring_now - 2*draw_clr);

    if (PART == "outer" || PART == "all") outer();
    if (PART == "inner" || PART == "all") inner();
    if (PART == "button" || PART == "all") button();
    if (PART == "spring" || PART == "all") spring();

    // Analytic volumes, by hand (true circles; 96 facets lose 0.07 %). The window removes, at each y, the teardrop's
    // height h(y) times the wall's x-thickness t(y); summed at 400 midpoints over |y| <= PORT.
    h = function(y) sqrt(port*port - y*y) + (abs(y) <= port/sqrt(2) ? port*sqrt(2) - abs(y) : sqrt(port*port - y*y));
    t = function(y) sqrt(ro*ro - y*y) - sqrt(ri_o*ri_o - y*y);
    dy = 2*port/400;
    v_win = dy*sum([for (i = [0:399]) let(y = -port + (i + 0.5)*dy) h(y)*t(y)]);
    v_outer = PI*(ro*ro - ri_o*ri_o)*out_l - v_win;
    v_button = PI*flange_r^2*flange_t + PI*btn_r^2*(tip - guide);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"outer\",\"button\",\"inner\",\"spring\"],",
        "\"bear\":[[\"button\",\"inner\"],[\"button\",\"outer\"],[\"inner\",\"outer\"]],",
        "\"moves\":[\"button\",\"inner\",\"spring\"],\"stays\":[\"outer\",\"inner\"],",
        "\"motion_windows\":{\"inner_moves\":[", press_end, ",1],\"inner_stays\":[[0,", press_end, "]]},",
        "\"print\":{\"outer\":\"+z\",\"inner\":\"+z\",\"button\":\"+x\"},\"bought\":[\"spring\"],",
        "\"clr\":", clr, ",\"analytic\":{\"outer\":", v_outer, ",\"button\":", v_button, "}}"));
    if (EMIT) echo("DERIVED", str("clr=", clr, " proud_at_rest=", proud, " proud_now=", tip - press - ro,
        " port=", 2*port, "x", 2*port, " guide_face_x=", guide, " press_max=", press_max, " press=", press,
        " slide=", slide, " overlap_at=", overlap_at, " click_at=0",
        " wall_engagement=", min(wall, tip - press - ri_o), " spring_len_rest=", x_fl - x_seat,
        " spring_len_now=", spring_now, " flange_rim_gap_pressed=", flange_gap,
        " release_past_end=", end_gap, " fit_verified=0 force=unknown"));
}
push_button_tube_snap(EMIT=true);
