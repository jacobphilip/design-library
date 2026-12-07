// L7-12 print in place versus pin: the FDM half, a rocker on capped trunnions captive in its housing. mm. 2026-10-20.
// One print, two bodies: housing (base, boss plates, roof bar) and rocker (paddle, hub, trunnions, caps, legs).
// Load: push the +X paddle down; the trunnions bear on the housing bores (radial), the conical caps on their
// countersinks (axial). The leg tip meets the base plate at stop_deg, just past the 22 deg stroke.
// Dimensions are web/model.js P (FDM state) 2026-10-20. No library: cube, cylinder, rotate_extrude only.
// CHOICES, not on the page: caps are 45-ish cones countersunk CAP_T into the boss plates (the page hangs flat caps
// outside); the upper boss's inner face is a cone about the pin axis at OVH deg, and the rocker's top follows it at
// CLR, so the plate prints over the rocker; the paddle underside rises from the hub and from two legs at OVH; the
// base is a closed plate and a ROOF_T bar ties the bosses, so the upper boss has walls under it.
// MEASURED: nothing. CLR 0.20 per face (radial, and normal to every cone) is the page's figure, UNVERIFIED.
// Not modelled: the moulded half (separate bored rocker, split bosses, headed pin); this file is its contrast.
// Print (PETG or PLA): pin axis vertical, as the page says: both bodies grow +y from y = -(BEARING_Y+WALL); the
// lower boss, base edge, bottom cap and both legs are on the bed. Every face faces up, is a wall, or is a cone
// within 90-OVH deg of vertical. Watch elephant foot around the bottom cap (0.25 mm ring gap at the bed): it
// can weld the cap to the boss. Break the rocker free by rocking it before loading it.
L = 40;              // mm housing length (x)
BASE = 3;            // mm base plate thickness (z)
WALL = 4;            // mm boss plate thickness (y)
PIVOT = 12;          // mm pin axis height above the base underside
BOSS_W = 20;         // mm boss plate width (x)
BOSS_H = 18;         // mm boss plate height (z), centred on the pivot
BEARING_Y = 9;       // mm boss plate inner face from the centre plane (y)
ROCK_L = 34;         // mm rocker paddle length, tip to tip (x)
ROCK_W = 12;         // mm rocker hub width (y)
ROCK_T = 4;          // mm rocker paddle thickness (z)
HUB_R = 5.5;         // mm rocker hub radius
PIN_R = 3;           // mm trunnion radius
CAP_R = 4.5;         // mm cap radius at the boss outer face
CAP_T = 2;           // mm cap depth, countersunk into the boss plate (CHOICE)
ANGLE = 22;          // deg paddle stroke at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
OVH = 46;            // deg every printed underside cone from horizontal (CHOICE: steeper than the 45 deg limit)
ROOF_T = 2;          // mm roof bar thickness (z) tying the boss tops (CHOICE)
PART = "all";        // housing | rocker | all | none
POSE = 0;            // 0 paddle level, at rest; 1 +X paddle pushed down ANGLE
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module print_in_place_vs_pin(l=L, base=BASE, wall=WALL, pivot=PIVOT, boss_w=BOSS_W, boss_h=BOSS_H,
        bearing_y=BEARING_Y, rock_l=ROCK_L, rock_w=ROCK_W, rock_t=ROCK_T, hub_r=HUB_R, pin_r=PIN_R,
        cap_r=CAP_R, cap_t=CAP_T, angle=ANGLE, clr=CLR, ovh=OVH, roof_t=ROOF_T, PART=PART, POSE=POSE,
        EMIT=false) {
    c = max(0.05, clr);
    k = tan(ovh);                                      // rise in y per mm of run, every underside cone
    y0 = -(bearing_y + wall);                          // bed plane: boss outer face, cap and legs
    y1 = bearing_y + wall;                             // top plane
    bore = pin_r + c;
    cap_slope = (cap_r - pin_r) / cap_t;               // cap cone radius change per mm of y
    cs = c * sqrt(1 + cap_slope * cap_slope);          // radial offset giving c normal to the cap cone
    cs_y = (cs - c) / cap_slope;                       // the countersink meets the bore this far inside the cap
    lift = c * sqrt(1 + k * k);                        // vertical offset giving c normal to the bell cone
    y_h = function(r) bearing_y - k * (r - bore);      // housing bell, the upper boss's underside
    y_t = function(r) y_h(r) - lift;                   // rocker top under it
    y_b = function(r) -rock_w / 2 - k * (hub_r - r);   // rocker underside rising from the hub
    r_block = sqrt(boss_w * boss_w + boss_h * boss_h) / 2;   // farthest boss corner from the axis
    leg_x = r_block + c;                               // legs start outside every boss corner's sweep
    y_leg = -(bearing_y - c);                          // the leg-side underside starts here at leg_x
    z_top = pivot + boss_h / 2;
    a = angle * min(1, max(0, POSE));
    // Stop: the +X leg's outer lower corner (rock_l/2, -rock_t/2) reaches the base plate top.
    rc = sqrt(rock_l * rock_l / 4 + rock_t * rock_t / 4);
    stop = asin((pivot - base) / rc) - atan(rock_t / rock_l);
    floor_gap = pivot - base - rc * sin(angle + atan(rock_t / rock_l));
    // Roof: the -X paddle's top corner where it passes under the roof bar's edge (x' = -boss_w/2).
    xr = (boss_w / 2 + rock_t / 2 * sin(angle)) / cos(angle);
    roof_gap = (z_top - roof_t) - (pivot + xr * sin(angle) + rock_t / 2 * cos(angle));
    assert(POSE >= 0 && POSE <= 1);
    assert(stop > angle, "the leg hits the base inside the stroke");
    assert(roof_gap >= c, "the paddle hits the roof bar inside the stroke");
    assert(y_t(leg_x) > y_leg + 1.2, "the paddle is under three lines deep at the legs");
    assert(cap_t < wall - 1, "the countersink leaves under 1 mm of straight bore");

    // Axisymmetric solids are drawn about local z, then laid on the pin axis (global y) at the pivot.
    module on_axis() translate([0, 0, pivot]) rotate([-90, 0, 0]) children();
    // tw turns a solid half a facet about the axis, so its meridian edges never land on another 64-gon's edges.
    module rev(pts, tw=0) on_axis() rotate([0, 0, tw]) rotate_extrude() polygon(pts);
    hf = 180 / $fn;
    module xz(h, ya) translate([0, ya, pivot]) rotate([-90, 0, 0]) linear_extrude(h) children();

    module housing() difference() {
        union() {
            translate([-l / 2, y0, 0]) cube([l, y1 - y0, base]);                              // base plate
            translate([-boss_w / 2, y0, 0]) cube([boss_w, wall, z_top]);                      // lower boss
            translate([-boss_w / 2, y0, z_top - roof_t]) cube([boss_w, y1 - y0, roof_t]);     // roof bar
            difference() {                                                                    // upper boss, belled
                translate([-boss_w / 2, -bearing_y, 0]) cube([boss_w, y1 + bearing_y, z_top]);
                rev([[0, y_h(2 * l) - 1], [2 * l, y_h(2 * l) - 1], [2 * l, y_h(2 * l)], [0, y_h(0)]], hf);
            }
        }
        on_axis() translate([0, 0, y0 - 1]) cylinder(r=bore, h=y1 - y0 + 2);
        // Countersinks: each cone runs 0.5 mm on into the bore, so its rim is cut away, never lying on the bore wall.
        rev([[0, y0 - 1], [cap_r + cs + cap_slope, y0 - 1], [bore - 0.5 * cap_slope, y0 + cap_t + cs_y + 0.5],
            [0, y0 + cap_t + cs_y + 0.5]]);
        rev([[0, y1 - cap_t - cs_y - 0.5], [bore - 0.5 * cap_slope, y1 - cap_t - cs_y - 0.5],
            [cap_r + cs + cap_slope, y1 + 1], [0, y1 + 1]]);
    }

    module rocker() union() {
        difference() {
            intersection() {
                xz(rock_w / 2 - y0, y0) union() { circle(r=hub_r); square([rock_l, rock_t], center=true); }
                union() {
                    rev([[0, y_b(0)], [2 * l, y_b(2 * l)], [2 * l, y_b(2 * l) + 1], [0, y_b(2 * l) + 1]], hf);
                    translate([0, 0, pivot - l]) linear_extrude(2 * l) polygon([[-l, y0 - 1], [-leg_x, y0 - 1],
                        [-leg_x, y_leg], [0, y_leg + k * leg_x], [leg_x, y_leg], [leg_x, y0 - 1], [l, y0 - 1],
                        [l, y1], [-l, y1]]);
                }
            }
            rev([[0, y_t(0)], [leg_x, y_t(leg_x)], [leg_x, y1 + 1], [0, y1 + 1]], hf);
        }
        rev([[0, y0], [cap_r, y0], [pin_r, y0 + cap_t], [pin_r, y1 - cap_t], [cap_r, y1], [0, y1]]);
    }

    if (PART == "housing" || PART == "all") housing();
    if (PART == "rocker" || PART == "all")
        translate([0, 0, pivot]) rotate([0, a, 0]) translate([0, 0, -pivot]) rocker();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"rocker\"],\"bear\":[[\"housing\",\"rocker\"]],",
        "\"moves\":[\"rocker\"],\"stays\":[\"housing\"],\"print\":{\"housing\":\"+y\",\"rocker\":\"+y\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bore_d=", 2 * bore, " trunnion_d=", 2 * pin_r,
        " bearing_len=", wall - cap_t, " cap_cone_from_vertical_deg=", atan(cap_slope),
        " countersink_radial_gap=", cs, " bell_from_horizontal_deg=", ovh, " bell_vertical_gap=", lift,
        " leg_x=", leg_x, " angle_deg=", a, " stroke_deg=", angle, " stop_deg=", stop,
        " floor_gap_at_stroke=", floor_gap, " roof_gap_at_stroke=", roof_gap, " one_print=1 fit_verified=0"));
}
print_in_place_vs_pin(EMIT=true);
