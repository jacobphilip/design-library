// A4-05 laxknut (se.; no. laksenov), dovetail log corner in square stock, one course. mm. 2026-10-20.
// Load: compression -Z of B's tail onto A's seat (A's lower-half top, z = cog). Wall spread +Y on B closes the
// flank gap in CLR/sin(ANG) = 0.83 mm, then the tail's head bears on A's socket flanks (the flare cannot pass the
// neck); the horns stand that plus CLR off A, so never touch it. -Y is free: the page omits A's tail. No uplift.
// From web/model.js: stock 20 square, log 80, neck 10, flare 14 deg per side, head = neck + 2*w*tan(ang)
// (19.97), seat CLR, flat course faces. LEN 4*STOCK and NECK STOCK/2 so it scales. CHOSEN here: the socket
// flanks sit CLR off the tail measured square to the flank (page: CLR across X); B's horns stand CLR/sin(ANG)
// + CLR off A's sides (page: touching), so the flank bears first. No library: cube(), cylinder(), polygon() only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. OPEN 40 is the page's open slider max.
// CNC "1": one setup each. A from its top face: the socket pocketed cog deep, open at both Y ends, so no
// inside vertical corner. B from its bottom face: the lap pocketed cog+CLR deep across the crossing, the
// waste beside the tail cut through; the four tail-to-horn corners are dogboned through the depth.
// Print (PETG): A on its bottom (+z), socket up, flanks are walls. B on its top (-z): horn tops and tail
// top on the bed, the tail underside faces up, no overhang. The tail is short grain at the head in wood;
// in print the layers cross the tail, fine for a fit coupon, not a strength test.
STOCK = 20;          // mm square section of both logs; coupon (-D STOCK=88.9 is a 4x4)
LEN = 4*STOCK;       // mm each log's length (page 80 at STOCK 20)
NECK = STOCK/2;      // mm tail width at its narrow end, +Y (page 10)
ANG = 14;            // deg dovetail flare per side (page 14)
CLR = 0.20;          // mm per face: flanks, seat, horns, UNVERIFIED
OPEN = 40;           // mm B lifts +Z at POSE 1 (page open slider max)
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // true: tail-to-horn corners dogboned for the router; false: square, hand-cut
PART = "all";        // log_a | log_b | all | none
POSE = 0;            // 0 = assembled, B dropped in; 1 = B lifted OPEN off A
EPS = 0.01;          // mm cut overshoot and union overlap

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Frame: crossing centred on x=0, y=0; A runs along X, B along Y; both stand on z=0.
module laxknut(stock=STOCK, len=LEN, neck=NECK, ang=ANG, clr=CLR, open=OPEN, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  wy = w/2;  cog = h/2;
    head = neck + 2*w*tan(ang);                  // tail at -Y
    n2 = neck/2;  h2 = head/2;
    so = clr/cos(ang);                           // socket flank offset in X for CLR square to the flank
    nF = neck + 2*so;  hF = head + 2*so;         // socket widths at +Y and -Y
    th = cog - clr;                              // tail depth: one CLR over the seat
    z_t = cog + clr;                             // tail underside
    yh = wy + clr/sin(ang) + clr;                // horn inner faces: CLR more than the +Y travel that closes the flank gap
    horn = len/2 - yh;                           // each horn's length
    hook = h2 - nF/2;                            // head past the socket neck, per side
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);        // dogbone centre off the corner, along each wall
    lift = open*POSE;
    sx = function(y, a, b) a + (b - a)*(y + wy)/(2*wy);  // flank x at y, from -Y width a to +Y width b
    assert(POSE >= 0 && POSE <= 1);
    assert(ang > 0 && neck > 0 && neck <= head, "neck must be the narrow end");
    assert(head <= w + 1e-6, "tail head is wider than the log");
    assert(hF < len - 6, "socket leaves under 3 mm of cheek past the head");
    assert(th >= 1.2 && cog >= 1.2, "tail or seat is under three 0.4 mm lines");
    assert(horn >= 8, "horn under 8 mm");
    assert(clr >= 0, "clearance must not close through a face");
    assert(bit_d > 0 && bit_d < nF, "router bit must have a diameter and fit the socket neck");
    assert(dogbone == true || dogbone == false);

    module log_a() difference() {                // along X, socket in the upper half, through in Y
        translate([-len/2, -wy, 0]) cube([len, w, h]);
        y0 = -wy - 1;  y1 = wy + 1;
        translate([0, 0, cog]) linear_extrude(h - cog + 1)
            polygon([[-sx(y0, hF/2, nF/2), y0], [sx(y0, hF/2, nF/2), y0],
                     [sx(y1, hF/2, nF/2), y1], [-sx(y1, hF/2, nF/2), y1]]);
    }
    module log_b() difference() {                // along Y, two horns joined by the tail in the upper half
        union() {
            for (s = [-1, 1]) translate([-wy, s > 0 ? yh : -len/2, 0]) cube([w, horn, h]);
            translate([0, 0, z_t]) linear_extrude(th)
                polygon([[-h2, -yh - EPS], [h2, -yh - EPS], [h2, -wy], [n2, wy],
                         [n2, yh + EPS], [-n2, yh + EPS], [-n2, wy], [-h2, -wy]]);
        }
        // Dogbones: centred in the through-cut waste beside the tail, on the 90 deg corner's bisector.
        if (dogbone) for (s = [-1, 1]) {
            translate([s*(h2 + o), -yh + o, -EPS]) cylinder(r=r, h=h + 2*EPS, $fn=48);
            translate([s*(n2 + o), yh - o, -EPS]) cylinder(r=r, h=h + 2*EPS, $fn=48);
        }
    }
    if (PART == "log_a" || PART == "all") color("firebrick") log_a();
    if (PART == "log_b" || PART == "all") color("white") translate([0, 0, lift]) log_b();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"log_a\",\"log_b\"],\"bear\":[[\"log_a\",\"log_b\"]],",
        "\"moves\":[\"log_b\"],\"stays\":[\"log_a\"],",
        "\"print\":{\"log_a\":\"+z\",\"log_b\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " neck=", neck, " head=", head,
        " socket_neck=", nF, " socket_head=", hF, " flank_gap=", clr, " seat_gap=", clr, " horn_gap=", yh - wy, " spread_to_bear=", clr/sin(ang),
        " tail_depth=", th, " seat=", cog, " hook_per_side=", hook, " horn=", horn,
        " cheek_past_head=", (len - hF)/2, " seat_mm2=", (neck + head)/2*w,
        " lift=", lift, " open=", open, " dogbone_corners=", dogbone ? 4 : 0,
        " dogbone_bite=", dogbone ? o + sqrt(r*r - o*o) : 0, " dogbone=", dogbone ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
laxknut(EMIT=true);
