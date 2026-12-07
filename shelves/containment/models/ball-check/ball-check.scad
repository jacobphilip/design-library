// C6-04 ball check: printed body with a cone-led O-ring seat, and a screw-on cage cap. mm. 2026-10-20.
// Reverse flow (from the cap outlet, -Z) presses the bought ball (12 mm, ISO 3290) onto the O-ring's inner edge;
// the ring carries it to the gland floor, the body's +Z face at GLAND_Z. Forward flow (inlet, +Z) lifts the ball LIFT
// onto the inner ends of the cap's three stop fins (FIN_IN from the axis, clear of the outlet bore). No spring.
// From web/model.js (2026-10-19): 12 ball, 45 cone, 6 inlet bore, 6 lift, 18 chamber (cage radius 9), body top 24
// (its cage top), 1.8 wall. Departures: the page's cutaway cage (two ribs) cannot hold a ball, so the cage is a
// separate cap (the grade's make); the page's bought soft cone is no stock part, so the soft seat is an AS568-011
// O-ring (7.65 x 1.78) in a gland, the 45 cone leading the ball onto it. CHOSEN, not on the page: the O-ring size,
// gland, M26x1.5 cap thread (ISO 261 fine), 8 engagement, 3 ceiling, 3 x 1.8 fins from r 3.2, 32 cap OD.
// BOSL2 threaded_rod() owns the thread; both helices share one centre, the mask shifted P/2 to stay in phase.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (thread flanks via $slop, cap ceiling to body rim, ring to
// gland wall). The ring sits unloaded with no squeeze or stretch; the page gives none. A loose ring may lift under
// forward flow: if it does, tighten RING_CLR after a trial. Cracking head, leak rate and service pressure unknown;
// a wet bench coupon only (U6 reverse column), bought fittings carry service pressure. Joint is unsealed thread.
// Print (PETG, 0.4): body base down (+z), cone faces up, no supports. Cap upside down (-z), top on the bed, fins
// and internal thread grow up. Watch the thread's 30 deg lower flanks and the gland's square floor corner.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
BALL_D = 12;         // mm bought ball diameter, ISO 3290 (page ball)
BORE_R = 3;          // mm inlet and outlet bore radius (page bore, 6 inlet ID)
CONE = 45;           // deg lead-in cone to the radial plane (page angle)
CHAMBER_R = 9;       // mm ball chamber radius (page cageR)
LIFT = 6;            // mm ball lift to the cage stop (page lift)
BODY_TOP = 24;       // mm body rim height (page cageTop)
WALL = 1.8;          // mm minimum wall, 4 roads of 0.45 (page wall)
RING_ID = 7.65;      // mm O-ring inside diameter, AS568-011 (CHOSEN)
RING_CS = 1.78;      // mm O-ring cross-section, AS568-011 (CHOSEN)
GLAND_Z = 4;         // mm gland floor height (page seatZ)
THREAD_D = 26;       // mm cap thread major diameter, M26x1.5 (CHOSEN)
PITCH = 1.5;         // mm thread pitch (CHOSEN)
ENGAGE = 8;          // mm thread engagement, cap skirt length (CHOSEN)
CEIL = 3;            // mm cap ceiling thickness (CHOSEN)
CAP_R = 16;          // mm cap outside radius (CHOSEN)
FIN_W = 1.8;         // mm stop fin thickness (CHOSEN, = WALL)
FINS = 3;            // stop fins (CHOSEN)
FIN_IN = 3.2;        // mm fin inner end from the axis, BORE_R + 0.2 so no fin crosses the outlet (CHOSEN)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
RING_CLR = 0.20;     // mm O-ring OD to gland wall, radial, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
PART = "all";        // body | cap | ball | oring | all | none
POSE = 0;            // 0 seated (reverse flow, closed); 1 lifted onto the fins (forward flow, open)
$fn = 64;

