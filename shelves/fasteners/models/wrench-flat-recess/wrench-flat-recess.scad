// F4-22 wrench-flat recess. mm. 2026-10-19. ISO 4032 M6 nut seated in a printed recess.
// Load: torque about Z. The nut bears on the recess floor and threads the M6 stud that rises
// through it. The walls carry no load; they clear a 10 mm open-end wrench from +X that swings.
// No library: polygon() and cylinder() only. Proportions and the service stroke are web/model.js.
// The page sections the host on y=0. Chosen: the -Y channel wall is restored at the page's
// back-wall thickness, 9.5 mm, so Y0 = X0. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Kept from the page: floor 4, depth 8, recess dia 29, channel 29 wide, swing 45 deg, wall
// 7.5 mm off that ray, hole 0.25 radial, wrench 0.5 above the floor, straight head dia 22 x 5,
// jaw 10.4, handle 8 wide to 40 mm. Nut thickness is the page's 5 mm (ISO 4032 midpoint).
// Bought envelopes, no threads. The nut is DRAW_CLR short of the floor it seats on. POSE 0 is
// the page's start: nut seated, wrench parked; then it slides in, swings 30 deg, and lifts 20 mm.
// Print PETG, floor on the bed (+z), recess open upward. The walls are vertical.
CLR = 0.20;        // mm per face, UNVERIFIED: jaw over the flats, nut bore over the stud, jaw throat past the corner
DRAW_CLR = 0.05;   // mm a bought face that seats face-on-face is drawn under nominal
HOLE_C = 0.25;     // mm radial, M6 stud through the floor (the page's hole_c)
AF = 10;           // mm ISO 4032 M6 across flats
NUT_T = 5;         // mm ISO 4032 M6 thickness, the page's midpoint (table max is 5.2)
STUD_R = 3;        // mm M6 stud radius, plain envelope
STUD_UP = 4;       // mm the stud stands proud of the nut's top face
REC_R = 14.5;      // mm recess radius; the entry channel is 2*REC_R wide (dia 29)
WALL_OFF = 7.5;    // mm swing wall off the swing ray (handle half-width 4 + 3.5)
SWING = 45;        // deg the recess is cut to; its wall is parallel to this ray
SWEEP = 30;        // deg the wrench swings (one flip of a 15 deg head; the drawn head is straight)
FLOOR = 4;         // mm recess floor under the nut
DEPTH = 8;         // mm recess depth above the floor
X0 = -24;          // mm host -X face; back wall is -X0 - REC_R = 9.5
X1 = 44;           // mm host +X face; the channel opens here
Y1 = 36;           // mm host +Y face, where the page's swing wall runs out
HEAD_R = 11;       // mm wrench head radius (dia 22; the page's 1.1*AF)
HANDLE_W = 8;      // mm wrench handle width (the page's 0.8*AF)
TH = 5;            // mm wrench thickness (the page's 0.5*AF)
HAND_L = 40;       // mm handle drawn from the nut axis (a real handle is longer; clearance grows with it)
W_LIFT = 0.5;      // mm the wrench sits above the recess floor
PARK = 60;         // mm the wrench is parked past the nut at POSE 0
TRAVEL = 20;       // mm the nut and wrench lift once the swing is done
IN0 = 0.30;        // POSE the slide-in starts
IN1 = 0.60;        // POSE the jaw is home and the swing starts
SW1 = 0.80;        // POSE the swing ends and the lift starts
SEG = 32;          // segments on the recess semicircle and on each wrench-head arc
EPS = 0.01;        // mm boolean overshoot
PART = "all";      // host | nut | wrench | stud | all | none
POSE = 0;          // 0 nut seated, wrench parked; IN0-IN1 slide in; IN1-SW1 swing; SW1-1 lift
$fn = 64;

