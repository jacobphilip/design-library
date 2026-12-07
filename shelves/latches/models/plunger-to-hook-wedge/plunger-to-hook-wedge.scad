// L1-21 Plunger-to-hook wedge (M02, laptop lid latch). Working coupon, not a teardown. Units mm. 2026-10-20.
// Load +Z: keeper lip top -> hook nose underside -> hook bar -> tunnel roof -> housing. Push -Z on the plunger:
// its wedge face (ANGLE from the push axis) drives the follower and hook +X off the lip; the spring returns both.
// From web/model.js: angle 35, out 6, engage 4, tip 4, lo/hi 6/8, reach 7, hook 3, hookZ 15, keeper 3, top 25,
// wall 3, slab 6 (page spring OD 3). No library; polygon/cube only. MEASURED: nothing. CLR 0.20 per face UNVERIFIED,
// held NORMAL to the wedge (x offset CLR/cos), so lost input is CLR/sin, not the page's CLR/tan.
// CHOSEN: one slab for all parts (the page's keeper sits forward of the wedge for the section view); keeper and
// nose moved +X to clear the plunger; FOOT under the follower is the plunger's up stop; well floor its down stop;
// BUTTON_T 5 keeps the button proud at full stroke; 1.5 mm front lips (sectioned near wall) hold the parts in y.
// CHANGED spring (page OD 3 at L0/D > 6 buckles loose in the open bay): EN 13906-1, music wire EN 10270-1, OD 5 x free
// 21 x solid 9.6, 0.6 wire, 16 coils; L0/D 4.8 between the parallel upright and end wall. Rate, stress in DERIVED.
// Assembly: plunger into the well from the top; hold it up, drop the hook into the bay, slide it -X through the
// tunnel over the foot; spring into the bay. Keeper to the lid. Square nose: press the button to close the lid.
// Print PETG, all four on their side (+y, the y-low face down): every wall is vertical; the housing's back plate
// is on the bed and its front lips are 1.5 mm ledges. Watch the wedge face finish and the hook upright root.
ANGLE = 35;          // deg wedge face from the push axis
CLR = 0.20;          // mm clearance per face, UNVERIFIED
OUT = 6;             // mm hook travel at full stroke
ENGAGE = 4;          // mm keeper lip under the nose
TIP = 4;             // mm z where the wedge face line crosses x = 0
LO = 6;              // mm hook bar underside
HI = 8;              // mm hook bar top
REACH = 7;           // mm nose overhang from the upright
HOOK_T = 3;          // mm upright and nose thickness
HOOK_Z = 15;         // mm nose underside
KEEPER_T = 3;        // mm keeper upright and lip thickness
KEEPER_TOP = 25;     // mm keeper top (lid face)
WALL = 3;            // mm housing walls, back plate and plunger back
DEPTH = 6;           // mm part slab (y)
FOOT_X = 4;          // mm plunger foot reach under the follower, CHOSEN
FOOT_H = 3;          // mm plunger foot height, CHOSEN
BUTTON_T = 5;        // mm button above the wedge top, CHOSEN (page 3)
LIP = 1.5;           // mm front lip overhang, CHOSEN under Gate 7's 2 mm ledge
FRONT_T = 1.6;       // mm front lip thickness (y), CHOSEN
SPRING_D = 5;        // mm spring OD (page springR 1.5 = OD 3; CHANGED: L0/D under 5.2, see header)
SPRING_WIRE = 0.6;   // mm spring wire diameter, music wire (chosen)
SPRING_L0 = 21;      // mm spring free length (chosen)
SPRING_COILS = 16;   // spring total coils, ends closed and ground (chosen)
MU = 0.30;           // assumed dry friction, page value, not measured
DRAW_CLR = 0.05;     // mm bought envelope setback
PART = "all";        // housing | plunger | hook | keeper | spring | all | none
POSE = 0;            // 0 latched at rest, 1 plunger fully pressed and hook OUT clear
$fn = 24;

// Shoelace area of a simple polygon, for the analytic volumes.
function pth_sum(v, i = 0) = i >= len(v) ? 0 : v[i] + pth_sum(v, i + 1);
function pth_area(p) = abs(0.5 * pth_sum([for (i = [0:len(p) - 1]) let(a = p[i], b = p[(i + 1) % len(p)])
    a[0] * b[1] - b[0] * a[1]]));

