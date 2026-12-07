// A4-09 skiftesverk (se.), post-and-plank infill: two grooved posts, three planks slid -z into the grooves. mm. 2026-10-20.
// Load: the stack bears -z, plank 1 on both groove floors (z=SEAT), then plank on plank (those faces touch, as the
// page draws them). Wind +-y lands on the groove lips. Open +z: no cap beam, so nothing stops the infill lifting.
// From web/model.js: post 20 x 20 x 80, span 60, groove 6 deep, planks 10 x 16, seat 10, one CLR on the y faces,
// the plank ends and the seat. Every proportion follows STOCK; CLR does not scale. No library: cube/cylinder only.
// Chosen here: LIFT = POST_H - SEAT, so at POSE 1 every plank clears the post tops (the page's explode does not).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1", one setup per member, from one face: post inner face up, one groove pocketed GROOVE deep, open at the
// post's top end; its two inside corners at the closed end (groove walls meet the seat) dogboned. Planks are plain
// boards cut to length, no joinery cut. DOGBONE=false is the square hand-cut groove; the planks are not changed.
// 1/8 in bit: a 1/4 in bit's dogbones would leave 1.4 mm of each seat flat; this leaves 5.9 (DERIVED bearing_mm2).
// Print (PETG): posts on their back so the groove is an open channel facing up, post_l "+x", post_r "-x"; no bridge
// or overhang. Planks as modelled (+z), a 71.6 x 10 face down, so the fitted y faces are walls. Lips are 4.8 mm,
// 4.3 mm beside a dogbone; trim elephant foot off the plank's bottom edges and the groove's floor edges first.
// The coupon proves the drop-in fit and the lips, not a load rating.
STOCK = 20;            // mm square post section (page 20; -D STOCK=88.9 is a 4x4 post)
POST_H = 4*STOCK;      // mm post height (page 80)
SPAN = 3*STOCK;        // mm clear span between the posts' inner faces (page 60)
GROOVE = 0.3*STOCK;    // mm groove depth into each post from its inner face (page 6)
PLANK_T = 0.5*STOCK;   // mm plank thickness, y; full thickness goes in the groove (page 10)
PLANK_H = 0.8*STOCK;   // mm plank height, z, each of three (page 16)
SEAT = 0.5*STOCK;      // mm post left under the groove: the floor the stack bears on (page 10)
CLR = 0.20;            // mm per face on the y faces, plank ends and seat, UNVERIFIED
LIFT = POST_H - SEAT;  // mm plank lift at POSE 1, clears the post tops
BIT_D = 3.175;         // mm router bit (1/8 in; see the header)
DOGBONE = true;        // true: dogbone the groove's two closed-end corners; false: square, hand-cut
PART = "all";          // post_l | post_r | plank_1 | plank_2 | plank_3 | all | none
POSE = 0;              // 0 = planks stacked in the grooves, plank 1 on the seat; 1 = all lifted LIFT straight up
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module skiftesverk(stock=STOCK, post_h=POST_H, span=SPAN, groove=GROOVE, plank_t=PLANK_T, plank_h=PLANK_H,
        seat=SEAT, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  H = post_h;
    gw = plank_t + 2*clr;              // groove width, y
    lip = (s - gw)/2;                  // wood either side of the groove
    y1 = lip + gw;                     // groove's far wall
    back = s - groove;                 // post behind the groove floor
    plen = span + 2*(groove - clr);    // plank length, x
    xp = s - groove + clr;             // plank's left end
    yp = (s - plank_t)/2;              // plank's near face
    z0 = seat + clr;                   // plank 1 underside
    stack = z0 + 3*plank_h;            // top of plank 3
    head = H - stack;                  // headroom above the stack
    xr = s + span;                     // right post's inner face
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);   // dogbone centre: in the cut-away, on the bisector, edge 0.05 past
    bite = r - o;                      // dogbone reach into each wall
    along = dogbone ? o + sqrt(r*r - o*o) : 0;   // seat lost along the floor from each closed-end corner
    seat_w = max(0, min(y1 - along, yp + plank_t) - max(lip + along, yp));   // flat seat under the plank, y
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(groove > 0 && groove < s && gw < s, "groove must leave a back and two lips");
    assert(min(lip, back, seat) >= 3, "a lip, the back or the seat is under 3 mm and peels");
    assert(head >= 0.05, "the stack runs out of the post top");
    assert(lift > H - z0, "LIFT does not clear the post tops");
    assert(!dogbone || bit_d <= gw, "the bit does not fit the groove");
    assert(!dogbone || lip - bite >= 1.2, "dogbones leave a lip under three 0.4 mm lines");

    // One post's groove, x from xa to xb: pocket from the seat up through the top, two dogboned closed-end corners.
    module groove_cut(xa, xb) {
        translate([xa, lip, seat]) cube([xb - xa, gw, H - seat + EPS]);
        if (dogbone) for (yc = [lip + o, y1 - o])
            translate([xa, yc, seat + o]) rotate([0, 90, 0]) cylinder(r=r, h=xb - xa);
    }
    module post_l() difference() {
        cube([s, s, H]);
        groove_cut(back, s + EPS);
    }
    module post_r() difference() {
        translate([xr, 0, 0]) cube([s, s, H]);
        groove_cut(xr - EPS, xr + groove);
    }
    module plank(i) translate([xp, yp, z0 + i*plank_h + up]) cube([plen, plank_t, plank_h]);

    if (PART == "post_l" || PART == "all") post_l();
    if (PART == "post_r" || PART == "all") post_r();
    for (i = [0:2]) if (PART == str("plank_", i + 1) || PART == "all") plank(i);

    // Analytic volumes: stock less its groove; each dogbone takes two circular segments, r^2*(pi/2 - 1).
    n_dog = dogbone ? 2 : 0;
    v_post = s*s*H - groove*gw*(H - seat) - n_dog*r*r*(PI/2 - 1)*groove;
    v_plank = plen*plank_t*plank_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post_l\",\"post_r\",\"plank_1\",\"plank_2\",\"plank_3\"],",
        "\"bear\":[[\"plank_1\",\"post_l\"],[\"plank_1\",\"post_r\"],[\"plank_2\",\"plank_1\"],[\"plank_3\",\"plank_2\"]],",
        "\"moves\":[\"plank_1\",\"plank_2\",\"plank_3\"],\"stays\":[\"post_l\",\"post_r\"],\"clr\":", clr, ",",
        "\"print\":{\"post_l\":\"+x\",\"post_r\":\"-x\",\"plank_1\":\"+z\",\"plank_2\":\"+z\",\"plank_3\":\"+z\"},",
        "\"bought\":[],\"analytic\":{\"post_l\":", v_post, ",\"post_r\":", v_post, ",\"plank_1\":", v_plank,
        ",\"plank_2\":", v_plank, ",\"plank_3\":", v_plank, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post_h=", H, " span=", span, " groove=", gw, "x", groove,
        " plank=", plank_t, "x", plank_h, "x", plen, " lip=", lip, " lip_at_dogbone=", dogbone ? lip - bite : lip,
        " back=", back, " seat=", seat, " y_gap=", clr, " end_gap=", clr, " seat_gap=", clr,
        " end_engagement=", groove - clr, " stack_top=", stack, " headroom=", head,
        " seat_flat_y=", seat_w, " bearing_mm2=", seat_w*(groove - clr)*2, " lift=", up, " of ", lift,
        " dogbone_corners=", 2*n_dog, " dogbone_bite=", dogbone ? bite : 0, " uplift_retention=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
skiftesverk(EMIT=true);
