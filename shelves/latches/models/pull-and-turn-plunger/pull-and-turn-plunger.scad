// L4-22 pull-and-turn parked plunger, indexing-fixture coupon. mm. 2026-10-20. Five prints; spring and screws bought.
// Load +X on the keeper: its hole's -X wall bears on the pin, which shears into the cup's floor bore and the crown's
// cap bore; the cup is held by the fixture (not drawn). Pull +Z, turn 90 deg, let go: the lug drops PARK_D into the
// shallow X seats, the tip parked above the keeper. Lift, turn back, let go: the spring drives it down the Y slots.
// From web/model.js: 15 square cup, 2.4 wall, 30 tall, 10 slots, 2 park seats, pin d6, stick 7, lug 2.4x2.4x18, knob
// d13x5, neck 13, spring OD 9, keeper 24x24x4 at 3 below. CHOSEN, not on the page: no printed thread (Jacob
// 2026-10-21): the pin's 45 deg coned top sits in the knob's 45 deg roof, held by a screw down the knob top; neck d9,
// 45 deg knob and shoulder undersides, 0.5 lead chamfers, screw ears; three ISO 7049 ST2.2x9.5 pan tapping screws
// (shank drawn at its 1.6 minor in a 1.7 pilot), two in the ears, one knob to pin (knob_screw_bite, DERIVED).
// Rest is drawn CLR up off the stop (lug and neck on the cap top), the crown CLR above the cup rim. MEASURED:
// nothing. CLR 0.20 per face is UNVERIFIED (bores, slots, keeper hole, the pin's cone in the knob).
// Spring UNVERIFIED: OD 9, ID >= 6.6, free length >= 15, solid height <= SPRING_MIN (2.9) or the pull binds.
// Assembly: pin down into the cup, spring over it, crown on, ear screws in; push the tip up from below, set the
// knob on the pin's cone with the lug in the deep slots, and drive the knob screw.
// Print (PETG, 0.4): cup, crown cap, pin tip, knob lug face, keeper all down (+z); the knob's socket roof and the
// pin's top are 45 deg cones. Watch the lug roots and the 1.3 shoulder ledge. Force, rate, wear are not modelled.
BODY_R = 7.5;        // mm half-width of the square cup and crown (page bodyR)
WALL = 2.4;          // mm cup and crown wall (page wall)
BODY_H = 30;         // mm cup floor to crown top (page bodyH)
SLOT_D = 10;         // mm deep pull-slot depth in the crown (page slotD)
LIP_H = 3;           // mm cup floor thickness, the lower guide bore (page lipH)
CAP_T = 2;           // mm crown cap thickness, the upper guide bore (page capT)
PARK_D = 2;          // mm shallow park-seat depth (page parkD)
PIN_R = 3;           // mm index pin radius (page pinR)
STICK = 7;           // mm pin below the cup base at rest (page stick)
LUG_T = 2.4;         // mm lug thickness (page lugT)
LUG_H = 2.4;         // mm lug height (page lugH)
LUG_W = 18;          // mm lug length, tip to tip (page lugW)
KNOB_R = 6.5;        // mm knob radius (page knobR)
KNOB_H = 5;          // mm knob height (page knobH)
NECK_H = 13;         // mm neck, lug bottom to knob bottom (page neckH)
NECK_R = 4.5;        // mm neck radius around the pin's socket (chosen; page 3)
TOP_R = 1.85;        // mm flat at the top of the pin's 45 deg cone, round the pilot (chosen)
KNOB_OVER = 3;       // mm knob between the pin's top and the knob screw's head seat (chosen)
SH_T = 1.6;          // mm spring shoulder thickness on the pin (page shT)
SH_CH = 0.6;         // mm 45 deg chamfer under the shoulder (chosen, for the print)
SPRING_R = 4.5;      // mm bought spring outside radius (page springR)
SPRING_RI = 3.3;     // mm bought spring inside radius (chosen)
SPRING_MIN = 2.9;    // mm shortest spring length the stroke asks for (derived; the spring must go this short)
LEAD = 0.5;          // mm 45 deg lead chamfer on the pin tip and the floor bore (chosen)
PLATE_T = 4;         // mm keeper thickness (page plateT)
PLATE_W = 24;        // mm keeper square side (page plateW)
PLATE_GAP = 3;       // mm cup base to keeper top (page plateGap)
EAR_L = 5.5;         // mm screw ear reach past the cup wall (chosen)
EAR_W = 6;           // mm screw ear width (chosen)
SCREW_L = 9.5;       // mm ISO 7049 ST2.2 screw length
SCREW_DK = 4;        // mm ST2.2 pan head diameter
SCREW_K = 1.6;       // mm ST2.2 pan head height
SCREW_MINOR = 1.6;   // mm ST2.2 thread minor diameter, the drawn shank
PILOT_D = 1.7;       // mm pilot hole in the cup ear (chosen for PETG)
SCREW_CLR_D = 2.6;   // mm clearance hole in the crown ear (chosen)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
PULL_END = 0.5;      // POSE where the pull ends and the turn starts (page pullEnd)
TURN_END = 0.85;     // POSE where the turn ends and the drop starts (page turnEnd)
SEAT_END = 0.95;     // POSE where the lug seats in the park notch, the click (page seatEnd)
PART = "all";        // cup | crown | pin | knob | keeper | spring | screw_a | screw_b | knob_screw | all | none
POSE = 0;            // 0 live, pin in the keeper; 0.5 pulled; 0.85 turned; 0.95..1 parked
$fn = 48;