module plunger_to_hook_wedge(angle=ANGLE, clr=CLR, out=OUT, engage=ENGAGE, tip=TIP, lo=LO, hi=HI, reach=REACH,
        hook_t=HOOK_T, hook_z=HOOK_Z, keeper_t=KEEPER_T, keeper_top=KEEPER_TOP, wall=WALL, depth=DEPTH,
        foot_x=FOOT_X, foot_h=FOOT_H, button_t=BUTTON_T, lip=LIP, front_t=FRONT_T, spring_d=SPRING_D, spring_wire=SPRING_WIRE,
        spring_l0=SPRING_L0, spring_coils=SPRING_COILS, mu=MU,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=24) {
    c = clr;
    k = tan(angle);
    cx = c / cos(angle);                         // x offset that leaves c normal to the wedge face
    stroke = out / k;                            // plunger travel for OUT of hook travel
    u = stroke * POSE;
    dx = u * k;                                  // follower rides the wedge at c throughout
    face = function(z) (z - tip) * k;           // wedge face x at rest
    fl = function(z) face(z) + cx;              // follower face x at rest
    top_w = hi + c + stroke;                     // wedge still covers the follower band at full stroke
    z_pb = lo - c - foot_h;                      // plunger bottom at rest
    x_w = face(top_w) + c;                       // well right wall
    nose_x = x_w + keeper_t + c;                 // nose tip; keeper upright clears the plunger
    u0 = nose_x + reach;                         // upright left face
    u1 = u0 + hook_t;
    x_t = u0 - c;                                // tunnel end, bay start
    x_e = x_t + (u1 - fl(lo)) + 2 * c;           // bay holds the whole hook dropped in from the top
    z_wf = z_pb - stroke - c;                    // well floor, the down stop
    z_top = hook_z - keeper_t - 2 * c;           // housing top, c under the keeper
    hx0 = -wall - c - wall;
    hx1 = x_e + wall;
    hz0 = z_wf - wall;
    y1 = 2 * c + depth;                          // front lips' inner face
    sy = c + depth / 2;                          // spring axis y
    sz = lo - c + spring_d / 2;                  // spring axis z, on the bay floor
    s0 = u1 + dx + draw_clr;
    // The bought spring (EN 13906-1; G 79300 N/mm² music wire; Wahl factor on the shear stress).
    sp_rest = x_e - u1;  sp_full = x_e - u1 - out;
    sp_D = spring_d - spring_wire;  sp_n = spring_coils - 2;  sp_solid = spring_coils * spring_wire;
    sp_k = 79300 * pow(spring_wire, 4) / (8 * pow(sp_D, 3) * sp_n);
    sp_C = sp_D / spring_wire;  sp_wahl = (4 * sp_C - 1) / (4 * sp_C - 4) + 0.615 / sp_C;
    sp_tau = sp_wahl * 8 * sp_k * (spring_l0 - sp_full) * sp_D / (PI * pow(spring_wire, 3));
    assert(POSE >= 0 && POSE <= 1);
    assert(face(lo - c) < foot_x && foot_x < fl(lo) + out, "foot must sit under the follower and clear it");
    assert(fl(lo) > face(lo - c), "follower must clear the foot corner");
    assert(z_top < hook_z - keeper_t - c && z_top > hi + c + 2, "housing top");
    assert(z_pb - stroke + button_t + (top_w - z_pb) > z_top, "button sinks below the housing top");
    assert(lip < 2 && 2 * lip > hi - lo + 2 * c, "lips must close the tunnel front and stay under 2 mm");
    assert(x_e - u1 - out > spring_d, "spring too short at full stroke");
    assert(spring_l0 > sp_rest + 1, "spring has under 1 mm of preload at rest");
    assert(sp_solid < sp_full - 1, "spring within 1 mm of solid at full stroke");
    assert(spring_l0 / sp_D < 5.2, "spring slender enough to buckle unguided");
    assert(spring_d + 2 * c <= y1, "spring wider than the bay");
    assert(nose_x + out > nose_x + engage + c, "hook does not clear the lip");

    plunger_pts = [[-wall, z_pb], [foot_x, z_pb], [foot_x, lo - c], [face(lo - c), lo - c],
        [face(top_w), top_w], [face(top_w), top_w + button_t], [-wall, top_w + button_t]];
    hook_pts = [[fl(lo), lo], [u1, lo], [u1, hook_z + hook_t], [nose_x, hook_z + hook_t], [nose_x, hook_z],
        [u0, hook_z], [u0, hi], [fl(hi), hi]];
    keeper_pts = [[x_w, hook_z - keeper_t - c], [nose_x + engage, hook_z - keeper_t - c],
        [nose_x + engage, hook_z - c], [nose_x - c, hook_z - c], [nose_x - c, keeper_top], [x_w, keeper_top]];

    // XZ profile extruded over y in [y0, y0 + t].
    module xz(y0, t) translate([0, y0 + t, 0]) rotate([90, 0, 0]) linear_extrude(t) children();
    module cavity() union() {
        translate([-wall - c, z_wf]) square([x_w + wall + c, z_top + 5 - z_wf]);       // plunger well
        translate([x_w - 0.01, lo - c]) square([x_t - x_w + 0.02, hi - lo + 2 * c]);    // hook tunnel
        translate([x_t, lo - c]) square([x_e - x_t, z_top + 5 - lo + c]);               // hook and spring bay
    }
    module housing() difference() {
        translate([hx0, -wall, hz0]) cube([hx1 - hx0, wall + y1 + front_t, z_top - hz0]);
        xz(0, y1 + 0.01) cavity();
        xz(y1, front_t + 0.01) offset(delta = -lip) cavity();
    }
    module plunger() translate([0, 0, -u]) xz(c, depth) polygon(plunger_pts);
    module hook() translate([dx, 0, 0]) xz(c, depth) polygon(hook_pts);
    module keeper() xz(c, depth) polygon(keeper_pts);
    module spring() translate([s0, sy, sz]) rotate([0, 90, 0])
        cylinder(d = spring_d - 2 * draw_clr, h = x_e - draw_clr - s0, $fn = FACETS);

    if (PART == "housing" || PART == "all") housing();
    if (PART == "plunger" || PART == "all") plunger();
    if (PART == "hook" || PART == "all") hook();
    if (PART == "keeper" || PART == "all") keeper();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"plunger\",\"hook\",\"keeper\",\"spring\"],",
        "\"bear\":[[\"housing\",\"plunger\"],[\"plunger\",\"hook\"],[\"housing\",\"hook\"],[\"hook\",\"keeper\"],",
        "[\"spring\",\"hook\"],[\"spring\",\"housing\"]],\"moves\":[\"plunger\",\"hook\",\"spring\"],",
        "\"stays\":[\"housing\",\"keeper\"],\"clr\":", c, ",\"print\":{\"housing\":\"+y\",\"plunger\":\"+y\",",
        "\"hook\":\"+y\",\"keeper\":\"+y\"},\"bought\":[\"spring\"],\"analytic\":{\"plunger\":",
        pth_area(plunger_pts) * depth, ",\"hook\":", pth_area(hook_pts) * depth, ",\"keeper\":",
        pth_area(keeper_pts) * depth, "}}"));
    if (EMIT) echo("DERIVED", str("ratio_out_per_in=", k, " stroke=", stroke, " plunger_travel=", u,
        " hook_travel=", dx, " overlap=", engage - dx, " release_at_pose=", (engage + c) / out,
        " lost_input=", c / sin(angle), " mu_tan=", mu * k, " jam=", mu * k >= 1 ? 1 : 0,
        " foot_under_follower=", foot_x - fl(lo), " housing=", hx1 - hx0, "x", wall + y1 + front_t, "x", z_top - hz0,
        " bay=", x_e - x_t, " hook_len=", u1 - fl(lo), " spring_rest=", x_e - u1, " spring_full=", x_e - u1 - out,
        " spring_now=", x_e - u1 - dx, " spring=OD", spring_d, "xL0_", spring_l0, "xsolid_", sp_solid, "_wire",
        spring_wire, " spring_L0_over_D=", spring_l0 / sp_D, " spring_rate_N_per_mm=", sp_k,
        " spring_force_rest_N=", sp_k * (spring_l0 - sp_rest), " spring_force_full_N=", sp_k * (spring_l0 - sp_full),
        " spring_tau_max_MPa=", sp_tau, " fit_verified=0 force_modelled=0"));
}
plunger_to_hook_wedge(EMIT=true, FACETS=$fn);
