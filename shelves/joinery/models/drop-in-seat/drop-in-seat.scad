// A5-05 arc drop-in seat and back-stop (M91). mm. 2026-10-19. Two prints: plate and curved wall.
// The plate is a 70 x 40 slab with a blind 110-degree arc groove and a raised outer back-stop; the wall
// is a 3 mm curved strip that drops straight down (-z) into the groove. Arc centre on the plate's front edge.
// Load: the wall's weight bears -z on the groove floor (z=FLOOR), face on face, as the page intends; its
// cheeks locate the curve at CLR per face, and outward radial load lands on the groove's outer cheek and the
// back-stop above it. Nothing holds the wall against uplift: gravity seat, bond it if removal is unwanted.
// No library: polygon() and linear_extrude() only, so it evaluates fast and can run live on a page.
// Geometry and defaults are web/model.js's derive() and pieces() (2026-10-19): radius 25, wall 3, seat 3,
// span 110, stop 4 x 8, 0.2 radial and arc-end gaps; the arc ends get END = asin(CLR/ri) of extra groove.
// Chosen here: wall and groove share the same arc vertices, so every chord gap is CLR*cos(step/2) or more;
// LIFT 30 is the page's Open slider maximum, enough to clear the back-stop.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's radial fit, its source the scrubber seat).
// Print (PETG): plate flat as modelled (+z), groove and stop open upward, no supports. Wall upright on its
// arc edge (+z), as modelled; the curve keeps it standing, add a brim if it lifts. Trim elephant foot off
// the wall's bottom edge and the groove floor corners before testing. An upright wall can split along its
// layers if bent; the seat depth and back-stop shorten its unbraced root.
LEN = 70;           // mm plate length, x
W = 40;             // mm plate depth, y (arc centre on its front edge, y=0)
FLOOR = 3;          // mm plate under the groove
SEAT = 3;           // mm groove depth
RADIUS = 25;        // mm wall centre-line radius
WALL = 3;           // mm curved wall thickness
HEIGHT = 24;        // mm curved wall height
SPAN = 110;         // deg arc span, centred on +y
STOP_T = 4;         // mm back-stop radial thickness
STOP_H = 8;         // mm back-stop height above the plate top
CLR = 0.20;         // mm clearance per face, radial and arc ends, UNVERIFIED
SEGS = 48;          // arc chords across SPAN (the page's 48)
LIFT = 30;          // mm wall lift at POSE 1
PART = "all";       // plate | wall | all | none
POSE = 0;           // 0 = wall seated on the groove floor, 1 = lifted LIFT straight up (+z)
EPS = 0.01;         // mm union overlap

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module drop_in_seat(plate_l=LEN, w=W, floor_t=FLOOR, seat=SEAT, radius=RADIUS, wall=WALL, height=HEIGHT,
        span=SPAN, stop_t=STOP_T, stop_h=STOP_H, clr=CLR, segs=SEGS, lift=LIFT,
        PART=PART, POSE=POSE, EMIT=false) {
    ri = radius - wall/2;  ro = radius + wall/2;
    a = 90 - span/2;  b = 90 + span/2;
    end = asin(clr/ri);                    // deg extra groove at each arc end: CLR at the wall's inner corner
    gr = ri - clr;  go = ro + clr;  top = floor_t + seat;
    land = min(plate_l/2 - go*cos(a - end), w - go, gr*sin(a - end));
    angs = [for (i = [0:segs]) a + (b - a)*i/segs];
    gangs = concat([a - end], angs, [b + end]);
    pt = function(r, t) [r*cos(t), r*sin(t)];
    band = function(r_out, r_in, ts) concat([for (t = ts) pt(r_out, t)], [for (i = [len(ts) - 1:-1:0]) pt(r_in, ts[i])]);
    step = (b - a)/segs;
    gap_min = clr*cos(step/2);             // chord-to-chord gap between wall and groove
    assert(POSE >= 0 && POSE <= 1);
    assert(min(floor_t, wall, stop_t, land) >= 2, "floor, wall, stop or plate land under 2 mm");
    assert(height > seat && stop_h > 0, "wall must stand above the seat");
    assert(lift > seat + stop_h, "LIFT does not clear the back-stop");
    assert(go + stop_t < w && (go + stop_t)*cos(a) < plate_l/2, "back-stop runs off the plate");

    module plate() union() {
        translate([-plate_l/2, 0, 0]) cube([plate_l, w, floor_t]);
        translate([0, 0, floor_t - EPS]) linear_extrude(seat + EPS) difference() {
            translate([-plate_l/2, 0]) square([plate_l, w]);
            polygon(band(go, gr, gangs));
        }
        translate([0, 0, top - EPS]) linear_extrude(stop_h + EPS) polygon(band(go + stop_t, go, angs));
    }
    module wallp() translate([0, 0, floor_t + lift*POSE]) linear_extrude(height) polygon(band(ro, ri, angs));

    if (PART == "plate" || PART == "all") plate();
    if (PART == "wall" || PART == "all") wallp();

    // Analytic volumes: chord polygons, so the arc areas carry the chord factor sin(step)/step.
    f = sin(step)/(step*PI/180);
    ring = function(r1, r0, deg) (r1*r1 - r0*r0)/2*deg*PI/180;
    g_area = ring(go, gr, span)*f + 2*ring(go, gr, end)*sin(end)/(end*PI/180);
    v_plate = plate_l*w*top - g_area*seat + ring(go + stop_t, go, span)*f*stop_h;
    v_wall = ring(ro, ri, span)*f*height;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"wall\"],\"bear\":[[\"wall\",\"plate\"]],",
        "\"moves\":[\"wall\"],\"stays\":[\"plate\"],\"clr\":", clr, ",",
        "\"print\":{\"plate\":\"+z\",\"wall\":\"+z\"},\"bought\":[],",
        "\"analytic\":{\"plate\":", v_plate, ",\"wall\":", v_wall, "}}"));
    if (EMIT) echo("DERIVED", str("wall_r=", ri, "..", ro, " groove_r=", gr, "..", go, " groove_w=", go - gr,
        " clr_per_face=", clr, " chord_gap_min=", gap_min, " end_extra_deg=", end, " seat_engagement=", seat,
        " floor=", floor_t, " land=", land, " stop=", stop_t, "x", stop_h, " braced_height=", seat + stop_h,
        " bearing_area=", ring(ro, ri, span)*f, " lift=", lift*POSE, " uplift_retention=0 fit_verified=0"));
}
drop_in_seat(EMIT=true);
