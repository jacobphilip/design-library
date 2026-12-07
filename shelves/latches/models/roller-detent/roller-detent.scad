// L5-13 roller detent, cupboard roller catch. SOLID-SPEC. mm. 2026-10-20. Printed housing and strike (with its door
// piece); two bought rollers and two bought springs. Load +X (door pull): the head's back taper spreads the rollers,
// which bear on the well walls (x) and the springs (z); a detent held by spring force, not a positive lock.
// No library. From web/model.js: head/neck half-widths 4.5/2, headL 10, back 4, flat 2, neckL 4 + lead 6 = stem 10,
// travel 18, rx 15, H 42, zM 21, wall 2.4, spring Ø5.6, door 3 x 14, gap 0.05; roller centre solved as the page does.
// Bought, CHOSEN: rollers ISO 2338 m6 Ø6 x 10 dowel pins (page Ø7 x 10: Ø7 is no standard size; 10 long kept); springs
// OD 5.6 x L0 14 x solid 6.5, 0.5 music wire (EN 10270-1), 13 coils, 11 active, ends ground (EN 13906-1).
// CHOSEN here: the page's cutaway (no +Y wall, strike 3.5 deep, rear rest bridge) would let a roller tip about its
// spring, so the strike is as deep as the rollers are long, the rollers rest on each other (no bridge), and the stem
// keeps the neck width to the door (page: tapers to 0). The housing's open +Y face seats on the cabinet shelf, which
// closes the wells (drawn as a bought board, DRAW_CLR off); fix it with screws or VHB tape, not drawn. MEASURED:
// nothing. CLR 0.20 UNVERIFIED (wells, passage, strike, door stop). Spring lengths and forces in DERIVED.
// Assembly: housing open face up; both rollers into the well slot, springs above/below them (compress by hand);
// shelf on the open face; strike in through the +X window, head first. POSE 0 held (door against the housing),
// POSE 1 door pulled +X by TRAVEL, rollers back together; overlap_at in DERIVED, click at 0 on closing.
// Print (PETG): housing and strike both "+y", the -y face on the bed: every wall rises, no ceilings. Watch elephant foot.
R = 3;              // mm roller radius, ISO 2338 m6 Ø6 (page r 3.5, Ø7: no standard size)
ROLL_L = 10;        // mm roller length, along y (page rollL 10), ISO 2338 m6 Ø6 x 10
HEAD_W = 4.5;       // mm head half-width (page headW)
NECK_W = 2;         // mm neck and stem half-width (page neckW)
HEAD_L = 10;        // mm head tip to neck start (page headL)
BACK = 4;           // mm tip (lead-in) ramp length (page back)
FLAT = 2;           // mm head flat (page flat)
STEM_L = 10;        // mm neck start to door face (page neckL + lead)
TRAVEL = 18;        // mm door pull at POSE 1 (page travel)
RX = 15;            // mm roller axis x (page rx)
H = 42;             // mm housing height, z (page H)
ZM = 21;            // mm strike midline z (page zM)
WALL = 2.4;         // mm housing wall (page wall)
SPRING_R = 2.8;     // mm spring envelope radius (page springR, OD 5.6)
SPRING_L0 = 14;     // mm spring free length (CHOSEN)
SPRING_WIRE = 0.5;  // mm spring wire, music wire EN 10270-1 (CHOSEN)
SPRING_N = 13;      // coils total, ends closed and ground; SPRING_N - 2 active
SPRING_G = 79000;   // N/mm^2 shear modulus, music wire (handbook)
DOOR_T = 3;         // mm door piece thickness, x (page doorT)
DOOR_H = 14;        // mm door piece height, z (page doorH)
PANEL_T = 18;       // mm cabinet shelf the housing seats on (chosen; any flat board)
GAP = 0.05;         // mm drawn contact gap, roller to strike and roller to roller (page gap)
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn off where it seats
PART = "all";       // housing | strike | roller_a | roller_b | spring_a | spring_b | panel | all | none
POSE = 0;           // 0 held, rollers on the back taper; 1 door pulled +X by TRAVEL, rollers returned
$fn = 48;

