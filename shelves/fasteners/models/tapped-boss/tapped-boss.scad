// F1-08 through tapped boss / F1-09 blind tapped boss — SOLID-SPEC. mm. 2026-10-19. One coupon, two bosses, ISO M3 tap.
// Load: tension +Z along each screw. The ISO 4762 head bears down on its boss top; the thread the M3 tap cuts carries it
// into the boss wall. Nothing is clamped under the head: the coupon is the thread (as the page). No library: no thread drawn.
// Printed bores are the ISO tap-drill Ø2.5; drill them out to 2.5 to clean, then hand-tap M3x0.5 (bought tap). The screws
// are drawn as envelopes at DRILL_D/2 - CLR inside the bore (the real major cuts the plastic; that is the tapping).
// Sizes, wall, boss and hole depth are web/model.js's (2026-09-25). CHOSEN here: the 44 x 20 plate is centred and holds
// both bosses 22 apart (the page draws one at a time); the tap is drawn lying on the bench beside the coupon.
// Blind usable thread = hole depth - tap chamfer - chip pack; the pack (35 % of chips at x2 bulk) is the page's modelling
// choice, unmeasured. What is left below the screw tip is the chip well. Pull-out and strip torque UNKNOWN.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. ISO 4762 M3x6 screws, the page's default length.
// Print (PETG, 0.4): plate on the bed, bosses up (+z), so the tapped wall is hoops not layer seams; no supports, nothing
// bridges. Wall 3.0 from the major Ø = 7.5 lines on 0.4. Tap with the coupon raised so the through hole's chips can fall
// out below; on the blind hole back the tap out every turn or two and stop when it bottoms on the pack.
DRILL_D = 2.5;       // mm ISO tap-drill Ø for M3x0.5, printed and drilled to this
MAJOR_D = 3;         // mm M3 major Ø
PITCH = 0.5;         // mm M3 coarse pitch
CHAM_THR = 4;        // threads of tap chamfer (ISO 529 plug; 1-2 bottoming, 7-9 taper)
WALL_T = 3;          // mm boss wall from the major Ø
BOSS_H = 14;         // mm boss height above the plate
HOLE_DEPTH = 12;     // mm blind hole depth from the boss top
PLATE_L = 44;        // mm plate along x
PLATE_W = 20;        // mm plate along y
PLATE_T = 3;         // mm plate thickness
PITCH_X = 22;        // mm boss centre to centre (CHOSEN)
SCREW_L = 6;         // mm ISO 4762 M3 length under the head
HEAD_D = 5.5;        // mm ISO 4762 M3 head Ø
HEAD_H = 3;          // mm ISO 4762 M3 head height
HEX = 2.5;           // mm hex socket across flats
SOCKET_D = 2;        // mm hex socket depth (page: head_h - 1)
AHEAD = 0.35;        // share of blind-hole chips packed ahead of the tap (page's modelling choice)
FLUFF = 2;           // chip bulk factor over solid (page's modelling choice)
TAP_THR = 26;        // mm tap thread length as the page draws it (longer than a stock ISO 529 hand tap)
TAP_SHANK = 10;      // mm tap shank length
TAP_SQ = 2;          // mm tap drive square
TAP_SQ_L = 4;        // mm drive square length
TAP_Y = 14;          // mm tap axis from the coupon centre line, lying on the bench (CHOSEN)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
NOZZLE = 0.4;        // mm, for the line counts only
PART = "all";        // coupon | screw_through | screw_blind | tap | all | none
POSE = 0;            // 0 both screws seated; 0-1 both unscrew and lift clear of their bosses
$fn = 48;

