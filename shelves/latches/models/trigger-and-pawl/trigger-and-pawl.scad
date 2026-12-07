// L4-04 trigger and pawl (ratchet strap, caulk gun): frame, toothed rack, pawl with square axle, keyed trigger. mm.
// Load: the rack pulls -X; tooth 2's steep BETA back face bears on the pawl's matching nose face, the square axle
// carries it into the frame cheek's round bore. The contact normal's moment about the pivot seats the pawl (DERIVED).
// Geometry and defaults are web/model.js's derive() and pieces(), 2026-10. No library: polygon() and cube() only.
// The sawtooth is a ratchet form, not an involute; BOSL2 has no ratchet rack, so it is drawn as the page draws it.
// Departures, chosen here: the pawl's nose face sits CLR (normal) off the tooth face, not on it; the trigger is on the
// cheek side (-Y) so the axle stands up from one side of the pawl as it prints; the bought spring is drawn round.
// POSE 0-LIFT_END: the trigger turns the pawl to THETA_MAX, the nose cams the rack +X (CLR kept) until it clears the
// crest; LIFT_END-1: the released rack withdraws -X by SLIDE. Spring rate, release force and the click: not modelled.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (rack in its guides, nose face, axle in bore, trigger socket).
// Bought: a compression spring, OD 2.2, free length > 6.8, solid <= 2.3 (UNVERIFIED), drawn DRAW_CLR under its seats.
// Retainers are omitted as on the page: nothing locates the spring but its preload, nothing holds the trigger on.
// Assembly: pawl axle -Y through the cheek bore; rack into its channel along +X (the ramps lift the pawl); spring
// between the perch and the pawl top; trigger onto the square axle from -Y.
// Print (PETG), every part on a profile face so bores and the socket stand vertical: frame on its cheek (+y; the
// guide lip's underside is a 1.75 mm ledge), rack, trigger +y, pawl on its +Y face (-y). Watch elephant foot on teeth.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on each seated face
HL = 52;             // mm frame length (x)
HH = 32;             // mm frame tower height
WALL = 2.6;          // mm cheek, lip and tower wall
FLOOR_T = 3.2;       // mm frame floor
RW = 8;              // mm rack width (y)
RH = 3.5;            // mm rack base height under the gullets
RL = 80;             // mm rack length
TH = 5;              // mm tooth height
PITCH = 14;          // mm tooth pitch
N_TOOTH = 5;         // teeth on the rack
T0 = 8;              // mm first tooth's back face from the rack's -X end
ALPHA = 30;          // deg ramp face, from the rack's travel axis
BETA = 80;           // deg back (holding) face, from the travel axis; the pawl's nose face matches it
SEAT_TOOTH = 2;      // index of the tooth the pawl holds at rest
PX = 22;             // mm pivot x
PZ = 19;             // mm pivot z
P_DROP = 10.8;       // mm nose tip below the pivot
PAWL_W = 6;          // mm pawl plate width (y)
HUB = 3.2;           // mm pawl and trigger hub half-height
ARM = 10;            // mm pawl top length past the pivot
THROAT = 9;          // mm pawl underside knee, x from the pivot
HUB_FLOOR = 1.8;     // mm pawl underside below the pivot
NOSE = 1.4;          // mm nose flat length
SHAFT = 1.4;         // mm half side of the square axle
TRIGGER_T = 3;       // mm trigger thickness (y)
TRIGGER_L = 30;      // mm trigger length below the pivot
GRIP_W = 5;          // mm trigger finger end and frame grip width (x)
GRIP_L = 18;         // mm frame grip below the floor
SPRING_X = 5;        // mm spring axis past the pivot
SPRING_D = 2.2;      // mm spring envelope outside diameter (bought)
SPRING_TOP = 29;     // mm perch underside (spring's top seat)
PERCH_W = 4.2;       // mm perch width (x), chosen: spring OD + 2
LIFT_END = 0.55;     // POSE where the lift ends and the withdrawal starts
THETA_MAX = 32;      // deg pawl lift at full trigger
SLIDE = 14;          // mm rack withdrawal at POSE 1
FACETS = 48;         // facets per circle
PART = "all";        // frame | rack | pawl | trigger | spring | all | none
POSE = 0;            // 0 engaged and holding, LIFT_END pawl lifted clear, 1 rack withdrawn SLIDE
EPS = 0.01;          // mm cut overshoot