// Circle of radius r at x = q resting on segment a-b: the centre height (concave in t, so clamp the tangent point).
function rd_seg(q, r, a, b) = let(lo = max(min(a.x, b.x), q - r), hi = min(max(a.x, b.x), q + r))
    lo > hi ? -1e9 : let(m = (b.y - a.y) / (b.x - a.x), t = max(lo, min(hi, q + m * r / sqrt(1 + m * m))))
    a.y + m * (t - a.x) + sqrt(max(0, r * r - (t - q) * (t - q)));
function rd_z(q, r, prof, gap) = max(r + gap / 2,
    max([for (i = [1:len(prof) - 1]) rd_seg(q, r, prof[i - 1], prof[i])]) + gap);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module roller_detent(r=R, roll_l=ROLL_L, head_w=HEAD_W, neck_w=NECK_W, head_l=HEAD_L, back=BACK, flat=FLAT,
        stem_l=STEM_L, travel=TRAVEL, rx=RX, h=H, zm=ZM, wall=WALL, spring_r=SPRING_R, spring_l0=SPRING_L0,
        spring_wire=SPRING_WIRE, spring_n=SPRING_N, spring_g=SPRING_G, door_t=DOOR_T,
        door_h=DOOR_H, panel_t=PANEL_T, gap=GAP, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    prof = [[-head_l, 0], [-head_l + back, head_w], [-head_l + back + flat, head_w], [0, neck_w], [stem_l, neck_w]];
    shift = travel * POSE;
    zc = rd_z(-shift, r, prof, gap);                       // roller centre above/below the midline
    z_hold = rd_z(0, r, prof, gap);
    z_rest = r + gap / 2;                                  // rollers resting on each other
    z_max = r + head_w + gap;                              // riding the head flat
    overlap_at = max([for (s = [0:0.002:1]) if (rd_z(-travel * s, r, prof, gap) > z_rest + 0.01) s]);
    yb = -(roll_l + 2 * c);                                // cavity floor; the open face is y = 0
    d = wall - yb;                                         // housing depth, y
    y0 = yb + c; y1 = -c;                                  // roller and strike band
    ym = (y0 + y1) / 2;
    px0 = rx - head_l - c;                                 // passage end, CLR past the seated tip
    x0 = px0 - wall;
    xf = rx + stem_l - c;                                  // housing +X face; the door sits CLR off it
    wx0 = rx - r - c; wx1 = rx + r + c;                    // well slot
    pz = head_w + c;                                       // passage half-height
    top = h - wall;                                        // upper spring seat; lower is z = wall
    // Each spring's length at a roller centre height z, its solid length, rate (EN 13906-1) and forces.
    sp_len = function(z) top - draw_clr - (zm + z + r + gap);
    sp_solid = spring_n * spring_wire;  sp_dm = 2 * spring_r - spring_wire;
    sp_k = spring_g * pow(spring_wire, 4) / (8 * pow(sp_dm, 3) * (spring_n - 2));
    sp_f = function(z) sp_k * (spring_l0 - sp_len(z));
    sp_use = (spring_l0 - sp_len(z_max)) / (spring_l0 - sp_solid);
    assert(POSE >= 0 && POSE <= 1);
    assert(neck_w < head_w - 0.2, "no detent: neck at or above the head");
    assert(zm + z_max + r + 2 < top && zm - z_max - r - 2 > wall, "well too short for the spread and a spring");
    assert(spring_r < r + c, "spring wider than its well");
    assert(spring_l0 > sp_len(z_rest) && sp_use <= 0.85, "spring has no preload, or goes past 85 % of its travel");
    assert(travel > head_l + r, "travel leaves the rollers on the head");
    assert(door_h / 2 > pz, "door piece smaller than the window");

    module housing() difference() {
        translate([x0, -d, 0]) cube([xf - x0, d, h]);
        translate([wx0, yb, wall]) cube([wx1 - wx0, -yb + 0.01, h - 2 * wall]);      // well slot
        translate([px0, yb, zm - pz]) cube([xf - px0 + 0.01, -yb + 0.01, 2 * pz]);  // strike passage and window
    }
    module xz(ya, yz) translate([0, yz, 0]) rotate([90, 0, 0]) linear_extrude(yz - ya) children();
    module strike() translate([rx + shift, 0, zm]) xz(y0, y1) polygon(concat(prof,
        [[stem_l, door_h / 2], [stem_l + door_t, door_h / 2], [stem_l + door_t, -door_h / 2], [stem_l, -door_h / 2]],
        [for (i = [len(prof) - 1:-1:1]) [prof[i].x, -prof[i].y]]));
    module roller(sz) translate([rx, y0, zm + sz * zc]) rotate([-90, 0, 0]) cylinder(r=r, h=y1 - y0);
    module spring(sz) {                                    // roller side GAP off, seat side DRAW_CLR off
        za = sz > 0 ? zm + zc + r + gap : wall + draw_clr;
        zb = sz > 0 ? top - draw_clr : zm - zc - r - gap;
        translate([rx, ym, za]) cylinder(r=spring_r, h=zb - za, $fn=32);
    }
    module panel() translate([x0, draw_clr, 0]) cube([xf - x0, panel_t, h]);
    if (PART == "housing" || PART == "all") housing();
    if (PART == "strike" || PART == "all") strike();
    if (PART == "roller_a" || PART == "all") roller(1);
    if (PART == "roller_b" || PART == "all") roller(-1);
    if (PART == "spring_a" || PART == "all") spring(1);
    if (PART == "spring_b" || PART == "all") spring(-1);
    if (PART == "panel" || PART == "all") panel();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"strike\",\"roller_a\",\"roller_b\",\"spring_a\",",
        "\"spring_b\",\"panel\"],\"bear\":[[\"housing\",\"strike\"],[\"roller_a\",\"strike\"],[\"roller_b\",\"strike\"],",
        "[\"roller_a\",\"housing\"],[\"roller_b\",\"housing\"],[\"spring_a\",\"roller_a\"],[\"spring_b\",\"roller_b\"],",
        "[\"spring_a\",\"housing\"],[\"spring_b\",\"housing\"],[\"panel\",\"housing\"]],",
        "\"moves\":[\"strike\",\"roller_a\",\"roller_b\",\"spring_a\",\"spring_b\"],\"stays\":[\"housing\",\"panel\"],",
        "\"print\":{\"housing\":\"+y\",\"strike\":\"+y\"},",
        "\"bought\":[\"roller_a\",\"roller_b\",\"spring_a\",\"spring_b\",\"panel\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " roller_centre_held=", z_hold, " roller_centre_now=", zc,
        " roller_centre_rest=", z_rest, " roller_centre_max=", z_max, " spread_to_release=", z_max - z_hold,
        " detent_step=", head_w - neck_w, " shift=", shift, " overlap_at=", overlap_at, " click_at=0",
        " head_clear_at_1=", travel - head_l - r, " spring_len_held=", top - draw_clr - (zm + z_hold + r + gap),
        " spring_len_rest=", top - draw_clr - (zm + z_rest + r + gap),
        " spring_len_min=", sp_len(z_max), " spring_solid=", sp_solid, " spring_above_solid=", sp_len(z_max) - sp_solid,
        " spring_travel_used=", sp_use, " spring_rate_N_per_mm=", sp_k, " spring_force_rest_N=", sp_f(z_rest),
        " spring_force_held_N=", sp_f(z_hold), " spring_force_max_N=", sp_f(z_max), " housing=", xf - x0, "x", d, "x", h,
        " window=", 2 * pz, "x", -yb, " rollers=ISO2338-m6-", 2 * r, "x", roll_l, " fit_verified=0 force_modelled=0"));
}
roller_detent(EMIT=true);
