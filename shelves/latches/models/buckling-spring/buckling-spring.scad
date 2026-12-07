// L5-17 buckling helical spring, IBM Model M class — SOLID-SPEC. mm. 2026-10-21. No library.
// Three mouldings (housing: base, barrel, pin cheeks, tail rest, contact pad; slider with keycap; hammer) and two
// bought parts (the buckling spring, the hammer pivot pin). Load: finger -Z on the cap -> slider -> spring -> hammer
// seat -> pin -> cheeks. At rest the thrust runs 0.8 mm behind the pin and holds the tail on the tail rest.
// FIXED after review: the old seat leaned the foot -x, so the column bowed -x and pressed the tail harder; the hammer
// never tipped. A SEAT_ANG wedge now leans the foot 4 deg +x at rest, so it bows +x, and its thrust line (through the
// bow's inflection points, BOW/2 over) passes 0.7 mm ahead of the pin and tips the hammer; flat, it is 2.5 mm
// ahead and holds the tip on the pad. The pin sits under the barrel to do it, so HAM_L is 17.5 (page 13.5).
// Sizes otherwise web/model.js's (2026-09-24). CHOSEN, not on the page: the seesaw hammer, the seat wedge and its
// diamond peg, TAIL_X, the tail rest, the tip pad (stands for the membrane), the pointed window, STEM_H 18, PIN_L.
// The snap and the bow are drawn as the page's kinematics, not solved; buckle direction and timing UNVERIFIED, bench them.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; pin bores in the housing are a nominal press (UNVERIFIED).
// The spring is the page's display stand-in (Ø10 OD, 1 mm wire radius, 32 long), NOT a measured Model M spring: set
// COIL_R, WIRE_R and SPRING_L from the spring you buy. Pin: ISO 2338 Ø3 x 20 dowel. No keeper; force not modelled.
// Assembly: hammer tail-first through the window, pin through wall and cheeks, spring onto the peg, slider in. Print
// (PETG, no supports): housing base down (+z), pin holes and window pointed; slider cap down (-z); hammer on its side (+y).
COIL_R = 4;          // mm spring mean coil radius (page's display stand-in)
WIRE_R = 1;          // mm spring wire radius
SPRING_L = 32;       // mm spring free length over its ends (page: 30 between wire centres + 2 x WIRE_R)
TRAVEL = 8;          // mm slider travel, POSE 0 to 1
SNAP = 0.55;         // POSE at which the column buckles (the click)
TIP_SPAN = 0.25;     // POSE span over which the hammer tips onto the pad
BOW = 3;             // mm sideways bow of the buckled spring (illustrative)
TILT = 18;           // deg hammer rest tilt, which pre-bends the spring and fixes the buckle direction
HAM_L = 17.5;        // mm hammer reach, pin to tip (page 13.5; the pin moved under the barrel, tip keeps ~4.3 past it)
HAM_T = 3;           // mm hammer arm thickness
HAM_Y = 10;          // mm hammer width along the pin
SEAT_U = -1;         // mm spring seat centre behind the pin, along the arm; negative is ahead of it (chosen)
SEAT_ANG = 22;       // deg seat face to the arm top, > TILT so the foot leans toward the tip at rest (chosen)
TAIL_X = 5.5;        // mm tail reach behind the pin (chosen)
PEG_H = 2;           // mm diamond peg height into the spring's bore (chosen)
PIN_R = 1.5;         // mm pivot pin radius (ISO 2338 Ø3)
PIN_L = 20;          // mm pivot pin length (chosen)
BOSS_R = 3;          // mm hammer boss radius
PZ = 5.5;            // mm pin axis height, chosen so the boss clears the base by 0.5
STEM_H = 18;         // mm slider stem length (chosen; page 12)
CAP_W = 28;          // mm keycap width (x)
CAP_D = 20;          // mm keycap depth (y), the page's half-cap mirrored
CAP_T = 4;           // mm keycap thickness
CAP_GAP = 1.5;       // mm keycap to barrel top at full travel (chosen)
WALL = 3;            // mm barrel wall
BASE_W = 44;         // mm base width (x)
BASE_D = 28;         // mm base depth (y), the page's half depth mirrored
BASE_T = 2;          // mm base thickness
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought spring and pin drawn under nominal where they seat
PART = "all";        // housing | slider | hammer | spring | pin | all | none
POSE = 0;            // 0 rest; SNAP spring buckles; SNAP+TIP_SPAN hammer on the pad; 1 full travel
$fn = 64;

