// F3-08 captive washer pocket — SOLID-SPEC. mm. 2026-10-19. ISO 7089 M10 washer in an open printed recess.
// Load: tension +Z along the bolt. The ISO 4762 head bears down on the washer; the washer bears on the pocket
// floor (z=FLOOR_T); the thread is in a lower member under the block, not drawn (ENGAGE is the shank below).
// The rim only locates the washer laterally; it carries no load. No library: plain bores, no thread drawn.
// Geometry from web/model.js (2026-09): washer 20 x 10.5 x 2, floor 4, rim 3, 1 mm above the washer, 36 wide,
// hole Ø10.5 (ISO 273 fine for M10), head Ø16 x 10, 8 AF socket 5 deep. Whole bodies, not the +Y section.
// Chosen here: the block is 36 x 36 (the page draws an 18 deep half); the bolt is ISO 4762 M10x16, the stock
// length that leaves 10 mm (1 x D) of thread below the block; TRAVEL 20 lifts its tip clear of the rim.
// Driver and lower member are not solids. POSE 0 is tight; the bolt backs out over .6-1, the washer stays.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (washer OD to pocket wall, shank to hole is 0.25).
// Bought envelopes, drawn DRAW_CLR under nominal on the faces they seat on: ISO 7089 M10 washer, ISO 4762 M10.
// Torque, floor creep and punch-through strength are unknown.
// Print PETG, floor down (+z), pocket open up. No supports, no bridges. Floor 4 = 10 / 6.7 lines on 0.4 / 0.6;
// rim 3 = 7.5 / 5 lines. Watch the floor: it creeps under the washer, the washer does not.
CLR = 0.20;          // mm per face, washer OD to pocket wall (page clr). UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on each face it seats on
WASHER_OD = 20;      // mm ISO 7089 M10 outside diameter
WASHER_ID = 10.5;    // mm ISO 7089 M10 bore
WASHER_T = 2;        // mm ISO 7089 M10 thickness
FLOOR_T = 4;         // mm floor under the washer (page floor_t)
RIM = 3;             // mm pocket wall (page rim)
EXTRA = 1;           // mm pocket depth above the washer's top (page extra)
BLOCK_W = 36;        // mm block along x (page W)
BLOCK_D = 36;        // mm block along y, chosen (page draws an 18 mm half section)
HOLE_D = 10.5;       // mm through hole, ISO 273 fine for M10 (page hole 5.25 r)
SHANK_D = 10;        // mm M10 shank envelope, no thread
HEAD_D = 16;         // mm ISO 4762 M10 head diameter
HEAD_H = 10;         // mm ISO 4762 M10 head height
KEY_AF = 8;          // mm ISO 4762 M10 hex socket across flats
SOCKET = 5;          // mm socket depth (page socket)
BOLT_L = 16;         // mm ISO 4762 nominal length under the head, chosen stock length
TRAVEL = 20;         // mm bolt rise at POSE 1
LIFT_AT = 0.6;       // POSE where the bolt starts to back out (page window .6-1)
NOZZLE = 0.6;        // mm nozzle the page counts walls on
PART = "all";        // block | washer | bolt | all | none
POSE = 0;            // 0 tight and working; the bolt rises over LIFT_AT..1; the washer stays
$fn = 64;

