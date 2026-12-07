// A7-11 poteaux sur sole: three close-set posts of uneven width, each stub-tenoned into one sill, at 1:10. mm. 2026-10-19.
// Load -z: plate (not modelled) -> each post -> its four shoulders on the sill's top (z=0) -> sill. The tenon only
// locates the foot along and across the sill; the spaces between posts are the infill's (A7-12) and carry nothing.
// No library: cube/cylinder only. From web/model.js: sill 28x25, posts 22 thick, 25/30/23 wide, 15 apart, 12 from
// each sill end, 76 tall; tenon 7 thick (a third of 22, rounded), two thirds of each post's width, 8 long. The tenon
// size is the library's reading, not HABS MO-1105. Every length is a multiple of STOCK (the post thickness); the
// full size is 8 3/4 in, so -D STOCK=222 is 1:1. LIFT (2x the tenon) is CHOSEN. CLR does not scale.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE lifts the posts off one at a time, post 3 first.
// CNC "2", BIT_D flat end mill. Setup 1: sill top face up, the three mortises pocketed TENON_L+CLR deep, four
// dogbones each (centred in the mortise, on the corner bisector). Setup 2: each post's foot held end-up in a fixture,
// its four shoulders faced down around the tenon: the tenon is a boss, so its corners are outside corners and the
// shoulder-to-tenon corner is the bit's flat bottom; no dogbone. DOGBONE=false is the square hand-chopped mortise.
// A 6.35 bit only fits the mortise while TENON_T+2*CLR >= BIT_D (asserted). The sill is 132 long: it is the wall.
// Print (PETG): sill as modelled (+z), mortises open upward. Posts upside down (-z), head on the bed, shoulders face
// up and the tenon grows straight up. The page's note (posts tenon down) would start the shoulders as 7.5 mm ledges.
// Layers cross the tenon root: a fit coupon, not a strength test.
STOCK = 22;             // mm post thickness, y; every default below follows it (-D STOCK=222 is 8 3/4 in, full size)
SILL_W = 28/22*STOCK;   // mm sill width, y (page 28, 11 in)
SILL_H = 25/22*STOCK;   // mm sill height, z (page 25, 10 in)
W1 = 25/22*STOCK;       // mm post 1 width along the wall, x (page 25, 10 in)
W2 = 30/22*STOCK;       // mm post 2 width, x (page 30, 12 in)
W3 = 23/22*STOCK;       // mm post 3 width, x (page 23, 9 in)
GAP = 15/22*STOCK;      // mm space between posts, x (page 15, 6 in; the survey: 4 to 9 in)
SILL_END = 12/22*STOCK; // mm sill past the outer posts at each end (page 12)
POST_H = 76/22*STOCK;   // mm post above its shoulders, a stub (page 76)
TENON_T = 7/22*STOCK;   // mm tenon thickness, y, centred in the post (page 7)
TENON_F = 2/3;          // tenon width as a fraction of its post's width, x (page: two thirds)
TENON_L = 8/22*STOCK;   // mm tenon length below the shoulders (page 8, 3 in)
CLR = 0.20;             // mm per face: mortise walls, floor and shoulders, UNVERIFIED
LIFT = 2*TENON_L;       // mm each post rises at full explode, CHOSEN (clears the mortise)
BIT_D = 6.35;           // mm router bit (1/4 in flat end mill)
DOGBONE = true;         // true: dogboned mortise corners for the router; false: square, hand-chopped
PART = "all";           // sill | post1 | post2 | post3 | all | none
POSE = 0;               // 0 = posts seated, every fitted face CLR apart; 1 = all three lifted LIFT clear, post 3 first
EPS = 0.01;             // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Frame: sill top at z=0, wall along +x from the sill's end, sill's outer face at y=0, posts flush with it.
// One mortise, centred on x=0 and y=0, top at z=0. Dogbone edge 0.05 mm past each corner, centre in the cut.
module a7_11_mortise_cut(tenon_t=TENON_T, tenon_w=2/3*W1, tenon_l=TENON_L, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE) {
    mx = tenon_w + 2*clr;  my = tenon_t + 2*clr;  d = tenon_l + clr;  r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    translate([-mx/2, -my/2, -d]) cube([mx, my, d + EPS]);
    if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
        translate([sx*(mx/2 - o), sy*(my/2 - o), -d]) cylinder(r=r, h=d + EPS);
}
// One post, centred on x=0, y=0; shoulders at z=clr, tenon below.
module a7_11_post(post_t=STOCK, post_w=W1, post_h=POST_H, tenon_t=TENON_T, tenon_f=TENON_F, tenon_l=TENON_L,
                  clr=CLR) {
    tw = tenon_f*post_w;
    translate([-post_w/2, -post_t/2, clr]) cube([post_w, post_t, post_h]);
    translate([-tw/2, -tenon_t/2, -tenon_l]) cube([tw, tenon_t, tenon_l + clr + 1]);
}

