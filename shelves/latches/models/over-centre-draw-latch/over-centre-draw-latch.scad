// L4-02 over-centre draw latch (Pelican 1450 / Southco style), a working four-bar coupon. mm. 2026-10-20.
// Four mouldings: base (plate, pivot lug, closing stop, lid seat), handle, draw link with hook, lid with keeper bar.
// Load: lid lift +Z; the keeper bears on the hook's front inner wall, down the link (tension) into pin B, the
// handle, pin A and the lug; past dead centre the same load turns the handle onto the base's stop. The link's pull
// also has a -X part (seat_x_per_lift in DERIVED): FIX, the base's lid seat (the box rim the page assumes, its lid
// "translates vertically") takes it on the seat's +X face from a lip at the lid's +X end; the ears rest on its top.
// Geometry, kinematics and defaults are web/model.js derive()/pieces(), 2026-10. No library.
// Departures (CHOSEN, not on the page): the stack is lug | handle | link, each CLR apart, with the page's second
// lug dropped, because the closed link passes 1.2 mm from pivot A and a pin through both lugs would cross it;
// leaves are HT wide (page 4) for 1.4 mm round a Ø2.4 bore; the keeper ears straddle the link.
// Bought: ISO 8734 dowels Ø2 × 5 (A, pressed in the lug), Ø2 × 6 (B, in the link), running in the handle, single
// shear, drawn DRAW_CLR under. MEASURED: nothing. CLR 0.20 UNVERIFIED (hook, stop, seat, leaves, running bores).
// Assembly: press A through lug and handle, B through link and handle; set the lid on its seat, keeper in the hook.
// Print (PETG): base +z, lug bore a teardrop; handle, link on their sides (+y); lid upside down (-z), keeper a bridge.
// POSE 0 closed past centre; to 0.5 the handle turns through centre to 180°, the lid rises; to 0.85 the hook
// swings off the keeper; to 1 the handle folds open. Click and preload force are not modelled.
AX = 24;             // mm pivot A (handle on base), x
AZ = 16;             // mm pivot A, z
H_LEN = 14;          // mm handle, A to B
L_LEN = 40;          // mm draw link, B to the hook centre
KX = 46;             // mm keeper bar x
A0 = 220;            // deg handle angle closed (past folded centre, ~212° at these lengths)
A1 = 160;            // deg handle angle folded open at POSE 1
KR = 2.2;            // mm keeper bar radius
GRIP = 12;           // mm handle grip length from A
HW = 3;              // mm leaf thickness (y), handle and link
HT = 5.2;            // mm leaf width in its plane (CHOSEN; page 4)
WALL = 1.6;          // mm hook walls and keeper ears
SWING = 120;         // deg link angle once swung off the keeper
UNHOOK_AT = 0.5;     // POSE where the handle reaches 180° and the link starts to swing
FOLD_AT = 0.85;      // POSE where the swing ends and the handle folds
BASE_LEN = 66;       // mm base plate length (x), under the lid seat (page 46 had no seat)
BASE_W = 14;         // mm base plate width (y)
BASE_T = 3;          // mm base plate thickness
LUG_W = 9;           // mm lug width (x)
LUG_T = 2.4;         // mm lug thickness (y)
LUG_TOP = 5;         // mm lug top above pivot A
STOP_X0 = 4;         // mm stop start along the handle from A
STOP_LEN = 4;        // mm stop length along the handle
LID_T = 3;           // mm lid plate thickness
MOUNT_LEN = 14;      // mm lid plate length past the hook (x)
LIP_D = 5;           // mm lid lip below the ears, over the seat's +x face (CHOSEN; > the lid's 3.4 mm draw)
PIN_D = 2;           // mm pivot pin nominal diameter (ISO 8734 Ø2)
PIN_A_L = 5;         // mm pin A length
PIN_B_L = 6;         // mm pin B length
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
FACETS = 48;         // facets per circle
PART = "all";        // base | handle | link | lid | pin_a | pin_b | all | none
POSE = 0;            // 0 closed past centre; 0.5 at 180°, lid drawn up; 0.85 hook off; 1 handle folded

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module over_centre_draw_latch(ax=AX, az=AZ, h_len=H_LEN, l_len=L_LEN, kx=KX, a0=A0, a1=A1, kr=KR, grip=GRIP,
        hw=HW, ht=HT, wall=WALL, swing=SWING, unhook_at=UNHOOK_AT, fold_at=FOLD_AT, base_len=BASE_LEN,
        base_w=BASE_W, base_t=BASE_T, lug_w=LUG_W, lug_t=LUG_T, lug_top=LUG_TOP, stop_x0=STOP_X0,
        stop_len=STOP_LEN, lid_t=LID_T, mount_len=MOUNT_LEN, lip_d=LIP_D, pin_d=PIN_D, pin_a_l=PIN_A_L, pin_b_l=PIN_B_L,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    r = kr + c;  t = wall;  h = ht / 2;  pr = pin_d / 2;
    // The page's derive(): B on the handle, the hook centre C held on the keeper's vertical line x = kx.
    function seated(th) = let(bx = ax + h_len * cos(th), bz = az + h_len * sin(th), dx = kx - bx,
        m = l_len * l_len - dx * dx, cz = bz + sqrt(max(0, m)))
        [bx, bz, cz, (kx - ax) * (bz - az) - (cz - az) * (bx - ax), m > 0, atan2(cz - bz, dx)];
    rel = seated(180);  cl = seated(a0);
    function pose(s) = let(first = s <= unhook_at, last = s > fold_at,
        th = first ? a0 + (180 - a0) * s / unhook_at : last ? 180 + (a1 - 180) * (s - fold_at) / (1 - fold_at) : 180,
        n = seated(th), u = max(0, min(1, (s - unhook_at) / (fold_at - unhook_at))),
        phi = first ? n[5] : rel[5] + u * (swing - rel[5]),
        cx = n[0] + l_len * cos(phi), cz = n[1] + l_len * sin(phi), kz = first ? n[2] : rel[2],
        qz = -(kx - cx) * sin(phi) + (kz - cz) * cos(phi))
        [th, phi, n[0], n[1], cx, cz, kz, -r - qz - kr];
    function bisect(lo, hi, i) = i == 0 ? hi : let(mid = (lo + hi) / 2)
        pose(mid)[7] < 0 ? bisect(mid, hi, i - 1) : bisect(lo, mid, i - 1);
    centre = 180 + acos((kx - ax) / (l_len - h_len));                   // folded dead centre, B-A-C collinear
    click_at = a0 >= centre ? unhook_at * (a0 - centre) / (a0 - 180) : -1;
    overlap_at = bisect(unhook_at, fold_at, 32);
    past = -cl[3] / sqrt(pow(kx - ax, 2) + pow(cl[2] - az, 2));         // mm, B past the line A-C, closed
    p = pose(POSE);  th = p[0];  phi = p[1];  kz0 = cl[2];  lift = p[6] - kz0;
    // y stack: lug | handle | link, each c apart; the keeper ears straddle the link.
    y_lug = hw / 2 + c;  y_lug1 = y_lug + lug_t;
    y_link = -hw / 2 - c - hw;
    y_ear0 = y_link - c - t;  y_ear1 = y_link + hw + c + t;             // ear outer faces
    lid_z = kz0 + r + t + c;  mount_x = kx + r + t + c;
    ux = cos(a0);  uz = sin(a0);  nx = -sin(a0);  nz = cos(a0);        // handle axis and stop-side normal, closed
    p1 = [ax + stop_x0 * ux + (h + c) * nx, az + stop_x0 * uz + (h + c) * nz];
    p2 = [ax + (stop_x0 + stop_len) * ux + (h + c) * nx, az + (stop_x0 + stop_len) * uz + (h + c) * nz];
    lx1 = ax + lug_w / 2;
    // Lid seat: the ears' bottoms sit CLR over its top; the lip's -x face sits CLR off its +x face.
    ear_bot = kz0 - kr - t;  x_e = mount_x + mount_len;
    seat_x0 = mount_x;  seat_x1 = x_e - t - c;  seat_top = ear_bot - c;
    seat_x_per_lift = (kx - cl[0]) / (cl[2] - cl[1]);                      // -X push on the seat per unit lift
    assert(POSE >= 0 && POSE <= 1);
    assert(cl[4] && past > 0.05, "closed at or before dead centre: lid lift pops it open");
    assert(click_at >= 0 && click_at < overlap_at, "false click: the hook clears before centre");
    assert(az + h_len * sin(a0) - h > base_t, "handle eye B below the base top, closed");
    assert(p1[0] < lx1 && p2[0] < p1[0], "stop does not sit on the lug");
    assert(pin_a_l <= y_lug1 + hw / 2 - draw_clr, "pin A reaches the link's plane");
    assert(pin_a_l >= lug_t + hw / 2, "pin A too short to run in the handle");
    assert(pin_b_l <= hw / 2 - y_link - 2 * draw_clr && pin_b_l >= hw + c + hw / 2, "pin B length");
    assert(lip_d > rel[2] - kz0 + 1, "lid lip leaves the seat at full draw");
    assert(base_len >= x_e + 1 && seat_x1 - seat_x0 >= 5, "base plate short of the lid seat, or seat too thin");

    module xz(w, y0) translate([0, y0 + w, 0]) rotate([90, 0, 0]) linear_extrude(w) children();   // y0..y0+w
    module tear(rr) union() { circle(rr); polygon([[0, 0], [rr / sqrt(2), rr / sqrt(2)], [0, rr * sqrt(2)], [-rr / sqrt(2), rr / sqrt(2)]]); }
    module bar(len) hull() { circle(h); translate([len, 0]) circle(h); }

    module base() difference() {
        union() {
            translate([0, -base_w / 2, 0]) cube([base_len, base_w, base_t]);
            xz(lug_t, y_lug) translate([ax - lug_w / 2, 0]) square([lug_w, az + lug_top]);
            xz(y_lug1 + hw / 2, -hw / 2) polygon([p2, p1, [lx1, p1[1]], [lx1, 0], [p2[0], 0]]);   // closing stop
            translate([seat_x0, y_ear0, base_t - 0.01]) cube([seat_x1 - seat_x0, y_ear1 - y_ear0, seat_top - base_t + 0.01]);
        }
        xz(lug_t + 0.02, y_lug - 0.01) translate([ax, az]) tear(pr);                             // pin A, press
    }
    module handle() translate([ax, 0, az]) rotate([0, -th, 0]) xz(hw, -hw / 2) difference() {
        union() { bar(h_len); translate([-h, -grip]) square([2 * h, grip]); }
        circle(pr + c);  translate([h_len, 0]) circle(pr + c);                                     // running bores
    }
    module link() translate([p[2], 0, p[3]]) rotate([0, -phi, 0]) xz(hw, y_link) difference() {
        union() {
            hull() { circle(h); translate([l_len - r - t / 2 - 0.01, -h]) square([0.01, 2 * h]); }
            polygon([[l_len - r - t, 0], [l_len - r, 0], [l_len - r, r], [l_len + r, r], [l_len + r, -r],
                [l_len + r + t, -r], [l_len + r + t, r + t], [l_len - r - t, r + t]]);              // the hook
        }
        circle(pr);                                                                                // pin B, press
    }
    module lid() translate([0, 0, lift]) union() {
        translate([mount_x, y_ear0, lid_z]) cube([mount_len, y_ear1 - y_ear0, lid_t]);
        for (y0 = [y_ear0, y_ear1 - t]) translate([kx - kr - t, y0, kz0 - kr - t])
            cube([mount_x + mount_len - (kx - kr - t), t, lid_z + lid_t - (kz0 - kr - t)]);
        translate([kx, y_ear1, kz0]) rotate([90, 0, 0]) cylinder(r=kr, h=y_ear1 - y_ear0);         // keeper bar
        translate([x_e - t, y_ear0, ear_bot - lip_d]) cube([t, y_ear1 - y_ear0, lid_z + lid_t - (ear_bot - lip_d)]); // lip
    }
    module pin_a() translate([ax, y_lug1 - draw_clr, az]) rotate([90, 0, 0]) cylinder(r=pr - draw_clr, h=pin_a_l);
    module pin_b() translate([p[2], y_link + draw_clr, p[3]]) rotate([-90, 0, 0]) cylinder(r=pr - draw_clr, h=pin_b_l);

    if (PART == "base" || PART == "all") base();
    if (PART == "handle" || PART == "all") handle();
    if (PART == "link" || PART == "all") link();
    if (PART == "lid" || PART == "all") lid();
    if (PART == "pin_a" || PART == "all") pin_a();
    if (PART == "pin_b" || PART == "all") pin_b();

    v_pin = 0.5 * FACETS * pow(pr - draw_clr, 2) * sin(360 / FACETS);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"base\",\"handle\",\"link\",\"lid\",\"pin_a\",\"pin_b\"],",
        "\"bear\":[[\"handle\",\"base\"],[\"link\",\"lid\"],[\"lid\",\"base\"],[\"handle\",\"link\"],[\"base\",\"pin_a\"],",
        "[\"handle\",\"pin_a\"],[\"handle\",\"pin_b\"],[\"link\",\"pin_b\"]],",
        "\"moves\":[\"handle\",\"link\",\"lid\",\"pin_b\"],\"stays\":[\"base\",\"pin_a\",\"lid\"],",
        "\"motion_windows\":{\"lid_moves\":[0,", unhook_at, "],\"lid_stays\":[[", unhook_at, ",1]]},",
        "\"print\":{\"base\":\"+z\",\"handle\":\"+y\",\"link\":\"+y\",\"lid\":\"-z\"},",
        "\"bought\":[\"pin_a\",\"pin_b\"],\"clr\":", c,
        ",\"analytic\":{\"pin_a\":", v_pin * pin_a_l, ",\"pin_b\":", v_pin * pin_b_l, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " past_centre_closed=", past, " centre_deg=", centre,
        " click_at=", click_at, " overlap_at=", overlap_at, " lid_draw=", rel[2] - kz0,
        " closed_phi_deg=", cl[5], " theta_deg=", th, " phi_deg=", phi, " lid_lift_now=", lift,
        " hook_gap_now=", p[7], " keeper_z_closed=", kz0, " pocket=", 2 * r, " pin_bore_press=", pin_d,
        " pin_bore_running=", pin_d + 2 * c, " seat_top=", seat_top, " seat_x=", [seat_x0, seat_x1],
        " seat_x_per_lift=", seat_x_per_lift, " lip_over_seat_at_full_draw=", lip_d - (rel[2] - kz0), " fit_verified=0 force=unknown preload=unmodelled"));
}
over_centre_draw_latch(EMIT=true);
