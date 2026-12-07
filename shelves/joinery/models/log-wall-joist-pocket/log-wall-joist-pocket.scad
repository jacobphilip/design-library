// A4-35 joist housed flush in the top of a wall log. mm. 2026-10-19. Two prints: wall log and joist.
// Wall log along x, outer face y=0, inner face y=WALL_T; a pocket is cut down into its top from the inner face,
// POCKET into the wall and the joist's depth deep, so the joist (along +y) drops in with its top flush.
// Load: the joist's weight bears -z on the pocket floor; its cheeks stop it sliding along x, the pocket's back
// wall stops it along -y, and the outer skin stays whole. Lift is free here: in the wall the next course laid
// across both holds it down; any block over the joint does that on the coupon, so it is not drawn.
// From web/model.js (2026-10-17, itself ESTIMATED, no drawing found): wall 16, course 24, joist 10 x 16,
// pocket 11, wall 70 long, joist 50 past the inner face, CLR at floor, cheeks and back. Every length follows
// STOCK (the wall thickness, page 16); CLR does not scale. CHOSEN here: the wall top is flush at COURSE (the
// page drops it CLR/2 to seat the course above), LIFT = depth + 10 (the page's explode). No library.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's gap at every face).
// CNC "1", one setup: wall log top face up, one pocket from the top, its two vertical inside corners (cheek
// meets back wall) dogboned into the cut-away. The joist is plain stock, not changed to suit. DOGBONE=false is
// the square-cornered, sawn-and-chiselled pocket.
// Print (PETG): wall log on its underside (+z), the pocket open upward, no bridge or overhang. Joist on its
// side (+x) as the page says, a plain bar. Trim elephant foot off the joist's bottom edges before fitting.
STOCK = 16;               // mm wall log thickness, y (page 16; -D STOCK=152.4 is a 6 in wall, an example, not a record)
COURSE = 1.5*STOCK;       // mm wall log height, z (page 24)
WALL_L = 70/16*STOCK;     // mm wall log length shown, x (page 70)
JOIST_B = 10/16*STOCK;    // mm joist width, x (page 10)
JOIST_D = STOCK;          // mm joist depth, z (page 16)
POCKET = 11/16*STOCK;     // mm pocket depth into the wall from the inner face, y: the joist's bearing (page 11)
JOIST_RUN = 50/16*STOCK;  // mm joist past the wall's inner face, y (page 50)
CLR = 0.20;               // mm clearance per face: pocket floor, cheeks and back, UNVERIFIED
LIFT = JOIST_D + 10;      // mm joist lift at POSE 1 (page explode)
BIT_D = 6.35;             // mm router bit (1/4 in)
DOGBONE = true;           // true: dogbone the pocket's two inside corners; false: square, hand-cut
PART = "all";             // wall_log | joist | all | none
POSE = 0;                 // 0 = joist seated flush in its pocket, 1 = lifted LIFT straight up (+z)
EPS = 0.01;               // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module log_wall_joist_pocket(stock=STOCK, course=COURSE, wall_l=WALL_L, joist_b=JOIST_B, joist_d=JOIST_D,
        pocket=POCKET, joist_run=JOIST_RUN, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  h = course;
    bx = joist_b/2 + clr;              // pocket cheeks, x
    y0 = t - pocket;                   // pocket back wall, y (the outer skin is y0 thick)
    zp = h - joist_d - clr;            // pocket floor
    cut = h - zp;                      // pocket depth, z
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);  // dogbone centre in the cut-away, its edge 0.05 past the corner
    bite = r - k;                      // how far a dogbone eats into the cheek and the skin
    jl = t + joist_run - (y0 + clr);   // joist length
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(y0 >= 3, "outer skin under 3 mm");
    assert(zp >= 4, "log under the pocket under 4 mm");
    assert(wall_l/2 - bx >= 3, "wall log beside the pocket under 3 mm");
    assert(lift > joist_d, "LIFT does not clear the pocket");
    assert(!dogbone || (y0 - bite >= 2 && 2*k < 2*bx && 2*k < pocket), "dogbones too big for the pocket or skin");

    module wall_log() difference() {
        translate([-wall_l/2, 0, 0]) cube([wall_l, t, h]);
        translate([-bx, y0, zp]) cube([2*bx, pocket + EPS, cut + EPS]);
        if (dogbone) for (sx = [-1, 1])
            translate([sx*(bx - k), y0 + k, zp]) cylinder(r=r, h=cut + EPS);
    }
    module joist() translate([-joist_b/2, y0 + clr, zp + clr + up]) cube([joist_b, jl, joist_d]);

    if (PART == "wall_log" || PART == "all") wall_log();
    if (PART == "joist" || PART == "all") joist();

    // Analytic volumes: stock less the pocket; each dogbone adds about r^2*(pi/2 - 1) of floor area.
    n_dog = dogbone ? 2 : 0;
    v_wall = wall_l*t*h - 2*bx*pocket*cut - n_dog*r*r*(PI/2 - 1)*cut;
    v_joist = joist_b*jl*joist_d;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"wall_log\",\"joist\"],\"bear\":[[\"joist\",\"wall_log\"]],",
        "\"moves\":[\"joist\"],\"stays\":[\"wall_log\"],",
        "\"print\":{\"wall_log\":\"+z\",\"joist\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"wall_log\":", v_wall, ",\"joist\":", v_joist, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " course=", h, " joist=", joist_b, "x", joist_d, " joist_len=", jl,
        " pocket=", 2*bx, "x", pocket, "x", cut, " bearing=", pocket - clr, " bearing_area=", joist_b*(pocket - clr),
        " skin=", y0, " under=", zp, " flush=", (zp + clr + joist_d) - h, " clr_per_face=", clr, " lift=", up,
        " of ", lift, " dogbone_corners=", n_dog, " dogbone_bite=", dogbone ? bite : 0,
        " uplift_retention=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
log_wall_joist_pocket(EMIT=true);