function win(s, a, b) = max(0, min(1, (s - a) / (b - a)));
function rotp(p, ang) = [p[0] * cos(ang) - p[1] * sin(ang), p[0] * sin(ang) + p[1] * cos(ang)];
function arc(r, a0, a1, n) = [for (i = [0:n]) let (a = a0 + (a1 - a0) * i / n) [r * cos(a), r * sin(a)]];

function wrench_outline(head_r, jaw, xb, hand_l, hw, seg) =
    let (a = asin((jaw / 2) / head_r), b = asin((hw / 2) / head_r))
    concat(
        arc(head_r, 180 - a, b, seg),
        [[hand_l, hw / 2], [hand_l, -hw / 2]],
        arc(head_r, -b, -(180 - a), seg),
        [[xb, -jaw / 2], [xb, jaw / 2]]);

// Offset line of the swing ray: point at distance t along the ray, then WALL_OFF to its left.
function wall_pt(t, swing, wall_off) =
    let (C = cos(swing), S = sin(swing))
    [t * C - wall_off * S, t * S + wall_off * C];

function wall_end(rec_r, swing, wall_off, x1, y1) =
    let (C = cos(swing), S = sin(swing),
         te = min((y1 - wall_off * C) / S, (x1 + wall_off * S) / C))
    wall_pt(te, swing, wall_off);

// The page's wall polyline. arcEnd is 90 deg while the offset meets the channel top inside the recess.
function wall_line(rec_r, swing, wall_off, x1, y1) =
    let (C = cos(swing), S = sin(swing),
         xj = min((rec_r * C - wall_off) / S, x1))
    [[0, rec_r], [xj, rec_r], wall_end(rec_r, swing, wall_off, x1, y1)];

function void_outline(rec_r, swing, wall_off, x1, y1, seg) =
    let (C = cos(swing), S = sin(swing),
         xj = (rec_r * C - wall_off) / S,
         pte = wall_end(rec_r, swing, wall_off, x1, y1),
         cap = (pte[0] < x1 - 1e-6 || pte[1] < y1 - 1e-6) ? [[x1, y1]] : [])
    concat([[x1, -rec_r]], arc(rec_r, -90, -270, seg), [[xj, rec_r], pte], cap);

function seg_dist(q, a, b) =
    let (abx = b[0] - a[0], aby = b[1] - a[1],
         aqx = q[0] - a[0], aqy = q[1] - a[1],
         L2 = abx * abx + aby * aby,
         t = L2 <= 0 ? 0 : max(0, min(1, (aqx * abx + aqy * aby) / L2)),
         dx = aqx - t * abx, dy = aqy - t * aby)
    sqrt(dx * dx + dy * dy);

// Signed distance to the wall polyline: negative once the point has crossed into material.
function wall_dist(q, rec_r, swing, wall_off, wline) =
    let (ds = [for (i = [0:len(wline) - 2]) seg_dist(q, wline[i], wline[i + 1])],
         best = min(ds),
         C = cos(swing), S = sin(swing),
         ytop = max(rec_r, (wall_off + q[0] * S) / C))
    (q[1] > ytop && q[0] >= 0) ? -best : best;

// The page's handle-edge clearance: points (r, half-width) outside the recess circle.
function edge_clr(ph, head_r, hand_l, half_w, rec_r, swing, wall_off, wline, n = 40) =
    min([for (i = [0:n])
        let (r = head_r + (hand_l - head_r) * i / n,
             q = rotp([r, half_w], ph),
             outside = q[0] * q[0] + q[1] * q[1] > (rec_r - 0.01) * (rec_r - 0.01))
        outside ? wall_dist(q, rec_r, swing, wall_off, wline) : 1e9]);

function in_void(q, rec_r, swing, wall_off, x1, y1) =
    let (x = q[0], y = q[1],
         y_wall = x * tan(swing) + wall_off / cos(swing),
         y_lim = min(y1, max(rec_r, y_wall)))
    (x * x + y * y) < rec_r * rec_r
    || (x >= 0 && x <= x1 && y >= -rec_r && y <= y_lim);

