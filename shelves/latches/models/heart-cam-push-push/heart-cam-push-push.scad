// L1-02 heart-cam push-push, with L5-11 cam-drop (the cusp is the click). mm. 2026-10-20. No library: polygon, cube, cylinder.
// Three printed parts: a plate with the heart pocket and its island (one body), a roof, and a push carriage. Bought: a steel
// pin, free in X in the carriage's slot and running in the pocket, plus a compression spring in a groove on top of the carriage.
// Load at the latch: spring -Y -> carriage slot's +Y face -> pin -> the island's cusp flanks (I3-I4-I5) -> plate floor.
// The pin travels with the carriage in Y and only the walls steer it in X. Press +Y: rest V, island's lower-left flank, left lobe, left
// apex; let go: cusp. Press: notch's right flank, right apex; let go: right branch, lower V, rest.
// Sizes are web/model.js's (heart ~28 x 38, depth 3, pin D2, base 2). CHOSEN: the page's heart is symmetric and its pin
// path prescribed, so a free pin would meet tips dead centre; the rest V, apexes, notch and cusp are offset (OUTER, ISLAND)
// so every landing is on a flank (DERIVED margins). Also chosen: carriage, rails, roof, tab, pegs, spring. No depth steps.
// Friction: a pin pinched between the slot face and a flank slides only if the flank is over 2 atan(mu) from x (33 deg at
// mu 0.3), so the two press flanks O2-O3, O4-O5 are 45 deg (were 32; the page's are 40 and 45); jam_free_below_mu echoes it.
// Spring (bought, guided in its groove under the roof): music wire EN 10270-1 SH, OD 3 x free 50 x solid 7, wire 0.22,
// ~30 active coils (EN 13906-1 design); 40 mm working travel to 10, Ls + Sa 9.2. MEASURED: nothing; CLR 0.20 UNVERIFIED.
// Assembly: pin in the pocket at the rest V; carriage into the channel over it; spring into the groove (50 -> 44.4); roof
// down on the rails, tab behind the spring, pegs into the end block (a drop of glue). Print PETG, no supports: plate +z,
// pocket up; carriage +z, groove up; roof -z, top on the bed. Watch burrs and elephant foot at the cusp and the apexes.
OUTER = [[-3, -20], [-14, -4], [-12, 8.5], [-2.5, 18], [-0.5, 10], [7.5, 18], [12, 13], [14, -4]]; // mm pocket, clockwise
ISLAND = [[0, -12], [-5.5, -3], [-5.5, 7.5], [-5, 10], [1, 4], [5, 10], [5.5, 7.5], [5.5, -3]];   // mm island, clockwise
BASE = 2;            // mm plate floor under the pocket
DEPTH = 3;           // mm pocket depth
PIN_D = 2;           // mm follower pin, ISO 2338 D2 m6
PLATE_Y0 = -24;      // mm plate's -Y end (open end of the channel)
CAR_W = 32;          // mm carriage width (x), chosen
CAR_T = 5;           // mm carriage thickness, chosen so the pin is a stock 8 mm
CAR_END = 2;         // mm carriage wall at each end of the spring groove, chosen
RAIL = 3;            // mm side rail width, chosen
END_L = 8;           // mm plate end block (y) that takes the pegs, chosen
ROOF_T = 2.4;        // mm roof thickness, chosen
TAB_T = 3;           // mm roof tab thickness along y, chosen
PEG_D = 3;           // mm roof locating peg diameter, chosen
PEG_L = 3;           // mm peg length, chosen
PEG_X = 6;           // mm pegs at +-PEG_X, chosen
SPRING_D = 3;        // mm spring outside diameter (bought envelope)
SPRING_X = 12.2;     // mm spring axis x, clear of the pin slot, chosen
SPRING_L0 = 50;      // mm spring free length
SPRING_MIN = 10;     // mm spring length at full press, above its solid length
SPRING_WIRE = 0.22;  // mm spring wire, music wire EN 10270-1 SH (CHOSEN)
SPRING_LS = 7;       // mm spring solid length (CHOSEN): about 32 total coils
SPRING_G = 81500;    // MPa music wire shear modulus
SPRING_RM = 2600;    // MPa wire tensile strength, EN 10270-1 SH near d 0.22 (table minimum, approx)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
PART = "all";        // plate | roof | carriage | pin | spring | all | none
POSE = 0;            // 0 latched at the cusp; 0-0.5 press and release down the right branch to rest; 0.5-1 press up the left, drop into the cusp
$fn = 40;