module poteaux_sur_sole(stock=STOCK, sill_w=SILL_W, sill_h=SILL_H, w1=W1, w2=W2, w3=W3, gap=GAP,
        sill_end=SILL_END, post_h=POST_H, tenon_t=TENON_T, tenon_f=TENON_F, tenon_l=TENON_L, clr=CLR,
        lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    ws = [w1, w2, w3];
    x0 = [sill_end, sill_end + w1 + gap, sill_end + w1 + gap + w2 + gap];   // each post's left face
    xs = [for (k = [0:2]) x0[k] + ws[k]/2];                                 // each post's centre
    sill_l = x0[2] + w3 + sill_end;
    yc = stock/2;                                                           // post and tenon centre, y
    up = [for (k = [0:2]) lift*min(1, max(0, 3*POSE - (2 - k)))];           // post 3 rises first
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);  bite = o + sqrt(r*r - o*o);  // dogbone bite along each wall
    cheek = (stock - tenon_t)/2;
    edges = [for (w = ws) w*(1 - tenon_f)/2];
    floor_left = sill_h - tenon_l - clr;
    assert(POSE >= 0 && POSE <= 1);
    assert(stock <= sill_w, "the posts overhang the sill");
    assert(tenon_t < stock && tenon_f < 1, "the tenon must be inside the post");
    assert(cheek >= 1.2 && min(edges) >= 1.2, "a shoulder is under three 0.4 mm lines");
    assert(floor_left >= 4, "under 4 mm of sill below a mortise");
    assert(gap >= 1.2, "the posts are too close");
    assert(!dogbone || bit_d <= tenon_t + 2*clr, "the bit does not fit the mortise width");
    assert(lift > tenon_l + clr, "LIFT does not clear the mortise");

    module sill() difference() {
        translate([0, 0, -sill_h]) cube([sill_l, sill_w, sill_h]);
        for (k = [0:2]) translate([xs[k], yc, 0])
            a7_11_mortise_cut(tenon_t, tenon_f*ws[k], tenon_l, clr, bit_d, dogbone);
    }
    module post(k) translate([xs[k], yc, up[k]]) a7_11_post(stock, ws[k], post_h, tenon_t, tenon_f, tenon_l, clr);

    if (PART == "sill" || PART == "all") sill();
    for (k = [0:2]) if (PART == str("post", k + 1) || PART == "all") post(k);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"sill\",\"post1\",\"post2\",\"post3\"],",
        "\"bear\":[[\"post1\",\"sill\"],[\"post2\",\"sill\"],[\"post3\",\"sill\"]],",
        "\"moves\":[\"post1\",\"post2\",\"post3\"],\"stays\":[\"sill\"],",
        "\"print\":{\"sill\":\"+z\",\"post1\":\"-z\",\"post2\":\"-z\",\"post3\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " sill=", sill_l, "x", sill_w, "x", sill_h,
        " posts=", ws, " post_h=", post_h, " gap=", gap, " tenon_t=", tenon_t,
        " tenon_w=", [for (w = ws) tenon_f*w], " tenon_l=", tenon_l,
        " mortise=", [for (w = ws) [tenon_f*w + 2*clr, tenon_t + 2*clr, tenon_l + clr]],
        " engagement=", tenon_l, " cheek_shoulder=", cheek, " edge_shoulders=", edges, " floor_left=", floor_left,
        " lift=", up, " dogbone=", dogbone ? 1 : 0, " dogbone_bite=", dogbone ? bite : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
poteaux_sur_sole(EMIT=true);
