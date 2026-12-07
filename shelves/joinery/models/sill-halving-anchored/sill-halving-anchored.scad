// A10-01 sill halved at the corner, anchored (solid 4x6 form): two sills halved to lap flush on a masonry corner,
// held down by a bolt through the lap into the block. mm. 2026-10-20. Sizes are web/model.js's, 1929 dressed, at SCALE.
// Load: gravity beds both sills -z on the block's top (z=0, mortar gap CLR). Uplift: the nut bears on the washer on the
// top sill, the top sill on the bottom sill's lap seat, and the bolt head's top face up on the pocket ceiling, the
// block above it (the page's buried foot plate). The lap shoulders stop the sills pulling apart; the bolt stops sliding.
// Wraps BOSL2: screw_info()/nut_info() for the ISO sizes, screw_hole() for the ISO 273 normal bore (3.4 for M3).
// CHOSEN, not on the page: the anchor is a bought ISO 4762 M3 socket head (page: a square stand-in with a foot plate),
// fed up from under the block into a round counterbore and held by a 2.5 key from below while the nut is run down;
// ISO 7089 M3 washer, ISO 4032 M3 nut. The built-up 2x6 form and its spikes are not drawn (the grade makes the solid).
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (the page's). The bores are screw_hole's 3.4 at every CLR.
// CNC "1": each sill one setup from one face, a through-width end rebate plus a drilled bore: bottom sill top face up,
// top sill top face down. The rebates run out both sides, so no vertical inside corner: DOGBONE has nothing to relieve.
// Print (PETG): block top face on the bed (-z), counterbore open upward; bottom sill bed face down (+z), lap up;
// top sill top face down (-z), lap up. No bridge, no overhang. The bolt is sized for 1:4: M3 does not scale.
// The coupon proves the drop-on fit and the clamp, not a hold-down rating.
SCALE = 4;           // mm per inch (page 1:4 = 4; -D SCALE=25.4 is full size, but the M3 anchor does not follow)
SILL_W = 5.625*SCALE; // mm sill width laid flat (4x6 dressed 5 5/8 in)
SILL_H = 3.625*SCALE; // mm sill depth laid flat (4x6 dressed 3 5/8 in)
SILL_L = 16*SCALE;   // mm each sill from the outer corner (page 16 in)
OVER = 1.5*SCALE;    // mm block past the sill on each side (page 1 1/2 in)
WALL_H = 8*SCALE;    // mm block height drawn (page 8 in)
BURY = 2.5*SCALE;    // mm bolt head's bearing face below the block top (page foot plate 2 1/2 in down)
SIZE = "M3";         // ISO thread of the bought anchor
WASH_D = 7;          // mm ISO 7089 M3 washer outside diameter
WASH_ID = 3.2;       // mm ISO 7089 M3 washer bore
WASH_T = 0.5;        // mm ISO 7089 M3 washer thickness
CLR = 0.20;          // mm per face: bed, lap seat, shoulders, counterbore, washer and nut gaps, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // kept for the CNC contract; both rebates are through-width, so it changes nothing
PART = "all";        // block | bottom_sill | top_sill | bolt | washer | nut | all | none
POSE = 0;            // 0 = assembled and clamped, 1 = raising reversed: nut and washer up, top sill up, bottom sill up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

include <BOSL2/std.scad>
include <BOSL2/screws.scad>

// Composition API: explicit arguments; every derived value is local.
module sill_halving_anchored(sill_w=SILL_W, sill_h=SILL_H, sill_l=SILL_L, over=OVER, wall_h=WALL_H, bury=BURY,
        size=SIZE, wash_d=WASH_D, wash_id=WASH_ID, wash_t=WASH_T, clr=CLR, draw_clr=DRAW_CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  W = sill_w;  H = sill_h;  L = sill_l;
    scr = screw_info(str(size, ",10"), head="socket");  nut = nut_info(size);
    d = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    af = struct_val(nut, "width");  nut_h = struct_val(nut, "thickness");
    hole_d = 3.4;                        // ISO 273 normal clearance for M3, what screw_hole draws at $slop 0
    zL0 = c;                             // both sills' bed faces
    zL1 = c + H/2;                       // bottom sill's lap seat (it keeps the lower half, 7.25 at 1:4)
    zU0 = zL1 + c;                       // top sill's lap underside (its upper half takes the clearance)
    top = c + H;                         // both tops, flush
    xS = W + c;  yS = W + c;             // shoulders: bottom sill's at x, top sill's at y
    cx = W/2;  cy = W/2;                 // bolt axis, centre of the lap
    zc = -bury + c;                      // counterbore ceiling, the face that holds the anchor down
    wz0 = top + c;  wz1 = wz0 + wash_t;  nz0 = wz1 + c;  nz1 = nz0 + nut_h;
    grip = nz1 + bury;                   // head bearing face to the nut's top
    bolt_l = [for (l = [16, 20, 25, 30, 35, 40, 45, 50]) if (l >= grip) l][0];   // ISO 4762 stock length
    bolt_top = -bury + bolt_l;
    t2 = bolt_top - zL0 + 5;             // bottom sill clears the bolt
    t1 = t2 + H + 5;                     // top sill clears the bottom sill
    t0 = t1 + nut_h + 5;                 // washer and nut clear the top sill
    nut_wall = (wash_d - hole_d)/2;      // washer land outside the bore
    assert(POSE >= 0 && POSE <= 1);
    assert(H/2 - c >= 1.2, "top sill's half under three 0.4 mm lines");
    assert(bolt_l != undef && bolt_l - grip <= 4, "no ISO 4762 stock length near the grip");
    assert(wall_h - bury - c >= head_h + 1, "counterbore too shallow for the head");
    assert(wash_d/2 <= W/2, "washer overhangs the sill");
    assert(L - xS >= 10, "under 10 mm of sill past the lap");

    module bore(z0, h) translate([cx, cy, z0 - EPS]) screw_hole(size, l=h + 2*EPS, anchor=BOTTOM, $slop=0);
    module block() difference() {
        union() {
            translate([-over, -over, -wall_h]) cube([L + over, W + 2*over, wall_h]);
            translate([-over, -over, -wall_h]) cube([W + 2*over, L + over, wall_h]);
        }
        translate([cx, cy, -wall_h - EPS]) cylinder(d=head_d + 2*c, h=wall_h - bury + c + EPS);
        bore(zc, bury - c);
    }
    module bottom_sill() difference() {
        union() {
            translate([0, 0, zL0]) cube([L, W, zL1 - zL0]);
            translate([xS, 0, zL0]) cube([L - xS, W, top - zL0]);
        }
        bore(zL0, zL1 - zL0);
    }
    module top_sill() difference() {
        union() {
            translate([0, 0, zU0]) cube([W, L, top - zU0]);
            translate([0, yS, zL0]) cube([W, L - yS, top - zL0]);
        }
        bore(zU0, top - zU0);
    }
    module bolt() translate([cx, cy, -bury]) {
        translate([0, 0, -head_h]) cylinder(d=head_d - 2*draw_clr, h=head_h + EPS);
        cylinder(d=d, h=bolt_l);
    }
    module washer() translate([cx, cy, wz0]) difference() {
        cylinder(d=wash_d - 2*draw_clr, h=wash_t);
        translate([0, 0, -EPS]) cylinder(d=wash_id, h=wash_t + 2*EPS);
    }
    module nutp() translate([cx, cy, nz0]) difference() {
        linear_extrude(nut_h) hexagon(id=af - 2*draw_clr);
        translate([0, 0, -EPS]) cylinder(d=d + 2*draw_clr, h=nut_h + 2*EPS);
    }
    if (PART == "block" || PART == "all") block();
    if (PART == "bottom_sill" || PART == "all") translate([0, 0, t2*POSE]) bottom_sill();
    if (PART == "top_sill" || PART == "all") translate([0, 0, t1*POSE]) top_sill();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "washer" || PART == "all") translate([0, 0, t0*POSE]) washer();
    if (PART == "nut" || PART == "all") translate([0, 0, t0*POSE]) nutp();

    // Analytic volumes: stock less its cuts, bores as true circles.
    hole_a = PI*(hole_d/2)^2;
    v_block = ((L + over)*(W + 2*over)*2 - (W + 2*over)^2)*wall_h - PI*(head_d/2 + c)^2*(wall_h - bury + c)
        - hole_a*(bury - c);
    v_bottom = L*W*(zL1 - zL0) + (L - xS)*W*(top - zL1) - hole_a*(zL1 - zL0);
    v_top = W*L*(top - zU0) + W*(L - yS)*(zU0 - zL0) - hole_a*(top - zU0);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"block\",\"bottom_sill\",\"top_sill\",\"bolt\",\"washer\",\"nut\"],",
        "\"bear\":[[\"bottom_sill\",\"block\"],[\"top_sill\",\"block\"],[\"top_sill\",\"bottom_sill\"],[\"bolt\",\"block\"],",
        "[\"bolt\",\"bottom_sill\"],[\"bolt\",\"top_sill\"],[\"washer\",\"top_sill\"],[\"nut\",\"washer\"],[\"nut\",\"bolt\"]],",
        "\"moves\":[\"nut\",\"washer\",\"top_sill\",\"bottom_sill\"],\"stays\":[\"block\",\"bolt\"],",
        "\"print\":{\"block\":\"-z\",\"bottom_sill\":\"+z\",\"top_sill\":\"-z\"},\"bought\":[\"bolt\",\"washer\",\"nut\"],",
        "\"clr\":", c, ",\"analytic\":{\"block\":", v_block, ",\"bottom_sill\":", v_bottom, ",\"top_sill\":", v_top, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", SCALE, " sill=", W, "x", H, " len=", L, " lower_half=", zL1 - zL0,
        " upper_half=", top - zU0, " past_lap=", L - xS, " block=", L + over, "x", L + over, "x", wall_h,
        " bore=", hole_d, " bore_clr=", (hole_d - d)/2, " counterbore=", head_d + 2*c, "x", wall_h - bury + c,
        " head_cover=", bury - c, " grip=", grip, " bolt=", size, "x", bolt_l, " proud=", bolt_top - nz1,
        " washer_land=", nut_wall, " travel=", t0, "/", t1, "/", t2, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", H, "}"));
}
sill_halving_anchored(EMIT=true);
