// A10-47 8x6 plate on a doubled top plate, a 3x8 rafter bird's-mouthed over it, tail exposed. mm. 2026-10-19.
// Frame (web/model.js): x along the wall, y across it (frame line y=0, outside -y), z up. Sizes are the page's,
// in inches times SCALE: 2x4 studs and plates 1 5/8 x 3 5/8, the 8x6 8 wide 6 high flush outside, a 3x8 rafter at
// 3 1/4 in 12, seat depth min(8x6 width * pitch, rafter depth / 3), tail 30 in, head 36 in, wall 30 in, studs 14 in.
// Load -z: the rafter's level seat on the 8x6's top, the 8x6 on the upper plate, upper on lower, lower on the stud
// ends. The heel (plumb) bears on the 8x6's outer face and stops the rafter sliding out. Nails are not drawn.
// No library: cube(), polygon() and circle() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; every
// bearing face sits CLR apart at POSE 0. The doubled plate is two parts so neither prints in mid-air.
// CNC "1": one setup each, from one face. Studs, plates and 8x6 are square blanks; the rafter is a profile cut from
// 3 in stock lying flat, its one inside corner (heel to seat) relieved by a BIT_D dogbone on the bisector.
// CHOSEN: BIT_D stays absolute (6.35 mm) at every SCALE, so at 2.5 mm/in the dogbone takes most of the heel's
// face (DERIVED heel_land); DOGBONE=false is the square, hand-cut seat. The rafter is 171 mm long at the default.
// Print (PETG): studs standing (+z), plates and 8x6 flat (+z), rafter on its side (+x) so the bird's mouth is a
// vertical wall and its corner prints crisp. Elephant foot is on the rafter's side face, not a bearing face.
SCALE = 2.5;         // mm per inch; coupon (-D SCALE=25.4 is full size)
STUD_T = 1.625;      // in, 2x4 thickness (studs and plates)
STUD_D = 3.625;      // in, 2x4 depth, across the wall
PLATE_W = 8;         // in, the 8x6 width, across the wall
PLATE_H = 6;         // in, the 8x6 height
RAFTER_T = 3;        // in, rafter thickness, along the wall
RAFTER_D = 8;        // in, rafter depth, square to its slope
PITCH = 3.25;        // in rise per 12 in run
TAIL = 30;           // in, rafter run outside the frame line (5'-10" on the house; page shows 30)
HEAD = 36;           // in, rafter run inside the frame line
WALL_L = 30;         // in, wall length drawn (plates and 8x6)
STUD_H = 14;         // in, stud stub height
LIFT = 16;           // in, explode lift per stage at POSE 1 (page explode)
CLR = 0.20;          // mm per bearing face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in); does not scale
DOGBONE = true;      // true: dogbone the heel-to-seat corner; false: square hand-cut corner
PART = "all";        // stud_a | stud_b | plate_lower | plate_upper | plate8x6 | rafter | all | none
POSE = 0;            // 0 = assembled and seated; 1 = exploded (plates, 8x6, rafter lifted in stages)
EPS = 0.01;          // mm cut overshoot

// Shoelace area of a closed polygon, mm^2.
function hp_area(q) = abs(0.5 * [for (i = [0:len(q) - 1]) let(a = q[i], b = q[(i + 1) % len(q)])
    a[0]*b[1] - b[0]*a[1]] * [for (i = [0:len(q) - 1]) 1]);