module captive_washer_pocket(clr=CLR, draw_clr=DRAW_CLR, washer_od=WASHER_OD, washer_id=WASHER_ID,
        washer_t=WASHER_T, floor_t=FLOOR_T, rim=RIM, extra=EXTRA, block_w=BLOCK_W, block_d=BLOCK_D,
        hole_d=HOLE_D, shank_d=SHANK_D, head_d=HEAD_D, head_h=HEAD_H, key_af=KEY_AF, socket=SOCKET,
        bolt_l=BOLT_L, travel=TRAVEL, lift_at=LIFT_AT, nozzle=NOZZLE, PART=PART, POSE=POSE, EMIT=false,
        FACETS=64) {
    eps = 0.01;   // mm union overlap and cutter overshoot
    $fn = FACETS;
    c = max(0.05, clr);
    pocket_r = washer_od/2 + c;
    rim_r = pocket_r + rim;
    pocket_h = washer_t + extra;
    rim_top = floor_t + pocket_h;
    seat = floor_t + washer_t;                       // nominal head underside
    lift = travel * max(0, min(1, (POSE - lift_at) / (1 - lift_at)));
    engage = bolt_l - washer_t - floor_t;            // thread below the block, in the lower member
    shank_gap = (hole_d - shank_d)/2;
    bore_gap = (washer_id - shank_d)/2;
    key_r = key_af/sqrt(3);                          // hex bit across corners / 2 (page key 4.62)
    access = pocket_r - key_r;                       // bit to the pocket wall on its way down
    assert(POSE >= 0 && POSE <= 1);
    assert(lift_at >= 0 && lift_at < 1, "LIFT_AT must sit inside the stroke");
    assert(floor_t >= 3*0.4, "floor under three 0.4 mm lines");
    assert(rim >= 3*0.4, "rim under three 0.4 mm lines");
    assert(rim_r <= min(block_w, block_d)/2, "rim overhangs the block");
    assert(shank_gap + 1e-9 >= clr, "shank closer than CLR to the hole");
    assert(bore_gap > 0, "shank binds in the washer bore");
    assert(hole_d < washer_id + 2*c, "washer can drop through the hole");
    assert(head_d/2 < pocket_r, "head lands on the rim, not the washer");
    assert(head_d > washer_id, "head passes through the washer");
    assert(washer_t > 2*draw_clr + 0.05, "washer vanishes under DRAW_CLR");
    assert(engage > 0, "bolt too short to reach the lower member");
    assert(travel > engage + floor_t + pocket_h, "bolt tip does not clear the rim at POSE 1");

    module block() difference() {
        union() {
            translate([-block_w/2, -block_d/2, 0]) cube([block_w, block_d, floor_t]);
            translate([0, 0, floor_t - eps]) cylinder(r=rim_r, h=pocket_h + eps);
        }
        translate([0, 0, floor_t]) cylinder(r=pocket_r, h=pocket_h + eps);
        translate([0, 0, -eps]) cylinder(d=hole_d, h=floor_t + 2*eps);
    }
    module washer() translate([0, 0, floor_t + draw_clr]) difference() {
        cylinder(d=washer_od - 2*draw_clr, h=washer_t - 2*draw_clr);
        translate([0, 0, -eps]) cylinder(d=washer_id + 2*draw_clr, h=washer_t + 2*eps);
    }
    module bolt() translate([0, 0, seat + lift]) difference() {
        union() {
            cylinder(d=head_d, h=head_h);
            translate([0, 0, -bolt_l]) cylinder(d=shank_d, h=bolt_l + eps);
        }
        translate([0, 0, head_h - socket]) cylinder(r=key_r, h=socket + eps, $fn=6);
    }
    if (PART == "block" || PART == "all") block();
    if (PART == "washer" || PART == "all") washer();
    if (PART == "bolt" || PART == "all") bolt();

    A = function(r) FACETS/2 * r * r * sin(360/FACETS);
    v_block = block_w*block_d*floor_t - A(hole_d/2)*floor_t + (A(rim_r) - A(pocket_r))*pocket_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"block\",\"washer\",\"bolt\"],",
        "\"bear\":[[\"bolt\",\"washer\"],[\"washer\",\"block\"]],",
        "\"moves\":[\"bolt\"],\"stays\":[\"block\",\"washer\",\"bolt\"],",
        "\"motion_windows\":{\"bolt_moves\":[", lift_at, ",1],\"bolt_stays\":[0,", lift_at, "]},",
        "\"print\":{\"block\":\"+z\"},\"bought\":[\"washer\",\"bolt\"],\"clr\":", c, ",",
        "\"analytic\":{\"block\":", v_block, "}}"));
    if (EMIT) echo("DERIVED", str("washer=ISO 7089 M10 bolt=ISO 4762 M10x", bolt_l,
        " pocket_d=", 2*pocket_r, " washer_drawn_od=", washer_od - 2*draw_clr, " washer_lateral_clr=", c,
        " pocket_h=", pocket_h, " washer_below_rim=", extra, " head_in_pocket=", rim_top - seat,
        " head_to_wall=", pocket_r - head_d/2, " hole_d=", hole_d, " shank_gap=", shank_gap,
        " bore_gap=", bore_gap, " engage=", engage, " head_gap=", draw_clr + lift, " washer_gap=", draw_clr,
        " floor=", floor_t, " floor_lines=", floor_t/nozzle, " rim=", rim, " rim_lines=", rim/nozzle,
        " driver_access=", access, " travel=", travel, " lift=", lift, " fit_verified=0"));
}
captive_washer_pocket(EMIT=true, FACETS=$fn);