// Composition API: explicit arguments; every derived value is local.
module ball_check(ball_d=BALL_D, bore_r=BORE_R, cone=CONE, chamber_r=CHAMBER_R, lift=LIFT, body_top=BODY_TOP,
        wall=WALL, ring_id=RING_ID, ring_cs=RING_CS, gland_z=GLAND_Z, thread_d=THREAD_D, pitch=PITCH,
        engage=ENGAGE, ceil_t=CEIL, cap_r=CAP_R, fin_w=FIN_W, fins=FINS, fin_in=FIN_IN, clr=CLR, ring_clr=RING_CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    rb = ball_d / 2;
    tube_r = ring_id / 2 + ring_cs / 2;                    // O-ring section centre radius
    tube_z = gland_z + ring_cs / 2;
    gland_r = ring_id / 2 + ring_cs + ring_clr;
    gland_top = gland_z + ring_cs;
    cone_top = gland_top + (chamber_r - gland_r) * tan(cone);
    zc0 = tube_z + sqrt(pow(rb + ring_cs / 2, 2) - tube_r * tube_r);   // seated ball centre, tangent to the ring
    zc = zc0 + lift * max(0, min(1, POSE));
    ball_top = zc0 + rb + lift;                            // the nominal ball's top at full lift
    stop_z = zc0 + lift + sqrt(rb * rb - fin_in * fin_in); // fin undersides: the ball meets their inner edges at full lift
    contact_r = tube_r * rb / (rb + ring_cs / 2);
    contact_z = zc0 - (zc0 - tube_z) * rb / (rb + ring_cs / 2);
    // Cone line, z = gland_top + (r - gland_r) tan(cone): the seated ball's nearest approach to it.
    m = tan(cone);  foot = (zc0 - gland_top + gland_r * m) * m / (1 + m * m);
    fr = max(gland_r, min(chamber_r, foot));
    cone_gap = sqrt(fr * fr + pow(zc0 - (gland_top + (fr - gland_r) * m), 2)) - rb;
    floor_gap = zc0 - sqrt(rb * rb - bore_r * bore_r) - gland_z;   // ball surface at the bore edge, above the floor
    thr_bot = body_top - engage - 2;                       // body thread starts below the cap skirt
    skirt_z = body_top - engage;
    ceil_z = body_top + clr;
    cap_top = ceil_z + ceil_t;
    rod_zc = body_top - engage / 2 - 1;  rod_l = engage + 6;   // one helix centre for both threads
    minor_r = thread_d / 2 - 1.0825 * pitch / 2;           // ISO 261 basic minor, for the wall readout
    fin_l = sqrt(pow(chamber_r - clr, 2) - pow(fin_w / 2, 2));
    a_in = PI * bore_r * bore_r;
    a_annulus = PI * (chamber_r * chamber_r - rb * rb);
    a_curtain = 2 * PI * contact_r * lift * sin(cone);     // gap at the contact circle at full lift, approx.
    assert(POSE >= 0 && POSE <= 1);
    assert(ring_id / 2 > bore_r, "O-ring falls into the bore");
    assert(cone_gap >= clr && floor_gap >= clr, "seated ball touches the printed body");
    assert(ball_top < body_top, "cage stop above the body rim; the ball could leave the chamber");
    assert(fin_in > bore_r && fin_in < rb, "fins cross the outlet, or miss the ball");
    assert(skirt_z > cone_top + 1, "thread zone runs into the cone");
    assert(minor_r - chamber_r >= wall, "body wall under the thread is under WALL");
    assert(cap_r - (thread_d / 2 + 2 * clr) >= wall, "cap skirt under WALL");
    assert(a_annulus >= a_in, "chamber annulus chokes the inlet");

    // BOSL2's internal mask comes half a pitch out of phase with its rod (checked: 30.6 mm3 overlap unshifted).
    module rod(internal) translate([0, 0, rod_zc + (internal ? pitch / 2 : 0)])
        threaded_rod(d=thread_d, l=rod_l, pitch=pitch, internal=internal, blunt_start=false, $slop=clr);
    module slab(z0, z1) translate([-50, -50, z0]) cube([100, 100, z1 - z0]);

    module body() difference() {
        union() {
            cylinder(r=thread_d / 2, h=thr_bot + 0.01);
            intersection() { rod(false); slab(thr_bot, body_top); }
        }
        rotate_extrude() polygon([[0, -1], [bore_r, -1], [bore_r, gland_z], [gland_r, gland_z],
            [gland_r, gland_top], [chamber_r, cone_top], [chamber_r, body_top + 1], [0, body_top + 1]]);
    }
    module cap() union() {
        difference() {
            translate([0, 0, skirt_z]) cylinder(r=cap_r, h=cap_top - skirt_z);
            intersection() { rod(true); slab(skirt_z - 1, ceil_z); }
            translate([0, 0, skirt_z - 1]) cylinder(r=bore_r, h=cap_top - skirt_z + 2);
        }
        for (i = [0 : fins - 1]) rotate([0, 0, i * 360 / fins])
            translate([fin_in, -fin_w / 2, stop_z]) cube([fin_l - fin_in, fin_w, ceil_z + 0.5 - stop_z]);
    }
    module ball() translate([0, 0, zc]) sphere(r=rb - draw_clr);
    module oring() translate([0, 0, tube_z]) rotate_extrude() translate([tube_r, 0]) circle(d=ring_cs - 2 * draw_clr);

    if (PART == "body" || PART == "all") body();
    if (PART == "cap" || PART == "all") cap();
    if (PART == "ball" || PART == "all") ball();
    if (PART == "oring" || PART == "all") oring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"cap\",\"ball\",\"oring\"],",
        "\"bear\":[[\"ball\",\"oring\"],[\"oring\",\"body\"],[\"cap\",\"body\"]],",
        "\"moves\":[\"ball\"],\"stays\":[\"body\",\"cap\",\"oring\"],\"clr\":", clr, ",",
        "\"print\":{\"body\":\"+z\",\"cap\":\"-z\"},",
        "\"bought\":[\"ball\",\"oring\"]}"));
    if (EMIT) echo("DERIVED", str("ball=ISO 3290 ", ball_d, " oring=AS568-011 ", ring_id, "x", ring_cs,
        " seated_centre_z=", zc0, " contact_r=", contact_r, " contact_z=", contact_z,
        " ball_to_cone_gap=", cone_gap, " ball_to_floor_gap=", floor_gap, " gland_r=", gland_r,
        " cone_top_z=", cone_top, " lift=", lift, " stop_z=", stop_z, " fin_in=", fin_in, " ball_top_z=", ball_top, " cage_margin=", body_top - ball_top,
        " thread=M", thread_d, "x", pitch, " engage=", engage, " wall_under_thread=", minor_r - chamber_r,
        " area_inlet=", a_in, " area_annulus=", a_annulus, " area_curtain=", a_curtain,
        " cap_od=", 2 * cap_r, " height=", cap_top, " squeeze_modelled=0 fit_verified=0 pressure=unknown"));
}
ball_check(EMIT=true);