module pull_and_turn_plunger(body_r=BODY_R, wall=WALL, body_h=BODY_H, slot_d=SLOT_D, lip_h=LIP_H, cap_t=CAP_T,
        park_d=PARK_D, pin_r=PIN_R, stick=STICK, lug_t=LUG_T, lug_h=LUG_H, lug_w=LUG_W, knob_r=KNOB_R,
        knob_h=KNOB_H, neck_h=NECK_H, neck_r=NECK_R, top_r=TOP_R, knob_over=KNOB_OVER,
        sh_t=SH_T, sh_ch=SH_CH, spring_r=SPRING_R, spring_ri=SPRING_RI, lead=LEAD, plate_t=PLATE_T,
        plate_w=PLATE_W, plate_gap=PLATE_GAP, ear_l=EAR_L, ear_w=EAR_W, screw_l=SCREW_L, screw_dk=SCREW_DK,
        screw_k=SCREW_K, screw_minor=SCREW_MINOR, pilot_d=PILOT_D, screw_clr_d=SCREW_CLR_D, clr=CLR,
        draw_clr=DRAW_CLR, pull_end=PULL_END, turn_end=TURN_END, seat_end=SEAT_END,
        PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    c = max(0.05, clr);
    ri = body_r - wall;                                    // inner half-width of cup and crown
    collar = body_h - slot_d;                              // crown cap top, the slot floor
    cap_z = collar - cap_t;                                // crown cap underside
    seat = body_h - park_d;                                // park-seat floor
    a = (lug_t + 2 * c) / 2;                               // slot half-width
    hole_r = pin_r + c;                                    // every pin bore
    sh_r = ri - c;                                         // shoulder radius, guided in the cup
    travel = slot_d + c;                                   // pull: lug clears the crown top by 2c
    clamp = function(x) max(0, min(1, x));
    settle = clamp((POSE - turn_end) / (seat_end - turn_end));
    pull = travel * clamp(POSE / pull_end) - (park_d + c) * settle;
    rot = 90 * clamp((POSE - pull_end) / (turn_end - pull_end));
    z0 = c;                                                // rest offset of the moving group off its stop
    z_lug = collar + z0;                                   // lug and neck bottom at rest
    z_tip = -stick + z0;                                   // pin tip at rest
    sb = lip_h + z0;                                       // shoulder bottom at rest
    knob_top = z_lug + neck_h + knob_h;
    z_hs = knob_top - (screw_k + c);                       // knob screw's head seat, counterbore floor
    z_st = z_hs + draw_clr - screw_l;                      // knob screw's tip
    z_pf = z_hs - knob_over;                               // the pin's flat top
    z_pc = z_pf - (pin_r - top_r);                         // the pin's 45 deg cone starts
    kc = pin_r + z_pc + c * sqrt(2);                       // knob roof: r + z = kc, c normal off the pin's cone
    bite = z_pf - z_st;                                    // knob screw thread in the pin
    plate_top = -plate_gap;
    plate_bot = plate_top - plate_t;
    ear_x = body_r + ear_l / 2;                            // screw axis
    rim = cap_z - c;                                       // cup rim, CLR under the crown
    spring_lo = sb + sh_t + draw_clr;                      // spring seat on the shoulder, at rest
    spring_hi = cap_z - draw_clr;
    engaged = max(0, min(plate_top, z_lug) - max(z_tip + pull, plate_bot));
    overlap_at = pull_end * (plate_top - z_tip) / travel;
    click_at = seat_end;
    parked_pull = travel - park_d - c;
    park_margin = z_tip + parked_pull - plate_top;
    lug_lift = z_lug + travel - body_h;                    // lug bottom over the crown top during the turn
    false_click = click_at < overlap_at || park_margin <= 0;
    assert(POSE >= 0 && POSE <= 1);
    assert(park_d + c < slot_d, "park seat deeper than the pull slot");
    assert(park_margin > 0, "parked tip still in the keeper");
    assert(spring_hi - (spring_lo + travel) >= SPRING_MIN - 0.01, "spring stroke shorter than SPRING_MIN");
    assert(neck_r < ri - c && spring_r < ri - c, "neck or spring rubs the square bore");
    assert(lug_w / 2 > body_r + 1, "lug ends do not reach past the walls");
    assert(spring_ri > pin_r + c, "spring rubs the pin");
    assert(neck_r - hole_r >= 1.2, "neck wall around the pin under three lines");
    assert(bite >= 4 && top_r - pilot_d / 2 >= 0.8, "knob screw bites under 4 mm, or the pin's top wall is thin");

    module sq(h, z) translate([-body_r, -body_r, z]) cube([2 * body_r, 2 * body_r, h]);
    module ear(lo, hi) translate([body_r - 0.5, -ear_w / 2, lo]) cube([ear_l + 0.5, ear_w, hi - lo]);
    module moving() translate([0, 0, pull]) rotate([0, 0, rot]) children();

    module cup() difference() {
        union() {
            sq(rim, 0);
            for (s = [-1, 1]) mirror([s < 0 ? 1 : 0, 0, 0]) ear(0, rim);
        }
        translate([-ri, -ri, lip_h]) cube([2 * ri, 2 * ri, rim]);
        translate([0, 0, -0.01]) cylinder(r=hole_r, h=lip_h + 0.02);
        translate([0, 0, lip_h - lead]) cylinder(r1=hole_r, r2=hole_r + lead + 0.01, h=lead + 0.01);
        for (s = [-1, 1]) translate([s * ear_x, 0, rim - screw_l]) cylinder(d=pilot_d, h=screw_l + 0.01);
    }
    module crown() difference() {
        union() {
            sq(body_h - cap_z, cap_z);
            for (s = [-1, 1]) mirror([s < 0 ? 1 : 0, 0, 0]) ear(cap_z, collar);
        }
        translate([-ri, -ri, collar]) cube([2 * ri, 2 * ri, slot_d + 1]);
        translate([0, 0, cap_z - 0.01]) cylinder(r=hole_r, h=cap_t + 0.02);
        translate([-a, -body_r - 1, collar]) cube([2 * a, 2 * body_r + 2, slot_d + 1]);       // deep Y slots
        translate([-body_r - 1, -a, seat]) cube([2 * body_r + 2, 2 * a, park_d + 1]);          // shallow X seats
        for (s = [-1, 1]) translate([s * ear_x, 0, cap_z - 0.01]) cylinder(d=screw_clr_d, h=cap_t + 0.02);
    }
    module pin() moving() difference() {
        rotate_extrude() polygon([[0, z_tip], [pin_r - lead, z_tip], [pin_r, z_tip + lead], [pin_r, sb],
            [pin_r + sh_ch, sb + sh_ch], [sh_r, sb + sh_ch], [sh_r, sb + sh_t], [pin_r, sb + sh_t],
            [pin_r, z_pc], [top_r, z_pf], [0, z_pf]]);
        translate([0, 0, z_st - 1]) cylinder(d=pilot_d, h=z_pf - z_st + 1.01, $fn=24);     // knob screw pilot
    }
    module knob() moving() difference() {
        union() {
            translate([0, 0, z_lug]) cylinder(r=neck_r, h=neck_h + 0.01);
            translate([0, 0, z_lug + neck_h]) cylinder(r1=neck_r, r2=knob_r, h=knob_r - neck_r);
            translate([0, 0, z_lug + neck_h + knob_r - neck_r - 0.01])
                cylinder(r=knob_r, h=knob_h - (knob_r - neck_r) + 0.01);
            translate([-lug_t / 2, -lug_w / 2, z_lug]) cube([lug_t, lug_w, lug_h]);
        }
        rotate([0, 0, 180 / FACETS]) rotate_extrude()                                       // socket, 45 deg roof
            polygon([[0, z_lug - 0.01], [hole_r, z_lug - 0.01], [hole_r, kc - hole_r], [0, kc]]);
        translate([0, 0, kc - 1]) cylinder(d=screw_clr_d, h=z_hs - kc + 1.01, $fn=24);
        translate([0, 0, z_hs]) cylinder(d=screw_dk + 2 * c, h=knob_top - z_hs + 0.01);     // head counterbore
    }
    module keeper() difference() {
        translate([-plate_w / 2, -plate_w / 2, plate_bot]) cube([plate_w, plate_w, plate_t]);
        translate([0, 0, plate_bot - 0.01]) cylinder(r=hole_r, h=plate_t + 0.02);
    }
    module spring() translate([0, 0, spring_lo + pull]) difference() {
        cylinder(r=spring_r, h=spring_hi - spring_lo - pull);
        translate([0, 0, -0.01]) cylinder(r=spring_ri, h=spring_hi - spring_lo - pull + 0.02);
    }
    module screw(x, z) translate([x, 0, z + draw_clr]) union() {
        cylinder(d=screw_dk, h=screw_k);
        translate([0, 0, -screw_l]) cylinder(d=screw_minor - 2 * draw_clr, h=screw_l + 0.01);
    }
    if (PART == "cup" || PART == "all") cup();
    if (PART == "crown" || PART == "all") crown();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "knob" || PART == "all") knob();
    if (PART == "keeper" || PART == "all") keeper();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "screw_a" || PART == "all") screw(ear_x, collar);
    if (PART == "screw_b" || PART == "all") screw(-ear_x, collar);
    if (PART == "knob_screw" || PART == "all") moving() screw(0, z_hs);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cup\",\"crown\",\"pin\",\"knob\",\"keeper\",\"spring\",",
        "\"screw_a\",\"screw_b\",\"knob_screw\"],\"bear\":[[\"pin\",\"keeper\"],[\"pin\",\"cup\"],[\"pin\",\"crown\"],",
        "[\"knob\",\"crown\"],[\"pin\",\"knob\"],[\"cup\",\"crown\"],[\"spring\",\"pin\"],[\"spring\",\"crown\"],",
        "[\"screw_a\",\"crown\"],[\"screw_b\",\"crown\"],[\"knob_screw\",\"knob\"],[\"knob_screw\",\"pin\"]],",
        "\"moves\":[\"pin\",\"knob\",\"spring\",\"knob_screw\"],",
        "\"stays\":[\"cup\",\"crown\",\"keeper\",\"screw_a\",\"screw_b\"],\"clr\":", c,
        ",\"print\":{\"cup\":\"+z\",\"crown\":\"+z\",\"pin\":\"+z\",\"knob\":\"+z\",\"keeper\":\"+z\"},",
        "\"bought\":[\"spring\",\"screw_a\",\"screw_b\",\"knob_screw\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " travel=", travel, " pull=", pull, " turn_deg=", rot,
        " slot_fit=", 2 * a, " lug=", lug_t, " pin_bore_d=", 2 * hole_r, " seated_engagement=", plate_top - z_tip,
        " engagement_now=", engaged, " overlap_at=", overlap_at, " click_at=", click_at,
        " false_click=", false_click ? 1 : 0, " parked_pull=", parked_pull, " park_margin=", park_margin,
        " lug_over_crown_in_turn=", lug_lift, " spring_rest=", spring_hi - spring_lo,
        " spring_parked=", spring_hi - spring_lo - parked_pull, " spring_full_pull=", spring_hi - spring_lo - travel,
        " spring_now=", spring_hi - spring_lo - pull, " knob_screw_bite=", bite, " pin_in_knob=", z_pf - z_lug,
        " tip_over_floor_full_pull=", z_tip + travel - lip_h, " fit_verified=0 force_modelled=0"));
}
pull_and_turn_plunger(EMIT=true, FACETS=$fn);