// Composition API: explicit arguments; every derived value is local.
module tapped_boss(drill_d=DRILL_D, major_d=MAJOR_D, pitch=PITCH, cham_thr=CHAM_THR, wall_t=WALL_T, boss_h=BOSS_H,
        hole_depth=HOLE_DEPTH, plate_l=PLATE_L, plate_w=PLATE_W, plate_t=PLATE_T, pitch_x=PITCH_X, screw_l=SCREW_L,
        head_d=HEAD_D, head_h=HEAD_H, hex=HEX, socket_d=SOCKET_D, ahead=AHEAD, fluff=FLUFF, tap_thr=TAP_THR,
        tap_shank=TAP_SHANK, tap_sq=TAP_SQ, tap_sq_l=TAP_SQ_L, tap_y=TAP_Y, clr=CLR, draw_clr=DRAW_CLR, nozzle=NOZZLE,
        PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    eps = 0.02;
    c = max(0.05, clr);
    rd = drill_d/2;  rm = major_d/2;  boss_r = rm + wall_t;
    xt = -pitch_x/2;  xb = pitch_x/2;           // through boss on -x, blind boss on +x
    zf = boss_h - hole_depth;                   // blind hole floor, above the plate top
    cham = cham_thr*pitch;
    // Page's chip pack: the tap stops where the packed chips meet its tip (web/model.js derive()).
    rc = rd - 0.05;
    k = ahead*fluff*(rm*rm - rd*rd)/(rc*rc);
    tip_min = max(zf + 0.05, (zf + 0.05 + k*(boss_h - cham))/(1 + k));
    pack = k*max(0, min(boss_h - zf, boss_h - cham - tip_min));
    usable = max(0, boss_h - cham - tip_min);   // full thread in the blind hole
    well = usable - screw_l;                    // full thread left below the screw tip
    eng_t = min(screw_l, boss_h + plate_t);
    env_r = rd - c;                             // screw envelope inside the printed bore
    head_z = boss_h + c;                        // head held CLR off the boss top at rest
    travel = screw_l + c + 2;                   // tip 2 mm clear of the boss top at POSE 1
    up_z = travel*POSE;
    tap_l = tap_thr + tap_shank + tap_sq_l;
    assert(POSE >= 0 && POSE <= 1);
    assert(drill_d < major_d, "tap drill must be under the major");
    assert(wall_t >= 3*nozzle, "boss wall under three lines");
    assert(zf >= 0, "blind hole runs into the plate");
    assert(hole_depth > cham + pitch, "blind hole shallower than the tap chamfer");
    assert(well >= 0, "screw bottoms in the blind hole: deepen HOLE_DEPTH or shorten SCREW_L");
    assert(head_d/2 < boss_r, "head overhangs the boss");
    assert(pitch_x - 2*boss_r >= 2, "bosses closer than 2 mm");
    assert(pitch_x/2 + boss_r <= plate_l/2 && boss_r <= plate_w/2, "boss leaves the plate");
    assert(tap_y - rm > plate_w/2 && tap_l <= plate_l + 10, "tap lies on the coupon");

    module coupon() difference() {
        union() {
            translate([-plate_l/2, -plate_w/2, -plate_t]) cube([plate_l, plate_w, plate_t]);
            for (x = [xt, xb]) translate([x, 0, -eps]) cylinder(r=boss_r, h=boss_h + eps);
        }
        translate([xt, 0, -plate_t - eps]) cylinder(r=rd, h=boss_h + plate_t + 2*eps);
        translate([xb, 0, zf]) cylinder(r=rd, h=hole_depth + eps);
    }
    module screw(x) translate([x, 0, head_z + up_z]) difference() {
        union() {
            translate([0, 0, -screw_l]) cylinder(r=env_r, h=screw_l + eps);
            cylinder(d=head_d, h=head_h);
        }
        translate([0, 0, head_h - socket_d]) cylinder(r=(hex + 2*draw_clr)/sqrt(3), h=socket_d + eps, $fn=6);
    }
    // Lying on the bench (z = -plate_t), point toward -x; envelope at the major, square at the shank end.
    module tap() translate([-tap_l/2, -tap_y, -plate_t + rm]) rotate([0, 90, 0]) {
        cylinder(r1=rd - 0.15, r2=rm, h=cham);
        translate([0, 0, cham - eps]) cylinder(r=rm, h=tap_thr - cham + eps);
        translate([0, 0, tap_thr - eps]) cylinder(d=tap_sq*1.1, h=tap_shank + eps);
        translate([-tap_sq/2, -tap_sq/2, tap_thr + tap_shank - eps]) cube([tap_sq, tap_sq, tap_sq_l + eps]);
    }
    if (PART == "coupon" || PART == "all") coupon();
    if (PART == "screw_through" || PART == "all") screw(xt);
    if (PART == "screw_blind" || PART == "all") screw(xb);
    if (PART == "tap" || PART == "all") tap();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"coupon\",\"screw_through\",\"screw_blind\",\"tap\"],",
        "\"bear\":[[\"screw_through\",\"coupon\"],[\"screw_blind\",\"coupon\"]],",
        "\"moves\":[\"screw_through\",\"screw_blind\"],\"stays\":[\"coupon\",\"tap\"],",
        "\"print\":{\"coupon\":\"+z\"},\"bought\":[\"screw_through\",\"screw_blind\",\"tap\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("tap_drill=", drill_d, " major=", major_d, " pitch=", pitch, " boss_d=", 2*boss_r,
        " wall_from_major=", wall_t, " wall_lines_0.4=", wall_t/0.4, " wall_lines_0.6=", wall_t/0.6,
        " through_engagement=", eng_t, " through_eng_xD=", eng_t/major_d,
        " blind_hole=", hole_depth, " chamfer=", cham, " chip_pack=", pack, " usable_thread=", usable,
        " blind_engagement=", screw_l, " blind_eng_xD=", screw_l/major_d, " chip_well=", well,
        " floor_under_blind=", zf + plate_t, " screw_envelope_r=", env_r, " head_gap=", c, " bore_gap=", c,
        " unscrew_travel=", travel, " turns_out=", travel/pitch, " fit_verified=0"));
}
tapped_boss(EMIT=true, FACETS=$fn);
