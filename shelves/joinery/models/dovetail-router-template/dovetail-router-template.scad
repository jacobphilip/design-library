// A5-33 printed dovetail router template, the jig that cuts A2-12 (stopped sliding dovetail). mm. 2026-10-19.
// One printed part: a clamp-down plate with an open-ended stopped slot (round end = the end stop) and a rear
// fence that hooks the board's end. Bought: an 18 mm guide bush, a 14 mm dovetail bit, the 19 mm pine board.
// Load: clamps press the side lands -z onto the board top; the bush bears radially on the slot cheeks (±x)
// and +y on the round slot end, which stops the cut; the fence's inner face registers on the board end (+y).
// No library: cube(), cylinder(), hull() only. Dimensions are web/model.js's (2026-09-17); the board is shown
// already cut. CHOSEN here: the bit is a true cone frustum (Ø14 at its foot, 14° flank, head = DEPTH tall), so
// the socket is the swept cone, round-ended, cut CLR proud of the bit all round (the page drew it square).
// POSE retracts bush and bit together along -y out of the open end: the head cannot lift through the mouth.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bush in slot, template on board, fence on board end).
// GUIDE_ID 14.4, not the page's 10: the Ø14 bit head must pass the bush bore to fit (asserted); check the bush bought.
// No bought part seats face on face, so none is drawn under nominal. Clamps and the router base are omitted.
// Print (PETG): upside down (-z), the template's top face on the bed and the fence growing up from it; the
// slot is all walls, no bridge. Watch elephant foot on the slot edge (it is the guide face) and layer
// splitting where the fence meets the plate; a full-size jig, not a scaled coupon.
STOCK = 19;          // mm board thickness (actual 1x pine)
BOARD_W = 50;        // mm board width (x)
BOARD_L = 76;        // mm board length shown (y); the fence hooks its +y end
DEPTH = 8;           // mm socket depth (router depth setting)
ANGLE = 14;          // deg bit flank angle from vertical
CUTTER_D = 14;       // mm dovetail bit diameter at its foot
SHANK_D = 6;         // mm bit shank diameter (page's)
STOP = 18;           // mm socket end, y from the board's mid-length
GUIDE_D = 18;        // mm guide bush outside diameter
GUIDE_ID = 14.4;     // mm guide bush bore, CHOSEN: CUTTER_D + 2*CLR (page 10 would not pass the bit)
FLANGE_D = 26;       // mm guide bush flange diameter
FLANGE_T = 3;        // mm guide bush flange thickness
TEMPLATE_T = 6;      // mm template plate thickness
LAND = 10;           // mm clamp land past each board edge (x)
OVERHANG = 6;        // mm plate past each board end (y); the fence fills it at the back
FENCE_H = 10;        // mm fence depth below the board top
STICK = 20;          // mm shank shown above the flange
OPEN = 70;           // mm tool retraction along -y at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PART = "all";        // template | bush | bit | board | all | none
POSE = 0;            // 0 = bush on the end stop, bit at the end of its cut; 1 = both retracted OPEN along -y
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dovetail_router_template(stock=STOCK, board_w=BOARD_W, board_l=BOARD_L, depth=DEPTH, angle=ANGLE,
        cutter_d=CUTTER_D, shank_d=SHANK_D, stop=STOP, guide_d=GUIDE_D, guide_id=GUIDE_ID, flange_d=FLANGE_D,
        flange_t=FLANGE_T, template_t=TEMPLATE_T, land=LAND, overhang=OVERHANG, fence_h=FENCE_H, stick=STICK,
        open=OPEN, clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    $fn = 96;
    tn = tan(angle);
    floor_z = stock - depth;                                 // socket floor = bit foot
    tip = cutter_d / 2;
    neck = tip - depth * tn;                                 // bit radius at the board top
    slot = guide_d / 2 + clr;                                // slot half-width = end-stop radius
    tool_y = stop - tip;                                     // tool axis at the stop
    x = board_w / 2 + land;
    front = -board_l / 2 - overhang;
    back = board_l / 2 + overhang;
    z = stock + clr;                                         // template underside
    guide_z = z + clr;                                       // bush sleeve end
    flange_z = z + template_t + clr;                         // flange underside
    top = flange_z + flange_t + stick;
    s_r0 = tip + clr / cos(angle) + clr * tn;                // socket radius at its floor, floor_z - clr
    s_h = depth + clr + 1;                                   // socket cone, run 1 mm above the board
    mouth = s_r0 - (depth + clr) * tn;                       // socket half-width at the board top
    bottom = s_r0;
    travel = open * POSE;
    ty = tool_y - travel;
    wall = min(floor_z - clr, board_w / 2 - bottom, x - slot, back - tool_y - slot);   // printed + board walls only
    assert(POSE >= 0 && POSE <= 1);
    assert(neck >= shank_d / 2, "bit neck under the shank");
    assert(guide_id > cutter_d, "the bit head does not pass the bush bore");
    assert(guide_d > guide_id, "bush has no wall");
    assert(wall >= 2, "a wall is under 2 mm");
    assert(fence_h < stock, "fence deeper than the board");

    module template() difference() {
        union() {
            translate([-x, front, z]) cube([2 * x, back - front, template_t]);
            translate([-x, board_l / 2 + clr, stock - fence_h]) cube([2 * x, overhang - clr, fence_h + clr + template_t]);
        }
        translate([0, 0, z - EPS]) linear_extrude(template_t + 2 * EPS) hull() {
            translate([0, tool_y]) circle(r=slot);
            translate([-slot, front - 1]) square([2 * slot, tool_y - front + 1]);
        }
    }
    module bush() translate([0, ty, 0]) difference() {
        union() {
            translate([0, 0, guide_z]) cylinder(d=guide_d, h=flange_z - guide_z + EPS);
            translate([0, 0, flange_z]) cylinder(d=flange_d, h=flange_t);
        }
        translate([0, 0, guide_z - 1]) cylinder(d=guide_id, h=flange_z + flange_t - guide_z + 2);
    }
    module bit() translate([0, ty, 0]) union() {
        translate([0, 0, floor_z]) cylinder(h=depth, r1=tip, r2=neck);
        translate([0, 0, stock - EPS]) cylinder(d=shank_d, h=top - stock + EPS);
    }
    module board() difference() {
        translate([-board_w / 2, -board_l / 2, 0]) cube([board_w, board_l, stock]);
        hull() for (y = [-board_l / 2 - 1, tool_y])
            translate([0, y, floor_z - clr]) cylinder(h=s_h, r1=s_r0, r2=s_r0 - s_h * tn);
    }
    if (PART == "template" || PART == "all") template();
    if (PART == "bush" || PART == "all") bush();
    if (PART == "bit" || PART == "all") bit();
    if (PART == "board" || PART == "all") board();

    // Analytic volume of the template, by hand: plate + fence below it, less the slot (half 96-gon end).
    v_template = 2 * x * (back - front) * template_t + 2 * x * (overhang - clr) * (fence_h + clr)
        - template_t * (2 * slot * (tool_y - front) + 0.5 * 48 * slot * slot * sin(360 / 96));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"template\",\"bush\",\"bit\",\"board\"],",
        "\"bear\":[[\"template\",\"board\"],[\"bush\",\"template\"],[\"bit\",\"board\"]],",
        "\"moves\":[\"bush\",\"bit\"],\"stays\":[\"template\",\"board\"],\"print\":{\"template\":\"-z\"},",
        "\"bought\":[\"bush\",\"bit\",\"board\"],\"clr\":", clr, ",\"analytic\":{\"template\":", v_template, "}}"));
    if (EMIT) echo("DERIVED", str("slot_w=", 2 * slot, " guide_gap_per_face=", clr, " stop_y=", stop,
        " tool_y=", tool_y, " guide_to_cutter_offset=", slot - tip, " socket_mouth=", 2 * mouth,
        " socket_bottom=", 2 * bottom, " socket_depth=", depth + clr, " socket_normal_gap=", clr,
        " cutter_neck=", 2 * neck, " bush_bore=", guide_id, " bush_wall=", (guide_d - guide_id) / 2, " floor_left=", floor_z - clr, " min_wall=", wall,
        " template=", 2 * x, "x", back - front, "x", template_t, " fence=", fence_h + clr,
        " travel=", travel, " fit_verified=0"));
}
dovetail_router_template(EMIT=true);
