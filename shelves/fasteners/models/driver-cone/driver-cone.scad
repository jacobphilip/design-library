// F4-01 driver cone — SOLID-SPEC. mm. ISO 8764 PH2 in a 1/4-inch holder; #8 wood-screw envelope.
// Load: none as a joint (INDEX). Coupon tension +Z is the head on the well floor (z=FLOOR). The page's
// wood receiver is not in this coupon; ENGAGE of shank hangs clear below the floor.
// No library: the page's #8 is a smooth shank, not a BOSL2 machine screw, and the hole is the page's Ø4.5.
// Whole bodies, not the page's -Y section. BOSS_OFFSET 17 is the page's blocked minimum (clear default
// 24, access 5.91 mm, is the other end of that slider). The Ø25 boss stops the holder CLR above its top.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. The handle stub is 30 mm; the real handle continues.
// TUF Grok bores Ø17–18 and Ø21–22 are not this envelope. Torque and pull-out are unknown.
// POSE 0 is loaded (page): driver parked PARK above the seat. 0.3–0.7 it descends and holds at the stop;
// the screw stays. A clear offset would let 0.7–1 withdraw it. Head sits CLR off the floor (page gap is 0);
// DRAW_CLR is not stacked on that. Print PETG, host foot down, well and boss up (+z). Floor and well wall
// 4 mm = 10 lines on 0.4, 6.7 on 0.6. Watch elephant foot in the shank bore. Moulding: draft Y on the well, undercut N, side action N.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought-envelope shrink; not stacked on CLR (the seat gap is already CLR)
NOZZLE = 0.4;        // mm the wall count in the header is quoted on
FLOOR = 4;           // mm well floor
WELL_R = 8;          // mm well bore radius
OUTER_R = 12;        // mm well outside radius
WELL_H = 8;          // mm well wall height above the floor
SHAFT_R = 2.05;      // mm #8 smooth shank radius (page envelope; ASME B18.6.1 major is Ø4.17)
HOLE_R = 2.25;       // mm clearance-hole radius (page: shank + 0.20)
HEAD_R = 4;          // mm #8 head radius (page envelope, Ø8 cylinder, not a countersink)
HEAD_H = 3;          // mm head height
ENGAGE = 10;         // mm shank below the floor, the page's engaged length
BOSS_OFFSET = 17;    // mm boss axis from the screw; page slider minimum, blocks the driver (clear is 24)
BOSS_R = 12.5;       // mm neighbour boss radius (Ø25)
BOSS_H = 25;         // mm boss height above the floor
TIP_R = 1;           // mm driver tip radius
BIT_R = 3.175;       // mm 1/4-inch hex shank radius
BIT_L = 10;          // mm bit length
HOLDER_R = 4.5;      // mm bit-holder radius
HOLDER_L = 8;        // mm bit-holder length
HANDLE_R = 9;        // mm handle-stub radius (Ø18); the real handle continues
HANDLE_L = 30;       // mm of handle drawn
PARK = 26;           // mm driver above its seat at POSE 0
TRAVEL = 20;         // mm screw withdrawal when the boss does not block
PART = "all";        // host | screw | driver | all | none
POSE = 0;            // 0 loaded; .3–.7 driver descends to the stop; .7–1 withdraws only if the boss clears
$fn = 64;

function win(pose, a, b) = max(0, min(1, (pose - a) / (b - a)));
// Tool radius at z mm up from the tip. The page's envelope: bit taper, holder cylinder, handle flare.
function tool_r(z, tip_r, bit_r, bit_l, holder_r, holder_l, handle_r, handle_l) =
    z <= 0 ? tip_r
    : z < bit_l ? tip_r + (bit_r - tip_r) * z / bit_l
    : z < bit_l + holder_l ? holder_r
    : min(handle_r, holder_r + (handle_r - holder_r) * (z - bit_l - holder_l) / handle_l);
// Lowest z on the tool where the radius exceeds `limit`. -1 if the drawn stub never does.
function tool_hit_z(limit, tip_r, bit_r, bit_l, holder_r, holder_l, handle_r, handle_l) =
    let(
        db = max(1e-9, bit_r - tip_r),
        dh = max(1e-9, handle_r - holder_r),
        z_bit = (limit - tip_r) / db * bit_l,
        z_hand = bit_l + holder_l + (limit - holder_r) / dh * handle_l
    )
    tip_r > limit ? 0
    : bit_r > limit ? z_bit
    : holder_r > limit ? bit_l
    : handle_r > limit ? z_hand
    : -1;