function in_material(q, x0, y0, x1, y1, rec_r, swing, wall_off) =
    q[0] >= x0 && q[0] <= x1 && q[1] >= y0 && q[1] <= y1
    && !in_void(q, rec_r, swing, wall_off, x1, y1);

function edge_samples(a, b, step) =
    let (dx = b[0] - a[0], dy = b[1] - a[1],
         n = max(1, ceil(sqrt(dx * dx + dy * dy) / step)))
    [for (k = [0:n - 1]) [a[0] + dx * k / n, a[1] + dy * k / n]];

function densify(pts, step, i = 0) =
    i >= len(pts) ? [] :
    concat(edge_samples(pts[i], pts[(i + 1) % len(pts)], step), densify(pts, step, i + 1));

function rot_all(pts, ang) = [for (p = pts) rotp(p, ang)];
function shift(pts, dx) = [for (p = pts) [p[0] + dx, p[1]]];

function hit_count(pts, x0, y0, x1, y1, rec_r, swing, wall_off) =
    len([for (p = pts) if (in_material(p, x0, y0, x1, y1, rec_r, swing, wall_off)) 1]);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module wrench_flat_recess(clr=CLR, draw_clr=DRAW_CLR, hole_c=HOLE_C, af=AF, nut_t=NUT_T, stud_r=STUD_R,
        stud_up=STUD_UP, rec_r=REC_R, wall_off=WALL_OFF, swing=SWING, sweep=SWEEP, floor=FLOOR,
        depth=DEPTH, x0=X0, x1=X1, y1=Y1, head_r=HEAD_R, handle_w=HANDLE_W, th=TH, hand_l=HAND_L,
        w_lift=W_LIFT, park=PARK, travel=TRAVEL, in0=IN0, in1=IN1, sw1=SW1, seg=SEG, eps=EPS,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);                              // the page's floor under clr
    back = -x0 - rec_r;                             // 9.5 at the defaults; the -Y wall uses this too
    y0 = -(rec_r + back);                            // chosen: restored channel wall, same thickness as the back
    jaw = af + 2 * c;                                // 10.4; the page's jaw_c is this same per-face clearance
    xb = af / sqrt(3) + c;                           // jaw throat, c past the nut's +X corner
    half_w = handle_w / 2;
    slide = park * (1 - win(POSE, in0, in1));
    phi = sweep * win(POSE, in1, sw1);
    lift = travel * win(POSE, sw1, 1);
    wline = wall_line(rec_r, swing, wall_off, x1, y1);
    head_clr = rec_r - head_r;
    swing_clr = edge_clr(sweep, head_r, hand_l, half_w, rec_r, swing, wall_off, wline);
    swing_min = min([for (i = [0:30])
        edge_clr(sweep * i / 30, head_r, hand_l, half_w, rec_r, swing, wall_off, wline)]);
    outline = densify(wrench_outline(head_r, jaw, xb, hand_l, handle_w, seg), 0.5);
    // Slide-in is pure +X at phi 0; the swing is about the stud with the jaw already home.
    hits = hit_count(shift(outline, park), x0, y0, x1, y1, rec_r, swing, wall_off)
         + hit_count(shift(outline, park / 2), x0, y0, x1, y1, rec_r, swing, wall_off)
         + hit_count(outline, x0, y0, x1, y1, rec_r, swing, wall_off)
         + hit_count(rot_all(outline, sweep / 2), x0, y0, x1, y1, rec_r, swing, wall_off)
         + hit_count(rot_all(outline, sweep), x0, y0, x1, y1, rec_r, swing, wall_off);
    hex_r = af / sqrt(3);
    hex = [[hex_r, 0], [hex_r / 2, af / 2], [-hex_r / 2, af / 2],
           [-hex_r, 0], [-hex_r / 2, -af / 2], [hex_r / 2, -af / 2]];
    assert(POSE >= 0 && POSE <= 1, "POSE is 0..1");
    assert(wall_off / cos(swing) < rec_r, "swing wall misses the channel top");
    assert(back >= 1.2 && floor >= 1.2, "back wall or floor under three 0.4 mm lines");
    assert(nut_t > draw_clr && w_lift + th <= depth, "nut or wrench taller than the recess");
    assert(head_clr > 0 && swing_min > 0, "recess blocks the head or the handle");
    assert(stud_r + c < jaw / 2 && stud_r + c < xb, "stud meets the wrench");
    assert(hits == 0, "wrench outline enters host material");

    module host_part() difference() {
        translate([x0, y0, 0]) cube([x1 - x0, y1 - y0, floor + depth]);
        translate([0, 0, floor]) linear_extrude(depth + eps, convexity = 8)
            polygon(void_outline(rec_r, swing, wall_off, x1, y1, seg));
        translate([0, 0, -eps]) cylinder(h = floor + 2 * eps, r = stud_r + hole_c);
    }
    // Bottom face lifted DRAW_CLR; top stays on the page's plane so the jaw still covers the flats.
    // phi is the wrench's angle: the nut turns with it, or a corner climbs into the jaw.
    module nut_part() translate([0, 0, floor + draw_clr + lift]) rotate([0, 0, phi]) difference() {
        linear_extrude(nut_t - draw_clr) polygon(hex);
        translate([0, 0, -eps]) cylinder(h = nut_t - draw_clr + 2 * eps, r = stud_r + c);
    }
    module wrench_part() translate([slide, 0, floor + w_lift + lift]) rotate([0, 0, phi])
        linear_extrude(th, convexity = 8) polygon(wrench_outline(head_r, jaw, xb, hand_l, handle_w, seg));
    module stud_part() cylinder(h = floor + nut_t + stud_up, r = stud_r);

    if (PART == "host" || PART == "all") host_part();
    if (PART == "nut" || PART == "all") nut_part();
    if (PART == "wrench" || PART == "all") wrench_part();
    if (PART == "stud" || PART == "all") stud_part();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"host\",\"nut\",\"wrench\",\"stud\"],",
        "\"bear\":[[\"nut\",\"host\"],[\"nut\",\"stud\"]],",
        "\"moves\":[\"wrench\",\"nut\"],\"stays\":[\"host\",\"stud\",\"wrench\",\"nut\"],",
        "\"motion_windows\":{\"wrench_moves\":[", in0, ",1],\"wrench_stays\":[0,", in0, "],",
        "\"nut_moves\":[", in1, ",1],\"nut_stays\":[0,", in1, "]},",
        "\"clr\":", c, ",\"print\":{\"host\":\"+z\"},\"bought\":[\"nut\",\"wrench\",\"stud\"]}"));
    if (EMIT) echo("DERIVED", str(
        "back=", back, " y0=", y0, " head_clr=", head_clr, " swing_clr=", swing_clr,
        " swing_min=", swing_min, " access=", min(head_clr, swing_clr),
        " jaw=", jaw, " throat_x=", xb, " nut_af=", af, " nut_h=", nut_t,
        " nut_h_drawn=", nut_t - draw_clr, " nut_bore_d=", 2 * (stud_r + c),
        " hole_d=", 2 * (stud_r + hole_c), " stud_h=", floor + nut_t + stud_up,
        " stud_proud=", stud_up, " engagement=", nut_t - draw_clr,
        " floor_lines_0.4=", floor / 0.4, " floor_lines_0.6=", floor / 0.6,
        " back_lines_0.6=", back / 0.6, " coupon=", x1 - x0, "x", y1 - y0, "x", floor + depth,
        " sweep=", sweep, " swing=", swing, " slide=", slide, " phi=", phi, " lift=", lift,
        " fit_verified=0"));
}
wrench_flat_recess(EMIT=true, FACETS=$fn);
