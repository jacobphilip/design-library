// F4-15 driver channel — SOLID-SPEC. mm. 2026-10-19.
// Load: none; the channel is a patch. The #8 head bears on the seat floor's top face (+Z).
// The cheeks are the 25 mm block left beside the 14 mm gap; they carry no joint load.
// No library: cube, cylinder, polygon. The #8 is a smooth envelope, not a thread.
// Geometry and the stroke are web/model.js. Full block, not the page's -Y section.
// A 50° slope (assumed) replaces the page's square step past the 3 mm post, so the
// cheek prints floor-down. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Shank r 2.05 and head Ø8 x 3 are the page's envelope. ASME B18.6.1 names the #8;
// the 82° head is not drawn. Shank is DRAW_CLR under nominal in the bore.
// Driver: F4-01 cone on a 21 mm slim extension (ISO 8764 PH2, 1/4 in bit). Lead: a
// straight power-brick envelope in the same slot. The bench under the floor is not modelled.
// POSE 0 is the seated screw, driver parked above — service starts there, then the bit
// comes down the channel and the screw withdraws. Print PETG, floor down (+z).
// Watch the 50° slope and the 5.5 mm cheeks. Torque and pull-out are unknown.
BLOCK = 25;          // mm block width (x), depth (y) and channel height; the page sections -Y
CHANNEL_W = 14;      // mm through-channel width, the TUF v2 gap
BLOCK_Z = 8;         // mm block underside above the bed (z=0)
FLOOR = 3;           // mm seat floor
POST_W = 3;          // mm post at each outer X face, from the floor up to the block
FOOT_R = 20;         // mm seat-floor radius
SHAFT_R = 2.05;      // mm #8 shank radius, the page's envelope
HEAD_R = 4;          // mm #8 head radius, the page's envelope
HEAD_H = 3;          // mm #8 head height, the page's envelope
ENGAGE = 10;         // mm shank drawn below the floor; the bench it enters is not modelled
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought shank drawn under nominal on the bore it seats in
EXTENSION = 21;      // mm slim bit below the F4-01 cone
TIP_R = 1;           // mm extension radius
BIT_R = 3.175;       // mm cone end; 1/4 in bit, as a radius
BIT_L = 10;          // mm cone length
HOLDER_R = 4.5;      // mm bit-holder radius
HOLDER_L = 8;        // mm bit-holder length
HANDLE_R = 9;        // mm handle radius at the drawn end
HANDLE_L = 30;       // mm of handle drawn; the page says the rest continues
LEAD_R = 1;          // mm power-brick lead radius
LEAD_Y = 9;          // mm lead axis off the screw, along the slot
PARK = 38;           // mm driver above its seat at POSE 0
TRAVEL = 45;         // mm screw and driver rise at POSE 1
APPROACH0 = 0.3;     // POSE the driver starts down the channel
APPROACH1 = 0.7;     // POSE the bit is on the screw; withdrawal follows
SLOPE = 50;          // deg from horizontal, cheek past the post. The page's step is square
PART = "all";        // block | screw | driver | lead | all | none
POSE = 0;            // 0 seated, driver parked; 1 screw withdrawn through the channel
$fn = 32;

