// L1-16 tripod QR safety (Manfrotto 200PL / RC2 class). mm. 2026-10-21. Six prints and a bought pin spring.
// Load: camera weight -Z on the floor; tipping lifts a plate edge into the rail's 55° dovetail lip or the jaw lip. A
// plate pushing the jaw +Y meets the lever leg on the pivot's radius (dead centre), so the lever takes no torque.
// The jaw's end tongues run in end-wall grooves, so the jaw lip lifts against the body, not the lever. Pin: no load.
// Page dimensions from web/model.js. CHOSEN here (the page is a teaching drawing; these make it go together): the
// 55° rail dovetail and plate bevel (a flat 2.5 lip is a Gate 7 ledge), jaw lip CLR over the plate (page 1.4 gap),
// plate heel chamfer, jaw tongues, J-slot bayonets keeping the pin in its bore and the button in the handle, a split
// snap post keeping the lever. No library. MEASURED: nothing. CLR 0.20 UNVERIFIED. Force, spring rate, free length unknown.
// ADDED (Jacob 2026-10-21): a printed BUTTON in the handle hole that a fingertip presses; it rides the lever and pushes
// the pin. So PIN_THROW 2.8 = HOLE_D + CLR (page 4.0): at its stop the nose is 0.3 over the wall; LEV_T 6.5 (page 5.5).
// Assembly: spring in; pin lug down its keyway, press past the stroke, turn 60°, release. Button up the handle hole from
// below, lug up its keyway, turn 45°, drop. Jaw down the end-wall entries, slide +Y. Lever over the post (leg into the
// jaw slot, hole over the pin) until the barb snaps. Plate: press the button, open, tip in under the rail lip.
// POSE 0 clamped, pin up in the hole under the button; 0-STAGE1 button and pin pressed; STAGE1-1 the lever swings, jaw
// retracts, plate tips out; the pin rides the handle, springs up beside it; closing, the 45° chamfers (handle, pin top)
// cam it down and it clicks up into the hole, lifting the button. PETG: body +z; lever, jaw -z; plate, pin, button +z.
L = 60;              // mm body length (x)
FLOOR = 3;           // mm floor thickness
END_W = 3;           // mm end wall thickness
RAIL_W = 6;          // mm fixed rail thickness (y)
WALL_H = 14;         // mm wall top height
LIP_O = 2.5;         // mm rail lip overhang past the rail face
DOVE_A = 55;         // deg rail lip underside and plate bevel from horizontal (chosen, Gate 7)
WALL_T = 8.4;        // mm back wall thickness
PLATE_X0 = 5;        // mm plate start (x)
PLATE_L = 50;        // mm plate length
PLATE_W = 14;        // mm plate width (y)
PLATE_H = 7;         // mm plate thickness
HEEL_RUN = 1.0;      // mm plate heel chamfer along y (chosen: the tipped plate clears the floor)
HEEL_RISE = 1.8;     // mm plate heel chamfer up z (chosen)
TILT_MAX = 20;       // deg plate tip-out at POSE 1
JAW_W = 10;          // mm jaw width (y)
JAW_TRAVEL = 5;      // mm jaw retraction at full lever swing
JAW_LIP_O = 2.0;     // mm jaw lip overhang over the plate edge
JAW_LIP_GAP = 0.20;  // mm jaw lip over the plate top (chosen = CLR; page 1.4)
TONGUE = 1.0;        // mm jaw end tongue into the end-wall groove (chosen)
TONGUE_Z = 2;        // mm tongue bottom above the jaw bottom (chosen)
TONGUE_H = 3;        // mm tongue height (chosen)
PX = 12;             // mm lever pivot (x)
POST_R = 3;          // mm pivot post radius
SLIT = 2.0;          // mm snap post slit width (chosen)
BARB = 0.25;         // mm snap barb overlap over the hub bore (chosen)
BOSS_R = 4;          // mm post boss radius the hub rests on (chosen)
HUB_R = 6.5;         // mm lever hub radius
ARM_W = 6;           // mm lever arm width
LEG_R = 2.2;         // mm lever drive leg radius
LEV_Z = 0.5;         // mm lever underside above the wall top
LEV_T = 6.5;         // mm lever thickness (page 5.5; +1 holds the button's J-slot under a 0.9 skin)
HANDLE_L = 40;       // mm handle length
HANDLE_W = 8;        // mm handle width
HOLE_D = 2.6;        // mm pin engagement in the handle hole (page 3; 2.6 so the closing handle can cam it)
HANDLE_CH = 1.6;     // mm 45° chamfer on the handle's -y underside edge, the closing cam (chosen)
PIN_X = 30;          // mm safety pin axis (x)
PIN_R = 2;           // mm safety pin radius
PIN_L = 6.1;         // mm safety pin length (page 6.5; less by the engagement change, so its bottom stays put)
PIN_CH = 1.4;        // mm 45° chamfer on the pin top, the closing cam's other face (chosen)
PIN_THROW = 2.8;     // mm pin press stroke (page 4.0; = HOLE_D + CLR: the button's nose must stop above the wall)
LUG_W = 1.6;         // mm bayonet lug width (chosen)
LUG_R = 3.0;         // mm bayonet lug outer radius (chosen)
LUG_H = 1.0;         // mm bayonet lug height (chosen)
KEY_A = 150;         // deg keyway angle about the pin axis (chosen)
WORK_A = 210;        // deg working slot angle; the pin turns KEY_A to WORK_A once (chosen)
GUARD = 0.4;         // mm the J-slot's turn sits this far below the pressed lug (chosen)
BTN_PROUD = 3.5;     // mm button top above the handle top at rest (chosen; 0.5 still proud at its stop)
BTN_LUG_Z = 1.0;     // mm button lug above its nose (chosen: 0.8 of lever under the working slot)
BTN_LUG_R = 2.8;     // mm button lug outer radius (chosen: 1.1 of handle wall beside its slots)
BTN_KEY_A = 0;       // deg button keyway in the handle hole, lever frame, open at the underside (chosen)
BTN_WORK_A = 45;     // deg button working slot; the button turns BTN_KEY_A to BTN_WORK_A once (chosen)
SPRING_R = 1.4;      // mm pin spring outer radius (page)
WIRE_R = 0.25;       // mm spring wire radius (page)
TURNS = 3;           // spring turns (page)
STAGE1 = 0.35;       // POSE where the pin is clear and the lever starts
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelope drawn under nominal where it seats
PART = "all";        // body | lever | jaw | plate | pin | button | spring | all | none
POSE = 0;            // 0 clamped and armed; STAGE1 pin pressed; 1 lever open, plate tipped out
$fn = 48;

