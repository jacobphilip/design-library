// A6-36 spaced chord splice on shear blocks (HAER NH-8 p. 6, Fig. 4). mm. 2026-10-20. No library.
// Frame (web/model.js): chord along x, the stack along y (5x10 timber, block, 3x10 plank), depth z. The timber is
// butted at x=0 between two bolts; the plank runs through. LOAD ±x along the chord: each half pushes its bolt on
// the bore wall, the bolt crosses the block and bears on the plank's bore, and the plank carries it past the butt.
// The block side faces (CLR to each member) take the slip between them. The butt faces (2*CLR apart) never bear.
// Sizes from the page at SCALE mm per inch: 5x10, 3x10, block 10x10x1.75, bay 18 in, 3 in tail past each block.
// CHOSEN, not from the page: the bolt. 7/8 in scales to 2.19 mm, but M2 hex bolts stop short of the 25.8 mm grip,
// so an M3 x 30 hex bolt (ISO 4017), ISO 4032 nut and two ISO 7089 washers per bolt; the bore follows the bolt.
// Bought, drawn as envelopes: bolts, nuts, washers. They don't scale; DRAW_CLR between hardware faces.
// MEASURED: nothing. CLR 0.20 per face (bores, block faces; the butt opens 2*CLR) is UNVERIFIED.
// POSE 0 bolted; to 1 the page's staged explode: nuts off -y, bolts out +y, plank off, blocks off, halves apart ±x.
// CNC "1": each member is a profile and one drilled bore per bolt, cut from its broad face (the bore axis, y).
// No inside corner, so DOGBONE cuts nothing.
// Print (PETG): halves, plank and blocks each lying on the -y broad face (+y), bores vertical; no bridge or
// overhang. Layers lie in the shear plane: the coupon tests the fit and the load path, not the strength.
// Watch: the block is the thin part, 1.75 in at SCALE (4.4 mm at 2.5).
SCALE = 2.5;          // mm per inch; every member size follows it (-D SCALE=25.4 is full size)
T5 = 5*SCALE;         // mm chord timber thickness, y (a 5x10)
T3 = 3*SCALE;         // mm chord plank thickness, y (a 3x10)
DEEP = 10*SCALE;      // mm depth of both members and the block, z
BLK = 10*SCALE;       // mm shear block length along x
GAP = 1.75*SCALE;     // mm shear block thickness, the space between the members, y
BAY = 18*SCALE;       // mm bolt spacing along x (page default 18 in; the bridge's lattice pitch is 48 in)
TAIL = 3*SCALE;       // mm stick past each block's outer end
CLR = 0.20;           // mm per face: bores, block faces; the butt opens 2*CLR. UNVERIFIED
BOLT = 3;             // mm bolt nominal, M3 (chosen, see header)
BOLT_L = 30;          // mm bolt length under the head, ISO 4017 M3 x 30
HEAD_S = 5.5;         // mm hex head across flats, ISO 4017 M3
HEAD_K = 2;           // mm hex head height, ISO 4017 M3
NUT_S = 5.5;          // mm nut across flats, ISO 4032 M3
NUT_M = 2.4;          // mm nut height, ISO 4032 M3
WASH_D1 = 3.2;        // mm washer bore, ISO 7089 M3
WASH_D2 = 7;          // mm washer outside diameter, ISO 7089 M3
WASH_H = 0.5;         // mm washer thickness, ISO 7089 M3
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal where it seats face on face
BIT_D = 6.35;         // mm router bit; outside profiles and drilled bores only
DOGBONE = true;       // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";         // half_w | half_e | plank | block_w | block_e | bolt_w | bolt_e | nut_w | nut_e |
                      // washer_hw | washer_he | washer_nw | washer_ne | all | none