function tp_sum(v, i = 0) = i >= len(v) ? 0 : v[i] + tp_sum(v, i + 1);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module trigger_and_pawl(clr=CLR, draw_clr=DRAW_CLR, hl=HL, hh=HH, wall=WALL, floor_t=FLOOR_T, rw=RW, rh=RH, rl=RL,
        th=TH, pitch=PITCH, n_tooth=N_TOOTH, t0=T0, alpha=ALPHA, beta=BETA, seat_tooth=SEAT_TOOTH, px=PX, pz=PZ,
        p_drop=P_DROP, pawl_w=PAWL_W, hub=HUB, arm=ARM, throat=THROAT, hub_floor=HUB_FLOOR, nose=NOSE, shaft=SHAFT,
        trigger_t=TRIGGER_T, trigger_l=TRIGGER_L, grip_w=GRIP_W, grip_l=GRIP_L, spring_x=SPRING_X,
        spring_d=SPRING_D, spring_top=SPRING_TOP, perch_w=PERCH_W, lift_end=LIFT_END, theta_max=THETA_MAX,
        slide=SLIDE, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    cot = 1 / tan(beta);
    g = c / sin(beta);                                  // x offset that puts the nose face c (normal) off the tooth
    gullet = floor_t + c + rh;  crest = gullet + th;
    tooth = t0 + seat_tooth * pitch;                    // held back face's foot, rack frame
    tip = pz - p_drop;
    reach = tooth - g + (tip - gullet) * cot - px;      // nose tip, pivot frame
    top_x = tooth - g + th * cot - px;                  // nose face's top, at crest height
    R = sqrt(reach * reach + p_drop * p_drop);
    clear = asin((crest - pz) / R) + atan2(p_drop, reach);   // deg lift at which the tip reaches the crest
    clamp = function(x) max(0, min(1, x));
    theta = theta_max * clamp(POSE / lift_end);
    overlap_at = lift_end * clear / theta_max;
    click_at = 0;
    tip_at = function(a) [px + reach * cos(a) + p_drop * sin(a), pz + reach * sin(a) - p_drop * cos(a)];
    cam_at = function(a) let(t = tip_at(min(a, clear)), v = t[0] - (tooth + (t[1] - gullet) * cot) + g) v < 1e-9 ? 0 : v;
    cam = cam_at(theta);
    rack_x = cam - slide * clamp((POSE - lift_end) / (1 - lift_end));
    moment = top_x * cos(beta) + (crest - pz) * sin(beta);   // < 0: the tooth's push seats the pawl
    outer = rw / 2 + c + wall;                          // frame half width
    y_trig = -(outer + c);                              // trigger's inner (+Y) face
    y_axle = y_trig - trigger_t - c;                    // axle's -Y end
    bore = sqrt(2) * shaft + c;                         // round bore over the square axle's corners
    bore_d = bore / cos(180 / $fn);                     // drawn so its flats sit at `bore`
    sx = px + spring_x;
    low = floor_t + rh / 2;                             // guide lip and cheek-foot height
    left = px - hub - wall;  right = px + hub + wall;   // tower
    perch_y = spring_d / 2 + 1;                         // perch reaches past the spring, chosen
    base_z = function(x, a) pz + ((x - px) * sin(a) + hub) / cos(a);   // pawl top under x
    rot = function(p, a) [px + p[0] * cos(a) - p[1] * sin(a), pz + p[0] * sin(a) + p[1] * cos(a)];
    assert(POSE >= 0 && POSE <= 1);
    assert(moment < 0, "back face too shallow: the load lifts the pawl");
    assert(t0 + (n_tooth - 1) * pitch + pitch <= rl, "teeth run off the rack");
    assert(hub - shaft - c >= 1.2, "trigger socket wall under three 0.4 mm lines");

    pawl_pts = [[-hub, hub], [arm, hub], [top_x, crest - pz], [reach, -p_drop], [reach - nose, -p_drop],
        [throat, -hub_floor], [-hub, -hub_floor]];
    trig_pts = [[-hub, hub], [hub, hub], [hub, -arm], [grip_w, -trigger_l + grip_w], [grip_w, -trigger_l],
        [-hub, -trigger_l], [-hub, -arm]];
    cheek_pts = [[0, 0], [hl, 0], [hl, low], [right, low], [right, hh], [left, hh], [left, low], [0, low]];
    rack_pts = concat([[0, floor_t + c], [rl, floor_t + c], [rl, gullet]],
        [for (i = [n_tooth - 1:-1:0]) let(x = t0 + i * pitch) each concat(
            i == n_tooth - 1 && x + pitch < rl ? [[x + pitch, gullet]] : [],
            [[x + pitch - th / tan(alpha), crest], [x + th * cot, crest], [x, gullet]])],
        t0 > 0 ? [[0, gullet]] : []);
    area = function(p) abs(0.5 * tp_sum([for (i = [0:len(p) - 1]) let(a = p[i], b = p[(i + 1) % len(p)])
        a[0] * b[1] - b[0] * a[1]]));

    // An XZ section extruded over y0..y0+w.
    module xz(y0, w) translate([0, y0 + w, 0]) rotate([90, 0, 0]) linear_extrude(w) children();
    module spin(a) translate([px, 0, pz]) rotate([0, -a, 0]) children();

    module frame() union() {
        difference() {
            xz(-outer, wall) polygon(cheek_pts);
            translate([px, -outer - EPS, pz]) rotate([-90, 0, 0]) cylinder(d=2 * bore_d, h=wall + 2 * EPS);
        }
        translate([0, -outer, 0]) cube([hl, 2 * outer, floor_t]);                        // floor
        translate([0, outer - wall, 0]) cube([hl, wall, low]);                           // guide lip
        translate([hl - grip_w, -outer, -grip_l]) cube([grip_w, 2 * outer, grip_l + floor_t]);   // grip
        translate([sx - perch_w / 2, -outer, spring_top]) cube([perch_w, outer + perch_y, hh - spring_top]);
    }
    module rack() translate([rack_x, 0, 0]) xz(-rw / 2, rw) polygon(rack_pts);
    module pawl() spin(theta) union() {
        xz(-pawl_w / 2, pawl_w) polygon(pawl_pts);
        translate([-shaft, y_axle, -shaft]) cube([2 * shaft, -y_axle, 2 * shaft]);      // square axle
    }
    module trigger() spin(theta) difference() {
        xz(y_trig - trigger_t, trigger_t) polygon(trig_pts);
        translate([-shaft - c, y_trig - trigger_t - EPS, -shaft - c])
            cube([2 * (shaft + c), trigger_t + 2 * EPS, 2 * (shaft + c)]);
    }
    module spring() let(z0 = base_z(sx - spring_d / 2, theta) - 1) difference() {
        translate([sx, 0, z0]) cylinder(d=spring_d - 2 * draw_clr, h=spring_top - draw_clr - z0);
        spin(theta) translate([-50, -50, hub + draw_clr - 100]) cube(100);
    }
    if (PART == "frame" || PART == "all") frame();
    if (PART == "rack" || PART == "all") rack();
    if (PART == "pawl" || PART == "all") pawl();
    if (PART == "trigger" || PART == "all") trigger();
    if (PART == "spring" || PART == "all") spring();

    // Analytic volumes by hand: the frame's solids less their overlaps, the bore as its drawn polygon.
    ov_x = max(0, min(right, sx + perch_w / 2) - max(left, sx - perch_w / 2));
    v_bore = $fn / 2 * bore_d * bore_d * sin(360 / $fn) * wall;
    v_frame = area(cheek_pts) * wall - v_bore + hl * (2 * outer - wall) * floor_t + hl * wall * (low - floor_t)
        + grip_w * 2 * outer * grip_l + perch_w * (outer + perch_y) * (hh - spring_top) - ov_x * wall * (hh - spring_top);
    v_rack = area(rack_pts) * rw;
    v_pawl = area(pawl_pts) * pawl_w + 4 * shaft * shaft * (-y_axle - pawl_w / 2);
    v_trigger = (area(trig_pts) - 4 * (shaft + c) * (shaft + c)) * trigger_t;
    pawl_lo = min([for (p = concat(pawl_pts, [[-shaft, -shaft], [shaft, -shaft]])) rot(p, theta_max)[1]]);
    spring_rest = spring_top - base_z(sx, 0) - 2 * draw_clr;
    spring_lift = spring_top - base_z(sx + spring_d / 2, theta_max) - 2 * draw_clr;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"frame\",\"rack\",\"pawl\",\"trigger\",\"spring\"],",
        "\"bear\":[[\"frame\",\"rack\"],[\"pawl\",\"rack\"],[\"frame\",\"pawl\"],[\"trigger\",\"pawl\"],",
        "[\"frame\",\"spring\"],[\"pawl\",\"spring\"]],",
        "\"moves\":[\"rack\",\"pawl\",\"trigger\",\"spring\"],\"stays\":[\"frame\",\"pawl\",\"trigger\",\"spring\"],",
        "\"motion_windows\":{\"pawl_moves\":[0,", lift_end, "],\"pawl_stays\":[[", lift_end, ",1]],",
        "\"trigger_moves\":[0,", lift_end, "],\"trigger_stays\":[[", lift_end, ",1]],",
        "\"spring_moves\":[0,", lift_end, "],\"spring_stays\":[[", lift_end, ",1]]},",
        "\"print\":{\"frame\":\"+y\",\"rack\":\"+y\",\"pawl\":\"-y\",\"trigger\":\"+y\"},\"bought\":[\"spring\"],",
        "\"clr\":", c, ",\"analytic\":{\"frame\":", v_frame, ",\"rack\":", v_rack, ",\"pawl\":", v_pawl,
        ",\"trigger\":", v_trigger, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " engagement=", crest - tip, " gullet_z=", gullet,
        " crest_z=", crest, " nose_face_gap_normal=", c, " reach=", reach, " clear_deg=", clear,
        " theta_max_deg=", theta_max, " theta_deg=", theta, " overlap_at=", overlap_at, " click_at=", click_at,
        " false_click=", click_at > overlap_at ? 1 : 0, " rack_cam_max=", cam_at(theta_max), " cam_now=", cam,
        " rack_x=", rack_x, " slide=", slide, " seat_moment=", moment, " slips=", moment >= 0 ? 1 : 0,
        " pawl_over_crest_at_lift=", pawl_lo - crest, " bore_d=", 2 * bore, " socket=", 2 * (shaft + c),
        " spring_len_rest=", spring_rest, " spring_len_lift_min=", spring_lift,
        " fit_verified=0 force=unknown"));
}
trigger_and_pawl(EMIT=true);