// Composition API: explicit arguments; every derived value is local.
module tripod_qr_safety(l=L, floor_t=FLOOR, end_w=END_W, rail_w=RAIL_W, wall_h=WALL_H, lip_o=LIP_O, dove_a=DOVE_A,
        wall_t=WALL_T, plate_x0=PLATE_X0, plate_l=PLATE_L, plate_w=PLATE_W, plate_h=PLATE_H, heel_run=HEEL_RUN,
        heel_rise=HEEL_RISE, tilt_max=TILT_MAX, jaw_w=JAW_W, jaw_travel=JAW_TRAVEL, jaw_lip_o=JAW_LIP_O,
        jaw_lip_gap=JAW_LIP_GAP, tongue=TONGUE, tongue_z=TONGUE_Z, tongue_h=TONGUE_H, px=PX, post_r=POST_R,
        slit=SLIT, barb=BARB, boss_r=BOSS_R, hub_r=HUB_R, arm_w=ARM_W, leg_r=LEG_R, lev_z=LEV_Z, lev_t=LEV_T,
        handle_l=HANDLE_L, handle_w=HANDLE_W, hole_d=HOLE_D, handle_ch=HANDLE_CH, pin_ch=PIN_CH, pin_x=PIN_X, pin_r=PIN_R, pin_l=PIN_L,
        pin_throw=PIN_THROW, btn_proud=BTN_PROUD, btn_lug_z=BTN_LUG_Z, btn_lug_r=BTN_LUG_R, btn_key_a=BTN_KEY_A,
        btn_work_a=BTN_WORK_A, lug_w=LUG_W, lug_r=LUG_R, lug_h=LUG_H, key_a=KEY_A, work_a=WORK_A, guard=GUARD,
        spring_r=SPRING_R, wire_r=WIRE_R, turns=TURNS, stage1=STAGE1, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    zf = floor_t; H = wall_h;
    plate_y0 = rail_w + c; plate_y1 = plate_y0 + plate_w;
    plate_z0 = zf + c; plate_z1 = plate_z0 + plate_h;
    jaw_y0 = plate_y1 + c; jaw_y1 = jaw_y0 + jaw_w; jaw_mid = jaw_y0 + jaw_w / 2;
    lip_z = plate_z1 + jaw_lip_gap;                                // jaw lip underside
    back_y = jaw_y1 + jaw_travel + c; W = back_y + wall_t; py = back_y + wall_t / 2;
    r_drive = py - jaw_mid;
    th_max = acos(1 - jaw_travel / r_drive);                       // deg lever swing for the full jaw travel
    lev_z0 = H + lev_z; lev_z1 = lev_z0 + lev_t;
    rb = pin_r + c;                                                // bore and handle hole radius
    need = hole_d + c;
    th = th_max * clamp((POSE - stage1) / (1 - stage1));
    shift = r_drive * (1 - cos(th));
    // Safety pin height. Its top sits hole_d above the lever underside at rest. In stage 2 the user holds it down until
    // the moving hole has passed it, then the spring lifts it against the handle underside and up the handle's -y
    // chamfer until it stands beside the handle. Closing is the same curve backwards: the two 45° chamfers push it
    // down. 2D section across the handle edge: pin centre s = arm*sin(th) to the handle's -y side.
    arm = pin_x - px; hw = handle_w / 2;
    zh = function(y) max(0, -hw + handle_ch - y);                  // handle underside height over the lever bottom
    drop = function(y, s) max(0, abs(y + s) - (pin_r - pin_ch));   // pin profile below its top
    h_edge = function(s) let(lo = max(-hw, -s - pin_r), hi = -s + pin_r)
        hi < -hw ? hole_d : min([for (y = [lo, hi, -hw, -hw + handle_ch, -s - pin_r + pin_ch, -s + pin_r - pin_ch])
            if (y >= lo - 1e-9 && y <= hi + 1e-9) zh(y) + drop(y, s)]) - c;
    th_free = 2 * asin((rb + pin_r) / (2 * arm));                  // the hole has passed the pin
    s_up = hw + pin_r - pin_ch + max(0, hole_d + c - handle_ch);   // the pin stands at full height beside the handle
    th_up = asin(min(1, s_up / arm));
    pose_free = stage1 + (1 - stage1) * th_free / th_max;
    pose_up = stage1 + (1 - stage1) * th_up / th_max;
    pin_top = POSE <= stage1 ? hole_d - pin_throw * clamp(POSE / stage1)
        : th < th_free ? hole_d - pin_throw : min(hole_d, h_edge(arm * sin(th)));
    pin_out = hole_d - pin_top;
    th_clear = acos(1 - jaw_lip_o / r_drive);
    overlap_at = stage1 + (1 - stage1) * min(1, th_clear / th_max);
    tilt = shift >= jaw_lip_o - 1e-6 ? tilt_max * clamp((POSE - overlap_at) / max(0.05, 1 - overlap_at)) : 0;
    pin_z0 = lev_z0 + hole_d - pin_l;                              // pin bottom at rest
    pin_bot = pin_z0 - pin_out;
    spring_h = pin_bot - zf - 2 * draw_clr;
    solid_h = 2 * wire_r * (turns + 1);
    // Rail dovetail: plate bevel from (plate_y0, plate_z1 - bev_h) to (plate_y0 + lip_o, plate_z1); the lip's
    // underside is that line CLR off, perpendicular. The plate tips about the bevel's top edge.
    bev_h = lip_o * tan(dove_a);
    lip_line = function(y) plate_z1 - bev_h + (y - plate_y0) * tan(dove_a) + c / cos(dove_a);
    y_edge = rail_w + lip_o;                                       // rail lip edge
    piv = [plate_y0 + lip_o, plate_z1];
    // The heel corner nearest the floor once tipped.
    heel_low = plate_z1 + min((-lip_o + heel_run) * sin(tilt_max) - plate_h * cos(tilt_max),
        -lip_o * sin(tilt_max) + (-plate_h + heel_rise) * cos(tilt_max));
    // Jaw tongues and the end-wall grooves they run in; the entry lets the jaw down clear of the rail lip.
    jx0 = end_w + c; jx1 = l - end_w - c;
    tz0 = zf + c + tongue_z; tz1 = tz0 + tongue_h;
    ye0 = y_edge + jaw_lip_o;                                      // jaw lowered at ye0 + c: its lip CLR off the rail lip
    ye1 = ye0 + jaw_w + 2 * c;
    // Safety pin J-slot: keyway at key_a, a 60° turn below the stroke, working slot at work_a up to the stop.
    leg_hi = pin_z0 - pin_throw - guard; leg_lo = leg_hi - lug_h - 2 * c;
    stop_z = pin_z0 + lug_h + c;                                   // working slot ceiling; the lug rests CLR under
    spring_fit = leg_lo + c - zf - 2 * draw_clr;                   // spring length while fitting the pin
    // Button J-slot in the handle hole, lever frame: keyway up from the underside, a turn above the button's rest by
    // GUARD, working slot down to its floor (the press stop). The pin holds it up at rest; it never reaches the turn.
    btn_off = POSE <= stage1 ? pin_top : hole_d - pin_throw;      // button nose over the lever bottom, less CLR
    btn_l = lev_t + btn_proud - hole_d - c;                       // nose to top
    b_wf = lev_z0 + btn_lug_z - c;                                // working slot floor: the lug stops here
    b_tb = lev_z0 + hole_d + c + btn_lug_z + guard;               // turn bottom: the lug must rise GUARD past rest
    b_tt = b_tb + lug_h + 2 * c;                                  // turn ceiling
    btn_stop = lev_z0 - c;                                        // nose at the stop, the pin's top with it
    // Snap post.
    barb_z = lev_z1 + c; barb_r = post_r + c + barb; boss_z = lev_z0 - c;
    sx0 = px - leg_r - c - 0.5; sx1 = px + r_drive * sin(th_max) + leg_r + c + 0.5;
    sy0 = jaw_mid - leg_r - c; sy1 = jaw_mid + leg_r + c;
    assert(POSE >= 0 && POSE <= 1);
    assert(pin_throw >= need - 1e-9, "pin throw under the hole depth + CLR: the lever never frees");
    assert(btn_stop - H >= c - 1e-9, "the button's nose at its stop drags on the wall top");
    assert(lev_z1 - b_tt >= 0.8 && b_wf - lev_z0 >= 0.8 - 1e-9, "button J-slot breaks through the lever");
    assert(btn_lug_r + c < hw - 0.9, "button slots thin the handle wall under 0.9");
    assert(spring_fit > solid_h + 0.2, "the spring goes solid while fitting the pin");
    assert(leg_lo > zf + 1, "J-slot turn runs into the floor");
    assert(y_edge < piv[0], "rail lip edge past the bevel top: the plate cannot tip");
    assert(heel_low > zf + 0.05, "tipped plate heel hits the floor");
    assert(tz1 + c < lip_z, "tongue groove reaches the jaw lip");
    assert(ye1 > ye0 && ye1 < jaw_y0 + jaw_w, "jaw tongue sits over the entry at rest");
    assert(boss_r < wall_t / 2, "post boss overhangs the back wall");
    assert(2 * barb < slit, "slit too narrow to close the barb");
    assert(hole_d - pin_ch < handle_ch - c, "closing cam: the pin's side would meet the handle's side face and jam");
    assert(handle_ch < hw - rb - 0.1, "handle chamfer runs into the hole: it would eat the blocking face");
    assert(th_up < th_max, "the pin never clears the handle within the swing");

    module sector(r, a0, a1, n=24) polygon(concat([[0, 0]],
        [for (i = [0:n]) let(a = a0 + (a1 - a0) * i / n) (r / cos((a1 - a0) / n / 2)) * [cos(a), sin(a)]]));
    module radial_box(a, r, w, z0, h) rotate([0, 0, a]) translate([0, -w / 2, z0]) cube([r, w, h]);
    module along_x(x0, len) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(len) children();

    module body() difference() {
        union() {
            cube([l, W, zf]);                                                        // floor
            along_x(0, l) polygon([[0, 0], [rail_w, 0], [rail_w, lip_line(rail_w)],  // rail with its dovetail lip
                [y_edge, lip_line(y_edge)], [y_edge, H], [0, H]]);
            cube([end_w, W, H]);                                                     // end walls
            translate([l - end_w, 0, 0]) cube([end_w, W, H]);
            translate([0, back_y, 0]) cube([l, wall_t, H]);                          // back wall
            translate([px, py, H - 0.01]) cylinder(r=boss_r, h=boss_z - H + 0.01);   // boss under the hub
            translate([px, py, H - 0.01]) cylinder(r=post_r, h=barb_z - H + 0.01);   // pivot post
            translate([px, py, barb_z]) cylinder(r=barb_r, h=0.6);                    // snap barb
            translate([px, py, barb_z + 0.6]) cylinder(r1=barb_r, r2=post_r - 0.4, h=0.9);   // its lead-in
        }
        translate([px - slit / 2, py - barb_r - 1, boss_z]) cube([slit, 2 * barb_r + 2, barb_z + 3 - boss_z]);
        translate([pin_x, py, zf]) cylinder(r=rb, h=H - zf + 0.01);                  // pin bore
        translate([pin_x, py, 0]) {
            radial_box(key_a, lug_r + c, lug_w + 2 * c, leg_lo, H + 0.01 - leg_lo);         // keyway
            radial_box(work_a, lug_r + c, lug_w + 2 * c, leg_lo, stop_z - leg_lo);           // working slot
            translate([0, 0, leg_lo]) linear_extrude(leg_hi - leg_lo)                         // the turn
                sector(lug_r + c, key_a - 26, work_a + 26);
        }
        for (gx = [end_w - tongue - c, l - end_w - 0.01]) {
            translate([gx, ye0, tz0 - c]) cube([tongue + c + 0.01, back_y - ye0, tz1 - tz0 + 2 * c]);   // groove
            translate([gx, ye0, tz0 - c]) cube([tongue + c + 0.01, ye1 - ye0, H + 0.01 - tz0 + c]);     // entry
        }
    }
    module jaw() translate([0, shift, 0]) difference() {
        union() {
            translate([jx0, jaw_y0, zf + c]) cube([jx1 - jx0, jaw_w, H - zf - c]);
            translate([jx0, jaw_y0 - jaw_lip_o, lip_z]) cube([jx1 - jx0, jaw_lip_o + 0.5, H - lip_z]);   // lip
            translate([jx0 - tongue, jaw_y0, tz0]) cube([tongue + 0.5, jaw_w, tongue_h]);                // tongues
            translate([jx1 - 0.5, jaw_y0, tz0]) cube([tongue + 0.5, jaw_w, tongue_h]);
        }
        translate([sx0, sy0, zf]) cube([sx1 - sx0, sy1 - sy0, H]);                                   // leg slot
    }
    module lever() translate([px, py, 0]) rotate([0, 0, th]) translate([-px, -py, 0]) difference() {
        union() {
            translate([px, py, lev_z0]) cylinder(r=hub_r, h=lev_t);
            translate([px + 4, py - handle_w / 2, lev_z0]) cube([handle_l, handle_w, lev_t]);
            translate([px - arm_w / 2, jaw_mid - arm_w / 2, lev_z0]) cube([arm_w, py - hub_r + 1 - (jaw_mid - arm_w / 2), lev_t]);
            translate([px, jaw_mid, zf + c + 0.5]) cylinder(r=leg_r, h=lev_z0 - zf - c - 0.5 + 0.01);   // drive leg
        }
        cam_x0 = px + hub_r + 0.5;                                                                     // past the hub
        translate([(cam_x0 + px + 4 + handle_l + 0.01) / 2, py - hw, lev_z0]) rotate([45, 0, 0])       // closing cam
            cube([px + 4 + handle_l + 0.01 - cam_x0, handle_ch * sqrt(2), handle_ch * sqrt(2)], center=true);
        translate([px, py, lev_z0 - 0.01]) cylinder(r=post_r + c, h=lev_t + 0.02);
        translate([pin_x, py, lev_z0 - 0.01]) cylinder(r=rb, h=lev_t + 0.02);                         // safety hole
        translate([pin_x, py, 0]) {                                                                    // button J-slot
            radial_box(btn_key_a, btn_lug_r + c, lug_w + 2 * c, lev_z0 - 0.01, b_tt - lev_z0 + 0.01);
            radial_box(btn_work_a, btn_lug_r + c, lug_w + 2 * c, b_wf, b_tt - b_wf);
            translate([0, 0, b_tb]) linear_extrude(b_tt - b_tb) sector(btn_lug_r + c, btn_key_a - 26, btn_work_a + 26);
        }
    }
    // Printed button: rides the lever in its hole, CLR all round, lug in the working slot; the nose pushes the pin.
    module button() translate([px, py, 0]) rotate([0, 0, th]) translate([pin_x - px, 0, lev_z0 + btn_off + c]) {
        cylinder(r1=pin_r - 0.4, r2=pin_r, h=0.4);                                                     // nose chamfer
        translate([0, 0, 0.39]) cylinder(r=pin_r, h=btn_l - 0.39);
        radial_box(btn_work_a, btn_lug_r, lug_w, btn_lug_z, lug_h);
    }
    module plate() translate([0, piv[0], piv[1]]) rotate([tilt, 0, 0]) translate([0, -piv[0], -piv[1]])
        along_x(plate_x0, plate_l) polygon([[plate_y0 + heel_run, plate_z0], [plate_y1, plate_z0],
            [plate_y1, plate_z1], [plate_y0 + lip_o, plate_z1], [plate_y0, plate_z1 - bev_h],
            [plate_y0, plate_z0 + heel_rise]]);
    module pin() translate([pin_x, py, pin_bot]) union() {
        cylinder(r=pin_r, h=pin_l - pin_ch);
        translate([0, 0, pin_l - pin_ch - 0.01]) cylinder(r1=pin_r, r2=pin_r - pin_ch, h=pin_ch + 0.01);   // cam top
        radial_box(work_a, lug_r, lug_w, 0, lug_h);                                                 // bayonet lug
    }
    // Bought: compression spring, OD 2.8 x 0.5 mm wire (page), drawn as a plain tube DRAW_CLR off both seats.
    module spring() translate([pin_x, py, zf + draw_clr]) difference() {
        cylinder(r=spring_r, h=spring_h);
        translate([0, 0, -0.01]) cylinder(r=spring_r - 2 * wire_r, h=spring_h + 0.02);
    }
    if (PART == "body" || PART == "all") body();
    if (PART == "lever" || PART == "all") lever();
    if (PART == "jaw" || PART == "all") jaw();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "button" || PART == "all") button();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lever\",\"jaw\",\"plate\",\"pin\",\"button\",\"spring\"],",
        "\"bear\":[[\"body\",\"plate\"],[\"jaw\",\"plate\"],[\"body\",\"jaw\"],[\"lever\",\"jaw\"],[\"lever\",\"body\"],",
        "[\"pin\",\"body\"],[\"pin\",\"lever\"],[\"button\",\"lever\"],[\"button\",\"pin\"],[\"spring\",\"body\"],",
        "[\"spring\",\"pin\"]],\"moves\":[\"pin\",\"spring\",\"lever\",\"jaw\",\"plate\",\"button\"],",
        "\"stays\":[\"body\",\"pin\",\"spring\",\"lever\",\"jaw\",\"plate\"],",
        "\"motion_windows\":{\"pin_moves\":[[0,", stage1, "],[", pose_free, ",", pose_up, "]],",
        "\"pin_stays\":[[", stage1, ",", pose_free, "],[", pose_up, ",1]],",
        "\"spring_moves\":[[0,", stage1, "],[", pose_free, ",", pose_up, "]],",
        "\"spring_stays\":[[", stage1, ",", pose_free, "],[", pose_up, ",1]],",
        "\"lever_moves\":[", stage1, ",1],\"lever_stays\":[[0,", stage1, "]],",
        "\"jaw_moves\":[", stage1, ",1],\"jaw_stays\":[[0,", stage1, "]],",
        "\"plate_moves\":[", overlap_at, ",1],\"plate_stays\":[[0,", overlap_at, "]]},",
        "\"print\":{\"body\":\"+z\",\"lever\":\"-z\",\"jaw\":\"-z\",\"plate\":\"+z\",\"pin\":\"+z\",\"button\":\"+z\"},",
        "\"bought\":[\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " body=", l, "x", W, "x", H, " r_drive=", r_drive,
        " lever_swing_deg=", th_max, " lever_deg=", th, " jaw_shift=", shift, " jaw_lip_engagement=",
        max(0, jaw_lip_o - c - shift), " overlap_at=", overlap_at, " click_at=", stage1, " tilt_deg=", tilt,
        " pin_out=", pin_out, " pin_needed=", need, " pin_engagement=", hole_d, " pin_blocking_flank=", hole_d - pin_ch,
        " pin_clear_of_lever=", lev_z0 - (pin_z0 + pin_l - pin_throw), " pin_free_deg=", th_free, " pin_up_deg=", th_up,
        " pin_free_at=", pose_free, " pin_up_at=", pose_up, " cam_reach=", handle_ch + pin_ch - c, " spring_rest=", pin_z0 - zf - 2 * draw_clr, " spring_now=", spring_h,
        " spring_fitting=", spring_fit, " spring_solid=", solid_h, " dovetail_deg=", dove_a, " rail_lip=", lip_o,
        " heel_floor_gap_tipped=", heel_low - zf, " tongue=", tongue, " snap_barb=", barb,
        " lever_t=", lev_t, " button_stroke=", pin_throw, " button_stop_over_wall=", btn_stop - H,
        " button_proud_rest=", btn_proud, " button_proud_at_stop=", btn_proud - pin_throw - c,
        " button_j_guard=", guard, " button_slot_skins=", b_wf - lev_z0, "/", lev_z1 - b_tt,
        " fit_verified=0 force_modelled=0"));
}
tripod_qr_safety(EMIT=true, FACETS=$fn);
