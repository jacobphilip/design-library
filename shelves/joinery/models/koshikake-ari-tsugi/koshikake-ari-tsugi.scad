// A3-07 腰掛蟻継 koshikake-ari-tsugi, seated dovetail splice: two beam halves joined end to end along x. mm. 2026-10-20.
// Half A (upper) keeps a lap on [-SEAT, 0] and a plan dovetail on [0, TONGUE]; half B (lower) keeps the seat and,
// in its upper half, the dovetail socket. A drops -z onto B. Load: A's weight bears -z on the seat (B's top at
// z = STOCK/2); a pull along -x bears on the socket flanks at the tail's head. Uplift is free, as on the page.
// From web/model.js: section 20 x 20, half length 70, seat 20, tail 12, neck 10, head 16, CLR on the tail in plan,
// at its tip and under the lap. Every proportion follows STOCK; CLR and BIT_D do not scale. No library.
// CHOSEN here: CLR also at the two end shoulders (x = -SEAT and x = 0), taken off A, so no faces touch; LIFT.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. The page's head wall is 1.8 mm at STOCK 20, and each socket
// dogbone thins it to about 1.1 mm locally (DERIVED wall_at_dogbone): the coupon's weak spot, as the page warns.
// CNC "1", one setup per half: B top face up, the seat rebate and the socket to the same depth (2 dogboned
// corners at the socket head); A underside up, the lap rebate, then the tail profiled through (2 dogboned
// inside corners where the tail root meets the lap end). DOGBONE=false is the square hand-cut version.
// Print (PETG): B on its underside (+z), socket up. A on its top face (-z), lap underside and tail facing up,
// so nothing starts in mid-air and the tail flanks are walls. Layers cross the tail neck: a fit coupon, not a
// tension test.
STOCK = 20;          // mm square section of both halves (page 20; -D STOCK=88.9 is a 4x4)
LEN = 3.5*STOCK;     // mm length of each half (page 70)
SEAT = STOCK;        // mm seat length, x (page 20)
TONGUE = 0.6*STOCK;  // mm dovetail socket length, x (page 12; the tail is this less CLR)
NECK = 0.5*STOCK;    // mm tail width at x = 0 (page 10)
HEAD = 0.8*STOCK;    // mm tail width at x = TONGUE (page 16)
CLR = 0.20;          // mm per face: tail flanks (in y), tail tip, seat, end shoulders, UNVERIFIED
LIFT = 1.8*STOCK;    // mm A lift at POSE 1 (page explode 36 at STOCK 20)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the 4 inside vertical corners; false: square, hand-cut
PART = "all";        // half_a | half_b | all | none
POSE = 0;            // 0 = A seated on B, 1 = A lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Area of a circle of radius r beyond a line at distance h from its centre.
function kat_seg(r, h) = r*r*acos(h/r)*PI/180 - h*sqrt(r*r - h*h);
// Dogbone centre: on the bisector of the cut-away's corner at p (walls along unit u1, u2), edge 0.05 past p.
function kat_bone(p, u1, u2, r) = let(b = (u1 + u2)/norm(u1 + u2)) p + (r - 0.05)*b;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module koshikake_ari_tsugi(stock=STOCK, len=LEN, seat=SEAT, tongue=TONGUE, neck=NECK, head=HEAD, clr=CLR,
        lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  mid = h/2;
    slope = (head - neck)/(2*tongue);          // flank run in y per mm of x, tail and socket alike
    tm = tongue - clr;                         // tail length past x = 0
    z_lap = mid + clr;                         // A's lap underside
    xa0 = -(len - tongue);                     // A's far end
    xa1 = -seat - clr;                         // A's block end shoulder
    xs = -clr;                                 // A's lap end shoulder, where the tail roots
    xb1 = len - seat;                          // B's far end
    yn = neck/2 - slope*clr;                   // tail half-width at its root (x = xs)
    yt = neck/2 + slope*tm;                    // tail half-width at its tip
    sn = neck/2 + clr;  sh = head/2 + clr;     // socket half-widths at x = 0 and x = tongue
    r = bit_d/2;
    fl = [tongue, sh - sn]/norm([tongue, sh - sn]);          // flank direction, +x
    bone_b = kat_bone([tongue, sh], [0, -1], -fl, r);        // socket head corner (+y), in the socket
    bone_a = kat_bone([xs, yn], [0, 1], fl, r);              // tail root corner (+y), outside the tail
    th = acos(fl[1]);                                        // the cut-away's angle at each corner, deg
    bite = r - (r - 0.05)*sin(th/2);                         // depth into each wall
    wall_head = w/2 - sh;                                    // B wood outside the socket head
    wall_dog = dogbone ? w/2 - (bone_b[1] + r) : wall_head;  // ... where the dogbone passes
    neck_dog = dogbone ? 2*(neck/2 - bite/cos(atan(slope))) : neck;   // tail neck left between the bites (approx.)
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(head > neck && neck > 0 && tongue > 0 && seat > 0, "a dovetail needs head > neck > 0");
    assert(xa1 - xa0 >= 2 && xb1 - tongue >= 2, "no block past the joint");
    assert(wall_dog >= 0.8, "B's wall at the socket head is under two 0.4 mm lines");
    hd = (r - 0.05)*sin(th/2);                               // dogbone centre to either wall
    assert(!dogbone || bone_a[1] + sqrt(r*r - hd*hd) <= w/2 && bone_a[0] - r >= xa1 + 1,
        "tail-root dogbone's bite on the lap end runs off A's side");
    assert(lift > h - mid, "LIFT does not clear the tail");

    module half_a() translate([0, 0, up]) {
        translate([xa0, -w/2, 0]) cube([xa1 - xa0, w, z_lap + 1]);
        translate([0, 0, z_lap]) linear_extrude(h - z_lap) difference() {
            polygon([[xa0, -w/2], [xs, -w/2], [xs, -yn], [tm, -yt], [tm, yt], [xs, yn], [xs, w/2], [xa0, w/2]]);
            if (dogbone) for (m = [1, -1]) translate([bone_a[0], m*bone_a[1]]) circle(r=r);
        }
    }
    module half_b() {
        translate([-seat, -w/2, 0]) cube([len, w, mid]);
        translate([0, 0, mid - 1]) linear_extrude(h - mid + 1) difference() {
            polygon([[0, -w/2], [xb1, -w/2], [xb1, w/2], [0, w/2], [0, sn], [tongue, sh], [tongue, -sh], [0, -sn]]);
            if (dogbone) for (m = [1, -1]) translate([bone_b[0], m*bone_b[1]]) circle(r=r);
        }
    }
    if (PART == "half_a" || PART == "all") half_a();
    if (PART == "half_b" || PART == "all") half_b();

    // Analytic volumes: stock less its cuts. Each dogbone removes the two segments beyond its corner's walls
    // (the sliver it takes past the corner itself, under 0.01 mm^2, is counted twice; inside the 2 % check).
    v_dog = dogbone ? 2*2*kat_seg(r, hd) : 0;
    v_a = (xa1 - xa0)*w*h + (seat*w + (yn + yt)*(tm - xs) - v_dog)*(h - z_lap);
    v_b = len*w*mid + ((xb1*w) - (sn + sh)*tongue - v_dog)*(h - mid);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"half_a\",\"half_b\"],\"bear\":[[\"half_a\",\"half_b\"]],",
        "\"moves\":[\"half_a\"],\"stays\":[\"half_b\"],",
        "\"print\":{\"half_a\":\"-z\",\"half_b\":\"+z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"half_a\":", v_a, ",\"half_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", w, " len=", len, " seat=", seat, " seat_bearing=", seat - clr, "x", w,
        " tail=", tm, " neck=", neck, " head_at_tip=", 2*yt, " socket=", 2*sn, "->", 2*sh, "x", tongue,
        " flank_deg=", atan(slope), " engagement_z=", h - z_lap, " wall_at_head=", wall_head,
        " wall_at_dogbone=", wall_dog, " neck_between_bites=", neck_dog, " dogbone_bite=", dogbone ? bite : 0,
        " dogbone_corners=", dogbone ? 4 : 0, " lift=", up, " of ", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
koshikake_ari_tsugi(EMIT=true);
