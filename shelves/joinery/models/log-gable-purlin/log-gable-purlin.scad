// A4-33 log purlin laid in a log gable: the purlin cogged over the gable log below, a block for the course above. mm. 2026-10-19.
// Gable wall x in [0, WALL], its logs along y; the purlin runs along x through it, its underside notched up WALL + 2 CLR
// long and COG deep so the two shoulders hug the log's faces. Load: the roof's -z on the purlin bears on the notch seat,
// the log's top face; the shoulders stop the purlin sliding along x. The block stands for the next course, lying on it.
// The course's two butted gable logs (web/model.js) are left out, as the grade's `make` says: the coupon tests the cog.
// From web/model.js: course 24, wall 16, purlin 16, cog 4, log 40 past the purlin, purlin 24 out and 36 in, CLR .20.
// Every proportion follows STOCK (the wall); CLR does not scale. The cog is ESTIMATED on the page (no drawing found).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. LIFT = STOCK is my choice (it clears the cog with room).
// No library: cube() only. CNC "1", one setup per member, from one face: the purlin underside up, one through notch
// across its full width, whose inside corners are horizontal edges, so there is no vertical corner to dogbone;
// the log and the block are plain sections. DOGBONE is kept for the brief and changes nothing here.
// Print (PETG): log and block flat (+z). Purlin on its side (+y), as the page says, so the shoulders and seat are
// walls in the profile and nothing overhangs; its 16 mm layers cross the purlin's depth, fine for a fit coupon.
// The grade counts 2 printed parts; its `make` names three (log, purlin, block), so three are drawn and printed.
// The coupon proves the drop-on fit and the slide stop, not a load rating.
STOCK = 16;          // mm wall thickness (gable log across the wall); page 16; full size not recorded (-D STOCK=152 is a 6 in wall)
WALL = STOCK;        // mm gable log thickness, x: the notch's length between shoulders
COURSE = 1.5*STOCK;  // mm course height, z: log and block depth, the purlin's depth at the seat plus COG (page 24)
PURLIN_W = STOCK;    // mm purlin width, y (page 16)
COG = 0.25*STOCK;    // mm notch depth: how far the purlin hangs below the course line (page 4, ESTIMATED there)
LOG_L = 2.5*STOCK;   // mm log run past each side of the purlin, y (page 40)
OUT = 1.5*STOCK;     // mm purlin run outside the wall, -x (page 24)
IN = 2.25*STOCK;     // mm purlin run inside the wall, +x (page 36)
CLR = 0.20;          // mm per face: seat, both shoulders, block on purlin; UNVERIFIED
LIFT = STOCK;        // mm purlin lift at POSE 1; the block lifts twice this (my choice)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no vertical inside corner on any part, so true and false draw the same
PART = "all";        // log | purlin | course | all | none
POSE = 0;            // 0 = purlin seated over the log, block on it; 1 = purlin lifted LIFT, block 2*LIFT
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module log_gable_purlin(stock=STOCK, wall=WALL, course=COURSE, purlin_w=PURLIN_W, cog=COG, log_l=LOG_L,
        out=OUT, inside=IN, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    t = wall;  h = course;  pw = purlin_w;  c = clr;
    L = pw/2 + c + log_l;              // log half length, y
    seat = h + c;                      // notch seat, over the log top at h
    sole = seat - cog;                 // purlin underside outside the wall
    top = seat + h;                    // purlin top
    x0 = -out;  x1 = t + c + inside;   // purlin ends
    left = h;                          // purlin depth at the seat
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(cog > c && cog < h/2, "cog must clear CLR and stay under half the course");
    assert(min(out, inside) - c >= 2*cog, "purlin runs too short past the shoulders");
    assert(lift > cog, "LIFT does not clear the cog");

    module log() translate([0, -L, 0]) cube([t, 2*L, h]);
    module purlin() translate([0, 0, up]) difference() {
        translate([x0, -pw/2, sole]) cube([x1 - x0, pw, top - sole]);
        translate([-c, -pw/2 - EPS, sole - EPS]) cube([t + 2*c, pw + 2*EPS, seat - sole + EPS]);
    }
    module course_block() translate([0, -L, top + c + 2*up]) cube([t, 2*L, h]);
    if (PART == "log" || PART == "all") log();
    if (PART == "purlin" || PART == "all") purlin();
    if (PART == "course" || PART == "all") course_block();

    v_log = t*2*L*h;
    v_purlin = (x1 - x0)*pw*(top - sole) - (t + 2*c)*pw*cog;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"log\",\"purlin\",\"course\"],",
        "\"bear\":[[\"purlin\",\"log\"],[\"course\",\"purlin\"]],",
        "\"moves\":[\"purlin\",\"course\"],\"stays\":[\"log\"],",
        "\"print\":{\"log\":\"+z\",\"purlin\":\"+y\",\"course\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"log\":", v_log, ",\"purlin\":", v_purlin, ",\"course\":", v_log, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " wall=", t, " course=", h, " purlin=", pw, "x", top - sole,
        " cog=", cog, " notch=", t + 2*c, "x", cog, " depth_at_seat=", left, " of ", top - sole,
        " shoulder_overlap=", cog - c, " log_len=", 2*L, " purlin_len=", x1 - x0, " lift=", up, " of ", lift,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
log_gable_purlin(EMIT=true);
