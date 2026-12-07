// F4-14 bin-floor screw seat. SOLID-SPEC. mm. 2026-10-19.
// Load +Z: the #8 head bears on the well floor; the bench's wood thread carries the joint.
// The print only clears and seats. No library: BOSL2 has no ASME B18.6.1 wood screw, and
// the wells are the page's dia 12 x 6 flats, not a head-sized counterbore.
// Geometry is web/model.js. The page cuts off the near wall and halves the first well; this
// bin is whole. The 16 mm pair is centred in the 38 mm depth. That front inset was the
// section cut (CHOSEN). One screw in the first well; the second pocket stays open.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. The screw is the page's smooth
// envelope (shank dia 4.10, head dia 8 x 3). Fitted faces sit CLR apart (page head gap is 0).
// Torque and pull-out are unknown. POSE: contents out, driver down, then the screw backs out.
// Print the bin floor-down (+z), wells up, PETG. Floor 4 mm = 10 lines on 0.4; walls 3 mm
// = 7.5. No supports. Bench, screw, driver and contents are not printed. Empty the bin first.
BIN_W = 18.7;          // mm inside width
BIN_D = 38;            // mm inside depth
BIN_H = 32;            // mm wall height above the floor top
WALL = 3;              // mm wall
FLOOR = 4;             // mm structural floor under the wells
WELL_H = 6;            // mm flat-bottom well depth
POCKET_R = 6;          // mm well radius
SPACING = 16;          // mm well-centre spacing
SHAFT_R = 2.05;        // mm #8 envelope shank radius (page; dia 4.10)
HEAD_R = 4;            // mm #8 envelope head radius (page; dia 8)
HEAD_H = 3;            // mm #8 envelope head height
ENGAGE = 10;           // mm shank in the bench
CLR = 0.20;            // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;       // mm driver tip kept off the head (not a fitted face)
CONTENTS_H = 12;       // mm contents block
CONTENTS_LIFT = 30;    // mm contents rise before the slide
CONTENTS_SIDE = 42;    // mm contents slide, +x
TOOL_SIDE = -30;       // mm driver park, -x of the first well
TIP_R = 1;             // mm PH2 bit tip radius (ISO 8764 envelope)
BIT_R = 3.175;         // mm PH2 bit radius
BIT_L = 10;            // mm bit length
HOLDER_R = 4.5;        // mm bit-holder radius
HOLDER_L = 8;          // mm bit-holder length
HANDLE_R = 9;          // mm handle radius
HANDLE_L = 30;         // mm handle drawn (the page's handle continues past this)
PARK = 48;             // mm driver parked above its seat
TRAVEL = 24;           // mm screw withdrawal at POSE 1
EPS = 0.02;            // mm boolean overshoot, inside one solid
PART = "all";          // bin | screw | driver | bench | contents | all | none
POSE = 0;              // 0 seated, bin full; 1 contents aside, driver on the withdrawn screw
$fn = 64;