module driver_cone(clr=CLR, nozzle=NOZZLE, floor=FLOOR, well_r=WELL_R, outer_r=OUTER_R, well_h=WELL_H,
        shaft_r=SHAFT_R, hole_r=HOLE_R, head_r=HEAD_R, head_h=HEAD_H, engage=ENGAGE,
        boss_offset=BOSS_OFFSET, boss_r=BOSS_R, boss_h=BOSS_H, tip_r=TIP_R, bit_r=BIT_R, bit_l=BIT_L,
        holder_r=HOLDER_R, holder_l=HOLDER_L, handle_r=HANDLE_R, handle_l=HANDLE_L, park=PARK,
        travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.01;
    c = max(0.05, clr);
    // Page seated tip (head gap 0). Access is measured on that envelope, so the readout matches the page.
    page_top = floor + head_h;
    edge = boss_offset - boss_r;
    tr = function(z) tool_r(z, tip_r, bit_r, bit_l, holder_r, holder_l, handle_r, handle_l);
    z_well = floor + well_h - page_top;
    z_boss = floor + boss_h - page_top;
    well_gap = well_r - tr(z_well);
    boss_gap = edge - tr(z_boss);
    access = min(well_gap, boss_gap);
    // Screw sits CLR above the floor. Seated tip is another CLR above the head, so those faces never share a plane.
    seated_tip = page_top + 2*c;
    z_hit = tool_hit_z(edge - c, tip_r, bit_r, bit_l, holder_r, holder_l, handle_r, handle_l);
    // Tip height that puts the first too-wide station CLR above the boss top. Higher stations are wider and
    // already above that; lower stations are inside edge - CLR, so the lowest legal tip is this one.
    blocked_tip = z_hit < 0 ? seated_tip : floor + boss_h + c - z_hit;
    min_tip = max(seated_tip, blocked_tip);
    blocked = min_tip > seated_tip + 1e-9;
    lift = blocked ? 0 : travel * win(POSE, 0.7, 1);
    descend = park * (1 - win(POSE, 0.3, 0.7));
    tip_z = seated_tip + max(min_tip - seated_tip, descend) + lift;
    stop_above = min_tip - seated_tip;
    // Hole flats sit on the page's radius. An inscribed cylinder would be tight by one sagitta.
    hole_cut = hole_r / cos(180 / FACETS);
    assert(POSE >= 0 && POSE <= 1, "POSE is 0..1");
    assert(floor >= 1.2 && outer_r - well_r >= 1.2, "floor or well wall under two 0.6 mm lines");
    assert(edge > hole_r + 1, "boss covers the shank hole");
    assert(edge > head_r + c, "boss intersects the screw head");
    assert(hole_r + 1e-9 >= shaft_r + c, "hole is closer than CLR to the shank");
    assert(bit_l > 0 && holder_l > 0 && handle_l > 0 && park > 0);

    module host_part() difference() {
        union() {
            cylinder(r=outer_r, h=floor);
            translate([boss_offset, 0, 0]) cylinder(r=boss_r, h=floor + boss_h);
            // Feet separate past outer_r + boss_r. The bar overlaps each foot and stays inside both radii.
            if (boss_offset > outer_r + boss_r - 0.01) {
                yb = min(outer_r, boss_r) - 0.5;
                x0 = outer_r - 2;
                x1 = boss_offset - boss_r + 2;
                translate([x0, -yb, 0]) cube([x1 - x0, 2*yb, floor]);
            }
            translate([0, 0, floor]) difference() {
                translate([0, 0, -eps]) cylinder(r=outer_r, h=well_h + eps);
                cylinder(r=well_r, h=well_h + eps);
            }
        }
        translate([0, 0, -eps]) cylinder(r=hole_cut, h=floor + 2*eps);
    }
    module screw_part() translate([0, 0, c + lift]) {
        translate([0, 0, -engage]) cylinder(r=shaft_r, h=engage + floor + eps);
        translate([0, 0, floor]) cylinder(r=head_r, h=head_h);
    }
    module driver_part() translate([0, 0, tip_z]) {
        cylinder(r1=tip_r, r2=bit_r, h=bit_l + eps);
        translate([0, 0, bit_l]) cylinder(r=holder_r, h=holder_l + eps);
        translate([0, 0, bit_l + holder_l]) cylinder(r1=holder_r, r2=handle_r, h=handle_l);
    }
    if (PART == "host" || PART == "all") host_part();
    if (PART == "screw" || PART == "all") screw_part();
    if (PART == "driver" || PART == "all") driver_part();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"host\",\"screw\",\"driver\"],",
        "\"bear\":[[\"screw\",\"host\"]],",
        "\"moves\":[\"driver\"],\"stays\":[\"host\",\"screw\"],",
        "\"print\":{\"host\":\"+z\"},\"bought\":[\"screw\",\"driver\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "access=", access, " blocked=", blocked ? 1 : 0,
        " well_gap=", well_gap, " boss_gap=", boss_gap, " edge=", edge,
        " stop_above_page_seat=", min_tip - page_top,
        " stop_above_seat=", stop_above, " tip_at_stop=", min_tip,
        " holder_above_boss=", c, " head_gap=", c, " shank_gap=", hole_r - shaft_r,
        " run=", bit_l + holder_l + handle_l + travel,
        " floor_lines_0.4=", floor / nozzle, " wall_lines_0.4=", (outer_r - well_r) / nozzle,
        " floor_lines_0.6=", floor / 0.6, " wall_lines_0.6=", (outer_r - well_r) / 0.6,
        " boss_d=", 2*boss_r, " boss_offset=", boss_offset,
        " draw_clr=", DRAW_CLR, " fit_verified=0"));
}
driver_cone(EMIT=true, FACETS=$fn);
