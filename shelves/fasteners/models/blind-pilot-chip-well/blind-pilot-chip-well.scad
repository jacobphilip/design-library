// F4-19 blind pilot with a chip well. mm. Cover on a boss; #8-32 Type F pan head (ASME B18.6.3).
// Load is tension +Z: the pan head bears on the cover top, the cover on the boss top, and the
// thread the screw cuts bears in the boss wall. The blind pilot runs WELL past the screw so the
// tip cannot bottom; that empty length is the chip well. A bottomed screw lifts its own head.
// No thread library. The page draws no flutes. Inside the boss the bought screw is an envelope
// at pilot_r-CLR: the real major (page dia 4.16) is larger than the dia 3.5 pilot and cuts it.
// Cover hole is the page's dia 4.6, a plain cylinder — not screw_hole(), whose ASME normal is wider.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Torque and pull-out are unknown.
// Whole parts, not the page's Y=0 section. One housing wall on -X, as the page draws it.
// Print (PETG, 0.4): boss on its base, bore up (+z), no support in the blind hole; cover flat (+z).
// The rim is 2.7 mm. Keep the pilot round; a screw that bottoms will not clamp.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm the driver bit is held off the head; clamped faces use CLR
NOZZLE = 0.4;        // mm, the page's wall count only; it does not change the solid
BASE_T = 3;          // mm base under the boss
BASE_EXTRA = 3;      // mm the base runs past the cover on +X (page: cover_w+3)
BOSS_R = 6;          // mm boss outside radius
BOSS_H = 26;         // mm boss height above the base
PILOT_R = 1.75;      // mm blind pilot radius (dia 3.5), the hole that is printed
DESIGN_REACH = 16;   // mm of that pilot given to the screw, before the chip well
WELL = 4;            // mm chip well: pilot past the screw's reach
COVER_T = 3;         // mm cover thickness
COVER_W = 12;        // mm cover half-width in x
W = 12;              // mm half the plate depth; the page keeps +Y of this, the solid is mirrored
HOLE_R = 2.3;        // mm cover clearance-hole radius (page dia 4.6)
RIM_X = 12.3;        // mm housing-wall inner face, from the screw axis, on -X
RIM_T = 2.7;         // mm housing-wall thickness
RIM_H = 8;           // mm the wall stands above the page's cover top
SCREW_LEN = 19;      // mm #8-32 Type F length under the head (page; 3/4 in is 19.05)
SHAFT_R = 2.08;      // mm screw major radius (page dia 4.16)
TIP_R = 1.3;         // mm cutting-tip radius at the point
TIP_L = 1.5;         // mm cutting-tip length
HEAD_R = 4.1;        // mm pan-head radius
HEAD_H = 2.5;        // mm pan-head height
TIP_BIT_R = 1;       // mm PH2 bit radius at the tip
BIT_R = 3.175;       // mm bit radius at the 1/4 in hex (dia 6.35)
BIT_L = 10;          // mm bit length
HOLDER_R = 4.5;      // mm bit-holder radius
HOLDER_L = 8;        // mm bit-holder length
HANDLE_R = 9;        // mm driver-handle radius at its wide end
HANDLE_L = 30;       // mm handle length (a cone from the holder, as the page draws it)
PARK = 26;           // mm the driver sits above its seat at POSE 0
WITHDRAW = 4;        // mm added to the page's reach; POSE 1 leaves the tip clear of the cover
DRIVE_AT = 0.3;      // POSE where the driver starts down; it is seated at LIFT_AT
LIFT_AT = 0.7;       // POSE where the screw starts to back out
PART = "all";        // cover | boss | screw | driver | all | none
POSE = 0;            // 0 clamped; DRIVE_AT..LIFT_AT driver seats; LIFT_AT..1 screw backs out
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module blind_pilot_chip_well(clr=CLR, draw_clr=DRAW_CLR, nozzle=NOZZLE, base_t=BASE_T,
        base_extra=BASE_EXTRA, boss_r=BOSS_R, boss_h=BOSS_H, pilot_r=PILOT_R,
        design_reach=DESIGN_REACH, well=WELL, cover_t=COVER_T, cover_w=COVER_W, w=W,
        hole_r=HOLE_R, rim_x=RIM_X, rim_t=RIM_T, rim_h=RIM_H, screw_len=SCREW_LEN,
        shaft_r=SHAFT_R, tip_r=TIP_R, tip_l=TIP_L, head_r=HEAD_R, head_h=HEAD_H,
        tip_bit_r=TIP_BIT_R, bit_r=BIT_R, bit_l=BIT_L, holder_r=HOLDER_R, holder_l=HOLDER_L,
        handle_r=HANDLE_R, handle_l=HANDLE_L, park=PARK, withdraw=WITHDRAW, drive_at=DRIVE_AT,
        lift_at=LIFT_AT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.02;
    c = max(0.05, clr);
    // Page stacks the cover and the head flush. Held at CLR so those faces do not coincide.
    cover_z = boss_h + c;
    head_z0 = cover_z + cover_t + c;
    floor_z = boss_h - (design_reach + well);
    pilot_h = design_reach + well;
    tip_z0 = head_z0 - screw_len;
    // A screw longer than the pilot bottoms, and the head lifts off the cover by the shortfall.
    need_lift = max(0, floor_z + c - tip_z0);
    engage_r = pilot_r - c;                 // envelope inside the uncut pilot; the real major cuts
    reach = screw_len - cover_t;            // page: length of a flush screw that enters the boss
    travel = reach + withdraw;
    win = function(a, b) max(0, min(1, (POSE - a) / (b - a)));
    screw_up = need_lift + travel * win(lift_at, 1);
    driver_up = park * (1 - win(drive_at, lift_at)) + (screw_up - need_lift);
    rim_top = boss_h + cover_t + rim_h;     // page height, from the base top
    bit_seat = head_z0 + head_h + draw_clr + need_lift;
    rad_at = function(z) z <= 0 ? tip_bit_r
        : z < bit_l ? tip_bit_r + (bit_r - tip_bit_r) * z / bit_l
        : z < bit_l + holder_l ? holder_r
        : holder_r + (handle_r - holder_r) * min(1, (z - bit_l - holder_l) / handle_l);
    // Widest driver section that still shares a height with the wall is at the wall's top.
    access = rim_x - rad_at(rim_top - bit_seat);
    tip_gap = tip_z0 + need_lift - floor_z;
    engage = boss_h - (tip_z0 + need_lift);  // how much screw stands in the boss at rest
    x0 = -(rim_x + rim_t);
    x1 = cover_w + base_extra;
    assert(POSE >= 0 && POSE <= 1);
    assert(draw_clr > 0 && draw_clr <= c, "DRAW_CLR must sit inside CLR");
    assert(floor_z >= 1.2, "floor under the well is under three 0.4 mm lines");
    assert(boss_r - pilot_r >= 1.2, "boss wall under three 0.4 mm lines");
    assert(rim_t >= 1.2 && cover_t >= 1.2 && base_t >= 1.2, "a wall is under three 0.4 mm lines");
    assert(pilot_h > tip_l && engage_r > tip_r * 0.5, "pilot does not hold the tip");
    assert(hole_r >= shaft_r + c, "cover hole is closer than CLR to the major");
    assert(hole_r + c < head_r, "pan head falls through the cover hole");
    assert(shaft_r < hole_r && engage_r < hole_r, "shank does not pass the cover");
    assert(rim_x - cover_w >= c, "cover hits the housing wall");
    assert(boss_r + c < rim_x && boss_r <= w && boss_r <= x1, "boss hits the wall or leaves the base");
    assert(access > 1, "driver hits the housing wall");
    assert(tip_gap >= c - 1e-9, "screw tip bottoms in the well");

    module cover() difference() {
        translate([-cover_w, -w, cover_z]) cube([2 * cover_w, 2 * w, cover_t]);
        translate([0, 0, cover_z - eps]) cylinder(r=hole_r, h=cover_t + 2 * eps);
    }
    module boss() difference() {
        union() {
            translate([x0, -w, -base_t]) cube([x1 - x0, 2 * w, base_t + eps]);
            translate([0, 0, -eps]) cylinder(r=boss_r, h=boss_h + eps);
            translate([x0, -w, -eps]) cube([rim_t, 2 * w, rim_top + eps]);
        }
        translate([0, 0, floor_z]) cylinder(r=pilot_r, h=boss_h - floor_z + eps);
    }
    module screw() translate([0, 0, screw_up]) {
        translate([0, 0, tip_z0]) cylinder(r1=min(tip_r, engage_r), r2=engage_r, h=tip_l);
        // Envelope through the pilot. The true major starts at the cover, clear of the uncut hole.
        translate([0, 0, tip_z0 + tip_l - eps])
            cylinder(r=engage_r, h=head_z0 + eps - (tip_z0 + tip_l - eps));
        translate([0, 0, cover_z]) cylinder(r=shaft_r, h=head_z0 + eps - cover_z);
        translate([0, 0, head_z0]) cylinder(r=head_r, h=head_h);
    }
    module driver() translate([0, 0, bit_seat + driver_up]) {
        cylinder(r1=tip_bit_r, r2=bit_r, h=bit_l);
        translate([0, 0, bit_l - eps]) cylinder(r=holder_r, h=holder_l + eps);
        translate([0, 0, bit_l + holder_l - eps])
            cylinder(r1=holder_r, r2=handle_r, h=handle_l + eps);
    }
    if (PART == "cover" || PART == "all") cover();
    if (PART == "boss" || PART == "all") boss();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "driver" || PART == "all") driver();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"cover\",\"boss\",\"screw\",\"driver\"],",
        "\"bear\":[[\"screw\",\"cover\"],[\"screw\",\"boss\"],[\"cover\",\"boss\"]],",
        "\"moves\":[\"screw\",\"driver\"],\"stays\":[\"cover\",\"boss\"],",
        "\"motion_windows\":{\"screw_moves\":[", lift_at, ",1],\"screw_stays\":[[0,", lift_at, "]],",
        "\"driver_moves\":[", drive_at, ",1],\"driver_stays\":[[0,", drive_at, "]]},",
        "\"print\":{\"cover\":\"+z\",\"boss\":\"+z\"},",
        "\"bought\":[\"screw\",\"driver\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "pilot_d=", 2 * pilot_r, " pilot_depth=", pilot_h, " floor=", floor_z,
        " floor_lines=", floor_z / nozzle, " wall=", boss_r - pilot_r,
        " wall_lines=", (boss_r - pilot_r) / nozzle, " rim_t=", rim_t,
        " rim_lines=", rim_t / nozzle, " hole_d=", 2 * hole_r, " major_d=", 2 * shaft_r,
        " envelope_r=", engage_r, " tip_gap=", tip_gap, " engage=", engage,
        " engage_x_dia=", engage / (2 * shaft_r), " head_gap=", c, " cover_gap=", c,
        " need_lift=", need_lift, " travel=", travel, " access=", access,
        " tip_clear_at_1=", (tip_z0 + need_lift + travel) - (cover_z + cover_t),
        " fit_verified=0"));
}
blind_pilot_chip_well(EMIT=true, FACETS=$fn);
