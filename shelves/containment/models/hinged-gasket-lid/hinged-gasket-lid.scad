// C1-05 hinged gasket landing, Pelican-case class, a closed square box. mm. 2026-10-20.
// Load: water outside (H-); pressure and a bought draw latch (generic, no standard: an envelope) push the lid -Z.
// The lid plate lands on the raised outer rim (the stop); the tongue squeezes the bought gasket on the groove floor to GD.
// Hinge: the lid swings on a bought ISO 2338 3 m6 x 30 dowel pin through one lid knuckle between two body knuckles.
// Closing, the near (hinge) land is touched first because its arc is shorter; the stop makes the final squeeze even.
// No library: cube(), cylinder(), offset() only. Numbers are web/model.js's: span 40, groove 6 x 2.4,
// 3 mm gasket (20% squeeze, 62.5% fill), wall 1.8, skin 1.2, floor 10, tongue 2, lid 2, pin 3, open 42.
// MEASURED: nothing. CHOSEN here: square box (the page is a section), groove corner radius 6, hinge
// offset 8.5 (page 8, inside its 7-10 slider; 8 puts the knuckle into the wall), pin axis at lid top - R
// so the knuckle is flush with the lid top, knuckles 9.8/10/9.8 on a 30 mm pin, latch keeper lug and the
// latch envelope. Gasket is drawn seated (compressed), not free. CLR 0.20 per face is UNVERIFIED; body
// knuckle holes are pin nominal (a press fit, UNVERIFIED). Pressure rating untested; latch force unknown.
// Print PETG, 0.4 nozzle: body floor down (+z); lid top down (-z), knuckle and lug flat on the bed, its pin hole a teardrop.
// Watch the groove corners and floor (the sealing face: no zits or seams there), the tongue's bottom
// face, and the horizontal pin holes. Fit gasket: 3 mm cord, or 3 mm sheet cut 3 wide, butt-joined.
SPAN = 40;           // mm land spacing: groove centreline is a SPAN square
RC = 6;              // mm groove centreline corner radius (chosen)
GW = 6;              // mm groove width
GD = 2.4;            // mm groove depth = seated gasket height
GASKET = 3;          // mm gasket section, free (3 mm cord or 3 mm sheet)
WALL = 1.8;          // mm groove walls (4 x 0.45 roads on a 0.4 nozzle)
SKIN = 1.2;          // mm box floor
FLOOR = 10;          // mm groove floor above the bed
TONGUE = 2;          // mm tongue height = stop rim height above the groove mouth
LID = 2;             // mm lid plate thickness
OFFSET = 8.5;        // mm hinge pin axis outboard of the near land centreline (page 8, chosen 8.5)
PIN_D = 3;           // mm hinge pin diameter (bought, ISO 2338 3 m6 x 30)
PIN_L = 30;          // mm hinge pin length = knuckle run
KN = 10;             // mm lid knuckle length (centred)
OPEN = 42;           // deg lid opening at POSE 1 (page)
LUG = 4;             // mm lid keeper lug reach past the body face (chosen)
LUG_W = 16;          // mm lid keeper lug width (chosen)
LATCH_W = 12;        // mm latch envelope width (chosen)
LATCH_T = 2;         // mm latch envelope bar thickness (chosen)
LATCH_Z = 6;         // mm latch base bottom above the bed (chosen)
HOOK = 3;            // mm latch hook overlap on the lug (chosen)
LATCH_SWING = 70;    // deg latch swing-off
LATCH_END = 0.25;    // POSE where the latch is off and the lid starts to open
TEAR = 0.4;          // mm lid knuckle hole teardrop depth past the bore, for printing top down (chosen)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelope under nominal on seated faces
PART = "all";        // body | lid | gasket | pin | latch | all | none
POSE = 0;            // 0 closed and latched; LATCH_END latch off; 1 lid open OPEN

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module hinged_gasket_lid(span=SPAN, rc=RC, gw=GW, gd=GD, gasket=GASKET, wall=WALL, skin=SKIN, floor_z=FLOOR,
        tongue=TONGUE, lid=LID, offset_h=OFFSET, pin_d=PIN_D, pin_l=PIN_L, kn=KN, open=OPEN, lug=LUG,
        lug_w=LUG_W, latch_w=LATCH_W, latch_t=LATCH_T, latch_z=LATCH_Z, hook=HOOK, latch_swing=LATCH_SWING,
        latch_end=LATCH_END, tear=TEAR, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    eps = 0.01;                                  // mm union overlap / cut overshoot, off the fitted faces
    fn = 48;
    s = span / 2;
    L = 2 * (s - rc);                            // straight run of the centreline square
    od = gw / 2 + wall;                          // outside face, offset from the centreline
    ox = s + od;                                 // half outside width
    rim = floor_z + gd;                          // groove mouth
    stop_z = rim + tongue;                       // stop rim top = lid underside
    top = stop_z + lid;                          // lid top
    tw = gasket + 2 * clr;                       // tongue width (page: band + 2 clr)
    gwc = gasket * gasket / gd;                  // seated gasket width, area kept (square section)
    R = pin_d / 2 + clr + wall;                  // knuckle radius
    hx = -(s + offset_h);  hz = top - R;         // pin axis
    rh = pin_d / 2 + clr;                        // lid knuckle hole
    rb = pin_d / 2;                              // body knuckle hole (press)
    xo = ox + lug + clr + latch_t;               // latch outer face = latch pivot x
    clamp = function(x) max(0, min(1, x));
    swing = latch_swing * clamp(POSE / latch_end);
    ang = open * clamp((POSE - latch_end) / (1 - latch_end));
    assert(POSE >= 0 && POSE <= 1);
    assert(rc > od, "cavity corner radius would go negative");
    assert(gwc < gw && tw < gw, "seated gasket or tongue wider than the groove");
    assert(offset_h >= od + R + clr - 1e-9, "lid knuckle runs into the body wall");
    assert(kn / 2 + clr < pin_l / 2 - 2, "body knuckles too short");
    assert(hz - rh > skin && hz < stop_z, "pin axis out of range");
    assert(tear >= 0 && rh + tear <= rh * sqrt(2) && R - rh - tear >= 1.2, "teardrop past its tip or through the knuckle");

    module loop(d) offset(r = rc + d, $fn = 4 * fn / 3) square(L, center = true);
    module ring(d0, d1) difference() { loop(d1); loop(d0); }
    // Knuckle cylinders along y, turned half a facet so no vertex sits on a box face or edge.
    module knuckle(r, y0, y1) translate([hx, y1, hz]) rotate([90, 0, 0]) rotate(180 / fn)
        cylinder(r = r, h = y1 - y0, $fn = fn);

    module body() difference() {
        union() {
            difference() {
                linear_extrude(rim) loop(od);
                translate([0, 0, skin]) linear_extrude(rim) loop(-od);                  // cavity
                translate([0, 0, floor_z]) linear_extrude(rim) ring(-gw / 2, gw / 2);   // groove
            }
            translate([0, 0, rim - eps]) linear_extrude(tongue + eps) ring(gw / 2, od); // stop rim
            for (k = [-1, 1]) {                                                         // body knuckles
                y0 = k > 0 ? kn / 2 + clr : -pin_l / 2;
                y1 = k > 0 ? pin_l / 2 : -kn / 2 - clr;
                translate([hx - R, y0, 0]) cube([-ox + 0.5 - (hx - R), y1 - y0, hz]);
                knuckle(R, y0, y1);
            }
        }
        knuckle(rb, -pin_l / 2 - 1, pin_l / 2 + 1);
    }
    module lid_part() translate([hx, 0, hz]) rotate([0, -ang, 0]) translate([-hx, 0, -hz]) difference() {
        union() {
            translate([0, 0, stop_z]) linear_extrude(lid) loop(od);                     // plate
            translate([0, 0, rim]) linear_extrude(tongue + eps) ring(-tw / 2, tw / 2);  // tongue
            translate([ox - 1, -lug_w / 2, stop_z]) cube([lug + 1, lug_w, lid]);       // keeper lug
            translate([hx - R, -kn / 2, stop_z]) cube([-ox + 1 - (hx - R), kn, lid]);  // hinge leaf
            translate([hx - R, -kn / 2, hz]) cube([R + 1, kn, top - hz]);              // knuckle back
            knuckle(R, -kn / 2, kn / 2);
        }
        // The pin hole, teardropped on its -Z side (the crown when printed top down), cut flat TEAR below the bore:
        // that side bears nothing (the lid's weight rests on the pin from above); the bore stays round elsewhere.
        translate([hx, kn / 2 + 1, hz]) rotate([90, 0, 0]) linear_extrude(kn + 2) intersection() {
            hull() { rotate(180 / fn) circle(r = rh, $fn = fn); translate([0, -rh * sqrt(2)]) square(0.01, center = true); }
            translate([-R, -rh - tear]) square([2 * R, 2 * R]);
        }
    }
    module gasket_part() translate([0, 0, floor_z + draw_clr])
        linear_extrude(gd - 2 * draw_clr) ring(-gwc / 2, gwc / 2);
    module pin() knuckle(rb - draw_clr, -pin_l / 2, pin_l / 2);
    // Latch: envelope of a bought draw latch, base on the body face, hook on the lug. It swings off whole
    // about its outer bottom edge (a real one pivots its bail on a base screwed here).
    module latch() translate([xo, 0, latch_z]) rotate([0, swing, 0]) translate([-xo, 0, -latch_z])
        translate([0, -latch_w / 2, 0]) union() {
            translate([ox + draw_clr, 0, latch_z]) cube([xo - ox - draw_clr, latch_w, 3]);
            translate([xo - latch_t, 0, latch_z]) cube([latch_t, latch_w, top + draw_clr + latch_t - latch_z]);
            translate([ox + lug - hook, 0, top + draw_clr]) cube([xo - (ox + lug - hook), latch_w, latch_t]);
        }
    if (PART == "body" || PART == "all") body();
    if (PART == "lid" || PART == "all") lid_part();
    if (PART == "gasket" || PART == "all") gasket_part();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "latch" || PART == "all") latch();

    // Analytic volumes, true circles (the 48-gons are 0.3% under).
    A = function(d) L * L + 4 * L * (rc + d) + PI * (rc + d) * (rc + d);
    F = function(u) (u * sqrt(R * R - u * u) + R * R * asin(u / R) * PI / 180) / 2;   // integral of sqrt(R^2-u^2)
    kb = pin_l / 2 - kn / 2 - clr;
    v_body = A(od) * rim - A(-od) * (rim - skin) - (A(gw / 2) - A(-gw / 2)) * gd + (A(od) - A(gw / 2)) * tongue
        + 2 * kb * ((-ox - (hx - R)) * hz + PI * R * R / 2 - PI * rb * rb);
    v0 = stop_z - hz;  u1 = sqrt(R * R - v0 * v0);
    boxes = (R + 1) * R + (-ox - hx - 1) * lid;                 // knuckle back + leaf outside the plate, xz
    in_disk = F(1) - F(-R) + F(u1) - F(1) - v0 * (u1 - 1);      // the boxes' share of the disk
    G = function(u) (u * sqrt(rh * rh - u * u) + rh * rh * asin(u / rh) * PI / 180) / 2;
    ta = rh / sqrt(2);  td = rh + tear;                          // teardrop: tangent depth, flat cut depth
    a_tear = 2 * (rh * sqrt(2) * (td - ta) - (td * td - ta * ta) / 2) - 2 * (G(rh) - G(ta));
    v_lid = A(od) * lid + (A(tw / 2) - A(-tw / 2)) * tongue + lug * lug_w * lid
        + kn * (PI * R * R + boxes - in_disk - PI * rh * rh - a_tear);
    // Closing: angle at which the tongue's bottom, at a land centreline, first meets the free gasket.
    land = function(dx) let(v = rim - hz, t = floor_z + gasket - hz)
        asin(t / sqrt(dx * dx + v * v)) - atan2(v, dx);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lid\",\"gasket\",\"pin\",\"latch\"],",
        "\"bear\":[[\"body\",\"lid\"],[\"gasket\",\"body\"],[\"gasket\",\"lid\"],[\"pin\",\"body\"],",
        "[\"pin\",\"lid\"],[\"latch\",\"lid\"],[\"latch\",\"body\"]],",
        "\"moves\":[\"lid\",\"latch\"],\"stays\":[\"body\",\"gasket\",\"pin\"],",
        "\"print\":{\"body\":\"+z\",\"lid\":\"-z\"},\"bought\":[\"gasket\",\"pin\",\"latch\"],",
        "\"clr\":", clr, ",\"analytic\":{\"body\":", v_body, ",\"lid\":", v_lid, "}}"));
    if (EMIT) echo("DERIVED", str("box=", 2 * ox, "x", 2 * ox, "x", top, " cavity=", 2 * (s - od), "sq x ",
        rim - skin, " groove=", gw, "x", gd, " gasket_free=", gasket, " squeeze_pct=", 100 * (1 - gd / gasket),
        " fill_square_pct=", 100 * gasket * gasket / (gw * gd), " fill_round_pct=", 100 * PI * gasket * gasket / 4 / (gw * gd),
        " seated_gasket_w=", gwc, " tongue_w=", tw, " stop_gap=0 pin_axis=[", hx, ",", hz, "] knuckle_r=", R,
        " knuckle_to_wall=", -ox - (hx + R), " near_land_contact_deg=", land(offset_h),
        " far_land_contact_deg=", land(span + offset_h), " lid_deg=", ang, " latch_deg=", swing,
        " pin=", pin_d, "x", pin_l, " fit_verified=0 pressure_tested=0 latch_force_modelled=0"));
}
hinged_gasket_lid(EMIT=true);
