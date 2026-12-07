// A3-01 腰掛鎌継 koshikake-kama-tsugi, seated gooseneck splice: two halves of a beam end to end. mm. 2026-10-19.
// Load: weight bears -z from the gooseneck half's lap and kama onto the seat half's floor (z = mid); pull along -x
// is stopped by the kama head's shoulders on the socket's neck walls (x = nL). Open +z: no uplift, it drops on.
// From web/model.js: section 20, half length 3.5, seat 1, neck 0.4 x 0.5, head 0.8 x 0.4 sections, seat at half
// height. Every proportion follows STOCK; CLR does not scale. No library: cube/square/circle only.
// CHOSEN, not the page: the page lets the lap end and head shoulders touch; here every fitted face is one CLR
// apart (end, lap end, head shoulders, tip, flanks, seat), so the printed head is hL - 2*CLR long.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. OPEN 40 is the page's open slider max.
// CNC "1", one setup per half: seat half top up (seat rabbet + socket pocket, 4 dogbones at the head-socket
// corners); gooseneck half bottom up (lap rabbet, then the kama profile through, 4 dogbones at the neck corners).
// 1/8 in bit: a 1/4 in bit's dogbones would remove the 4 mm head shoulders at coupon size (0.86 mm pull slop).
// ⚠ Even at 1/8 in, pull catches on the dogbone rims after `tension_slop` 0.43 (DERIVED); flats meet from STOCK 22.
// DOGBONE=false is the square hand-cut version (chisels: GAP). The seat half's head wall is thin (DERIVED).
// Print (PETG): seat half bottom on the bed (+z), socket up; gooseneck half top face on the bed (-z), so lap
// and kama undersides face up and the kama flanks are walls. No bridge, no overhang on either.
STOCK = 20;          // mm square section of both halves (page 20; -D STOCK=88.9 is a 4x4)
LEN = 3.5*STOCK;     // mm length of each half (page 70)
SEAT = STOCK;        // mm seat (lap) length along x (page 20)
NECK_W = 0.4*STOCK;  // mm kama neck width, y (page 8)
NECK_L = 0.5*STOCK;  // mm socket neck length, x (page 10)
HEAD_W = 0.8*STOCK;  // mm kama head width, y (page 16)
HEAD_L = 0.4*STOCK;  // mm socket head length, x (page 8)
CLR = 0.20;          // mm per face on every fitted face, UNVERIFIED
OPEN = 40;           // mm the gooseneck half lifts +z at POSE 1 (page open slider max)
BIT_D = 3.175;       // mm router bit (1/8 in; see header)
DOGBONE = true;      // true: dogbone the 8 inside vertical corners; false: square, hand-cut
PART = "all";        // gooseneck | seat | all | none
POSE = 0;            // 0 = assembled, lap on the seat; 1 = gooseneck half lifted OPEN straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Depth a bisector dogbone (centre a from each wall, radius r) cuts into a wall at distance t from its corner.
function kkt_dog_depth(t, r, a) = (t < 0 || t > a + sqrt(r*r - a*a)) ? 0 : max(0, sqrt(r*r - (t - a)*(t - a)) - a);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module koshikake_kama_tsugi(stock=STOCK, len=LEN, seat=SEAT, neck_w=NECK_W, neck_l=NECK_L, head_w=HEAD_W,
        head_l=HEAD_L, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  mid = h/2;  s = seat;
    n2 = neck_w/2;  h2 = head_w/2;               // kama half widths
    nF2 = n2 + clr;  hF2 = h2 + clr;             // socket half widths
    t_end = neck_l + head_l;                     // socket end, x
    t_m = t_end - clr;                           // kama tip, x
    x_a0 = t_m - len;                            // gooseneck half's far end
    x_b1 = len - s;                              // seat half's far end
    z_lap = mid + clr;                           // lap and kama underside
    rem_h = w/2 - hF2;                           // seat half's wall beside the head
    shoulder = h2 - n2;                          // head shoulder width, each side
    r = bit_d/2;  a = (r - 0.05)/sqrt(2);        // dogbone: edge 0.05 past the corner, on the bisector
    bite = dogbone ? a + sqrt(r*r - a*a) : 0;    // along each wall from the corner
    deep = dogbone ? r - a : 0;                  // deepest cut into a wall
    up = open*POSE;
    // Pull along -x: gap between the head shoulder (relieved by A's dogbone) and the neck wall (by B's).
    ys = [for (i = [0:40]) nF2 + (h2 - nF2)*i/40];
    gaps = [for (y = ys) clr + (dogbone ? kkt_dog_depth(y - n2, r, a) + kkt_dog_depth(hF2 - y, r, a) : 0)];
    slop = min(gaps);
    flat = max(0, shoulder - 2*bite);            // y where both shoulders are still flat
    assert(POSE >= 0 && POSE <= 1);
    assert(neck_w > 0 && head_w > neck_w + 2*clr, "head must be wider than the neck socket or nothing catches");
    assert(hF2 < w/2, "head socket breaks out of the stock");
    assert(min(mid, rem_h - deep, h - z_lap, neck_l, head_l - 2*clr) >= 0.8, "a wall is under two 0.4 mm lines");
    assert(-s - clr - x_a0 >= 8,"under 8 mm of full section past the lap");
    assert(x_b1 - t_end >= 8, "under 8 mm of full section past the socket");
    assert(clr >= 0 && bit_d > 0);
    assert(open > h - mid, "OPEN does not lift the kama out of its socket");

    module gooseneck() difference() {            // keeps the top half over the seat, kama on the end
        translate([x_a0, -w/2, 0]) cube([t_m - x_a0, w, h]);
        translate([-s - clr, -w/2 - 1, -1]) cube([t_m + s + clr + 1, w + 2, z_lap + 1]);
        translate([0, 0, z_lap - EPS]) linear_extrude(h - z_lap + 2*EPS + 1) union() {
            difference() {
                translate([-clr, -w/2 - 1]) square([t_m + clr + 1, w + 2]);
                translate([-clr - 1, -n2]) square([neck_l + 2*clr + 1 + EPS, 2*n2]);
                translate([neck_l + clr, -h2]) square([t_m - neck_l - clr, 2*h2]);
            }
            if (dogbone) for (m = [-1, 1]) {
                translate([-clr + a, m*(n2 + a)]) circle(r=r);             // lap end to neck
                translate([neck_l + clr - a, m*(n2 + a)]) circle(r=r);     // neck to head shoulder
            }
        }
    }
    module seat_half() difference() {            // keeps the bottom half under the seat, socket in the top
        translate([-s, -w/2, 0]) cube([len, w, h]);
        translate([0, 0, mid]) linear_extrude(h - mid + 1) union() {
            translate([-s - 1, -w/2 - 1]) square([s + 1, w + 2]);
            translate([-1, -nF2]) square([neck_l + 1 + EPS, 2*nF2]);
            translate([neck_l, -hF2]) square([head_l, 2*hF2]);
            if (dogbone) for (m = [-1, 1]) {
                translate([neck_l + a, m*(hF2 - a)]) circle(r=r);          // head shoulder corners
                translate([t_end - a, m*(hF2 - a)]) circle(r=r);           // head tip corners
            }
        }
    }
    if (PART == "gooseneck" || PART == "all") translate([0, 0, up]) gooseneck();
    if (PART == "seat" || PART == "all") seat_half();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"gooseneck\",\"seat\"],\"bear\":[[\"gooseneck\",\"seat\"]],",
        "\"moves\":[\"gooseneck\"],\"stays\":[\"seat\"],",
        "\"print\":{\"gooseneck\":\"-z\",\"seat\":\"+z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " seat=", s, " seat_mm2=", s*w,
        " neck=", neck_w, "/", 2*nF2, " head=", head_w, "/", 2*hF2, " head_len=", t_m - neck_l - clr, "/", head_l,
        " neck_len=", neck_l + 2*clr, "/", neck_l, " kama_depth=", h - z_lap, " seat_gap=", clr,
        " shoulder=", shoulder, " rem_at_head=", rem_h, " rem_at_head_dogboned=", rem_h - deep,
        " rem_at_neck=", w/2 - nF2, " dogbone_corners=", dogbone ? 8 : 0, " dogbone_bite=", bite,
        " dogbone_deep=", deep, " shoulder_flat_overlap=", flat, " tension_slop=", slop,
        " assembled_len=", x_b1 - x_a0, " lift=", up, " of ", open, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
koshikake_kama_tsugi(EMIT=true);
