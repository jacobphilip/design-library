// A5-25 over-centre latch, three printed parts: base (keeper, closing stop), lever, hook link. mm. 2026-10-20.
// Plan (web/model.js): fixed pivot O=(0,0), keeper C=(REACH,0), link pivot Q on the lever, OVER below O-C.
// Load: the keeper pulls the hook +x; the lip's inner (-x') face bears on the round keeper's far side, the
// link tensions Q toward C, and since Q is below O-C that turns the lever CCW onto the stop's face.
// POSE 0-OPEN_END: the lever swings OPEN_DEG back through centre (link aimed at C, keeper sliding in the
// throat), OPEN_END-1: the slack link swings LIFT_DEG about Q and its lip clears the keeper. Released at 1.
// CHOICES (not on the page): rigid parts, no preload. Gap at rest is CLR and passing centre closes it by
// STRETCH, so OVER is 1.5 (page default 3 needs 0.15 mm of hook stretch, which the gate reads as a clash).
// The page's opposed lever pins can only print on edge; here the lever keeps the main pin (down, into the
// base) and the link carries the Q pin (down, into the lever), so every part prints flat. Round keeper,
// tapered link, pin ends CLR off the base bottom, OPEN_DEG and LIFT_DEG are also mine. No mounting holes.
// No library: cube(), cylinder(), polygon() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Print (PETG): base flat (+z), keeper and stop up. Lever and link upside down (-z), top face on the bed,
// pins growing up. Watch: Ø4 pins and the Ø6 keeper are sheared across their layers at the root, and the
// link's bar beside the keeper (HOOK_WALL) bends, since the bar runs off the load line. Pins are unretained.
REACH = 38;          // mm fixed pivot O to keeper centre C
ARM = 10;            // mm Q behind O along x, locked
OVER = 1.5;          // mm Q below the O-C line, locked (the past-centre offset; page range 1-5)
HANDLE = 28;         // mm lever from O to the handle end
LEVER_W = 10;        // mm lever width
T = 4;               // mm base, lever and link thickness
PIN_D = 4;           // mm both pivot pins
EYE_R = 6;           // mm link eye radius about Q
KEEPER = 6;          // mm keeper post diameter
HOOK_WALL = 4;       // mm link bar beside the keeper, and the lip behind it
BASE_W = 36;         // mm base width (y)
MARGIN = 8;          // mm base beyond the handle end and the keeper
STOP_T = 4;          // mm closing stop, square
CLR = 0.20;          // mm clearance per face, UNVERIFIED: bores, stack gaps, keeper throat, stop
OPEN_DEG = 90;       // deg lever swing from locked to open (CW, handle toward +y)
LIFT_DEG = 20;       // deg link swing about Q that lifts the lip off the keeper
OPEN_END = 0.7;      // POSE where the lever stops and the link starts to swing
PART = "all";        // base | lever | link | all | none
POSE = 0;            // 0 locked against the stop, OPEN_END lever open, 1 hook clear of the keeper
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module over_centre_latch(reach=REACH, arm=ARM, over=OVER, handle=HANDLE, lever_w=LEVER_W, t=T, pin_d=PIN_D,
        eye_r=EYE_R, keeper=KEEPER, hook_wall=HOOK_WALL, base_w=BASE_W, margin=MARGIN, stop_t=STOP_T, clr=CLR,
        open_deg=OPEN_DEG, lift_deg=LIFT_DEG, open_end=OPEN_END, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    a0 = atan2(over, arm);                        // lever axis, locked
    oq = sqrt(arm * arm + over * over);           // O to Q
    rk = keeper / 2;
    pin_r = pin_d / 2;
    bore = pin_r + c;
    lever_z = t + c;                              // lever underside
    link_z = lever_z + t + c;                     // link underside
    q_at = function(turn) [-oq * cos(a0 - turn), -oq * sin(a0 - turn)];
    qc_at = function(q) sqrt((reach - q[0]) * (reach - q[0]) + q[1] * q[1]);
    qc_rest = qc_at(q_at(0));
    qc_centre = oq + reach;                       // the longest Q-C, with Q on the line
    qc_open = qc_at(q_at(open_deg));
    stretch = qc_centre - qc_rest;                // what passing centre takes out of the rest gap
    d_lip = qc_rest + rk + c;                     // Q to the lip's bearing face, along the link
    taper_end = qc_open - rk - 2;                 // the bar's underside reaches the throat here
    top = rk + c + hook_wall;
    arm_moment = over * reach / qc_rest;          // O to the Q-C load line
    release_deg = asin((2 * rk + c) / qc_open);   // link swing at which the lip clears the keeper
    turn = open_deg * clamp(POSE / open_end);
    lift = lift_deg * clamp((POSE - open_end) / (1 - open_end));
    q = q_at(turn);
    phi = atan2(-q[1], reach - q[0]) + lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(over > 0, "Q must sit below O-C to lock");
    assert(stretch < c, "rigid parts cannot pass centre: lower OVER or ARM");
    assert(release_deg < lift_deg, "LIFT_DEG leaves the lip on the keeper");
    assert(taper_end > eye_r, "keeper too close to Q when open");
    assert(lever_w / 2 - bore >= 2, "lever ligament round the Q bore under 2 mm");

    module base() difference() {
        union() {
            translate([-handle - margin, -base_w / 2, 0]) cube([handle + reach + 2 * margin, base_w, t]);
            translate([reach, 0, t / 2]) cylinder(r=rk, h=link_z + t - t / 2);                // keeper
            rotate(a0) translate([-handle, -lever_w / 2 - c - stop_t, t / 2])                  // closing stop
                cube([stop_t, stop_t, lever_z + t - t / 2]);
        }
        translate([0, 0, -1]) cylinder(r=bore, h=t + 2);                                       // O bore
    }
    module lever() rotate(-turn) difference() {
        union() {
            rotate(a0) translate([-handle, -lever_w / 2, lever_z]) cube([handle + eye_r, lever_w, t]);
            translate([0, 0, c]) cylinder(r=pin_r, h=lever_z + t / 2 - c);                     // O pin, down
        }
        translate([-oq * cos(a0), -oq * sin(a0), lever_z - 1]) cylinder(r=bore, h=t + 2);       // Q bore
    }
    // Link frame: origin Q, x' along Q-C. Bar above the throat (y' > rk+c), lip behind the keeper at d_lip.
    module link() translate([q[0], q[1], 0]) rotate(phi) union() {
        translate([0, 0, link_z]) linear_extrude(t) union() {
            circle(r=eye_r);
            polygon([[0, -eye_r], [taper_end, rk + c], [d_lip, rk + c], [d_lip, -rk],
                [d_lip + hook_wall, -rk], [d_lip + hook_wall, top], [0, top]]);
        }
        translate([0, 0, lever_z]) cylinder(r=pin_r, h=link_z + t / 2 - lever_z);              // Q pin, down
    }
    if (PART == "base" || PART == "all") base();
    if (PART == "lever" || PART == "all") lever();
    if (PART == "link" || PART == "all") link();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"base\",\"lever\",\"link\"],",
        "\"bear\":[[\"base\",\"lever\"],[\"lever\",\"link\"],[\"link\",\"base\"]],",
        "\"moves\":[\"lever\",\"link\"],\"stays\":[\"base\"],",
        "\"print\":{\"base\":\"+z\",\"lever\":\"-z\",\"link\":\"-z\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " lock_deg=", a0, " OQ=", oq, " QC_rest=", qc_rest,
        " QC_centre=", qc_centre, " stretch_at_centre=", stretch, " rest_gap=", c, " centre_gap=", c - stretch,
        " closing_moment_arm=", arm_moment, " lip_from_Q=", d_lip, " slack_open=", d_lip - rk - qc_open,
        " release_deg=", release_deg, " turn_deg=", turn, " lift_deg=", lift, " bore_d=", 2 * bore,
        " lever_ligament=", lever_w / 2 - bore, " keeper_d=", keeper, " preload_modelled=0 fit_verified=0"));
}
over_centre_latch(EMIT=true);