// Composition API: explicit arguments; every derived value is local.
module heavy_plate_rafter_seat(scale=SCALE, stud_t=STUD_T, stud_d=STUD_D, plate_w=PLATE_W, plate_h=PLATE_H,
        rafter_t=RAFTER_T, rafter_d=RAFTER_D, pitch=PITCH, tail=TAIL, head=HEAD, wall_l=WALL_L, stud_h=STUD_H,
        lift=LIFT, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;  t = pitch/12;  co = 1/sqrt(1 + t*t);
    st = stud_t*k;  sd = stud_d*k;  pw = plate_w*k;  ph = plate_h*k;  L = wall_l*k;  sh = stud_h*k;
    rt = rafter_t*k;  y0 = -tail*k;  y1 = head*k;  up = lift*k*POSE;
    zp1 = sh + c;  zp2 = zp1 + st + c;  z8 = zp2 + st + c;  Zs = z8 + ph;     // the stack, CLR at each face
    hs = min(pw*t, rafter_d*k/3);                     // seat depth: underside below the 8x6 top at the frame line
    und = function(y) Zs - hs + y*t;                  // rafter underside line
    Dp = rafter_d*k/co;                               // rafter depth, plumb
    seat = (hs + c)/t;                                // where the level seat meets the underside
    q = [[y0, und(y0)], [-c, und(-c)], [-c, Zs + c], [seat, Zs + c], [y1, und(y1)],
         [y1, und(y1) + Dp], [y0, und(y0) + Dp]];
    heel_h = Zs + c - und(-c);                        // plumb heel face height
    r = bit_d/2;  d = r/sqrt(2);                      // dogbone: the bit runs in the cut-away, so its centre is there, r from the corner on the bisector (session review, 2026-10-19)
    bone = r*sqrt(2);                                 // heel face and seat each lose this from the corner
    heel_land = dogbone ? max(0, heel_h - bone) : heel_h;
    xs = [-L/3, L/3];                                 // stud centres
    assert(POSE >= 0 && POSE <= 1);
    assert(hs <= rafter_d*k/3 + EPS, "seat deeper than a third of the rafter");
    assert(seat >= pw, "level seat shorter than the 8x6's width");
    assert(und(-c) > z8 + EPS, "heel runs below the 8x6");
    assert(L/2 - L/3 >= st/2, "stud runs past the plate end");
    assert(!dogbone || heel_land > 0, "dogbone takes the whole heel face");
    assert(rt <= 256 && (y1 - y0)/co <= 256, "rafter longer than the plate");

    module stud(x) translate([x - st/2, 0, 0]) cube([st, sd, sh]);         // one part each: two bodies are two prints
    module plate(z) translate([-L/2, 0, z]) cube([L, sd, st]);
    module beam() translate([-L/2, 0, z8]) cube([L, pw, ph]);
    module rafter2d() difference() {
        polygon(q);
        if (dogbone) translate([-c + d, Zs + c - d]) circle(r=r, $fn=48);
    }
    // (u,v) of the profile = (y,z); extruded along x, centred.
    module rafter() multmatrix([[0, 0, 1, -rt/2], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]])
        linear_extrude(rt) rafter2d();

    if (PART == "stud_a" || PART == "all") stud(xs[0]);
    if (PART == "stud_b" || PART == "all") stud(xs[1]);
    if (PART == "plate_lower" || PART == "all") translate([0, 0, up]) plate(zp1);
    if (PART == "plate_upper" || PART == "all") translate([0, 0, up]) plate(zp2);
    if (PART == "plate8x6" || PART == "all") translate([0, 0, 2*up]) beam();
    if (PART == "rafter" || PART == "all") translate([0, 0, 3*up]) rafter();

    v_bone = dogbone ? r*r*(PI/2 - 1) : 0;           // two circular segments
    v_r = (hp_area(q) - v_bone)*rt;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"stud_a\",\"stud_b\",\"plate_lower\",\"plate_upper\",\"plate8x6\",\"rafter\"],",
        "\"bear\":[[\"stud_a\",\"plate_lower\"],[\"stud_b\",\"plate_lower\"],[\"plate_lower\",\"plate_upper\"],[\"plate_upper\",\"plate8x6\"],",
        "[\"plate8x6\",\"rafter\"]],",
        "\"moves\":[\"plate_lower\",\"plate_upper\",\"plate8x6\",\"rafter\"],\"stays\":[\"stud_a\",\"stud_b\"],",
        "\"print\":{\"stud_a\":\"+z\",\"stud_b\":\"+z\",\"plate_lower\":\"+z\",\"plate_upper\":\"+z\",\"plate8x6\":\"+z\",\"rafter\":\"+x\"},",
        "\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"stud_a\":", st*sd*sh, ",\"stud_b\":", st*sd*sh, ",\"plate_lower\":", L*sd*st, ",\"plate_upper\":", L*sd*st,
        ",\"plate8x6\":", L*pw*ph, ",\"rafter\":", v_r, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " seat_depth_in=", hs/k, " seat_depth=", hs, " seat_len=", min(seat, pw),
        " seat_run=", seat + c, " heel_h=", heel_h, " heel_land=", heel_land, " seat_lost=", dogbone ? bone : 0,
        " inside_overhang=", pw - sd, " rafter_depth_plumb=", Dp, " rafter_len=", (y1 - y0)/co,
        " tail=", -y0, " head=", y1, " z_seat=", Zs + c, " stack_gaps=", c, " lift=", up,
        " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", rafter_t*k, "}"));
}
heavy_plate_rafter_seat(EMIT=true);
