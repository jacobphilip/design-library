// L5-03 ball in a groove. mm. 2026-10-20. Closed housing, grooved shaft, threaded end cap.
// Load +Z on the shaft: the lower groove ramp bears on the bought ball, the ball on the port
// wall. Spring reaction is the cap's thread on the barrel. Pull-through detent, not a lock.
// BOSL2 generic_threaded_rod. Profile is BOSL2's buttress, mirrored in x so the square flank
// faces the rod's start: up when the cap prints -x. Nothing else is a library job.
// From web/model.js: shaft r 4, ball r 1.75, groove 1.2, floor 4, ramp 2.5, travel 14, port z 16,
// housing r 8.5 x 30, shaft 44, barrel ends x 17.5, contact gap 0.05.
// CHOSEN: buttress 12 x 2.5 (page wall 1.2 cannot hold a thread); flank gap 0.15 because the
// square flank has only 1/16 pitch of room; cap minor bore Ø10.2 (0.9 of thread engaged) so no
// cap tooth tip is under two lines; cap hex 20 AF; a web under the smooth barrel to the bed.
// CHANGED: the page's spring envelope r 0.7 would buckle in the Ø3.9 port; the spring is EN 13906-1,
// music wire EN 10270-1, OD 3.5 x free 14 x solid 4.8, 0.4 wire, 12 coils (rate, preload, stress in DERIVED).
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (shaft bore, ball port). Ball and spring are
// DRAW_CLR 0.05 off the faces they seat on. Holding force is not modelled. POSE 0 = ball seated
// in the groove; 1 = shaft pulled +Z by TRAVEL, ball out on the land. Print PETG: housing bore up
// (+z), its lowest thread crests start in air (z 10, barrel root 11.9); shaft on end (+z); cap -x.
RS = 4;             // mm shaft radius (page rS)
RB = 1.75;          // mm bought ball radius: 3.5 mm steel ball, ISO 3290-1 G100
GD = 1.2;           // mm groove depth (page gD)
FLOOR = 4;          // mm groove floor length, axial (page floor)
RAMP = 2.5;         // mm each groove ramp, axial (page ramp)
TRAVEL = 14;        // mm shaft pull at POSE 1 (page travel)
ZPORT = 16;         // mm port centre above the housing's bottom (page zPort)
H = 30;             // mm housing length (page h)
SHAFT_L = 44;       // mm shaft length (page shaft)
ROUT = 8.5;         // mm housing outer radius (page rOut)
SPRING_OD = 3.5;    // mm spring outside diameter (page springR 0.7 buckles; CHANGED)
SPRING_WIRE = 0.4;  // mm spring wire diameter, music wire (chosen)
SPRING_L0 = 14;     // mm spring free length (chosen)
SPRING_COILS = 12;  // spring total coils, ends closed and ground (chosen)
BARREL = 9;         // mm barrel past the housing wall, to the page's end x (page barrel)
CONTACT_GAP = 0.05; // mm ball kept off the groove (page contactGap)
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm bought envelopes drawn under a face they seat on
THREAD_D = 12;      // mm buttress major diameter, CHOSEN
PITCH = 2.5;        // mm buttress pitch, CHOSEN
THREAD_L = 7.5;     // mm thread engagement, 3 pitches, CHOSEN
THREAD_CLR = 0.15;  // mm normal clearance on the thread flanks, CHOSEN
CAP_OR = 8.6;       // mm cap skirt outer radius, CHOSEN
CAP_MINOR = 10.2;   // mm cap internal thread minor diameter, bored, CHOSEN (tooth tips over two lines)
HEAD_AF = 20;       // mm cap hex across flats, CHOSEN
HEAD_T = 6;         // mm cap hex thickness, CHOSEN
PART = "all";       // housing | shaft | plug | ball | spring | all | none
POSE = 0;           // 0 seated; 1 shaft pulled +Z by TRAVEL
FACETS = 48;        // $fn
$fn = 48;

// BOSL2 buttress_threaded_rod's profile (threading.scad), x mirrored and reversed so the
// square flank is on the -x side of the crest. x in [-1/2,1/2] pitches, y <= 0, crest at 0.
function bdg_buttress() = [
    [-1/2, -0.77], [-7/16, -0.75], [-7/16, 0], [-5/16, 0], [7/16, -0.75], [1/2, -0.77]
];
function _bdg_oline(a, b, k) = let(d = unit(b - a)) [a + k * [-d.y, d.x], d];
function _bdg_lx(L1, L2) = let(p = L1[0], d = L1[1], q = L2[0], e = L2[1], den = d.x * e.y - d.y * e.x)
    abs(den) < 1e-12 ? p : p + d * ((q.x - p.x) * e.y - (q.y - p.y) * e.x) / den;
// Profile pushed k pitches out along every edge normal, then dropped k so the crest is back at y = 0.
function bdg_offset(pr, k) = let(n = len(pr), L = [for (i = [0:n - 2]) _bdg_oline(pr[i], pr[i + 1], k)])
    [for (i = [0:n - 1]) let(v = i == 0 ? _bdg_lx(L[0], [[-1/2, 0], [0, 1]])
        : i == n - 1 ? _bdg_lx(L[n - 2], [[1/2, 0], [0, 1]]) : _bdg_lx(L[i - 1], L[i])) [v.x, v.y - k]];