POSE = 0;             // 0 = bolted; 1 = exploded, five stages of 0.2 each in the page's order
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module chord_splice_blocks(t5=T5, t3=T3, deep=DEEP, blk=BLK, gap=GAP, bay=BAY, tail=TAIL, clr=CLR, bolt=BOLT,
        bolt_l=BOLT_L, head_s=HEAD_S, head_k=HEAD_K, nut_s=NUT_S, nut_m=NUT_M, wash_d1=WASH_D1, wash_d2=WASH_D2,
        wash_h=WASH_H, draw_clr=DRAW_CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    rb = bolt/2 + clr;                   // bore radius
    zc = deep/2;                         // bolt axis height
    bx = bay/2;                          // bolt lines at x = ±bx
    x_end = bx + blk/2 + tail;           // coupon ends
    y_ba = t5 + clr;  y_bb = y_ba + gap; // block faces
    y_3a = y_bb + clr;  y_3b = y_3a + t3;  // plank faces
    y_wh = y_3b + clr;                   // head washer's inner face
    y_head = y_wh + wash_h + draw_clr;   // under the head: the bolt length is measured from here
    y_wn = -clr;                         // nut washer's inner face
    y_nut = y_wn - wash_h - draw_clr;    // nut's inner face
    y_tip = y_head - bolt_l;             // shank end
    grip = y_head - y_nut;               // head to nut
    stick = y_nut - nut_m - y_tip;       // thread past the nut's outer face
    butt_clear = bx - blk/2 - clr;       // block end to the butt
    cheek = deep/2 - rb;                 // wood above and below each bore
    // Explode travels (page): bolts clear the parked plank; blocks clear the timber; nuts clear the shank tip.
    plank_ex = 22;  block_ex = 14;  half_ex = 24;
    nut_ex = y_nut - y_tip + 3;  bolt_ex = bolt_l + head_k + plank_ex + 4;
    st = function(i) min(1, max(0, POSE*5 - i));
    assert(POSE >= 0 && POSE <= 1);
    assert(butt_clear >= 1, "a block reaches the butt");
    assert(stick >= 0, "bolt too short for the grip and nut");
    assert(cheek >= 1.2 && gap >= 1.2, "a wall is under three 0.4 mm lines");
    assert(wash_d2/2 < deep/2 && head_s/cos(30)/2 < deep/2, "hardware overhangs the member");
    assert(block_ex > clr + gap && block_ex + gap < plank_ex, "explode stages collide");
    assert(bit_d > 0 && (dogbone == true || dogbone == false));

    // A member: an x-z profile [x0,x1] by [0,deep], extruded y0..y1, a bore at each listed x.
    module member(x0, x1, y0, y1, bores) difference() {
        translate([x0, y0, 0]) cube([x1 - x0, y1 - y0, deep]);
        for (x = bores) translate([x, y0 - 1, zc]) rotate([-90, 0, 0]) cylinder(r=rb, h=y1 - y0 + 2);
    }
    // The outside takes the caller's $fn (6 for a hex nut); the bore is always round.
    module ring(y0, h, d_out, d_in) rotate([-90, 0, 0]) translate([0, 0, y0]) difference() {
        cylinder(d=d_out, h=h);
        translate([0, 0, -1]) cylinder(d=d_in, h=h + 2, $fn=64);
    }
    module boltp(x) translate([x, bolt_ex*st(1), zc]) rotate([-90, 0, 0]) {
        translate([0, 0, y_tip]) cylinder(d=bolt, h=bolt_l + 0.01);
        translate([0, 0, y_head]) cylinder(d=head_s/cos(30) - 2*draw_clr, h=head_k, $fn=6);
    }
    module nutp(x) translate([x, -nut_ex*st(0), zc])
        ring(y_nut - nut_m, nut_m, nut_s/cos(30) - 2*draw_clr, bolt + 2*draw_clr, $fn=6);
    module washer(x, y0, dy) translate([x, dy, zc]) ring(y0, wash_h, wash_d2 - 2*draw_clr, wash_d1);

    for (s = [-1, 1]) {
        n = s < 0 ? "w" : "e";  x = s*bx;
        if (PART == str("half_", n) || PART == "all") translate([s*half_ex*st(4), 0, 0])
            member(s < 0 ? -x_end : clr, s < 0 ? -clr : x_end, 0, t5, [x]);
        if (PART == str("block_", n) || PART == "all") translate([0, block_ex*st(3), 0])
            member(x - blk/2, x + blk/2, y_ba, y_bb, [x]);
        if (PART == str("bolt_", n) || PART == "all") boltp(x);
        if (PART == str("nut_", n) || PART == "all") nutp(x);
        if (PART == str("washer_h", n) || PART == "all") washer(x, y_wh, bolt_ex*st(1));
        if (PART == str("washer_n", n) || PART == "all") washer(x, y_wn - wash_h, -nut_ex*st(0));
    }
    if (PART == "plank" || PART == "all") translate([0, plank_ex*st(2), 0])
        member(-x_end, x_end, y_3a, y_3b, [-bx, bx]);

    a_bore = PI*rb*rb;
    v_half = (x_end - clr)*deep*t5 - a_bore*t5;
    v_block = blk*deep*gap - a_bore*gap;
    v_plank = 2*x_end*deep*t3 - 2*a_bore*t3;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"half_w\",\"half_e\",\"plank\",\"block_w\",\"block_e\",",
        "\"bolt_w\",\"bolt_e\",\"nut_w\",\"nut_e\",\"washer_hw\",\"washer_he\",\"washer_nw\",\"washer_ne\"],",
        "\"bear\":[[\"block_w\",\"half_w\"],[\"block_e\",\"half_e\"],[\"plank\",\"block_w\"],[\"plank\",\"block_e\"],",
        "[\"bolt_w\",\"half_w\"],[\"bolt_e\",\"half_e\"],[\"bolt_w\",\"plank\"],[\"bolt_e\",\"plank\"],",
        "[\"washer_hw\",\"plank\"],[\"washer_he\",\"plank\"],[\"washer_nw\",\"half_w\"],[\"washer_ne\",\"half_e\"]],",
        "\"moves\":[\"half_w\",\"half_e\",\"plank\",\"block_w\",\"block_e\",\"bolt_w\",\"bolt_e\",\"nut_w\",\"nut_e\",",
        "\"washer_hw\",\"washer_he\",\"washer_nw\",\"washer_ne\"],\"stays\":[],",
        "\"print\":{\"half_w\":\"+y\",\"half_e\":\"+y\",\"plank\":\"+y\",\"block_w\":\"+y\",\"block_e\":\"+y\"},",
        "\"bought\":[\"bolt_w\",\"bolt_e\",\"nut_w\",\"nut_e\",\"washer_hw\",\"washer_he\",\"washer_nw\",\"washer_ne\"],",
        "\"clr\":", clr, ",\"analytic\":{\"half_w\":", v_half, ",\"half_e\":", v_half, ",\"plank\":", v_plank,
        ",\"block_w\":", v_block, ",\"block_e\":", v_block, "}}"));
    if (EMIT) echo("DERIVED", str("timber=", t5, "x", deep, " plank=", t3, "x", deep, " block=", blk, "x", deep, "x", gap,
        " bay=", bay, " length=", 2*x_end, " stack=", y_3b, " bore_d=", 2*rb, " bolt=M", bolt, "x", bolt_l,
        " grip=", grip, " thread_past_nut=", stick, " butt_gap=", 2*clr, " block_to_butt=", butt_clear,
        " bore_cheek=", cheek, " block_shear_face_mm2=", blk*deep - a_bore, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t5, "}"));
}
chord_splice_blocks(EMIT=true);
