// L1-03 push-push card eject (Molex / Hirose SD socket class), enlarged to print. mm. 2026-10-21.
// Three prints: a shell (floor, walls, a flat heart track with its island and cusp, a card bed with a spring channel),
// a card carriage (card, slotted arm, keel under the card), a follower pin dropped through the slot into the track.
// Load: the bought spring pushes the card -Y; the slot's +Y face pushes the pin into the cusp, and the island's notch
// faces carry it (parked). At rest the outer track's bottom V is the eject stop; at full push the top pockets stop it.
// Sizes are web/model.js's (2026-10-19): shell 72x76, track 36x48 at x 17, depth 3, pin r 1.2, head r 2, card 24x32x3
// at z 7, slot 8, spring r 1.5 at x -18, anchor y 33. CHOSEN, not on the page: the page's track is symmetric and lets
// stamped depth steps pick the branch; a flat print can't, so the deflectors here are offset (island tip +2.5, cusp
// deflector -2.5, pockets each side) and the free-floating pin is steered by slopes alone; the bed and keel that carry
// the card; the slot's closed end bar. The page's card roof is left off (coupon flat, head up, gravity holds pin and
// card). CHANGED: the spring (L/D up to 15) runs in a keyhole channel, Ø3.4 under a 2.5 neck that its OD 3 can't pass,
// so it can't bow out; the keel is a web down the neck and a plug in the channel. No library. MEASURED: nothing.
// CLR 0.20 per face UNVERIFIED. Spring (bought, EN 13906-1, music wire EN 10270-1): OD 3 x 0.2 wire, free 55, 40
// coils, solid 8.0 under the 9.2 full push; stress and rate in DERIVED, force unmeasured. Print PETG, no supports: shell
// floor down (+z); card upside down (-z), keel up; follower head down (-z). Watch the island tip, deflector, slot tines.
// POSE runs the full cycle: 0 card out at rest, 0.28 first push, 0.44-0.56 parked, 0.70 second push, 1 ejected.
W = 72;               // mm shell width (x)
H = 76;               // mm shell length (y); the front (-y) is open
BASE = 2;             // mm shell floor
WALL = 3;             // mm side and back walls
ROOF = 16;            // mm wall height above the floor
TRACK_X = 17;         // mm track centre (x)
TRACK_W = 36;         // mm track rim width (x)
TRACK_H = 48;         // mm track rim length (y)
DEPTH = 3;            // mm track depth
PIN_R = 1.2;          // mm follower pin radius
HEAD_R = 2;           // mm follower head radius
HEAD_T = 2;           // mm follower head thickness
CARD_X = -30;         // mm card's -x edge
CARD_W = 24;          // mm card width (x)
CARD_H = 32;          // mm card length (y)
CARD_OFF = -10;       // mm card centre, -y of the pin
CARD_T = 3;           // mm card and arm thickness
CARD_Z = 7;           // mm card underside
SLOT_H = 8;           // mm arm width (y) around the slot
END_BAR = 1.6;        // mm closing bar at the arm's end, chosen
SPRING_X = -18;       // mm spring axis (x)
SPRING_R = 1.5;       // mm spring envelope radius (bought, OD 3)
SPRING_WIRE = 0.2;    // mm spring wire diameter (chosen, music wire)
SPRING_L0 = 55;       // mm spring free length (chosen)
SPRING_COILS = 40;    // spring total coils, ends closed and ground (chosen)
NECK_W = 2.5;         // mm channel neck width, under the spring OD so the spring can't lift out (chosen)
SHOULDER = 1.0;       // mm bed over the channel at the neck edge (chosen)
ANCHOR_Y = 33;        // mm groove end, the spring's fixed seat
BED_LAP = 1;          // mm bed overlap into the track rim, chosen
CLR = 0.20;           // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;      // mm bought envelope off its seats
// Track contour in the track frame (x right, y in = push), mm. Outer: the groove's outside; island: its inside.
OUT_B = [0, -20];     // mm outer bottom V, the eject stop
OUT_R1 = [14, -4];    // mm outer right, low
OUT_R2 = [13, 12];    // mm outer right, high
OUT_AR = [5.5, 19.5]; // mm right pocket, second push stop, chosen
OUT_D = [-2.5, 14];   // mm deflector point over the cusp, chosen
OUT_AL = [-4.5, 18.5];// mm left pocket, first push stop, chosen
OUT_L2 = [-11, 13];   // mm outer left, high
OUT_L1 = [-14, -4];   // mm outer left, low
ISL_B = [2.5, -12];   // mm island tip, offset +x so a push from rest goes left, chosen
ISL_R1 = [7, -3];     // mm island right, low
ISL_R2 = [7, 7];      // mm island right, high
ISL_PR = [3, 9.5];    // mm island right peak
ISL_N = [0, 3.5];     // mm the cusp (notch) that parks the pin
ISL_PL = [-7.5, 9.5]; // mm island left peak
ISL_L1 = [-7, -3];    // mm island left, low
PARK_A = 0.44;        // POSE where the pin seats in the cusp
PARK_B = 0.56;        // POSE where the second push starts
PART = "all";         // shell | card | follower | spring | all | none
POSE = 0;             // 0 card out at rest .. PARK_A-PARK_B parked .. 1 ejected again