function bdg_shaft_pts(rS, gD, floor, ramp, zPort, shaft_l) = let(hh = floor / 2, a = hh + ramp, neck = rS - gD)
    [[rS, 0], [rS, zPort - a], [neck, zPort - hh], [neck, zPort + hh], [rS, zPort + a], [rS, shaft_l]];
// Page ballX: sphere-centre x tangent to each straight generator, plus the contact gap.
function bdg_seg_x(ra, za, rb, zb, q, r) = let(lo = max(za, q - r), hi = min(zb, q + r))
    lo > hi ? 0 : let(m = (rb - ra) / (zb - za), t = max(lo, min(hi, q + m * r / sqrt(1 + m * m))), dz = t - q)
        ra + m * (t - za) + sqrt(max(0, r * r - dz * dz));
function bdg_ball_raw(pts, q, r, i = 1, best = 0) = i >= len(pts) ? best
    : bdg_ball_raw(pts, q, r, i + 1, max(best, bdg_seg_x(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], q, r)));

include <BOSL2/std.scad>
include <BOSL2/threading.scad>

module ball_detent_groove(rs=RS, rb=RB, gD=GD, floor=FLOOR, ramp=RAMP, travel=TRAVEL, zPort=ZPORT, h=H,
        shaft_l=SHAFT_L, rout=ROUT, spring_od=SPRING_OD, spring_wire=SPRING_WIRE,
        spring_l0=SPRING_L0, spring_coils=SPRING_COILS, barrel=BARREL, contact_gap=CONTACT_GAP, clr=CLR,
        draw_clr=DRAW_CLR, thread_d=THREAD_D, pitch=PITCH, thread_l=THREAD_L, thread_clr=THREAD_CLR,
        cap_or=CAP_OR, cap_minor=CAP_MINOR, head_af=HEAD_AF, head_t=HEAD_T, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    $slop = 0;
    c = max(0.05, clr);
    shift = travel * POSE;
    pts = bdg_shaft_pts(rs, gD, floor, ramp, zPort, shaft_l);
    x_ball = bdg_ball_raw(pts, zPort - shift, rb) + contact_gap;
    pr = rb + c;                                          // port and spring-bore radius
    ri = rs + c;                                          // shaft bore
    seat = rout + barrel;                                 // page end x: barrel mouth
    thread_x0 = seat - thread_l;
    face = seat + c;                                      // cap inner face, CLR past the barrel mouth
    tube_r = thread_d / 2 - 0.75 * pitch;                 // buttress root radius (crest depth 0.75 pitch)
    depth_r = 0.75 * pitch;
    k = thread_clr / pitch;
    prof = bdg_buttress();
    prof_c = bdg_offset(prof, k);
    m = gD / ramp;
    click_at = max(0, (floor / 2 - rb * (sqrt(1 + m * m) - 1) / m) / travel);
    overlap_at = (floor / 2 + ramp - sqrt(2 * rb * contact_gap - contact_gap * contact_gap)) / travel;
    engagement = rs + rb - x_ball;                        // page: how far the ball bites past the land
    spring_x0 = x_ball + rb + draw_clr;
    spring_x1 = face - draw_clr;
    slen = spring_x1 - spring_x0;
    neck_d = 2 * (rs - gD);
    margin = shift - floor / 2 - ramp - rb;
    // The bought spring (EN 13906-1; G 79300 N/mm² music wire; Wahl factor on the shear stress).
    spring_r = spring_od / 2;
    slen0 = face - draw_clr - (bdg_ball_raw(pts, zPort, rb) + contact_gap + rb + draw_clr);   // seated length
    slen1 = face - draw_clr - (bdg_ball_raw(pts, zPort - travel, rb) + contact_gap + rb + draw_clr);   // ball out
    sp_D = spring_od - spring_wire;  sp_n = spring_coils - 2;  sp_solid = spring_coils * spring_wire;
    sp_k = 79300 * pow(spring_wire, 4) / (8 * pow(sp_D, 3) * sp_n);
    sp_C = sp_D / spring_wire;  sp_wahl = (4 * sp_C - 1) / (4 * sp_C - 4) + 0.615 / sp_C;
    sp_tau = sp_wahl * 8 * sp_k * (spring_l0 - min(slen0, slen1)) * sp_D / (PI * pow(spring_wire, 3));
    minor_r = cap_minor / 2;
    assert(POSE >= 0 && POSE <= 1);
    assert(k <= 0.062, "THREAD_CLR eats the buttress crest; the offset profile folds");
    assert(tube_r > pr + 1.6, "thread root breaks into the spring bore");
    assert(thread_x0 > rout + 0.5, "thread starts inside the housing wall");
    assert(minor_r > tube_r + 0.25 && thread_d / 2 - minor_r >= 0.8, "cap minor bore: clear the barrel, keep 0.8 engaged");
    assert(spring_r <= pr - c + 1e-9, "spring OD over the port less CLR");
    assert(spring_l0 > max(slen0, slen1) + 1, "spring has under 1 mm of preload");
    assert(sp_solid < min(slen0, slen1) - 1, "spring within 1 mm of solid at full travel");
    assert(spring_l0 / sp_D < 5.2, "spring slender enough to buckle");
    assert(slen > 2, "spring envelope has no length");
    assert(overlap_at < 1, "travel ends before the groove clears the ball");

    module rod(d, prf) generic_threaded_rod(d=d, l=thread_l, pitch=pitch, profile=prf,
        blunt_start=true, bevel=false, internal=false, anchor=BOT, orient=RIGHT);
    module at_thread() translate([thread_x0, 0, zPort]) children();

    module housing() difference() {
        union() {
            cylinder(r=rout, h=h);
            translate([rout - 0.5, 0, zPort]) rotate([0, 90, 0]) cylinder(r=tube_r, h=seat - (rout - 0.5));
            // Web buried in the tube's lower half, down to the bed. Stops CLR short of the
            // thread so its end face does not lie on the cap's open end.
            translate([rout - 0.5, -(tube_r - 0.5), 0])
                cube([thread_x0 - c - (rout - 0.5), 2 * (tube_r - 0.5), zPort]);
            at_thread() rod(thread_d, prof);
        }
        translate([0, 0, -1]) cylinder(r=ri, h=h + 2);
        translate([0, 0, zPort]) rotate([0, 90, 0]) cylinder(r=pr, h=seat + 0.05);
    }
    module shaft() translate([0, 0, shift]) intersection() {
        rotate_extrude(convexity=4) polygon(concat([[0, 0]], pts, [[0, shaft_l]]));
        cube(1e4, center=true);
    }
    module plug() difference() {
        union() {
            // Starts 0.01 past the thread cutter's start, so the cutter does not begin on the mouth face.
            translate([thread_x0 + 0.01, 0, zPort]) rotate([0, 90, 0]) cylinder(r=cap_or, h=face + head_t - thread_x0 - 0.01);
            translate([face - 0.05, 0, zPort]) rotate([0, 90, 0])
                linear_extrude(head_t + 0.05) circle(r=head_af / sqrt(3), $fn=6);
        }
        at_thread() rod(thread_d + 2 * thread_clr, prof_c);
        // Minor-diameter bore, mouth to the inner face: trims the cap's tooth tips, and opens the end wall
        // just past the barrel mouth (both rods end on x = seat), so that rim does not lie on the cap.
        translate([thread_x0, 0, zPort]) rotate([0, 90, 0]) cylinder(r=minor_r, h=face - thread_x0);
    }
    module ball() translate([x_ball, 0, zPort]) sphere(r=rb);
    module spring() translate([spring_x0, 0, zPort]) rotate([0, 90, 0]) cylinder(r=spring_r, h=slen);

    if (PART == "housing" || PART == "all") housing();
    if (PART == "shaft" || PART == "all") shaft();
    if (PART == "plug" || PART == "all") plug();
    if (PART == "ball" || PART == "all") ball();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"housing\",\"shaft\",\"plug\",\"ball\",\"spring\"],",
        "\"bear\":[[\"ball\",\"shaft\"],[\"ball\",\"housing\"],[\"spring\",\"ball\"],[\"spring\",\"plug\"],[\"plug\",\"housing\"]],",
        "\"moves\":[\"shaft\",\"ball\",\"spring\"],\"stays\":[\"housing\",\"plug\"],",
        "\"print\":{\"housing\":\"+z\",\"shaft\":\"+z\",\"plug\":\"-x\"},",
        "\"bought\":[\"ball\",\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "thread=BOSL2_buttress_", thread_d, "x", pitch, " flank_clr=", thread_clr,
        " tube_r=", tube_r, " port_r=", pr, " bore_r=", ri, " seat_x=", seat, " cap_face_x=", face,
        " x_ball=", x_ball, " engagement=", engagement, " shift=", shift,
        " overlap_at=", overlap_at, " click_at=", click_at, " false_click=", click_at > overlap_at ? 1 : 0,
        " groove_margin=", margin, " spring_len=", slen, " neck_d=", neck_d, " cap_minor_d=", cap_minor,
        " thread_engaged_radial=", thread_d / 2 - minor_r, " spring=OD", spring_od, "xL0_", spring_l0, "xsolid_", sp_solid,
        "_wire", spring_wire, " spring_seated=", slen0, " spring_ball_out=", slen1, " spring_rate_N_per_mm=", sp_k,
        " spring_force_seated_N=", sp_k * (spring_l0 - slen0), " spring_force_out_N=", sp_k * (spring_l0 - slen1),
        " spring_tau_max_MPa=", sp_tau, " spring_L0_over_D=", spring_l0 / sp_D,
        " seated_gap=", contact_gap, " fit_verified=0 force_modelled=0"));
}
ball_detent_groove(EMIT=true);