// Composition API: explicit arguments; every derived value is local. `use` skips the call below.
module driver_channel(block=BLOCK, channel_w=CHANNEL_W, block_z=BLOCK_Z, floor=FLOOR, post_w=POST_W,
        foot_r=FOOT_R, shaft_r=SHAFT_R, head_r=HEAD_R, head_h=HEAD_H, engage=ENGAGE, clr=CLR,
        draw_clr=DRAW_CLR, extension=EXTENSION, tip_r=TIP_R, bit_r=BIT_R, bit_l=BIT_L,
        holder_r=HOLDER_R, holder_l=HOLDER_L, handle_r=HANDLE_R, handle_l=HANDLE_L, lead_r=LEAD_R,
        lead_y=LEAD_Y, park=PARK, travel=TRAVEL, approach0=APPROACH0, approach1=APPROACH1,
        slope=SLOPE, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn = FACETS;
    eps = 0.02;
    c = max(0.05, clr);
    cheek = (block - channel_w) / 2;
    ov = cheek - post_w;
    rise = ov * tan(slope);
    bore_r = shaft_r + c;
    shank_r = shaft_r - draw_clr;
    head_z = floor + c;                              // head underside, CLR above the floor
    head_top = head_z + head_h;
    tip_z = head_top + c;                            // bit, CLR above the head, when seated
    block_top = block_z + block;
    wdown = max(0, min(1, (POSE - approach0) / (approach1 - approach0)));
    wup = max(0, min(1, (POSE - approach1) / (1 - approach1)));
    lift = travel * wup;
    raise = park * (1 - wdown) + lift;               // driver: park, then down, then up with the screw
    // Radius of the driver at a height above the seated bit. The holder stays above the block.
    drv_r = function (z) z < extension ? tip_r
        : z < extension + bit_l ? tip_r + (bit_r - tip_r) * (z - extension) / bit_l
        : z < extension + bit_l + holder_l ? holder_r
        : min(handle_r, holder_r + (handle_r - holder_r)
            * (z - extension - bit_l - holder_l) / handle_l);
    cone_gap = channel_w / 2 - drv_r(block_top - tip_z);
    withdraw = channel_w / 2 - head_r;
    lead_gap = channel_w / 2 - lead_r;
    access = min(cone_gap, min(withdraw, lead_gap));
    assert(POSE >= 0 && POSE <= 1);
    assert(approach0 >= 0 && approach1 > approach0 && approach1 < 1, "stroke windows");
    assert(ov > 0 && rise < block, "post wider than the cheek, or the slope eats the block");
    assert(cheek >= 1.2 && floor >= 1.2 && post_w >= 1.2, "wall under three 0.4 mm lines");
    assert(block / 2 * sqrt(2) < foot_r, "block corner overhangs the seat floor");
    assert(shank_r > 0 && draw_clr > 0 && draw_clr < 0.2);
    assert(cone_gap > c, "driver hits the channel");
    assert(tip_z + extension + bit_l >= block_top, "holder enters the block");
    assert(withdraw > c, "head cannot come back through the channel");
    assert(lead_gap > c, "lead does not fit the channel");
    assert(lead_y - lead_r > head_r + c, "lead hits the screw head");
    assert(lead_y + lead_r < block / 2, "lead sticks out of the block");
    assert(access + 1e-9 >= 3, "working channel should keep the page's 3 mm access");

    module xz(depth) translate([0, depth / 2, 0]) rotate([90, 0, 0]) linear_extrude(depth) children();
    // One cheek: post, 50° slope, then the full cheek. The bottom eps sinks into the floor.
    module cheek_solid(sign) {
        x0 = sign * channel_w / 2;
        x1 = sign * (block / 2 - post_w);
        x2 = sign * block / 2;
        xz(block) polygon(sign > 0
            ? [[x2, floor - eps], [x2, block_top], [x0, block_top], [x0, block_z + rise],
               [x1, block_z], [x1, floor - eps]]
            : [[x2, floor - eps], [x1, floor - eps], [x1, block_z], [x0, block_z + rise],
               [x0, block_top], [x2, block_top]]);
    }
    module block_part() difference() {
        union() {
            cylinder(r=foot_r, h=floor);
            cheek_solid(1);
            cheek_solid(-1);
        }
        translate([0, 0, -eps]) cylinder(r=bore_r, h=floor + 2 * eps);
    }
    module screw_part() translate([0, 0, lift]) {
        translate([0, 0, -engage]) cylinder(r=shank_r, h=engage + head_z + eps);
        translate([0, 0, head_z]) cylinder(r=head_r, h=head_h);
    }
    module driver_part() translate([0, 0, tip_z + raise]) intersection() {  // a lone revolve exports open at the axis (nightly, manifold); intersecting it closes the poles
        rotate_extrude() polygon([
            [0, 0], [tip_r, 0], [tip_r, extension], [bit_r, extension + bit_l],
            [holder_r, extension + bit_l], [holder_r, extension + bit_l + holder_l],
            [handle_r, extension + bit_l + holder_l + handle_l],
            [0, extension + bit_l + holder_l + handle_l]]);
        cube(1e4, center=true);
    }
    module lead_part() translate([0, lead_y, floor + c])
        cylinder(r=lead_r, h=block_top - floor - c);

    if (PART == "block" || PART == "all") block_part();
    if (PART == "screw" || PART == "all") screw_part();
    if (PART == "driver" || PART == "all") driver_part();
    if (PART == "lead" || PART == "all") lead_part();

    A = function (r) FACETS / 2 * r * r * sin(360 / FACETS);
    side_a = post_w * (block_z - floor) + (post_w + cheek) / 2 * rise + cheek * (block - rise);
    v_block = 2 * side_a * block + (A(foot_r) - A(bore_r)) * floor;
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"block\",\"screw\",\"driver\",\"lead\"],",
        "\"bear\":[[\"screw\",\"block\"],[\"lead\",\"block\"]],",
        "\"moves\":[\"driver\",\"screw\"],\"stays\":[\"block\",\"lead\",\"screw\"],",
        "\"motion_windows\":{\"screw_moves\":[", approach1, ",1],\"screw_stays\":[[0,", approach1, "]]},",
        "\"print\":{\"block\":\"+z\"},\"bought\":[\"screw\",\"driver\",\"lead\"],\"clr\":", c,
        ",\"analytic\":{\"block\":", v_block, "}}"));
    if (EMIT) echo("DERIVED", str(
        "channel_w=", channel_w, " cheek=", cheek, " access=", access, " cone_gap=", cone_gap,
        " withdraw=", withdraw, " lead_gap=", lead_gap, " bore_d=", 2 * bore_r,
        " shank_drawn_d=", 2 * shank_r, " head_d=", 2 * head_r, " seat_gap=", c,
        " bore_gap=", bore_r - shank_r, " floor_lines_0.4=", floor / 0.4,
        " cheek_lines_0.4=", cheek / 0.4, " post_lines_0.4=", post_w / 0.4,
        " slope_deg=", slope, " slope_rise=", rise, " block=", block, " block_top=", block_top,
        " tip_seated_z=", tip_z, " raise=", raise, " lift=", lift,
        " holder_above_block=", tip_z + extension + bit_l - block_top, " fit_verified=0"));
}
driver_channel(EMIT=true, FACETS=$fn);
