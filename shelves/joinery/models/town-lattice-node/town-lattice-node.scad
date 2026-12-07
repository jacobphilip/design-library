// A6-35 Town lattice node, notched and bolted, at a chord line (HAER NH-8, Cornish-Windsor 1866). mm. 2026-10-20.
// Web in the x-z plane, chord along x, y across the web. Two 6x8 lattice timbers cross at ANG either side of the chord,
// each let NOTCH into the other so they meet on the mid-plane y=0; a chord block flat on each face; one bolt through all.
// Load: web shear passes between the two lattice layers by bearing on the notch walls (the dado walls, CLR apart);
// the bolt holds the notch closed and clamps the sandwich so the chords take the lattice's force by friction/bearing.
// From web/model.js and HAER: 6x8 timbers, 1 1/4 in notch, 51.07 deg, 2.5 mm/in; chord 5x10 and the 36/30 in lengths
// shown are the page's. CHOSEN, not from the page: an M3 bolt (the page's GAP note: "a real coupon takes an M3 bolt"),
// ISO 273 medium bore 3.4, thread TAIL past the nut. Every timber size follows SCALE; CLR and the bolt do not.
// Bought (envelopes): hex bolt DIN 933 / ISO 4017 M3 with ISO 7089 washer; ISO 4032 M3 nut with ISO 7089 washer.
// M3 hex bolts this long are a stock-list item, not in ISO 4017's table: buy the next length over bolt_min (DERIVED),
// or DIN 976 M3 rod with a second nut. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1": each timber one setup from its inner broad face: one through dado across it at the crossing angle (open at
// both edges, so no vertical inside corner and DOGBONE cuts nothing) and the drilled bore; chords: profile + bore.
// Print (PETG): all four on a broad face, bore vertical. lattice_outer back face down (+y), notch floor up;
// lattice_inner back face down (-y). Chords +y. No bridge, no overhang. Layers lie in the web plane, so the notch walls
// bear across layer stacks, in compression: a fit coupon, not a strength test. POSE 0 bolted; 1 exploded (page order).
SCALE = 2.5;          // mm per inch (page 2.5; -D SCALE=25.4 is full size)
LAT_W = 8*SCALE;      // mm lattice timber width in the web plane (HAER 8 in)
LAT_T = 6*SCALE;      // mm lattice timber thickness across the web (HAER 6 in)
NOTCH = 1.25*SCALE;   // mm each timber let into the other (HAER 1 1/4 in)
LAT_L = 36*SCALE;     // mm lattice length shown (page 36 in)
ANG = 51.07;          // deg lattice from the chord (page: 4 ft by 4 ft 11 3/8 in diamonds)
CHORD_L = 30*SCALE;   // mm chord block length along x (page 30 in)
CHORD_H = 10*SCALE;   // mm chord block depth along z (page 10 in)
CHORD_T = 5*SCALE;    // mm chord block thickness across the web (page 5 in)
CLR = 0.20;           // mm per face: notch walls, notch floors, chord on web, UNVERIFIED
BORE_D = 3.4;         // mm bolt bore through all four, ISO 273 medium for M3 (chosen)
BOLT_D = 3;           // mm bolt shank, M3 (page GAP note)
HEAD_S = 5.5;         // mm hex head across flats, ISO 4017 M3
HEAD_K = 2;           // mm hex head height, ISO 4017 M3
NUT_S = 5.5;          // mm nut across flats, ISO 4032 M3
NUT_M = 2.4;          // mm nut height, ISO 4032 M3
WASH_D = 7;           // mm washer OD, ISO 7089 M3
WASH_T = 0.5;         // mm washer thickness, ISO 7089 M3
TAIL = 1.5;           // mm thread past the nut (chosen)
DRAW_CLR = 0.05;      // mm a bought envelope is drawn short of the printed face it seats on
EXPLODE = 2*(6 - 1.25)*SCALE; // mm explode unit at POSE 1 (the web thickness)
BIT_D = 6.35;         // mm router bit (1/4 in)
DOGBONE = true;       // through dados only: no vertical inside corner, so this changes no cut
PART = "all";         // lattice_outer | lattice_inner | chord_outer | chord_inner | bolt | nut | all | none
POSE = 0;             // 0 = bolted; 1 = exploded: nut +y, bolt -y, inner chord +y, inner timber +y, outer chord -y
EPS = 0.01;           // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module town_lattice_node(scale=SCALE, lat_w=LAT_W, lat_t=LAT_T, notch=NOTCH, lat_l=LAT_L, ang=ANG,
        chord_l=CHORD_L, chord_h=CHORD_H, chord_t=CHORD_T, clr=CLR, bore_d=BORE_D, bolt_d=BOLT_D,
        head_s=HEAD_S, head_k=HEAD_K, nut_s=NUT_S, nut_m=NUT_M, wash_d=WASH_D, wash_t=WASH_T, tail=TAIL,
        draw_clr=DRAW_CLR, explode=EXPLODE, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    W = 2*lat_t - 2*notch;             // web thickness
    yA0 = -W/2;  yA1 = yA0 + lat_t;    // outer lattice timber, back face to front face
    yB1 = W/2;   yB0 = yB1 - lat_t;    // inner lattice timber
    yo = yA0 - clr - chord_t;          // outer chord's outside face
    yi = yB1 + clr + chord_t;          // inner chord's outside face
    floor_a = -clr/2;  floor_b = clr/2; // notch floors, CLR apart about the mid-plane
    cross = 180 - 2*ang;               // angle between the timbers
    big = 4*lat_l;
    stack = yi - yo;                   // grip: chord face to chord face
    grip = stack + 2*draw_clr + 2*wash_t;
    bolt_min = grip + nut_m + tail;    // shank under the head
    y_head = yo - draw_clr - wash_t;   // head's bearing face
    y_tail = yi + draw_clr + wash_t + nut_m + tail;
    e = explode*POSE;
    lig = lat_w/2 - bore_d/2;          // wood beside the bore across a timber
    assert(POSE >= 0 && POSE <= 1);
    assert(notch > 0 && notch < lat_t/2, "the notch must leave more than half the timber");
    assert(ang > 30 && ang < 80, "lattice angle outside the drawn range");
    assert(lig >= 1.2 && floor_a - yA0 >= 1.2, "a wall is under three 0.4 mm lines");
    assert(bore_d > bolt_d && head_s > bore_d && wash_d > bore_d, "bolt, head or washer does not suit the bore");
    assert(chord_l > lat_w/sin(ang) && chord_h > bore_d + 2.4, "chord block too small for the node");
    assert(bit_d > 0 && (dogbone == true || dogbone == false));

    // a 2D shape in the x-z plane extruded across y from y0 to y1
    module slab(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module band(a, half) rotate(a) square([big, 2*half], center=true);
    module timber(a) rotate(a) square([lat_l, lat_w], center=true);
    module bore(y0, y1) translate([0, y1 + EPS, 0]) rotate([90, 0, 0]) cylinder(d=bore_d, h=y1 - y0 + 2*EPS);
    module along_y(y0) translate([0, y0, 0]) rotate([-90, 0, 0]) children();  // a z-solid laid along +y from y0

    // Outer layer rises to +x; its notch is the inner timber's band (widened CLR per wall), cut down to floor_a.
    module lattice_outer() difference() {
        slab(yA0, yA1) timber(ang);
        slab(floor_a, yA1 + EPS) band(-ang, lat_w/2 + clr);
        bore(yA0, yA1);
    }
    module lattice_inner() translate([0, 2*e, 0]) difference() {
        slab(yB0, yB1) timber(-ang);
        slab(yB0 - EPS, floor_b) band(ang, lat_w/2 + clr);
        bore(yB0, yB1);
    }
    module chord(y0) difference() {
        slab(y0, y0 + chord_t) square([chord_l, chord_h], center=true);
        bore(y0, y0 + chord_t);
    }
    module chord_outer() translate([0, -2*e, 0]) chord(yo);
    module chord_inner() translate([0, 3*e, 0]) chord(yi - chord_t);
    // Bolt: hex head, its washer and the shank, one body (each piece overlaps the next by EPS).
    module bolt() translate([0, -4*e, 0]) {
        along_y(y_head - head_k) rotate(30) cylinder(d=head_s/cos(30), h=head_k + EPS, $fn=6);
        along_y(y_head) cylinder(d=wash_d - 2*draw_clr, h=wash_t + EPS);
        along_y(y_head + wash_t) cylinder(d=bolt_d, h=y_tail - y_head - wash_t);
    }
    // Nut and its washer, one body, threaded on the shank (bore drawn DRAW_CLR over the shank).
    module nut() translate([0, 4*e, 0]) difference() {
        union() {
            along_y(yi + draw_clr) cylinder(d=wash_d - 2*draw_clr, h=wash_t + EPS);
            along_y(yi + draw_clr + wash_t) rotate(30) cylinder(d=nut_s/cos(30), h=nut_m, $fn=6);
        }
        along_y(yi) translate([0, 0, -EPS]) cylinder(d=bolt_d + 2*draw_clr, h=wash_t + nut_m + 1);
    }
    if (PART == "lattice_outer" || PART == "all") lattice_outer();
    if (PART == "lattice_inner" || PART == "all") lattice_inner();
    if (PART == "chord_outer" || PART == "all") chord_outer();
    if (PART == "chord_inner" || PART == "all") chord_inner();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nut();

    // Analytic volumes: section less the notch (a parallelogram, w*(w+2clr)/sin(cross)) and the faceted bore.
    a_bore = $fn/2*(bore_d/2)^2*sin(360/$fn);
    a_notch = lat_w*(lat_w + 2*clr)/sin(cross);
    v_outer = lat_l*lat_w*lat_t - a_notch*(yA1 - floor_a) - a_bore*(floor_a - yA0);
    v_inner = lat_l*lat_w*lat_t - a_notch*(floor_b - yB0) - a_bore*(yB1 - floor_b);
    v_chord = (chord_l*chord_h - a_bore)*chord_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lattice_outer\",\"lattice_inner\",\"chord_outer\",\"chord_inner\",",
        "\"bolt\",\"nut\"],\"bear\":[[\"lattice_inner\",\"lattice_outer\"],[\"chord_outer\",\"lattice_outer\"],",
        "[\"chord_inner\",\"lattice_inner\"],[\"bolt\",\"chord_outer\"],[\"nut\",\"chord_inner\"]],",
        "\"moves\":[\"lattice_inner\",\"chord_outer\",\"chord_inner\",\"bolt\",\"nut\"],\"stays\":[\"lattice_outer\"],",
        "\"print\":{\"lattice_outer\":\"+y\",\"lattice_inner\":\"-y\",\"chord_outer\":\"+y\",\"chord_inner\":\"+y\"},",
        "\"bought\":[\"bolt\",\"nut\"],\"clr\":", clr,
        ",\"analytic\":{\"lattice_outer\":", v_outer, ",\"lattice_inner\":", v_inner,
        ",\"chord_outer\":", v_chord, ",\"chord_inner\":", v_chord, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " web=", W, " (", W/scale, " in) notch_depth=", yA1 - floor_a,
        " floor_gap=", floor_b - floor_a, " wall_gap=", clr, " left_under_notch=", floor_a - yA0,
        " crossing=", cross, " notch_wall_len=", lat_w/sin(cross), " stack=", stack, " grip=", grip,
        " bolt_min=", bolt_min, " bore=", bore_d, " ligament=", lig, " explode=", e,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", lat_t, "}"));
}
town_lattice_node(EMIT=true);