function u(v) = v / norm(v);
function lnorm(p, q) = let(d = u(q - p)) [-d[1], d[0]];             // left of p->q: outside a clockwise island
function vseat(a, p, q, rr) = let(u1 = u(p - a), u2 = u(q - a), h = acos(u1 * u2) / 2) a + rr / sin(h) * u(u1 + u2);
// The pin centre on the line rr off edge p->q along n, at x; the third value is the edge parameter, 0..1 on the edge.
function off_at_x(p, q, n, rr, x) = let(s = p + rr * n, t = (x - s[0]) / (q[0] - p[0])) [x, s[1] + t * (q[1] - p[1]), t];
function cum(P, i=0, acc=[0]) = i >= len(P) - 1 ? acc : cum(P, i + 1, concat(acc, [acc[i] + norm(P[i + 1] - P[i])]));
function along(P, f) = let(L = cum(P), s = f * L[len(L) - 1], i = max([for (k = [0:len(P) - 2]) if (L[k] <= s) k]),
    seg = L[i + 1] - L[i]) seg == 0 ? P[i] : P[i] + (s - L[i]) / seg * (P[i + 1] - P[i]);
function flank(p, q) = atan2(abs(q[1] - p[1]), abs(q[0] - p[0]));  // deg from the bed's x axis

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module heart_cam_push_push(outer=OUTER, island=ISLAND, base=BASE, depth=DEPTH, pin_d=PIN_D, plate_y0=PLATE_Y0,
        car_w=CAR_W, car_t=CAR_T, car_end=CAR_END, rail=RAIL, end_l=END_L, roof_t=ROOF_T, tab_t=TAB_T, peg_d=PEG_D,
        peg_l=PEG_L, peg_x=PEG_X, spring_d=SPRING_D, spring_x=SPRING_X, spring_l0=SPRING_L0, spring_min=SPRING_MIN,
        spring_wire=SPRING_WIRE, spring_ls=SPRING_LS, spring_g=SPRING_G, spring_rm=SPRING_RM,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    r = pin_d / 2;
    rr = r + c;                                         // pin centre stays rr off every wall
    O = outer; I = island;
    top = base + depth;                                 // plate top, pocket rim and island top
    // The pin centre's path, solved from the walls.
    w0 = vseat(I[4], I[3], I[5], rr);                   // cusp seat: latched
    w1 = off_at_x(O[4], O[5], -lnorm(O[4], O[5]), rr, w0[0]);   // press: meets the notch's right flank
    w2 = vseat(O[5], O[4], O[6], rr);                   // right apex: press stop
    w3 = off_at_x(O[7], O[0], -lnorm(O[7], O[0]), rr, w2[0]);   // let go: lands on the lower-right flank
    w4 = vseat(O[0], O[1], O[7], rr);                   // rest V: released
    w5 = off_at_x(I[0], I[1], lnorm(I[0], I[1]), rr, w4[0]);    // press: meets the island's lower-left flank
    n1 = lnorm(I[0], I[1]); n2 = lnorm(I[1], I[2]);
    a1 = atan2(n1[1], n1[0]); a2r = atan2(n2[1], n2[0]);
    a2 = a2r - a1 > 180 ? a2r - 360 : a2r - a1 < -180 ? a2r + 360 : a2r;   // the short way round
    arc = [for (k = [0:4]) let(a = a1 + (a2 - a1) * k / 4) I[1] + rr * [cos(a), sin(a)]];   // round the island's corner
    w7 = off_at_x(O[2], O[3], -lnorm(O[2], O[3]), rr, I[1][0] - rr);   // climbs the left side to the lobe flank
    w8 = vseat(O[3], O[2], O[4], rr);                   // left apex: press stop
    w9 = off_at_x(I[3], I[4], lnorm(I[3], I[4]), rr, w8[0]);    // let go: lands on the cusp's left flank
    p0 = [w0[0], w0[1]]; p4 = [w4[0], w4[1]];
    release = [p0, [w1[0], w1[1]], w2, [w3[0], w3[1]], p4];
    close = concat([p4, [w5[0], w5[1]]], arc, [[w7[0], w7[1]], w8, [w9[0], w9[1]], p0]);
    pin_xy = POSE <= 0.5 ? along(release, 2 * POSE) : along(close, 2 * POSE - 1);
    y_max = max(w2[1], w8[1]);
    stroke = y_max - w4[1];
    // Carriage, in its own frame: the pin's axis is y = 0; z is the plate's.
    cz0 = top + c; cz1 = cz0 + car_t;
    rb = cz1 + c;                                       // roof underside
    fp = plate_y0 - y_max;                              // push face, flush with the plate end at full press
    g0 = fp + car_end;                                  // spring groove's -Y wall
    y_tab = y_max + g0 + spring_min;                    // roof tab's -Y face, fixed
    g1 = y_tab - w4[1] + tab_t + c;                     // groove's +Y end, c past the tab at rest
    ce = g1 + car_end;                                  // carriage's +Y end
    gw = spring_d / 2 + c;                              // groove half width
    gz = cz1 - spring_d - 0.25;                         // groove floor
    xs = concat([for (p = release) p[0]], [for (p = close) p[0]]);
    slot0 = min(xs) - rr; slot1 = max(xs) + rr;
    half = car_w / 2 + c;                               // channel half width
    pw = 2 * (half + rail);
    y_ch = y_max + ce + c;                              // channel's +Y end
    y1 = y_ch + end_l;
    peg_y = (y_ch + y1) / 2;
    ly = pin_xy[1];
    l_rest = y_tab - (w4[1] + g0); l_latch = y_tab - (w0[1] + g0); l_now = y_tab - (ly + g0);
    pin_l = rb - c - (base + c);
    sd = spring_wire; sD = spring_d - sd; sn = spring_ls / sd - 2;   // wire, mean diameter, active coils
    sk = spring_g * pow(sd, 4) / (8 * pow(sD, 3) * sn);                    // N/mm
    sC = sD / sd; sKw = (4 * sC - 1) / (4 * sC - 4) + 0.615 / sC;
    tau = function(F) 8 * F * sD * sKw / (PI * pow(sd, 3));                 // MPa, Wahl-corrected
    s_sa = (0.0015 * sD * sD / sd + 0.1 * sd) * sn;                         // EN 13906-1 minimum coil gaps, static
    press_flanks = [flank(O[4], O[5]), flank(O[2], O[3])];
    flanks = [flank(O[4], O[5]), flank(O[2], O[3]), flank(O[0], O[7]), flank(O[0], O[1]), flank(I[0], I[1]), flank(I[3], I[4])];
    assert(POSE >= 0 && POSE <= 1);
    assert(w4[0] < I[0][0], "rest V is not left of the island tip: the press would not go up the left");
    assert(w8[0] > I[3][0] && w9[2] >= 0 && w9[2] <= 1, "left apex drops off the cusp flank");
    assert(w0[0] > O[4][0] && w1[2] >= 0 && w1[2] <= 1, "cusp is not right of the notch tip");
    assert(w2[0] - rr >= max(I[6][0], I[7][0]), "right apex drop hits the island");
    assert(w3[2] >= 0 && w3[2] <= 1 && w5[2] >= 0 && w5[2] <= 1 && w7[2] >= 0 && w7[2] <= 1, "a landing is off its flank");
    assert(l_rest < spring_l0, "spring is not preloaded at rest");
    assert(spring_min >= spring_ls + s_sa, "spring goes past its minimum working length");
    assert(tau(sk * (spring_l0 - spring_ls)) < 0.5 * spring_rm, "spring is not solid-safe");
    assert(min(press_flanks) >= 45 - 1e-6, "a press flank is under 45 deg: the pin can jam");
    assert(gz - cz0 >= 1.2, "carriage floor under the groove is under three lines");
    assert(slot1 < spring_x - gw - 1.2, "pin slot runs into the spring groove");
    assert(spring_x + gw <= car_w / 2 - 1.2, "spring groove wall under three lines");
    assert(y_ch > max([for (p = O) p[1]]) + 2, "end block over the pocket");

    module plate() difference() {
        union() {
            translate([-pw / 2, plate_y0, 0]) cube([pw, y1 - plate_y0, top]);
            // Rails and end block up to the roof's underside: the roof sits on them, CLR over the carriage.
            for (x = [-pw / 2, half]) translate([x, plate_y0, top - 1]) cube([rail, y1 - plate_y0, rb - top + 1]);
            translate([-pw / 2, y_ch, top - 1]) cube([pw, end_l, rb - top + 1]);
        }
        translate([0, 0, base]) linear_extrude(depth + 1) difference() { polygon(O); polygon(I); }
        for (x = [-peg_x, peg_x]) translate([x, peg_y, rb - c - peg_l - c]) cylinder(d=peg_d + 2 * c, h=peg_l + c + 1);
    }
    module roof() union() {
        translate([-pw / 2, plate_y0, rb]) cube([pw, y1 - plate_y0, roof_t]);
        translate([spring_x - spring_d / 2, y_tab, gz + c]) cube([spring_d, tab_t, rb - gz - c + 0.5]);
        for (x = [-peg_x, peg_x]) translate([x, peg_y, rb - c - peg_l]) cylinder(d=peg_d, h=peg_l + c + 0.5);
    }
    module carriage() translate([0, ly, 0]) difference() {
        translate([-car_w / 2, fp, cz0]) cube([car_w, ce - fp, car_t]);
        translate([slot0, -rr, cz0 - 1]) cube([slot1 - slot0, 2 * rr, car_t + 2]);
        translate([spring_x - gw, g0, gz]) cube([2 * gw, g1 - g0, cz1 - gz + 1]);
    }
    module pin() translate([pin_xy[0], ly, base + c]) cylinder(d=pin_d, h=pin_l);
    module spring() translate([spring_x, ly + g0 + draw_clr, gz + draw_clr + spring_d / 2]) rotate([-90, 0, 0])
        cylinder(d=spring_d, h=l_now - 2 * draw_clr);

    if (PART == "plate" || PART == "all") plate();
    if (PART == "roof" || PART == "all") roof();
    if (PART == "carriage" || PART == "all") carriage();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\",\"roof\",\"carriage\",\"pin\",\"spring\"],",
        "\"bear\":[[\"plate\",\"pin\"],[\"carriage\",\"pin\"],[\"plate\",\"carriage\"],[\"roof\",\"carriage\"],",
        "[\"roof\",\"plate\"],[\"carriage\",\"spring\"],[\"roof\",\"spring\"]],",
        "\"moves\":[\"carriage\",\"pin\",\"spring\"],\"stays\":[\"plate\",\"roof\"],\"clr\":", c,
        ",\"print\":{\"plate\":\"+z\",\"roof\":\"-z\",\"carriage\":\"+z\"},\"bought\":[\"pin\",\"spring\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pin=ISO2338_D", pin_d, "x", pin_l,
        " pin_xy=", pin_xy, " cusp_seat=", p0, " rest_seat=", p4, " left_apex=", w8, " right_apex=", w2,
        " stroke=", stroke, " overtravel_past_cusp=", y_max - w0[1], " proud_latched=", y_max - w0[1],
        " proud_released=", stroke, " margin_rest_vs_island_tip=", I[0][0] - w4[0],
        " margin_left_apex_vs_lobe=", w8[0] - I[3][0], " margin_cusp_vs_notch=", w0[0] - O[4][0],
        " margin_right_apex_vs_lobe=", w2[0] - I[5][0], " drop_gap_right=", w2[0] - rr - max(I[6][0], I[7][0]),
        " gap_under_island_tip=", norm(cross([I[0][0] - w4[0], I[0][1] - w4[1], 0], concat(u(O[7] - O[0]), 0))) - rr,
        " shallowest_flank_deg=", min(flanks), " press_flanks_deg=", press_flanks,
        " jam_free_below_mu=", tan(min(press_flanks) / 2), " roof_on_rails_gap=0 carriage_z_play_per_face=", c, " spring_rest=", l_rest, " spring_latched=", l_latch,
        " spring_full_press=", spring_min, " spring_free=", spring_l0, " spring_solid=", spring_ls,
        " spring_active_coils=", sn, " spring_rate_N_per_mm=", sk, " spring_F_rest=", sk * (spring_l0 - l_rest),
        " spring_F_latched=", sk * (spring_l0 - l_latch), " spring_F_full=", sk * (spring_l0 - spring_min),
        " spring_tau_full_MPa=", tau(sk * (spring_l0 - spring_min)), " spring_tau_solid_MPa=", tau(sk * (spring_l0 - spring_ls)),
        " spring_Ls_plus_Sa=", spring_ls + s_sa, " spring_slenderness=", spring_l0 / sD, " plate=", pw, "x", y1 - plate_y0, "x", rb - c,
        " carriage_len=", ce - fp, " overall_h=", rb + roof_t, " fit_verified=0 force_modelled=0 friction_modelled=0"));
}
heart_cam_push_push(EMIT=true);
