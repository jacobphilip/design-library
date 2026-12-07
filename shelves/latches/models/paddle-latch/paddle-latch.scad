// L4-12 paddle latch (Southco paddle, RV baggage door), a working coupon. mm. 2026-10-20.
// Four mouldings: escutcheon (pocket, pivot well, leg slot, bolt bore), paddle (plate, heel, leg), slam bolt, keeper
// staple; bought: a pivot pin (ISO 2338 2 m6 x 18) and a return spring (compression, EN 15800, OD 3.2). Load: door
// opening +Y (the page's); the staple's window +Y face bears on the bolt's square +Y face, the bolt on the bore walls.
// Pull the paddle: its leg turns about the pin and its front corner pushes the bolt +X out of the staple; the spring
// returns it, and the paddle resting on the pocket floor is the bolt's out stop. Slam: the staple lip rides the bolt's
// -Y bevel. Dimensions are web/model.js's P, 2026-09-24. CHOSEN, not on the page (the page is a cutaway): the +Y
// wall, D = PK_D + 2 WALL, gabled bore (no ceiling to bridge), the pin and hub, HUB_R, WEB, TIP, SEAT, spring wire;
// LEG_IN keeps the page's leg tip at z = 4 below a higher pivot; THETA_MAX 45 (at 65 the drive corner lifts out of
// the bolt with this pivot); the page's staple stood beside the bolt tip, so here the bolt goes through its window.
// MEASURED: nothing. CLR 0.20 and the walls' press-fit pin holes UNVERIFIED. Spring: wire 0.4, 22.5 to 11.2 long,
// solid < 10, free length and rate unknown; ends in the bolt seat and a +X wall guide bore (7:1 slender).
// Assembly: spring into the bolt's seat; bolt and spring in through the port; hold the bolt in, drop the paddle's
// leg through the floor slot into the bolt slot; push the pin through wall, hub, wall. Staple goes on the frame.
// Print (PETG): escutcheon base down (+z), pin hole and bore roofs pointed. Paddle face down (-z), hub hole pointed
// away from the bed. Bolt flat (+z), seat bore pointed. Staple flat on its -X face (+x). Mounting screws not drawn.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought part is drawn under nominal where it seats
W = 52;              // mm escutcheon length (x)
WALL = 2.4;          // mm base, end and side wall
PK_D = 14;           // mm pocket width (y)
PK_H = 8;            // mm pocket depth, flush face to floor
PK_END = 48;         // mm pocket's +X end (page pkX + pkW)
PX = 24;             // mm pivot x
PAD_T = 3.2;         // mm paddle plate thickness
PAD_W = 12;          // mm paddle plate width (y)
PAD_L = 22;          // mm paddle plate length from the pivot
HUB_R = 2.8;         // mm paddle heel/hub radius about the pin, CHOSEN
LEG_T = 2.4;         // mm leg section, square
LEG_IN = 8.6;        // mm leg tip below the bolt top at rest (page: leg 12 - pivot 3.4 over the bolt)
BOLT_W = 6;          // mm bolt width (y)
BOLT_H = 10;         // mm bolt height (z)
BOLT_L = 38;         // mm bolt length (x)
ENG0 = 6;            // mm bolt tip past the escutcheon face at rest
TIP = 1;             // mm square flat left at the tip's +Y side; the rest is the slam bevel, CHOSEN
SEAT = 5;            // mm spring seat bore depth in the bolt's +X end, CHOSEN
THETA_MAX = 45;      // deg paddle swing at POSE 1, CHOSEN (page 65)
KEEPER_T = 3.2;      // mm staple thickness (x)
KEEPER_W = 14;       // mm staple width (y)
SLOPE = 1.2;         // rise/run of every pointed roof: 39.8 deg from vertical
WEB = 0.8;           // mm escutcheon under the pivot well, over the bore's apex, CHOSEN
PIN_D = 2;           // mm pivot pin (bought, ISO 2338 2 m6 x 18)
PIN_L = 18;          // mm pivot pin length
SPRING_OD = 3.2;     // mm return spring outside diameter (page springR 1.6)
SPRING_WIRE = 0.4;   // mm spring wire, envelope only, CHOSEN
PART = "all";        // escutcheon | paddle | bolt | keeper | spring | pin | all | none
POSE = 0;            // 0 latched, paddle down in its pocket; 1 paddle at THETA_MAX, bolt out of the staple

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module paddle_latch(clr=CLR, draw_clr=DRAW_CLR, w=W, wall=WALL, pk_d=PK_D, pk_h=PK_H, pk_end=PK_END, px=PX,
        pad_t=PAD_T, pad_w=PAD_W, pad_l=PAD_L, hub_r=HUB_R, leg_t=LEG_T, leg_in=LEG_IN, bolt_w=BOLT_W,
        bolt_h=BOLT_H, bolt_l=BOLT_L, eng0=ENG0, tip=TIP, seat=SEAT, theta_max=THETA_MAX, keeper_t=KEEPER_T,
        keeper_w=KEEPER_W, slope=SLOPE, web=WEB, pin_d=PIN_D, pin_l=PIN_L, spring_od=SPRING_OD,
        spring_wire=SPRING_WIRE, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    t = wall;
    d = pk_d + 2 * t;                             // escutcheon width (y)
    h = leg_t / 2;
    bz = t + c;                                   // bolt underside
    zt = bz + bolt_h;                             // bolt top
    bwt = zt + c;                                 // bore side walls' top
    bw = bolt_w / 2 + c;                          // bore and port half width
    apex = bwt + bw * slope;                      // bore roof apex
    well_b = apex + web;                          // pivot well floor
    pz = well_b + c + hub_r;                      // pivot z
    ptop = pz + hub_r;                            // paddle face, and the heel's top
    fz = ptop - pad_t - c;                        // pocket floor
    ht = fz + pk_h;                               // escutcheon height, the flush face
    leg = pz - zt + leg_in;                       // pivot to leg tip
    pk0 = px - hub_r * sqrt(2) - c;               // pocket's -X end: the heel's square corner swings on this radius
    hw = pad_w / 2 - 0.5;                         // heel half width, inside the plate (a shared top face exports open)
    slide_at = function(a) leg * sin(a) + h * (cos(a) - 1);    // the bolt rides the leg's front-bottom corner
    th = theta_max * POSE;
    slide = slide_at(th);
    max_slide = slide_at(theta_max);
    // leftmost point of the leg's back face in the bolt band over the swing, in bolt coordinates
    sweep = min([for (i = [0:64]) let(a = theta_max * i / 64,
        z = min(0, (zt - pz + h * sin(a)) / cos(a))) px - h * cos(a) - z * sin(a) - slide_at(a)]);
    slot_l = sweep - c;
    slot_r = px + h + c;
    // floor slot's +X end: the leg's front face where it leaves the bore (z = bwt), over the swing
    fs_r = px + max([for (i = [0:64]) let(a = theta_max * i / 64, z = min(leg, (pz - bwt + h * sin(a)) / cos(a)))
        h * cos(a) + z * sin(a)]) + c;
    x_tip = -eng0;                                // bolt tip at rest
    x_end = x_tip + bolt_l;                       // bolt +X end at rest
    kx1 = -c;                                     // staple's +X face
    kx0 = kx1 - keeper_t;
    kz0 = bz - t;
    kz1 = zt + t;
    // release: the tip's square corner passes the staple's +X face
    bis = function(lo, hi, n) n == 0 ? hi : let(m = (lo + hi) / 2)
        slide_at(m) < eng0 - c ? bis(m, hi, n - 1) : bis(lo, m, n - 1);
    release_deg = bis(0, theta_max, 40);
    overlap_at = release_deg / theta_max;
    corner_z = pz + h * sin(theta_max) - leg * cos(theta_max);   // leg's front-bottom corner at full swing
    pin_r = pin_d / 2;
    sp_r = spring_od / 2;
    seat_r = sp_r + c;
    sp_x0 = x_end - seat + slide + draw_clr;      // spring ends: seat floor and the +X wall
    sp_x1 = w - t - draw_clr;
    g0 = x_end + max_slide + c;                   // spring guide bore's -X face: the bolt's stop at full swing
    sp_z = bz + bolt_h / 2;
    assert(POSE >= 0 && POSE <= 1);
    assert(corner_z < zt - 0.5, "the leg's drive corner lifts out of the bolt before full swing");
    assert(max_slide > eng0 - c, "the bolt never leaves the staple");
    assert(fz > well_b + 0.5 && pk0 > t + 1, "pocket floor or end wall too thin");
    assert(slot_r + 1.2 <= x_end - seat, "web between the leg slot and the spring seat");
    assert(bolt_w / 2 - h - c >= 1.2, "bolt slot webs under three lines");
    assert(x_end + max_slide < sp_x1 - 3, "the bolt closes the spring solid");
    assert(w - t - g0 >= 2 * sp_r, "spring guide bore under one diameter long");
    assert(pin_l < d && pin_l > pk_d + 2, "pin does not span both walls");
    assert(hub_r - (pin_r + c) * sqrt(1 + slope * slope) >= 0.8, "hub under the pointed pin hole too thin");

    // A hole whose roof is pointed toward +v (2D), so its ceiling self-supports at SLOPE.
    module drop(r) hull() { circle(r=r, $fn=48); translate([0, r * sqrt(1 + slope * slope)])
        square(0.02, center=true); }
    // XZ sections extruded over y in [y0, y1].
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module escutcheon() difference() {
        translate([0, -d / 2, 0]) cube([w, d, ht]);
        translate([-1, 0, 0]) rotate([90, 0, 90]) linear_extrude(g0 + 1)                  // bore and port, gabled
            polygon([[-bw, t], [bw, t], [bw, bwt], [0, apex], [-bw, bwt]]);
        translate([pk0, -pk_d / 2, fz]) cube([pk_end - pk0, pk_d, ht - fz + 1]);           // pocket
        translate([pk0, -pk_d / 2, well_b]) cube([px + hub_r + c - pk0, pk_d, ht - well_b + 1]);   // pivot well
        translate([px - h - c, -h - c, bwt - 1]) cube([fs_r - (px - h - c), leg_t + 2 * c, fz - bwt + 1.1]);
        translate([px, d / 2 + 1, pz]) rotate([90, 0, 0]) linear_extrude(d + 2) drop(pin_r);   // pin, press fit
        translate([g0 - 0.01, 0, sp_z]) rotate([90, 0, 90]) linear_extrude(w - t - g0 + 0.01) drop(seat_r);  // guide
    }
    // Paddle drawn about its pivot; POSE turns it so its free end lifts.
    module paddle() translate([px, 0, pz]) rotate([0, -th, 0]) difference() {
        union() {
            xz(-pad_w / 2, pad_w / 2) translate([-0.5, hub_r]) mirror([0, 1]) square([pad_l + 0.5, pad_t]);
            xz(-hw, hw) union() { circle(r=hub_r, $fn=48); translate([-hub_r, 0]) square([hub_r, hub_r]); }
            xz(-h, h) translate([-h, -leg]) square([leg_t, leg + 0.5]);
        }
        xz(-hw - 1, hw + 1) rotate(180) drop(pin_r + c);                               // hub hole, point to -z
    }
    // Bolt: an XY plan extruded in z; the -Y side of the tip is the slam bevel, the +Y side the square catch.
    module bolt() translate([slide, 0, 0]) difference() {
        translate([0, 0, bz]) linear_extrude(bolt_h) polygon([[x_tip, bolt_w / 2], [x_tip, bolt_w / 2 - tip],
            [x_tip + eng0, -bolt_w / 2], [x_end, -bolt_w / 2], [x_end, bolt_w / 2]]);
        translate([slot_l, -h - c, bz - 1]) cube([slot_r - slot_l, leg_t + 2 * c, bolt_h + 2]);
        translate([x_end - seat, 0, sp_z]) rotate([90, 0, 90]) linear_extrude(seat + 1) drop(seat_r);
    }
    module keeper() difference() {
        translate([kx0, -keeper_w / 2, kz0]) cube([keeper_t, keeper_w, kz1 - kz0]);
        translate([kx0 - 1, -bw, bz - c]) cube([keeper_t + 2, 2 * bw, bolt_h + 2 * c]);
    }
    // Drawn as its solid envelope, the space it claims, so the end that the bolt drives reads as moving.
    module spring() translate([sp_x0, 0, sp_z]) rotate([0, 90, 0]) cylinder(r=sp_r - draw_clr, h=sp_x1 - sp_x0, $fn=32);
    module pin() translate([px, pin_l / 2, pz]) rotate([90, 0, 0]) cylinder(r=pin_r - draw_clr, h=pin_l, $fn=48);
    if (PART == "escutcheon" || PART == "all") escutcheon();
    if (PART == "paddle" || PART == "all") paddle();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "keeper" || PART == "all") keeper();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "pin" || PART == "all") pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"escutcheon\",\"paddle\",\"bolt\",\"keeper\",\"spring\",\"pin\"],",
        "\"bear\":[[\"paddle\",\"escutcheon\"],[\"paddle\",\"bolt\"],[\"bolt\",\"escutcheon\"],[\"bolt\",\"keeper\"],",
        "[\"pin\",\"paddle\"],[\"pin\",\"escutcheon\"],[\"spring\",\"bolt\"],[\"spring\",\"escutcheon\"]],",
        "\"moves\":[\"paddle\",\"bolt\",\"spring\"],\"stays\":[\"escutcheon\",\"keeper\",\"pin\"],",
        "\"print\":{\"escutcheon\":\"+z\",\"paddle\":\"-z\",\"bolt\":\"+z\",\"keeper\":\"+x\"},",
        "\"bought\":[\"spring\",\"pin\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " escutcheon=", w, "x", d, "x", ht, " recess=", ht - ptop,
        " pivot_z=", pz, " leg=", leg, " theta_deg=", th, " slide=", slide, " max_slide=", max_slide,
        " seated_engagement=", eng0 - c, " engagement=", max(0, eng0 - c - slide), " release_deg=", release_deg,
        " overlap_at=", overlap_at, " click_at=0 bevel_deg=", atan((bolt_w - tip) / eng0),
        " bolt_slot=", slot_l, "..", slot_r, " floor_slot=", px - h - c, "..", fs_r,
        " drive_corner_z_at_full=", corner_z, " spring_len=", sp_x1 - sp_x0, " spring_len_full=",
        sp_x1 - (x_end - seat + max_slide + draw_clr), " spring_guided=", seat, "+", w - t - g0,
        " spring_slender_rest=", (sp_x1 - sp_x0) / (spring_od - spring_wire), " pin_gap_hub=", c + draw_clr,
        " fit_verified=0 force_modelled=0"));
}
paddle_latch(EMIT=true);