module buckling_spring(coil_r=COIL_R, wire_r=WIRE_R, spring_l=SPRING_L, travel=TRAVEL, snap=SNAP,
        tip_span=TIP_SPAN, bow=BOW, tilt=TILT, ham_l=HAM_L, ham_t=HAM_T, ham_y=HAM_Y, seat_u=SEAT_U,
        seat_ang=SEAT_ANG, tail_x=TAIL_X, peg_h=PEG_H, pin_r=PIN_R, pin_l=PIN_L, boss_r=BOSS_R, pz=PZ, stem_h=STEM_H, cap_w=CAP_W,
        cap_d=CAP_D, cap_t=CAP_T, cap_gap=CAP_GAP, wall=WALL, base_w=BASE_W, base_d=BASE_D, base_t=BASE_T,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    contact = snap + tip_span;
    hy = ham_y / 2;
    // Hammer frame: pin at the origin, u along the arm, w across it. The boss sits under the arm's top face.
    wt = boss_r + 0.25;  wb = wt - ham_t;          // arm top and bottom faces
    tail = tail_x;
    peg_r = coil_r - wire_r - c;                   // diamond peg's half-diagonal along y
    peg_u = 0.93 * peg_r;                          // and along u: its faces print 47 deg from the bed
    phi0 = tilt;
    phi = phi0 * (1 - clamp((POSE - snap) / tip_span));
    bow_now = POSE < snap ? 0 : bow * clamp((POSE - snap) / 0.15);
    // Seat wedge on the arm top, face SEAT_ANG to the arm, rising toward the tail; foot centre (us, ws).
    us = -seat_u;  hw = coil_r + wire_r + 0.2;     // seat centre along u, and half its length
    ws = wt + 0.3 + hw * tan(seat_ang);            // its low (tip) end stays 0.3 over the arm top
    seat_pts = [[us - hw, wt - 0.5], [us + hw, wt - 0.5], [us + hw, ws - hw * tan(seat_ang)],
                [us - hw, ws + hw * tan(seat_ang)]];
    lever_rest = seat_u * cos(phi0) + ws * sin(phi0);   // pin ahead of the foot at rest: thrust holds the tail
    dfoot = us * (1 - cos(phi0)) + ws * sin(phi0);      // foot's +x travel, rest to flat
    px = lever_rest - dfoot;                       // foot at -dfoot at rest, on the barrel axis when flat
    tip_margin = bow / 2 - lever_rest;             // buckled thrust line ahead of the pin, at rest angle
    flat_lever = bow / 2 - seat_u;                 // and with the hammer flat on the pad
    at = function(u, w, f) [px + u * cos(f) - w * sin(f), 0, pz + u * sin(f) + w * cos(f)];
    foot0 = at(us, ws, phi0);
    stem_bot0 = foot0[2] + spring_l;
    stem_bot = stem_bot0 - POSE * travel;
    bore = coil_r + wire_r + bow + 1 + c;          // the page's bore: room for the bow
    stem_r = bore - c;
    ro = bore + wall;
    barrel_top = stem_bot0 - travel + stem_h - cap_gap;
    engage = barrel_top - stem_bot0;
    corner0 = at(-tail, wb, phi0);                 // tail's lower corner at rest
    rest_top = corner0[2] - c;
    pad_top = pz + wb - 0.05;                      // the flat hammer's underside lands 0.05 above it
    win_top = (function(x) pz + (x - px + wt * sin(phi0)) / cos(phi0) * sin(phi0) + wt * cos(phi0))(ro) + c;
    win_y = hy + c;
    cheek_x0 = px - boss_r - 0.5;  cheek_x1 = px + boss_r + 0.5;  cheek_top = pz + boss_r + 0.5;
    tip_x1 = px + ham_l;
    assert(POSE >= 0 && POSE <= 1);
    assert(pz - boss_r > base_t + c, "the boss hits the base");
    assert(rest_top > base_t, "the tail rest has no height");
    assert(at(ham_l, wt, phi0)[2] < cap_gap + barrel_top, "hammer tip above the barrel");
    assert(seat_ang > tilt, "the seat does not lean the foot toward the tip at rest");
    assert(lever_rest > 0 && tip_margin > 0.3, "the buckled thrust line does not pass the pin");
    assert(min(at(-tail, wt, phi0)[0], at(us - hw, ws + hw * tan(seat_ang), phi0)[0])
        > -sqrt(bore * bore - hy * hy) + c, "tail or seat outside the bore");
    assert(-tail < us - hw && ham_l > us + hw, "seat wedge runs off the arm");
    assert(engage > 4, "slider barely in the barrel at rest");
    assert(win_top + win_y * 1.2 < barrel_top - 2, "window runs into the barrel top");
    assert(pin_l / 2 > win_y + 3 && pin_l / 2 < sqrt(ro * ro - px * px), "pin length wrong for the cheeks");

    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    module teardrop(r) hull() { circle(r=r); translate([0, 1.5 * r]) circle(r=0.01, $fn=4); }

    module housing() difference() {
        union() {
            translate([-base_w / 2, -base_d / 2, 0]) cube([base_w, base_d, base_t]);
            cylinder(r=ro, h=barrel_top);
            for (s = [-1, 1]) intersection() {                               // pin cheeks
                cylinder(r=ro, h=barrel_top);
                translate([cheek_x0, s > 0 ? win_y : -ro, base_t - 0.01])
                    cube([cheek_x1 - cheek_x0, ro - win_y, cheek_top - base_t + 0.01]);
            }
            translate([corner0[0] - 1, -hy, base_t - 0.01]) cube([3, ham_y, rest_top - base_t + 0.01]);  // tail rest
            translate([ro + 0.5, -hy, base_t - 0.01]) cube([tip_x1 + 1 - ro - 0.5, ham_y, pad_top - base_t + 0.01]);
        }
        difference() {                                                       // bore, leaving the cheeks and rest
            translate([0, 0, base_t]) cylinder(r=bore, h=barrel_top);
            for (s = [-1, 1]) translate([cheek_x0, s > 0 ? win_y : -ro, base_t - 1])
                cube([cheek_x1 - cheek_x0, ro - win_y, cheek_top - base_t + 1]);
            translate([corner0[0] - 1, -hy, base_t - 1]) cube([3, ham_y, rest_top - base_t + 1]);
        }
        translate([cheek_x1 + 0.3, 0, 0]) rotate([90, 0, 90]) linear_extrude(ro + 1 - cheek_x1)   // window, pointed
            polygon([[-win_y, base_t], [win_y, base_t], [win_y, win_top], [0, win_top + 1.2 * win_y],
                     [-win_y, win_top]]);
        translate([px, 0, pz]) xz(2 * ro + 2) teardrop(pin_r);              // pin bore, a nominal press
    }
    module slider() translate([0, 0, stem_bot]) union() {
        cylinder(r=stem_r, h=stem_h + 0.01);
        translate([-cap_w / 2, -cap_d / 2, stem_h]) cube([cap_w, cap_d, cap_t]);
    }
    module hammer() translate([px, 0, pz]) rotate([0, -phi, 0]) union() {
        xz(ham_y) difference() {
            union() { translate([-tail, wb]) square([tail + ham_l, ham_t]); circle(r=boss_r); polygon(seat_pts); }
            circle(r=pin_r + c);
        }
        translate([us, 0, ws]) rotate([0, seat_ang, 0]) translate([0, 0, -0.3]) linear_extrude(peg_h + 0.3)
            polygon([[peg_u, 0], [0, peg_r], [-peg_u, 0], [0, -peg_r]]);
    }
    module pin() translate([px, 0, pz]) rotate([90, 0, 0]) cylinder(r=pin_r - draw_clr, h=pin_l, center=true);
    // Bought spring envelope: a tube swept along the page's cubic axis, foot square to the seat face (its handle a
    // fifth of the span), top square to the slider; the bow is sin^2, +x, so both ends stay square. DRAW_CLR clear.
    module spring() {
        F = at(us + draw_clr * sin(seat_ang), ws + draw_clr * cos(seat_ang), phi);
        nb = [sin(seat_ang - phi), 0, cos(seat_ang - phi)];
        T = [0, 0, stem_bot - draw_clr];
        P1 = F + norm(T - F) / 5 * nb;  P2 = T - [0, 0, norm(T - F) / 3];
        ax = function(t) let(u = 1 - t) u * u * u * F + 3 * u * u * t * P1 + 3 * u * t * t * P2 + t * t * t * T
            + [bow_now * pow(sin(180 * t), 2), 0, 0];
        n = 16;  m = 32;
        tan_at = function(i) let(d = ax(min(1, i / n + 1e-3)) - ax(max(0, i / n - 1e-3))) d / norm(d);
        // One closed skin (a polyhedron), not a chain of hulls: hulled segments meet on lines at y = +-r, which
        // OpenSCAD 2026.11 keeps as edges with four faces (not watertight). Same rings, same tube. 2026-11-12.
        ring = function(i, r) let(p = ax(i / n), d = tan_at(i), th = atan2(d[0], d[2]))
            [for (k = [0 : m - 1]) p + [r * cos(360 * k / m) * cos(th), r * sin(360 * k / m), -r * cos(360 * k / m) * sin(th)]];
        ro = coil_r + wire_r - draw_clr;  ri = coil_r - wire_r + draw_clr;
        O = function(i, k) i * m + k % m;                 // outer ring i, point k
        I = function(i, k) (n + 1) * m + i * m + k % m;   // inner ring i, point k
        polyhedron(
            points = concat([for (i = [0 : n]) each ring(i, ro)], [for (i = [0 : n]) each ring(i, ri)]),
            faces = concat(
                [for (i = [0 : n - 1], k = [0 : m - 1]) [O(i, k), O(i + 1, k), O(i + 1, k + 1), O(i, k + 1)]],
                [for (i = [0 : n - 1], k = [0 : m - 1]) [I(i, k), I(i, k + 1), I(i + 1, k + 1), I(i + 1, k)]],
                [for (k = [0 : m - 1]) [O(0, k), O(0, k + 1), I(0, k + 1), I(0, k)]],
                [for (k = [0 : m - 1]) [O(n, k), I(n, k), I(n, k + 1), O(n, k + 1)]]),
            convexity = 4);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "slider" || PART == "all") slider();
    if (PART == "hammer" || PART == "all") hammer();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "pin" || PART == "all") pin();

    rb = pin_r + c;
    seg = boss_r * boss_r * acos(wb / boss_r) * PI / 180 - wb * sqrt(boss_r * boss_r - wb * wb);
    v_hammer = ham_y * ((tail + ham_l) * ham_t + PI * boss_r * boss_r - seg - PI * rb * rb + 2 * hw * (ws - wt))
        + 2 * peg_u * peg_r * peg_h;
    v_slider = PI * stem_r * stem_r * stem_h + cap_w * cap_d * cap_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"slider\",\"hammer\",\"spring\",\"pin\"],",
        "\"bear\":[[\"housing\",\"slider\"],[\"slider\",\"spring\"],[\"spring\",\"hammer\"],[\"hammer\",\"pin\"],",
        "[\"pin\",\"housing\"],[\"hammer\",\"housing\"]],",
        "\"moves\":[\"slider\",\"spring\",\"hammer\"],\"stays\":[\"housing\",\"pin\",\"hammer\"],",
        "\"motion_windows\":{\"hammer_moves\":[", snap, ",", contact, "],\"hammer_stays\":[[0,", snap, "],[",
        contact, ",1]]},",
        "\"print\":{\"housing\":\"+z\",\"slider\":\"-z\",\"hammer\":\"+y\"},\"bought\":[\"spring\",\"pin\"],",
        "\"clr\":", c, ",\"analytic\":{\"slider\":", v_slider, ",\"hammer\":", v_hammer, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bore_d=", 2 * bore, " stem_d=", 2 * stem_r,
        " travel=", travel, " click_at=", snap, " contact_at=", contact, " overlap_at=none",
        " engage_at_rest=", engage, " cap_gap_at_full=", stem_bot0 - travel + stem_h - barrel_top,
        " pin_x=", px, " pin_z=", pz, " tail=", tail, " hammer_deg=", phi, " bow=", bow_now,
        " seat_ang=", seat_ang, " foot_lean_rest_deg=", seat_ang - phi0, " lever_rest=", lever_rest,
        " thrust_shift_buckled=", bow / 2, " tip_margin=", tip_margin, " flat_lever=", flat_lever,
        " tip_past_barrel=", tip_x1 - ro,
        " pad_gap_flat=", pz + wb - pad_top, " tip_top_rest=", at(ham_l, wt, phi0)[2],
        " window_top=", win_top, " bore_margin=", bore - (coil_r + wire_r + bow),
        " peg_diag=", 2 * peg_r, " spring_compression_full=", spring_l - (stem_bot0 - travel - at(us, ws, 0)[2]),
        " barrel_top=", barrel_top, " fit_verified=0 force_modelled=0 snap_solved=0 retention=none"));
}
buckling_spring(EMIT=true, FACETS=$fn);
