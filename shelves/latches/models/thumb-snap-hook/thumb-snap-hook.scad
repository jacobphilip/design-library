// L4-20 thumb snap-hook, swivel lanyard (key or bag hook, NO rating), a working coupon. mm. 2026-10-21.
// Five mouldings: hook body, thumb lever (radial slot, spring peg), sliding gate (drive pin), D-ring, swivel eye.
// Load: the ring pulled +X out of the throat bears on the gate's inner face; the gate's foot bears on the nose
// lip's inner face and its top in the guide channel (shoulder and guide wall). The spring only shuts the gate.
// Geometry and defaults are web/model.js derive()/pieces(), 2026-10. No library: cube/cylinder/polygon only.
// CHOSEN, not on the page: a real D-ring looped round the bight (the page draws a coplanar half ring); a nose
// LIP the gate foot sits behind; gate as deep as the body so the lever holds it down; the spring's coil sits in
// a pocket in the body top, fixed leg in a groove at FIX_DEG, moving leg pushed by a peg under the lever (the
// page's stop was on the wrong side of the fixed leg); slot starts at SLOT0 = 12 (page 5) to clear that peg.
// Bought: two ISO 2341-A pins Ø3 × 10 (head Ø5 × 1), pressed in the body, heads keep lever and eye. Torsion
// spring (DIN 2088, music wire EN 10270-1 SH): OD 6.8, wire 0.5, 5.5 coils, body 3.3, legs 10 at 90° free, in a
// 3.55 pocket. CHANGED 2026-10-21 from 1.4 wire × 2 (0.4 turn, ~37 GPa, can't exist); see spring_* in DERIVED.
// MEASURED: nothing; CLR 0.20 per face UNVERIFIED. Print (PETG): body, gate and swivel flat (+z): every bore and pocket stands vertical, the gate pin grows up.
// Lever upside down (-z), its top on the bed, the peg up. D-ring on its side (+x), flat as a D. Watch elephant
// foot on the lever's top (pin head runs on it) and the gate's 1.6 mm drive pin.
// POSE 0 shut (CLICK, gate foot on the nose at 0); 1 the thumb pad pressed TH_MAX, gate lifted, mouth open.
T = 8;               // mm hook body thickness (z)
RO = 20;             // mm bight outer radius
RI = 14;             // mm bight inner radius
BEND_Y = -8;         // mm bight centre (y)
NOSE_Y = -4;         // mm nose top, where the gate foot lands
SHOULDER_Y = 17;     // mm shoulder underside, top of the throat
SHOULDER_TOP = 29;   // mm top of the gate guide
NECK_Y = 35;         // mm top of the neck
BACK_T = 2;          // mm guide back plate under the gate
GUIDE_WALL = 3;      // mm outer guide wall
GATE_X = 14;         // mm gate inner face (x)
GATE_W = 4;          // mm gate width (x)
GATE_L = 32;         // mm gate length (y)
PX = -15;            // mm lever pivot x
PY = 22;             // mm lever pivot y
PIN_R = 1.6;         // mm gate drive pin radius (printed)
HUB_R = 4;           // mm lever hub radius
TH_MAX = 35;         // deg lever throw at POSE 1
SLOT_THROW = 40;     // deg throw the slot length allows
PAD_L = 14;          // mm thumb pad reach behind the pivot
PAD_W = 10;          // mm thumb pad width
PAD_T = 3.2;         // mm lever thickness
RAIL = 2.4;          // mm rail beside the slot
SLOT0 = 12;          // mm slot start from the pivot (CHOSEN, page 5)
LIP = 2;             // mm nose lip beside the gate foot (CHOSEN)
RING_T = 3.2;        // mm D-ring thickness (x)
RING_WALL = 3;       // mm D-ring wall
RING_PLAY = 2;       // mm D-ring opening over the bight section, across (CHOSEN)
SPRING_OD = 6.8;     // mm torsion spring coil outside diameter (bought)
SPRING_ID = 5.8;     // mm torsion spring coil inside diameter (wire 0.5)
SPRING_L = 3.3;      // mm coil body length, close wound: (SPRING_N + 1) x wire
SPRING_N = 5.5;      // body coils (CHOSEN)
SPRING_FREE = 90;    // deg free angle between the legs: FIX_DEG + 15 preload (CHOSEN)
SPRING_E = 207000;   // MPa music wire modulus
LEG = 10;            // mm spring leg length from the axis
FIX_DEG = 75;        // deg fixed leg direction (CHOSEN)
PEG_R = 1.2;         // mm lever peg radius (CHOSEN)
PEG_X = 7;           // mm lever peg distance along the moving leg (CHOSEN)
EYE_R = 8;           // mm swivel eye outer radius
EYE_WALL = 3;        // mm swivel eye wall
EYE_X = -4;          // mm swivel eye centre x
EYE_Y = 43;          // mm swivel eye centre y
EYE_T = 3.2;         // mm swivel eye thickness
RIVET_Y = 30;        // mm swivel axis y (at EYE_X)
LUG_W = 6;           // mm swivel lug width
PIN_D = 3;           // mm pin diameter, ISO 2341-A (page 3.2 and 3.6; nearest standard)
PIN_HEAD_D = 5;      // mm ISO 2341-A head diameter for d 3
PIN_HEAD_K = 1;      // mm ISO 2341-A head height for d 3
PIVOT_PIN_L = 10;    // mm lever pivot pin length under the head
SWIVEL_PIN_L = 10;   // mm swivel pin length under the head
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
FACETS = 48;         // facets per circle
PART = "all";        // body | lever | gate | ring | swivel | spring | pivot_pin | swivel_pin | all | none
POSE = 0;            // 0 shut; 1 pad pressed TH_MAX, gate up

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module thumb_snap_hook(t=T, ro=RO, ri=RI, bend_y=BEND_Y, nose_y=NOSE_Y, shoulder_y=SHOULDER_Y,
        shoulder_top=SHOULDER_TOP, neck_y=NECK_Y, back_t=BACK_T, guide_wall=GUIDE_WALL, gate_x=GATE_X,
        gate_w=GATE_W, gate_l=GATE_L, px=PX, py=PY, pin_r=PIN_R, hub_r=HUB_R, th_max=TH_MAX,
        slot_throw=SLOT_THROW, pad_l=PAD_L, pad_w=PAD_W, pad_t=PAD_T, rail=RAIL, slot0=SLOT0, lip=LIP,
        ring_t=RING_T, ring_wall=RING_WALL, ring_play=RING_PLAY, spring_od=SPRING_OD, spring_id=SPRING_ID,
        spring_l=SPRING_L, spring_n=SPRING_N, spring_free=SPRING_FREE, spring_e=SPRING_E, leg=LEG, fix_deg=FIX_DEG, peg_r=PEG_R, peg_x=PEG_X, eye_r=EYE_R, eye_wall=EYE_WALL,
        eye_x=EYE_X, eye_y=EYE_Y, eye_t=EYE_T, rivet_y=RIVET_Y, lug_w=LUG_W, pin_d=PIN_D, head_d=PIN_HEAD_D,
        head_k=PIN_HEAD_K, pivot_pin_l=PIVOT_PIN_L, swivel_pin_l=SWIVEL_PIN_L, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    th = th_max * POSE;
    pin_x = gate_x + gate_w / 2;  L = pin_x - px;                         // drive pin x, its arm from the pivot
    slide = L * tan(th);  slide_max = L * tan(th_max);                    // gate lift now and at full throw
    need = lip + ring_t + c;                                              // lift that clears the ring over the lip
    overlap_at = atan(need / L) / th_max;
    mouth = c + slide - lip;                                              // clear gap, lip top to gate foot
    gate_y0 = nose_y + c;  gate_z = back_t + c;                           // gate foot and underside at rest
    lever_z = t + c;  lever_top = lever_z + pad_t;
    slot_half = pin_r + c;  arm_half = slot_half + rail;
    slot_end = L / cos(slot_throw) + pin_r + c;  e = slot_end + rail;
    w = (spring_od - spring_id) / 2;  sr = spring_od / 2;  si = spring_id / 2;   // spring wire, coil radii
    coil_top = t - c;  coil_z = coil_top - spring_l;  floor_z = coil_z - draw_clr; // coil in its pocket
    peg_y = -(w / 2 + draw_clr + peg_r);  peg_bot = coil_top - w;          // peg behind the moving leg
    pr = pin_d / 2;
    s_d = (spring_od + spring_id) / 2;  s_k = spring_e * pow(w, 4) / (64 * s_d * spring_n) * PI / 180; // N·mm/deg
    s_pre = spring_free - fix_deg;  s_max = s_pre + th_max;               // leg deflection at rest, at full throw
    s_sig = 32 * s_k * s_max / (PI * pow(w, 3));                          // MPa bending stress at full throw
    head_z = lever_top + c;                                               // pivot pin head underside
    eye_z0 = -c - eye_t;  sw_head = eye_z0 - c;                           // swivel underside, its pin head top
    y_b = bend_y - sqrt(ri * ri - ring_t * ring_t / 4) + c;               // D-ring bar underside, over the bight
    open_z = t + 2 * c + ring_play;  d_s = ro - ri + c;                   // D-ring opening: width, straight depth
    sweep_n = 8;
    assert(POSE >= 0 && POSE <= 1);
    assert(overlap_at < 1, "the throw never lifts the gate clear of the ring");
    assert(gate_y0 + slide_max < shoulder_top - 5, "the gate leaves its guide at full throw");
    assert(L / cos(th_max) + pin_r + c <= slot_end, "the slot is shorter than the pin's travel");
    assert(peg_x + peg_r + c <= slot0, "the spring peg runs into the slot");
    assert(head_z - pivot_pin_l > 0 && sw_head + swivel_pin_l < t, "a pin pokes out of the body");
    assert(fix_deg - th_max > 2 * atan((w / 2 + c) / sr), "the moving leg sweeps into the fixed leg");
    assert(s_pre >= 15, "the spring has under 15 deg of preload at rest");
    assert(abs(spring_l - (spring_n + 1) * w) < 0.05, "coil body is not (coils + 1) x wire");
    assert(s_sig < 1000, "spring stress over ~half of music wire's tensile strength");

    function arc(r, cx, cy, a0, a1, n=96) = [for (i = [0:n]) [cx + r * cos(a0 + (a1 - a0) * i / n),
        cy + r * sin(a0 + (a1 - a0) * i / n)]];
    body_pts = concat([[ro, nose_y + lip]], arc(ro, 0, bend_y, 0, -180),
        [[-ro, py], [-ro + guide_wall, shoulder_top], [-ri, neck_y], [eye_x + lug_w, neck_y],
         [gate_x - c, shoulder_top], [gate_x - c, shoulder_y], [-ri, shoulder_y]],
        arc(ri, 0, bend_y, 180, 360), [[ri, nose_y], [gate_x + gate_w + c, nose_y],
        [gate_x + gate_w + c, nose_y + lip]]);
    lever_pts = [[-pad_l, -pad_w / 2 + rail], [-pad_l + rail, -pad_w / 2], [-hub_r, -pad_w / 2], [0, -arm_half],
        [e - rail, -arm_half], [e, -arm_half + rail], [e, arm_half - rail], [e - rail, arm_half], [0, arm_half],
        [-hub_r, pad_w / 2], [-pad_l + rail, pad_w / 2], [-pad_l, pad_w / 2 - rail]];

    module leg_slot() translate([0, -(w / 2 + c)]) square([leg + c, w + 2 * c]);
    module peg_hole() translate([peg_x, peg_y]) circle(peg_r + c);
    module body() difference() {
        union() {
            linear_extrude(t) polygon(body_pts);
            translate([gate_x - c - 1, shoulder_y, 0])                                    // guide back plate
                cube([gate_w + 2 * c + guide_wall + 1, shoulder_top - shoulder_y, back_t]);
            translate([gate_x + gate_w + c, shoulder_y, 0]) cube([guide_wall, shoulder_top - shoulder_y, t]);
        }
        for (p = [[px, py], [eye_x, rivet_y]]) translate([p[0], p[1], -1]) cylinder(r=pr, h=t + 2);  // press
        translate([px, py, floor_z]) linear_extrude(t - floor_z + 1) union() {           // spring pocket
            circle(sr + c);
            rotate(fix_deg) leg_slot();
            for (i = [0:sweep_n - 1]) {
                hull() { rotate(th_max * i / sweep_n) leg_slot(); rotate(th_max * (i + 1) / sweep_n) leg_slot(); }
                hull() { rotate(th_max * i / sweep_n) peg_hole(); rotate(th_max * (i + 1) / sweep_n) peg_hole(); }
            }
        }
    }
    module lever() translate([px, py, 0]) rotate(th) union() {
        translate([0, 0, lever_z]) linear_extrude(pad_t) difference() {
            polygon(lever_pts);
            circle(pr + c);
            translate([slot0, -slot_half]) square([slot_end - slot0, 2 * slot_half]);
        }
        translate([peg_x, peg_y, peg_bot]) cylinder(r=peg_r, h=lever_z - peg_bot + 0.5);
    }
    module gate() translate([0, slide, 0]) union() {
        translate([gate_x, gate_y0, gate_z]) cube([gate_w, gate_l, t - gate_z]);
        translate([pin_x, py, t - 1]) cylinder(r=pin_r, h=lever_top - t + 1);
    }
    // The D drawn in (u, y) with u = -z; rotate([0, 90, 0]) takes (u, y, w) to (w, y, -u).
    module ring() rotate([0, 90, 0]) translate([0, 0, -ring_t / 2]) linear_extrude(ring_t) difference() {
        offset(r=ring_wall) d_shape();
        d_shape();
    }
    module d_shape() translate([-t / 2, y_b - d_s]) union() {
        translate([-open_z / 2, 0]) square([open_z, d_s]);
        circle(open_z / 2);
    }
    module swivel() translate([0, 0, eye_z0]) linear_extrude(eye_t) difference() {
        union() {
            translate([eye_x, eye_y]) circle(eye_r);
            translate([eye_x - lug_w / 2, rivet_y]) square([lug_w, eye_y - eye_r + eye_wall - rivet_y]);
            translate([eye_x, rivet_y]) circle(lug_w / 2);
        }
        translate([eye_x, eye_y]) circle(eye_r - eye_wall);
        translate([eye_x, rivet_y]) circle(pr + c);
    }
    module spring() translate([px, py, 0]) union() {
        translate([0, 0, coil_z]) difference() {
            cylinder(r=sr, h=spring_l);
            translate([0, 0, -1]) cylinder(r=si, h=spring_l + 2);
        }
        rotate(fix_deg) translate([sr - w / 2, -w / 2, coil_z]) cube([leg - sr + w / 2, w, w]);    // fixed leg
        rotate(th) translate([sr - w / 2, -w / 2, coil_top - w]) cube([leg - sr + w / 2, w, w]);   // moving leg
    }
    module headed_pin(z_head, l, down) union() {                     // ISO 2341-A envelope, head at z_head
        translate([0, 0, down ? z_head : z_head - head_k]) cylinder(d=head_d, h=head_k);
        translate([0, 0, down ? z_head - l : z_head - 0.5]) cylinder(r=pr - draw_clr, h=l + 0.5);
    }
    module pivot_pin() translate([px, py, 0]) headed_pin(head_z, pivot_pin_l, true);
    module swivel_pin() translate([eye_x, rivet_y, 0]) headed_pin(sw_head, swivel_pin_l, false);

    if (PART == "body" || PART == "all") body();
    if (PART == "lever" || PART == "all") lever();
    if (PART == "gate" || PART == "all") gate();
    if (PART == "ring" || PART == "all") ring();
    if (PART == "swivel" || PART == "all") swivel();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "pivot_pin" || PART == "all") pivot_pin();
    if (PART == "swivel_pin" || PART == "all") swivel_pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lever\",\"gate\",\"ring\",\"swivel\",\"spring\",",
        "\"pivot_pin\",\"swivel_pin\"],",
        "\"bear\":[[\"gate\",\"body\"],[\"ring\",\"body\"],[\"lever\",\"gate\"],[\"lever\",\"pivot_pin\"],",
        "[\"body\",\"pivot_pin\"],[\"body\",\"spring\"],[\"lever\",\"spring\"],[\"swivel\",\"body\"],",
        "[\"swivel\",\"swivel_pin\"],[\"body\",\"swivel_pin\"]],",
        "\"moves\":[\"lever\",\"gate\",\"spring\"],",
        "\"stays\":[\"body\",\"ring\",\"swivel\",\"pivot_pin\",\"swivel_pin\"],",
        "\"print\":{\"body\":\"+z\",\"lever\":\"-z\",\"gate\":\"+z\",\"ring\":\"+x\",\"swivel\":\"+z\"},",
        "\"bought\":[\"spring\",\"pivot_pin\",\"swivel_pin\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " theta_deg=", th, " gate_lift=", slide,
        " gate_lift_max=", slide_max, " mouth=", mouth, " ring_needs=", ring_t + 2 * c,
        " lift_needed=", need, " overlap_at=", overlap_at, " click_at=0 gate_lip_engagement=", lip - c,
        " gate_in_guide_at_max=", shoulder_top - (gate_y0 + slide_max),
        " pin_in_slot=", L / cos(th), " slot=[", slot0, ",", slot_end, "] spring_wind_deg=", th,
        " spring_wire=", w, " spring_coils=", spring_n, " spring_mean_d=", s_d,
        " spring_rate_Nmm_per_deg=", s_k, " spring_preload_deg=", s_pre, " spring_torque_rest_Nmm=", s_k * s_pre,
        " spring_torque_max_Nmm=", s_k * s_max, " spring_stress_max_MPa=", s_sig,
        " spring_pocket_depth=", t - floor_z, " ring_opening=", open_z, "x", d_s + open_z / 2,
        " pivot_pin_press=", floor_z - (head_z - pivot_pin_l), " swivel_pin_press=", sw_head + swivel_pin_l,
        " fit_verified=0 rating=none"));
}
thumb_snap_hook(EMIT=true);