// Composition API: explicit arguments. `use` skips the call below.
module bin_floor_screw_seat(bin_w=BIN_W, bin_d=BIN_D, bin_h=BIN_H, wall=WALL, floor_t=FLOOR,
        well_h=WELL_H, pocket_r=POCKET_R, spacing=SPACING, shaft_r=SHAFT_R, head_r=HEAD_R,
        head_h=HEAD_H, engage=ENGAGE, clr=CLR, draw_clr=DRAW_CLR, contents_h=CONTENTS_H,
        contents_lift=CONTENTS_LIFT, contents_side=CONTENTS_SIDE, tool_side=TOOL_SIDE,
        tip_r=TIP_R, bit_r=BIT_R, bit_l=BIT_L, holder_r=HOLDER_R, holder_l=HOLDER_L,
        handle_r=HANDLE_R, handle_l=HANDLE_L, park=PARK, travel=TRAVEL, eps=EPS,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    hole_r = shaft_r + c;
    y1 = (bin_d - spacing) / 2;                 // centres of the pair, centred in the depth
    y2 = y1 + spacing;
    ox = bin_w + 2 * wall;
    oy = bin_d + 2 * wall;
    seat = c + floor_t;                         // well floor, world z
    head_z = seat + c;                          // head underside, CLR off the seat
    head_top = head_z + head_h;
    well_top = seat + well_h;
    bin_top = c + floor_t + bin_h;
    a_up = 0.18; a_aside = 0.30; a_axis = 0.45; a_down = 0.70;
    win = function(a, b) max(0, min(1, (POSE - a) / (b - a)));
    lift = travel * win(a_down, 1);
    cx = contents_side * win(a_up, a_aside);
    cz = contents_lift * win(0, a_up);
    tx = tool_side * (1 - win(a_aside, a_axis));
    tip_z = head_top + draw_clr + park * (1 - win(a_axis, a_down)) + lift;
    // Driver radius at a height above the tip. The page's cone, holder, then handle taper.
    tool_r = function(z) z <= 0 ? 0
        : z < bit_l ? tip_r + (bit_r - tip_r) * z / bit_l
        : z < bit_l + holder_l ? holder_r
        : min(handle_r, holder_r + (handle_r - holder_r) * (z - bit_l - holder_l) / handle_l);
    dz_rim = bin_h - head_h - c - draw_clr;     // rim above the seated tip; tightest while seated
    dz_well = well_h - head_h - c - draw_clr;
    side_m = bin_w / 2 - tool_r(dz_rim);
    front_m = y1 - tool_r(dz_rim);
    well_m = pocket_r - tool_r(dz_well);
    // The page's empty-bin number, on its own stack (no CLR shift): side wall against the cone.
    page_dz = bin_h - head_h;
    page_access = min(bin_w / 2 - tool_r(page_dz), pocket_r - tool_r(well_h - head_h));
    ligament = spacing - 2 * pocket_r;
    cw = bin_w - 2 * c;
    cd = bin_d - 2 * c;
    shaft_l = engage + head_z;                  // tip at -engage, top at the head underside
    assert(POSE >= 0 && POSE <= 1, "POSE out of 0..1");
    assert(ligament > 0, "wells overlap");
    assert(y1 > pocket_r && y2 + pocket_r < bin_d, "a well leaves the floor");
    assert(bin_w / 2 > pocket_r, "a well leaves a side wall");
    assert(head_r + c < pocket_r && head_h + c < well_h, "the head does not fit the well");
    assert(draw_clr < c, "driver gap is not inside the fitted-face clearance");
    assert(side_m > 0 && front_m > 0 && well_m > 0, "the seated driver hits the bin");
    assert(contents_lift + well_h + c > bin_h, "contents meet the rim as they start to slide");

    module bin_part() translate([0, 0, c]) difference() {
        translate([-bin_w / 2 - wall, -wall, 0]) cube([ox, oy, floor_t + bin_h]);
        translate([-bin_w / 2, 0, floor_t + well_h]) cube([bin_w, bin_d, bin_h - well_h + eps]);
        translate([0, y1, floor_t]) cylinder(r=pocket_r, h=well_h + eps);
        translate([0, y2, floor_t]) cylinder(r=pocket_r, h=well_h + eps);
        translate([0, y1, -eps]) cylinder(r=hole_r, h=floor_t + 2 * eps);
        translate([0, y2, -eps]) cylinder(r=hole_r, h=floor_t + 2 * eps);
    }
    module screw_part() translate([0, y1, lift]) {
        translate([0, 0, -engage]) cylinder(r=shaft_r, h=shaft_l + eps);
        translate([0, 0, head_z]) cylinder(r=head_r, h=head_h);
    }
    module driver_part() translate([tx, y1, tip_z]) {
        cylinder(r1=tip_r, r2=bit_r, h=bit_l);
        translate([0, 0, bit_l - eps]) cylinder(r=holder_r, h=holder_l + eps);
        translate([0, 0, bit_l + holder_l - eps]) cylinder(r1=holder_r, r2=handle_r, h=handle_l + eps);
    }
    module bench_part() difference() {
        translate([-bin_w / 2 - wall, -wall, -engage]) cube([ox, oy, engage]);
        translate([0, y1, -engage - eps]) cylinder(r=hole_r, h=engage + 2 * eps);
        translate([0, y2, -engage - eps]) cylinder(r=hole_r, h=engage + 2 * eps);
    }
    module contents_part() translate([cx, 0, cz])
        translate([-cw / 2, c, well_top + c]) cube([cw, cd, contents_h]);

    if (PART == "bin" || PART == "all") bin_part();
    if (PART == "screw" || PART == "all") screw_part();
    if (PART == "driver" || PART == "all") driver_part();
    if (PART == "bench" || PART == "all") bench_part();
    if (PART == "contents" || PART == "all") contents_part();

    v_bin = ox * oy * (floor_t + bin_h) - bin_w * bin_d * (bin_h - well_h)
        - 2 * PI * pocket_r * pocket_r * well_h - 2 * PI * hole_r * hole_r * floor_t;
    v_screw = PI * shaft_r * shaft_r * shaft_l + PI * head_r * head_r * head_h;
    v_driver = PI / 3 * bit_l * (tip_r * tip_r + tip_r * bit_r + bit_r * bit_r)
        + PI * holder_r * holder_r * holder_l
        + PI / 3 * handle_l * (holder_r * holder_r + holder_r * handle_r + handle_r * handle_r);
    v_bench = ox * oy * engage - 2 * PI * hole_r * hole_r * engage;
    v_contents = cw * cd * contents_h;
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"bin\",\"screw\",\"driver\",\"bench\",\"contents\"],",
        "\"bear\":[[\"screw\",\"bin\"],[\"screw\",\"bench\"],[\"bin\",\"bench\"]],",
        "\"moves\":[\"contents\",\"driver\",\"screw\"],",
        "\"stays\":[\"bin\",\"bench\",\"contents\",\"driver\",\"screw\"],",
        "\"motion_windows\":{\"contents_moves\":[0,", a_aside, "],\"contents_stays\":[", a_aside, ",1],",
        "\"driver_moves\":[", a_aside, ",1],\"driver_stays\":[0,", a_aside, "],",
        "\"screw_moves\":[", a_down, ",1],\"screw_stays\":[0,", a_down, "]},",
        "\"print\":{\"bin\":\"+z\"},\"bought\":[\"screw\"],\"clr\":", c, ",",
        "\"analytic\":{\"bin\":", v_bin, ",\"screw\":", v_screw, ",\"driver\":", v_driver,
        ",\"bench\":", v_bench, ",\"contents\":", v_contents, "}}"));
    if (EMIT) echo("DERIVED", str("hole_d=", 2 * hole_r, " well_d=", 2 * pocket_r,
        " well_h=", well_h, " ligament=", ligament, " y1=", y1, " y2=", y2,
        " page_empty_access=", page_access, " side_margin=", side_m, " front_margin=", front_m,
        " well_margin=", well_m, " head_gap=", c, " thread_gap=", c, " floor_gap=", c,
        " engage=", engage, " travel=", travel, " floor_lines_0.4=", floor_t / 0.4,
        " wall_lines_0.4=", wall / 0.4, " fit_verified=0"));
}
bin_floor_screw_seat(EMIT=true, FACETS=$fn);