function unit(v) = v / norm(v);
// A pin of radius rc pushed into the V a-q-b: centre on the bisector, rc from both flanks.
function wedge(a, q, b, rc) = let(u = unit(a - q), v = unit(b - q)) q + unit(u + v) * rc / sin(acos(u * v) / 2);
// y of the pin centre over (side +1) or under (side -1) the line a-b, at x.
function yon(a, b, x, side, rc) = a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]) + side * rc * norm(b - a) / abs(b[0] - a[0]);
function xat(a, b, y) = a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]);
function mid(y, a, b, p, q) = [(xat(a, b, y) + xat(p, q, y)) / 2, y];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module sd_card_push_push(w=W, h=H, base=BASE, wall=WALL, roof=ROOF, track_x=TRACK_X, track_w=TRACK_W,
        track_h=TRACK_H, depth=DEPTH, pin_r=PIN_R, head_r=HEAD_R, head_t=HEAD_T, card_x=CARD_X, card_w=CARD_W,
        card_h=CARD_H, card_off=CARD_OFF, card_t=CARD_T, card_z=CARD_Z, slot_h=SLOT_H, end_bar=END_BAR,
        spring_x=SPRING_X, spring_r=SPRING_R, spring_wire=SPRING_WIRE,
        spring_l0=SPRING_L0, spring_coils=SPRING_COILS, neck_w=NECK_W, shoulder=SHOULDER, anchor_y=ANCHOR_Y, bed_lap=BED_LAP, clr=CLR, draw_clr=DRAW_CLR,
        outer=[OUT_B, OUT_R1, OUT_R2, OUT_AR, OUT_D, OUT_AL, OUT_L2, OUT_L1],
        island=[ISL_B, ISL_R1, ISL_R2, ISL_PR, ISL_N, ISL_PL, ISL_L1],
        park_a=PARK_A, park_b=PARK_B, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    rc = pin_r + c;
    oB = outer[0]; oR1 = outer[1]; oR2 = outer[2]; oAR = outer[3]; oD = outer[4]; oAL = outer[5]; oL2 = outer[6];
    oL1 = outer[7];
    iB = island[0]; iR1 = island[1]; iR2 = island[2]; iPR = island[3]; iN = island[4]; iPL = island[5];
    iL1 = island[6];
    // The pin's stops, each rc off both flanks, and the route between them (track frame).
    rest = wedge(oL1, oB, oR1, rc);
    park = wedge(iPL, iN, iPR, rc);
    stop1 = wedge(oL2, oAL, oD, rc);
    stop2 = wedge(oD, oAR, oR2, rc);
    route = [rest, mid(iL1[1], oL1, oL2, iL1, iPL), mid(iPL[1] - 1, oL1, oL2, iL1, iPL), stop1,
        [stop1[0], yon(iPL, iN, stop1[0], 1, rc)], park, park, [park[0], yon(oD, oAR, park[0], -1, rc)], stop2,
        [stop2[0], yon(iPR, iR2, stop2[0], 1, rc)], mid(iR2[1], oR1, oR2, iR1, iR2),
        mid(iR1[1] - 2, oB, oR1, iB, iR1), rest];
    knots = [0, 0.10, 0.20, 0.28, 0.34, park_a, park_b, 0.62, 0.70, 0.76, 0.82, 0.90, 1];
    px = lookup(POSE, [for (i = [0 : len(knots) - 1]) [knots[i], route[i][0]]]);
    py = lookup(POSE, [for (i = [0 : len(knots) - 1]) [knots[i], route[i][1]]]);
    // Each decision: how far the pin's contact lands past the vertex that must not catch it.
    n_tip = let(d = unit(iL1 - iB)) [d[1], -d[0]];
    n_def = let(d = unit(oAR - oD)) [-d[1], d[0]];
    n_drop1 = let(d = unit(iN - iPL)) [d[1], -d[0]];
    n_drop2 = let(d = unit(iR2 - iPR)) [d[1], -d[0]];
    m_push1 = iB[0] - (rest[0] + pin_r * n_tip[0]);         // rest -> left channel
    m_drop1 = stop1[0] + pin_r * n_drop1[0] - iPL[0];       // left pocket -> cusp
    m_push2 = park[0] + pin_r * n_def[0] - oD[0];           // cusp -> right pocket
    m_drop2 = stop2[0] + pin_r * n_drop2[0] - iPR[0];       // right pocket -> right channel
    bed_top = card_z - c;
    // Keyhole spring channel along y: a round bore r_ch, its top open through a neck to the bed top. The neck meets
    // the bore at 45° or steeper, so the bore's roof prints with no support; the shoulders hold the spring down.
    r_ch = spring_r + c;
    spring_z = bed_top - shoulder - sqrt(r_ch * r_ch - neck_w * neck_w / 4);   // channel and spring axis
    groove_z = spring_z - r_ch;                             // channel floor
    r_plug = r_ch - c;  web_w = neck_w - 2 * c;             // the card's keel: plug in the bore, web in the neck
    arm_end = w / 2 - wall - c;
    slot_x0 = card_x + card_w;
    slot_x1 = arm_end - end_bar;
    back = card_off + card_h / 2;                           // card's +y face, from the pin
    spring_len = function(y) anchor_y - draw_clr - (y + back + draw_clr);
    // The bought spring (EN 13906-1): G 79300 N/mm² for music wire; Wahl factor on the shear stress.
    sp_D = 2 * spring_r - spring_wire;  sp_n = spring_coils - 2;  sp_solid = spring_coils * spring_wire;
    sp_k = 79300 * pow(spring_wire, 4) / (8 * pow(sp_D, 3) * sp_n);
    sp_short = spring_len(max(stop1[1], stop2[1]));  sp_rest = spring_len(rest[1]);
    sp_C = sp_D / spring_wire;  sp_wahl = (4 * sp_C - 1) / (4 * sp_C - 4) + 0.615 / sp_C;
    sp_tau = sp_wahl * 8 * sp_k * (spring_l0 - sp_short) * sp_D / (PI * pow(spring_wire, 3));
    assert(POSE >= 0 && POSE <= 1);
    assert(spring_l0 > sp_rest + 2, "spring free length gives no preload at rest");
    assert(sp_solid < sp_short - 0.5, "spring goes solid before the full push");
    assert(min(m_push1, m_drop1, m_push2, m_drop2) >= 0.5, "a track decision is under 0.5 mm from its vertex");
    assert(track_x + max([for (p = outer) p[0]]) <= slot_x1, "the pin can reach the slot's end bar");
    assert(track_x + min([for (p = outer) p[0]]) >= slot_x0, "the pin can reach the card's edge");
    assert(groove_z >= 1.5, "channel floor under 1.5 mm (the bed is solid from z 0)");
    assert(neck_w < 2 * spring_r - 0.4, "the spring could lift through the neck");
    assert(neck_w / 2 >= r_ch * sin(45), "the bore's roof under the shoulders is flatter than 45°");
    assert(web_w >= 1.2, "keel web under three lines");
    assert(stop2[1] + back < anchor_y - 2, "the card reaches the spring seat");

    module shell() union() {
        translate([-w / 2, -h / 2, 0]) cube([w, h, base]);
        for (x = [-w / 2, w / 2 - wall]) translate([x, -h / 2, 0]) cube([wall, h, base + roof]);
        translate([-w / 2, h / 2 - wall, 0]) cube([w, wall, base + roof]);
        translate([track_x, 0, 0]) linear_extrude(base + depth) difference() {
            square([track_w, track_h], center=true);
            polygon(outer);
        }
        translate([track_x, 0, 0]) linear_extrude(base + depth) polygon(island);
        difference() {                                      // card bed, with the spring groove
            translate([-w / 2, -h / 2, 0]) cube([track_x - track_w / 2 + bed_lap + w / 2, h, bed_top]);
            translate([spring_x, -h / 2 - 1, spring_z]) rotate([-90, 0, 0]) linear_extrude(anchor_y + h / 2 + 1)
                mirror([0, 1]) union() {                    // keyhole channel; mirror: extrusion frame y is -z
                    circle(r=r_ch, $fn=32);
                    translate([-neck_w / 2, 0]) square([neck_w, bed_top - spring_z + 1]);
                }
        }
    }
    module card() translate([0, py, 0]) difference() {
        union() {
            translate([card_x, card_off - card_h / 2, card_z]) cube([card_w, card_h, card_t]);
            translate([slot_x0 - 1, -slot_h / 2, card_z]) cube([arm_end - slot_x0 + 1, slot_h, card_t]);
            translate([spring_x, card_off - card_h / 2, spring_z]) rotate([-90, 0, 0]) linear_extrude(card_h)
                mirror([0, 1]) union() {                    // keel: plug, its 45° roof, and the web up the neck
                    circle(r=r_plug, $fn=32);
                    polygon([[-r_plug / sqrt(2), r_plug / sqrt(2)], [r_plug / sqrt(2), r_plug / sqrt(2)],
                        [0, r_plug * sqrt(2)]]);
                    translate([-web_w / 2, 0]) square([web_w, card_z + 0.5 - spring_z]);
                }
        }
        translate([slot_x0, -rc, card_z - 0.01]) cube([slot_x1 - slot_x0, 2 * rc, card_t + 0.02]);
    }
    module follower() translate([track_x + px, py, 0]) union() {
        translate([0, 0, base + c]) cylinder(r=pin_r, h=card_z + card_t - base + 0.5, $fn=32);
        translate([0, 0, card_z + card_t + c]) cylinder(r=head_r, h=head_t, $fn=32);
    }
    // Bought envelope: a compression spring, OD 2*spring_r, its ends draw_clr off the key and the groove end.
    module spring() translate([spring_x, py + back + draw_clr, spring_z]) rotate([-90, 0, 0])
        cylinder(r=spring_r, h=spring_len(py), $fn=32);
    if (PART == "shell" || PART == "all") shell();
    if (PART == "card" || PART == "all") card();
    if (PART == "follower" || PART == "all") follower();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"shell\",\"card\",\"follower\",\"spring\"],",
        "\"bear\":[[\"shell\",\"follower\"],[\"card\",\"follower\"],[\"shell\",\"card\"],[\"shell\",\"spring\"],",
        "[\"card\",\"spring\"]],\"moves\":[\"card\",\"follower\",\"spring\"],",
        "\"stays\":[\"shell\",\"card\",\"follower\",\"spring\"],",
        "\"motion_windows\":{\"card_moves\":[[0,", park_a, "],[", park_b, ",1]],\"card_stays\":[[", park_a, ",", park_b,
        "]],\"follower_moves\":[[0,", park_a, "],[", park_b, ",1]],\"follower_stays\":[[", park_a, ",", park_b,
        "]],\"spring_moves\":[[0,", park_a, "],[", park_b, ",1]],\"spring_stays\":[[", park_a, ",", park_b, "]]},",
        "\"clr\":", c, ",\"print\":{\"shell\":\"+z\",\"card\":\"-z\",\"follower\":\"-z\"},\"bought\":[\"spring\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pin=[", px, ",", py, "] rest_y=", rest[1],
        " park=[", park[0], ",", park[1], "] park_travel=", park[1] - rest[1], " first_push=", stop1[1] - rest[1],
        " second_push=", stop2[1] - park[1],
        " margin_push1=", m_push1, " margin_drop1=", m_drop1, " margin_push2=", m_push2, " margin_drop2=", m_drop2,
        " spring_rest=", spring_len(rest[1]), " spring_park=", spring_len(park[1]),
        " spring_full_push=", sp_short, " spring_free=", spring_l0, " spring_solid=", sp_solid,
        " spring_rate_N_per_mm=", sp_k, " spring_force_rest_N=", sp_k * (spring_l0 - sp_rest),
        " spring_force_full_N=", sp_k * (spring_l0 - sp_short), " spring_tau_max_MPa=", sp_tau,
        " spring_slender_LD=", sp_rest / sp_D, " channel=", 2 * r_ch, " neck=", neck_w, " shoulder=", shoulder, " slot=", slot_x1 - slot_x0, "x", 2 * rc,
        " card_front_parked=", park[1] + card_off - card_h / 2, " shell_front=", -h / 2,
        " fit_verified=0 force_modelled=0"));
}
sd_card_push_push(EMIT=true);
